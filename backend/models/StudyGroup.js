import mongoose from 'mongoose';

const groupMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    college: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['Creator', 'Member'],
      default: 'Member',
    },
    avatarUrl: { type: String, default: '' },
  },
  { _id: false }
);

const studyGroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      minlength: [4, 'Group name must be at least 4 characters'],
      maxlength: [140, 'Group name cannot exceed 140 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      index: true,
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      index: true,
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    rules: {
      type: [String],
      default: [],
    },
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    creatorName: {
      type: String,
      required: true,
      trim: true,
    },
    privacy: {
      type: String,
      enum: ['Public', 'Private'],
      default: 'Public',
      index: true,
    },
    maxMembers: {
      type: Number,
      required: true,
      min: [2, 'Minimum 2 members required'],
      max: [100, 'Maximum 100 members allowed'],
      default: 20,
    },
    members: {
      type: [groupMemberSchema],
      default: [],
    },
    nextSessionLabel: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export const StudyGroup = mongoose.model('StudyGroup', studyGroupSchema);
