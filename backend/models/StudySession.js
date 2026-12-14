import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudyGroup',
      required: true,
      index: true,
    },
    groupName: {
      type: String,
      required: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: [200, 'Session title cannot exceed 200 characters'],
    },
    date: {
      type: String,
      required: [true, 'Session date is required'],
      trim: true,
    },
    time: {
      type: String,
      required: [true, 'Session time is required'],
      trim: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: [15, 'Session duration must be at least 15 minutes'],
      max: [480, 'Session duration cannot exceed 480 minutes'],
      default: 60,
    },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    hostName: {
      type: String,
      required: true,
      trim: true,
    },
    mode: {
      type: String,
      enum: ['Online · Video Room', 'Campus Library'],
      default: 'Online · Video Room',
    },
    attendeeIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

export const StudySession = mongoose.model('StudySession', studySessionSchema);
