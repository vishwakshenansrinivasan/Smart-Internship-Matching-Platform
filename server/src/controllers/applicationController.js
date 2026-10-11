import Application from '../models/Application.js';
import Internship from '../models/Internship.js';
import StudentProfile from '../models/StudentProfile.js';
import MatchingService from '../services/matchingService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Apply to an internship
// @route   POST /api/v1/applications
// @access  Private (Student)
export const applyToInternship = async (req, res, next) => {
  try {
    const { internshipId, coverNote } = req.body;

    if (!internshipId) {
      return errorResponse(res, 'Internship ID is required', 400);
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return errorResponse(res, 'Internship posting not found', 404);
    }

    if (internship.status !== 'active') {
      return errorResponse(res, 'This internship is no longer accepting applications', 400);
    }

    const studentProfile = await StudentProfile.findOne({ user: req.user._id });
    if (!studentProfile) {
      return errorResponse(res, 'Please set up your student profile before applying', 400);
    }

    // Check duplicate application
    const existing = await Application.findOne({
      internship: internshipId,
      student: req.user._id
    });

    if (existing) {
      return errorResponse(res, 'You have already submitted an application for this internship', 400);
    }

    // Calculate match snapshot
    const matchAssessment = MatchingService.calculateMatch(studentProfile, internship);

    const application = await Application.create({
      internship: internshipId,
      student: req.user._id,
      studentProfile: studentProfile._id,
      status: 'Applied',
      matchScore: matchAssessment.score,
      matchBreakdown: matchAssessment,
      coverNote: coverNote || ''
    });

    const populated = await Application.findById(application._id)
      .populate('internship', 'title domain location isRemote stipend durationMonths')
      .populate('student', 'name email avatar');

    return successResponse(res, populated, 'Application submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

// @desc    Get student's submitted applications
// @route   GET /api/v1/applications/my-applications
// @access  Private (Student)
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate({
        path: 'internship',
        populate: [
          { path: 'company', select: 'name email' },
          { path: 'companyProfile', select: 'companyName industry logo location' }
        ]
      })
      .sort({ appliedAt: -1 });

    return successResponse(res, applications, 'Applications fetched');
  } catch (err) {
    next(err);
  }
};

// @desc    Get applicants for a specific internship posting ranked by match score
// @route   GET /api/v1/applications/internship/:internshipId
// @access  Private (Company or Admin)
export const getApplicantsForInternship = async (req, res, next) => {
  try {
    const { internshipId } = req.params;

    const internship = await Internship.findById(internshipId)
      .populate('companyProfile', 'companyName industry');

    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    if (
      internship.company.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(res, 'Unauthorized to view applicants for this role', 403);
    }

    const applications = await Application.find({ internship: internshipId })
      .populate('student', 'name email avatar')
      .populate('studentProfile')
      .lean();

    // Recalculate/ensure fresh match scoring and sort
    const ranked = applications.map(app => {
      const profile = app.studentProfile || {};
      const match = MatchingService.calculateMatch(profile, internship);
      return {
        ...app,
        liveMatch: match
      };
    });

    // Rank: Eligible first, then descending by score
    ranked.sort((a, b) => {
      if (a.liveMatch.isEligible !== b.liveMatch.isEligible) {
        return a.liveMatch.isEligible ? -1 : 1;
      }
      return b.liveMatch.score - a.liveMatch.score;
    });

    return successResponse(
      res,
      {
        internship,
        totalApplicants: ranked.length,
        applicants: ranked
      },
      'Applicants retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
};

// @desc    Update application status (Shortlist, Reject, Select)
// @route   PATCH /api/v1/applications/:id/status
// @access  Private (Company or Admin)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reviewerNotes } = req.body;

    const validStatuses = ['Applied', 'Shortlisted', 'Rejected', 'Selected'];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, `Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const application = await Application.findById(id).populate('internship');

    if (!application) {
      return errorResponse(res, 'Application not found', 404);
    }

    if (
      application.internship.company.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return errorResponse(res, 'Unauthorized to update this application', 403);
    }

    application.status = status;
    application.reviewedAt = new Date();
    if (reviewerNotes !== undefined) {
      application.reviewerNotes = reviewerNotes;
    }

    await application.save();

    return successResponse(res, application, `Application status updated to ${status}`);
  } catch (err) {
    next(err);
  }
};

export default {
  applyToInternship,
  getMyApplications,
  getApplicantsForInternship,
  updateApplicationStatus
};
