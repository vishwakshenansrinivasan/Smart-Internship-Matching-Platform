import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    studentProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudentProfile'
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Rejected', 'Selected'],
      default: 'Applied'
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    matchBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [1000, 'Cover note cannot exceed 1000 characters'],
      default: ''
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    reviewedAt: {
      type: Date
    },
    reviewerNotes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate applications for the same internship by the same student
applicationSchema.index({ internship: 1, student: 1 }, { unique: true });
applicationSchema.index({ student: 1 });
applicationSchema.index({ internship: 1, status: 1 });
applicationSchema.index({ internship: 1, matchScore: -1 });

export const Application = mongoose.model('Application', applicationSchema);
export default Application;
