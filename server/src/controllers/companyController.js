import CompanyProfile from '../models/CompanyProfile.js';
import User from '../models/User.js';
import Internship from '../models/Internship.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get current company's profile
// @route   GET /api/v1/companies/profile
// @access  Private (Company)
export const getCompanyProfile = async (req, res, next) => {
  try {
    let profile = await CompanyProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email avatar'
    );

    if (!profile) {
      profile = await CompanyProfile.create({
        user: req.user._id,
        companyName: req.user.name,
        industry: 'Software & Technology',
        location: 'Bangalore, India'
      });
      profile = await profile.populate('user', 'name email avatar');
    }

    return successResponse(res, profile, 'Company profile fetched');
  } catch (err) {
    next(err);
  }
};

// @desc    Update company profile
// @route   PUT /api/v1/companies/profile
// @access  Private (Company)
export const updateCompanyProfile = async (req, res, next) => {
  try {
    const {
      companyName,
      industry,
      website,
      location,
      description,
      size,
      logo
    } = req.body;

    let profile = await CompanyProfile.findOne({ user: req.user._id });

    if (!profile) {
      profile = new CompanyProfile({ user: req.user._id });
    }

    if (companyName) {
      profile.companyName = companyName.trim();
      await User.findByIdAndUpdate(req.user._id, { name: companyName.trim() });
    }
    if (industry !== undefined) profile.industry = industry;
    if (website !== undefined) profile.website = website;
    if (location !== undefined) profile.location = location;
    if (description !== undefined) profile.description = description;
    if (size !== undefined) profile.size = size;
    if (logo !== undefined) profile.logo = logo;

    await profile.save();
    profile = await profile.populate('user', 'name email avatar');

    return successResponse(res, profile, 'Company profile updated successfully');
  } catch (err) {
    next(err);
  }
};

// @desc    Get all registered companies
// @route   GET /api/v1/companies
// @access  Public
export const getAllCompanies = async (req, res, next) => {
  try {
    const companies = await CompanyProfile.find({ verificationStatus: { $ne: 'blocked' } })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return successResponse(res, companies, 'Companies retrieved');
  } catch (err) {
    next(err);
  }
};

export default {
  getCompanyProfile,
  updateCompanyProfile,
  getAllCompanies
};
