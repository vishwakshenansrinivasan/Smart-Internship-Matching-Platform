import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import CompanyProfile from '../models/CompanyProfile.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_jwt_key_smart_internship_matching_2026_dev_key',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

// @desc    Register a new user (Student or Company)
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'student', companyName, college } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Name, email, and password are required', 400);
    }

    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 400);
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return errorResponse(res, 'An account with this email already exists', 400);
    }

    const assignedRole = ['student', 'company', 'admin'].includes(role) ? role : 'student';

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: assignedRole,
      status: 'active'
    });

    // Create linked profile
    let profile = null;
    if (assignedRole === 'student') {
      profile = await StudentProfile.create({
        user: user._id,
        college: college || 'Indian Institute of Technology',
        degree: 'B.Tech Computer Science',
        year: 3,
        cgpa: 8.5,
        skills: ['JavaScript', 'React', 'Node.js'],
        interests: ['Web Development', 'Software Engineering'],
        preferredLocation: 'Flexible',
        preferredRemote: true
      });
    } else if (assignedRole === 'company') {
      profile = await CompanyProfile.create({
        user: user._id,
        companyName: companyName || `${name}'s Tech Labs`,
        industry: 'Software & Technology',
        location: 'Bangalore, India',
        verificationStatus: 'approved'
      });
    }

    const token = generateToken(user._id);

    return successResponse(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status
        },
        profile,
        token
      },
      'User registered successfully',
      201
    );
  } catch (err) {
    next(err);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide both email and password', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    if (user.status === 'blocked') {
      return errorResponse(res, 'Your account has been suspended by an administrator', 403);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    // Retrieve corresponding profile
    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
    }

    const token = generateToken(user._id);

    return successResponse(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      profile,
      token
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

// @desc    Get current logged in user & profile
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
      if (!profile) {
        profile = await StudentProfile.create({ user: user._id });
      }
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
      if (!profile) {
        profile = await CompanyProfile.create({
          user: user._id,
          companyName: user.name
        });
      }
    }

    return successResponse(res, {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      profile
    });
  } catch (err) {
    next(err);
  }
};
