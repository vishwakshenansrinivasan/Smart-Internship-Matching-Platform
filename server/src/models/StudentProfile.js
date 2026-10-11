import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    college: {
      type: String,
      trim: true,
      default: ''
    },
    degree: {
      type: String,
      trim: true,
      default: 'B.Tech Computer Science'
    },
    year: {
      type: Number,
      min: 1,
      max: 6,
      default: 3
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 8.0
    },
    skills: {
      type: [String],
      default: []
    },
    interests: {
      type: [String],
      default: []
    },
    preferredLocation: {
      type: String,
      trim: true,
      default: 'Flexible'
    },
    preferredRemote: {
      type: Boolean,
      default: true
    },
    preferredDuration: {
      type: Number, // duration in months
      min: 1,
      max: 24,
      default: 3
    },
    resumeLink: {
      type: String,
      trim: true,
      default: ''
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
      default: ''
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: ''
    },
    githubUrl: {
      type: String,
      trim: true,
      default: ''
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

studentProfileSchema.index({ skills: 1 });

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
export default StudentProfile;
