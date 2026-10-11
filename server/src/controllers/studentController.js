import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// @desc    Get current student's profile
// @route   GET /api/v1/students/profile
// @access  Private (Student)
export const getStudentProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email avatar'
    );

    if (!profile) {
      profile = await StudentProfile.create({
        user: req.user._id,
        college: '',
        degree: 'B.Tech / B.E.',
        year: 3,
        cgpa: 8.0,
        skills: [],
        interests: []
      });
      profile = await profile.populate('user', 'name email avatar');
    }

    return successResponse(res, profile, 'Student profile fetched');
  } catch (err) {
    next(err);
  }
};

// @desc    Update student profile
// @route   PUT /api/v1/students/profile
// @access  Private (Student)
export const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      name,
      college,
      degree,
      year,
      cgpa,
      skills,
      interests,
      preferredLocation,
      preferredRemote,
      preferredDuration,
      resumeLink,
      bio,
      portfolioUrl,
      githubUrl,
      linkedinUrl
    } = req.body;

    // Optionally update user name
    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
    }

    let profile = await StudentProfile.findOne({ user: req.user._id });

    if (!profile) {
      profile = new StudentProfile({ user: req.user._id });
    }

    if (college !== undefined) profile.college = college;
    if (degree !== undefined) profile.degree = degree;
    if (year !== undefined) profile.year = Number(year);
    if (cgpa !== undefined) profile.cgpa = Number(cgpa);
    if (skills !== undefined) {
      profile.skills = Array.isArray(skills)
        ? skills.map(s => s.trim()).filter(Boolean)
        : typeof skills === 'string'
        ? skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];
    }
    if (interests !== undefined) {
      profile.interests = Array.isArray(interests)
        ? interests.map(i => i.trim()).filter(Boolean)
        : typeof interests === 'string'
        ? interests.split(',').map(i => i.trim()).filter(Boolean)
        : [];
    }
    if (preferredLocation !== undefined) profile.preferredLocation = preferredLocation;
    if (preferredRemote !== undefined) profile.preferredRemote = Boolean(preferredRemote);
    if (preferredDuration !== undefined) profile.preferredDuration = Number(preferredDuration);
    if (resumeLink !== undefined) profile.resumeLink = resumeLink;
    if (bio !== undefined) profile.bio = bio;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;

    await profile.save();
    profile = await profile.populate('user', 'name email avatar');

    return successResponse(res, profile, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

export default {
  getStudentProfile,
  updateStudentProfile
};
