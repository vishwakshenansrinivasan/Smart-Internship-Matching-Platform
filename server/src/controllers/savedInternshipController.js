import SavedInternship from '../models/SavedInternship.js';
import Internship from '../models/Internship.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get all internships saved by current student
// @route   GET /api/v1/saved-internships
// @access  Private (Student)
export const getSavedInternships = async (req, res, next) => {
  try {
    const saved = await SavedInternship.find({ student: req.user._id })
      .populate({
        path: 'internship',
        populate: [
          { path: 'company', select: 'name email' },
          { path: 'companyProfile', select: 'companyName industry logo location' }
        ]
      })
      .sort({ savedAt: -1 });

    return successResponse(res, saved, 'Saved internships retrieved');
  } catch (err) {
    next(err);
  }
};

// @desc    Save/bookmark an internship
// @route   POST /api/v1/saved-internships
// @access  Private (Student)
export const saveInternship = async (req, res, next) => {
  try {
    const { internshipId } = req.body;

    if (!internshipId) {
      return errorResponse(res, 'Internship ID is required', 400);
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    const existing = await SavedInternship.findOne({
      student: req.user._id,
      internship: internshipId
    });

    if (existing) {
      return successResponse(res, existing, 'Internship is already saved');
    }

    const saved = await SavedInternship.create({
      student: req.user._id,
      internship: internshipId
    });

    return successResponse(res, saved, 'Internship saved successfully', 201);
  } catch (err) {
    next(err);
  }
};

// @desc    Remove an internship from saved bookmarks
// @route   DELETE /api/v1/saved-internships/:internshipId
// @access  Private (Student)
export const unsaveInternship = async (req, res, next) => {
  try {
    const { internshipId } = req.params;

    const result = await SavedInternship.findOneAndDelete({
      student: req.user._id,
      internship: internshipId
    });

    if (!result) {
      return errorResponse(res, 'Saved internship entry not found', 404);
    }

    return successResponse(res, { internshipId }, 'Internship removed from saved list');
  } catch (err) {
    next(err);
  }
};

export default {
  getSavedInternships,
  saveInternship,
  unsaveInternship
};
