import mongoose from 'mongoose';

const studyActivityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    groupName: {
      type: String,
      required: [true, 'Group or context name is required'],
      trim: true,
    },
    hours: {
      type: Number,
      required: [true, 'Study hours are required'],
      min: [0.25, 'Minimum 0.25 hours'],
      max: [24, 'Maximum 24 hours per log'],
    },
    notes: {
      type: String,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

export const StudyActivityLog = mongoose.model('StudyActivityLog', studyActivityLogSchema);
