import mongoose from 'mongoose';

const savedInternshipSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: true
    },
    savedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

savedInternshipSchema.index({ student: 1, internship: 1 }, { unique: true });
savedInternshipSchema.index({ student: 1 });

export const SavedInternship = mongoose.model('SavedInternship', savedInternshipSchema);
export default SavedInternship;
