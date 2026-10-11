import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import CompanyProfile from '../models/CompanyProfile.js';
import Internship from '../models/Internship.js';
import Application from '../models/Application.js';
import { successResponse, paginatedResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get dashboard metrics and counts
// @route   GET /api/v1/admin/stats
// @access  Private (Admin)
export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalCompanies,
      totalInternships,
      activeInternships,
      totalApplications
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'company' }),
      Internship.countDocuments(),
      Internship.countDocuments({ status: 'active' }),
      Application.countDocuments()
    ]);

    // Application status breakdown
    const appStatusAgg = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const applicationsByStatus = {
      Applied: 0,
      Shortlisted: 0,
      Rejected: 0,
      Selected: 0
    };
    appStatusAgg.forEach(item => {
      if (item._id) applicationsByStatus[item._id] = item.count;
    });

    // Internships by domain breakdown
    const domainAgg = await Internship.aggregate([
      {
        $group: {
          _id: '$domain',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);

    // Recent 5 applications
    const recentApplications = await Application.find()
      .populate('student', 'name email avatar')
      .populate('internship', 'title location stipend')
      .sort({ createdAt: -1 })
      .limit(5);

    return successResponse(res, {
      counts: {
        totalUsers,
        totalStudents,
        totalCompanies,
        totalInternships,
        activeInternships,
        totalApplications
      },
      applicationsByStatus,
      topDomains: domainAgg,
      recentApplications
    }, 'Admin metrics retrieved');
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users with filter and pagination
// @route   GET /api/v1/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 15 } = req.query;

    const query = {};
    if (role && role !== 'all') query.role = role;
    if (status && status !== 'all') query.status = status;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return paginatedResponse(res, users, page, limit, total, 'Users retrieved');
  } catch (err) {
    next(err);
  }
};

// @desc    Update user status (active / blocked)
// @route   PATCH /api/v1/admin/users/:id/status
// @access  Private (Admin)
export const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'blocked'].includes(status)) {
      return errorResponse(res, 'Status must be active or blocked', 400);
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.role === 'admin' && user._id.toString() === req.user._id.toString()) {
      return errorResponse(res, 'Admin cannot block themselves', 400);
    }

    user.status = status;
    await user.save();

    return successResponse(res, user, `User status updated to ${status}`);
  } catch (err) {
    next(err);
  }
};

// @desc    Update company verification status
// @route   PATCH /api/v1/admin/companies/:id/status
// @access  Private (Admin)
export const updateCompanyVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verificationStatus } = req.body;

    if (!['pending', 'approved', 'blocked'].includes(verificationStatus)) {
      return errorResponse(res, 'Invalid verification status', 400);
    }

    const companyProfile = await CompanyProfile.findById(id);
    if (!companyProfile) {
      return errorResponse(res, 'Company profile not found', 404);
    }

    companyProfile.verificationStatus = verificationStatus;
    await companyProfile.save();

    // If blocked, also block user account
    if (verificationStatus === 'blocked') {
      await User.findByIdAndUpdate(companyProfile.user, { status: 'blocked' });
    } else if (verificationStatus === 'approved') {
      await User.findByIdAndUpdate(companyProfile.user, { status: 'active' });
    }

    return successResponse(res, companyProfile, `Company verification status set to ${verificationStatus}`);
  } catch (err) {
    next(err);
  }
};

// @desc    Moderate / delete inappropriate posting
// @route   DELETE /api/v1/admin/internships/:id
// @access  Private (Admin)
export const deleteAnyInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    await Internship.findByIdAndDelete(req.params.id);
    // Also remove associated applications
    await Application.deleteMany({ internship: req.params.id });

    return successResponse(res, { id: req.params.id }, 'Internship removed by administrator');
  } catch (err) {
    next(err);
  }
};

export default {
  getAdminStats,
  getAllUsers,
  updateUserStatus,
  updateCompanyVerification,
  deleteAnyInternship
};
