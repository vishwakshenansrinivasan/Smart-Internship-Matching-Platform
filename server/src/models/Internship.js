import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    companyProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CompanyProfile'
    },
    title: {
      type: String,
      required: [true, 'Please provide an internship title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide a role description']
    },
    domain: {
      type: String,
      required: [true, 'Please provide a domain'],
      trim: true,
      default: 'Software Engineering'
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    preferredSkills: {
      type: [String],
      default: []
    },
    minCgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    eligibleYears: {
      type: [Number],
      default: [1, 2, 3, 4]
    },
    location: {
      type: String,
      trim: true,
      default: 'Bangalore'
    },
    isRemote: {
      type: Boolean,
      default: false
    },
    durationMonths: {
      type: Number,
      min: 1,
      max: 24,
      default: 3
    },
    stipend: {
      type: Number,
      min: 0,
      default: 25000
    },
    stipendCurrency: {
      type: String,
      default: 'INR'
    },
    openings: {
      type: Number,
      min: 1,
      default: 2
    },
    deadline: {
      type: Date,
      default: () => new Date(+new Date() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    },
    status: {
      type: String,
      enum: ['active', 'closed', 'draft'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

internshipSchema.index({ company: 1 });
internshipSchema.index({ domain: 1 });
internshipSchema.index({ status: 1 });
internshipSchema.index({ requiredSkills: 1 });
internshipSchema.index({ title: 'text', description: 'text', domain: 'text' });

export const Internship = mongoose.model('Internship', internshipSchema);
export default Internship;
