import mongoose from 'mongoose';

const learningGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [200, 'Goal title cannot exceed 200 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    targetHours: {
      type: Number,
      required: true,
      min: [0.5, 'Target hours must be at least 0.5'],
      max: [500, 'Target hours cannot exceed 500'],
    },
    completedHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: String,
      required: [true, 'Due date is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

export const LearningGoal = mongoose.model('LearningGoal', learningGoalSchema);
