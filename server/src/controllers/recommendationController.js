import StudentProfile from '../models/StudentProfile.js';
import Internship from '../models/Internship.js';
import Application from '../models/Application.js';
import MatchingService from '../services/matchingService.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get smart ranked internship recommendations for the authenticated student
// @route   GET /api/v1/recommendations
// @access  Private (Student)
export const getRecommendations = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email avatar'
    );

    if (!studentProfile) {
      return errorResponse(res, 'Student profile not found. Please complete your profile first.', 404);
    }

    const { limit = 20, includeIneligible = 'false', minScore = 0 } = req.query;

    // Fetch active internships
    const activeInternships = await Internship.find({ status: 'active' })
      .populate('company', 'name email avatar')
      .populate('companyProfile', 'companyName industry location logo size website')
      .lean();

    if (activeInternships.length === 0) {
      return successResponse(res, [], 'No active internships found');
    }

    // Rank internships using the matching service
    const ranked = MatchingService.rankInternshipsForStudent(
      studentProfile,
      activeInternships,
      { excludeIneligible: includeIneligible !== 'true' }
    );

    // Fetch user's existing applications to annotate status
    const appliedList = await Application.find({
      student: req.user._id,
      internship: { $in: activeInternships.map(i => i._id) }
    }).lean();

    const applicationMap = {};
    appliedList.forEach(app => {
      applicationMap[app.internship.toString()] = app.status;
    });

    // Filter by minScore and slice to limit
    const filteredRanked = ranked
      .filter(item => item.match.score >= Number(minScore))
      .slice(0, Number(limit))
      .map(item => ({
        ...item.internship,
        match: item.match,
        applicationStatus: applicationMap[item.internship._id.toString()] || null
      }));

    return successResponse(
      res,
      {
        totalRecommended: filteredRanked.length,
        studentSkills: studentProfile.skills,
        studentInterests: studentProfile.interests,
        recommendations: filteredRanked
      },
      'Smart recommendations generated successfully'
    );
  } catch (err) {
    next(err);
  }
};

export default {
  getRecommendations
};
