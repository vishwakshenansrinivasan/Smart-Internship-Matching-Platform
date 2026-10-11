import Internship from '../models/Internship.js';
import CompanyProfile from '../models/CompanyProfile.js';
import StudentProfile from '../models/StudentProfile.js';
import Application from '../models/Application.js';
import MatchingService from '../services/matchingService.js';
import { successResponse, paginatedResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get all internships with filtering, search, and pagination
// @route   GET /api/v1/internships
// @access  Public (Optional auth for student score annotation)
export const getAllInternships = async (req, res, next) => {
  try {
    const {
      search,
      domain,
      skill,
      location,
      remote,
      minStipend,
      maxDuration,
      status = 'active',
      page = 1,
      limit = 12
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (domain && domain !== 'All') {
      query.domain = new RegExp(domain, 'i');
    }

    if (location && location !== 'All') {
      query.location = new RegExp(location, 'i');
    }

    if (remote !== undefined && remote !== '') {
      query.isRemote = remote === 'true' || remote === true;
    }

    if (minStipend) {
      query.stipend = { $gte: Number(minStipend) };
    }

    if (maxDuration) {
      query.durationMonths = { $lte: Number(maxDuration) };
    }

    if (skill) {
      query.$or = [
        { requiredSkills: { $in: [new RegExp(skill, 'i')] } },
        { preferredSkills: { $in: [new RegExp(skill, 'i')] } }
      ];
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { title: searchRegex },
        { domain: searchRegex },
        { location: searchRegex },
        { description: searchRegex },
        { requiredSkills: { $in: [searchRegex] } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Internship.countDocuments(query);

    const internships = await Internship.find(query)
      .populate('company', 'name email avatar')
      .populate('companyProfile', 'companyName industry location logo')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    // If a student user is logged in, annotate with real-time match scores
    let enriched = internships.map(item => item.toObject());

    if (req.user && req.user.role === 'student') {
      const studentProfile = await StudentProfile.findOne({ user: req.user._id });
      if (studentProfile) {
        enriched = enriched.map(item => {
          const match = MatchingService.calculateMatch(studentProfile, item);
          return {
            ...item,
            matchScore: match.score,
            isEligible: match.isEligible,
            matchedSkills: match.skillsSummary.matchedRequiredSkills,
            missingSkills: match.skillsSummary.missingRequiredSkills,
            matchReason: match.humanReadableReason
          };
        });
      }
    }

    return paginatedResponse(res, enriched, page, limit, total, 'Internships retrieved');
  } catch (err) {
    next(err);
  }
};

// @desc    Get single internship by ID
// @route   GET /api/v1/internships/:id
// @access  Public (Optional auth for student score)
export const getInternshipById = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('company', 'name email avatar')
      .populate('companyProfile', 'companyName industry website location description logo size');

    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    let responseData = internship.toObject();

    // Check if current student has applied or calculate match
    if (req.user && req.user.role === 'student') {
      const studentProfile = await StudentProfile.findOne({ user: req.user._id });
      if (studentProfile) {
        const match = MatchingService.calculateMatch(studentProfile, internship);
        responseData.match = match;
      }

      const existingApp = await Application.findOne({
        internship: internship._id,
        student: req.user._id
      });
      responseData.userApplication = existingApp || null;
    }

    return successResponse(res, responseData, 'Internship details retrieved');
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new internship posting
// @route   POST /api/v1/internships
// @access  Private (Company)
export const createInternship = async (req, res, next) => {
  try {
    const {
      title,
      description,
      domain,
      requiredSkills,
      preferredSkills,
      minCgpa,
      eligibleYears,
      location,
      isRemote,
      durationMonths,
      stipend,
      stipendCurrency = 'INR',
      openings,
      deadline
    } = req.body;

    if (!title || !description || !domain) {
      return errorResponse(res, 'Title, description, and domain are required', 400);
    }

    let companyProfile = await CompanyProfile.findOne({ user: req.user._id });
    if (!companyProfile) {
      companyProfile = await CompanyProfile.create({
        user: req.user._id,
        companyName: req.user.name
      });
    }

    const parseSkillArray = (arr) => {
      if (Array.isArray(arr)) return arr.map(s => s.trim()).filter(Boolean);
      if (typeof arr === 'string') return arr.split(',').map(s => s.trim()).filter(Boolean);
      return [];
    };

    const parseYears = (arr) => {
      if (Array.isArray(arr)) return arr.map(Number).filter(n => !isNaN(n));
      if (typeof arr === 'string') return arr.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n));
      return [1, 2, 3, 4];
    };

    const internship = await Internship.create({
      company: req.user._id,
      companyProfile: companyProfile._id,
      title: title.trim(),
      description: description.trim(),
      domain: domain.trim(),
      requiredSkills: parseSkillArray(requiredSkills),
      preferredSkills: parseSkillArray(preferredSkills),
      minCgpa: minCgpa !== undefined ? Number(minCgpa) : 0,
      eligibleYears: parseYears(eligibleYears),
      location: location || 'Bangalore',
      isRemote: Boolean(isRemote),
      durationMonths: durationMonths ? Number(durationMonths) : 3,
      stipend: stipend !== undefined ? Number(stipend) : 25000,
      stipendCurrency,
      openings: openings ? Number(openings) : 1,
      deadline: deadline ? new Date(deadline) : new Date(+new Date() + 30 * 86400000),
      status: 'active'
    });

    return successResponse(res, internship, 'Internship created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// @desc    Update an internship posting
// @route   PUT /api/v1/internships/:id
// @access  Private (Company owner or Admin)
export const updateInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    // Verify ownership
    if (internship.company.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Unauthorized to modify this internship', 403);
    }

    const fieldsToUpdate = [
      'title',
      'description',
      'domain',
      'minCgpa',
      'location',
      'isRemote',
      'durationMonths',
      'stipend',
      'openings',
      'deadline',
      'status'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        internship[field] = req.body[field];
      }
    });

    if (req.body.requiredSkills !== undefined) {
      internship.requiredSkills = Array.isArray(req.body.requiredSkills)
        ? req.body.requiredSkills.map(s => s.trim()).filter(Boolean)
        : req.body.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (req.body.preferredSkills !== undefined) {
      internship.preferredSkills = Array.isArray(req.body.preferredSkills)
        ? req.body.preferredSkills.map(s => s.trim()).filter(Boolean)
        : req.body.preferredSkills.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (req.body.eligibleYears !== undefined) {
      internship.eligibleYears = Array.isArray(req.body.eligibleYears)
        ? req.body.eligibleYears.map(Number)
        : req.body.eligibleYears.split(',').map(s => Number(s.trim()));
    }

    await internship.save();

    return successResponse(res, internship, 'Internship updated successfully');
  } catch (err) {
    next(err);
  }
};

// @desc    Delete or close an internship
// @route   DELETE /api/v1/internships/:id
// @access  Private (Company owner or Admin)
export const deleteInternship = async (req, res, next) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return errorResponse(res, 'Internship not found', 404);
    }

    if (internship.company.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 'Unauthorized to delete this internship', 403);
    }

    await Internship.findByIdAndDelete(req.params.id);

    return successResponse(res, { id: req.params.id }, 'Internship deleted successfully');
  } catch (err) {
    next(err);
  }
};

// @desc    Get company's own postings with applicant statistics
// @route   GET /api/v1/internships/my-postings
// @access  Private (Company)
export const getCompanyPostings = async (req, res, next) => {
  try {
    const internships = await Internship.find({ company: req.user._id })
      .populate('companyProfile', 'companyName logo')
      .sort({ createdAt: -1 });

    // Aggregate applicants per internship
    const counts = await Application.aggregate([
      {
        $match: {
          internship: { $in: internships.map(i => i._id) }
        }
      },
      {
        $group: {
          _id: '$internship',
          totalApplicants: { $sum: 1 },
          shortlisted: {
            $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] }
          },
          selected: {
            $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] }
          }
        }
      }
    ]);

    const countMap = {};
    counts.forEach(c => {
      countMap[c._id.toString()] = c;
    });

    const enriched = internships.map(internship => {
      const c = countMap[internship._id.toString()] || { totalApplicants: 0, shortlisted: 0, selected: 0 };
      return {
        ...internship.toObject(),
        totalApplicants: c.totalApplicants,
        shortlistedApplicants: c.shortlisted,
        selectedApplicants: c.selected
      };
    });

    return successResponse(res, enriched, 'Company postings retrieved');
  } catch (err) {
    next(err);
  }
};

export default {
  getAllInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
  getCompanyPostings
};
