import mongoose from 'mongoose';

const companyProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    companyName: {
      type: String,
      required: [true, 'Please provide company name'],
      trim: true
    },
    industry: {
      type: String,
      trim: true,
      default: 'Technology & Software'
    },
    website: {
      type: String,
      trim: true,
      default: ''
    },
    location: {
      type: String,
      trim: true,
      default: 'Bangalore, India'
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    logo: {
      type: String,
      default: ''
    },
    size: {
      type: String,
      default: '50-250 employees'
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'blocked'],
      default: 'approved'
    }
  },
  {
    timestamps: true
  }
);

companyProfileSchema.index({ companyName: 1 });

export const CompanyProfile = mongoose.model('CompanyProfile', companyProfileSchema);
export default CompanyProfile;
