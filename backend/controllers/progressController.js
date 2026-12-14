import { LearningGoal } from '../models/LearningGoal.js';
import { StudyActivityLog } from '../models/StudyActivityLog.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatLearningGoal, formatStudyActivityLog } from '../utils/formatters.js';
import { asTrimmedString, isValidObjectId } from '../utils/sanitize.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function computeWeeklyActivity(logs) {
  const dayMap = new Map(WEEKDAYS.map((day) => [day, { day, hours: 0, sessions: 0 }]));
  const jsDayToLabel = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Consider logs from the trailing 7-day window if valid dates, or aggregate across current week dates
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  for (const log of logs) {
    const parsed = new Date(`${log.date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) continue;
    if (parsed >= sevenDaysAgo) {
      const label = jsDayToLabel[parsed.getDay()];
      const bucket = dayMap.get(label);
      if (bucket) {
        bucket.hours = Number((bucket.hours + Number(log.hours || 0)).toFixed(1));
        bucket.sessions += 1;
      }
    }
  }

  return WEEKDAYS.map((day) => dayMap.get(day));
}

export const getProgressSummary = asyncHandler(async (req, res) => {
  const [goals, logs, activeGroupsCount] = await Promise.all([
    LearningGoal.find({ userId: req.user._id }).sort({ createdAt: -1 }),
    StudyActivityLog.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 }),
    StudyGroup.countDocuments({ 'members.user': req.user._id }),
  ]);

  const weeklyActivity = computeWeeklyActivity(logs);
  const totalWeeklyHours = Number(
    weeklyActivity.reduce((sum, d) => sum + d.hours, 0).toFixed(1)
  );
  const totalSessionsCompleted = weeklyActivity.reduce((sum, d) => sum + d.sessions, 0);
  const completedGoalsCount = goals.filter((g) => g.completed).length;

  res.status(200).json({
    success: true,
    summary: {
      totalWeeklyHours,
      totalSessionsCompleted,
      activeGroupsCount,
      completedGoalsCount,
      totalGoalsCount: goals.length,
    },
    weeklyActivity,
    goals: goals.map(formatLearningGoal),
    activityLogs: logs.map(formatStudyActivityLog),
  });
});

export const getWeeklyActivity = asyncHandler(async (req, res) => {
  const logs = await StudyActivityLog.find({ userId: req.user._id });
  const weeklyActivity = computeWeeklyActivity(logs);
  res.status(200).json({
    success: true,
    weeklyActivity,
  });
});

export const getGoals = asyncHandler(async (req, res) => {
  const goals = await LearningGoal.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    goals: goals.map(formatLearningGoal),
  });
});

export const createGoal = asyncHandler(async (req, res) => {
  const title = asTrimmedString(req.body.title);
  const subject = asTrimmedString(req.body.subject);
  const targetHours = Number(req.body.targetHours || 5);
  const dueDate = asTrimmedString(req.body.dueDate);

  if (!title || !subject || !dueDate) {
    throw new AppError('Title, subject, and due date are required for a learning goal.', 400);
  }
  if (Number.isNaN(targetHours) || targetHours < 0.5) {
    throw new AppError('Target hours must be at least 0.5.', 400);
  }

  const goal = await LearningGoal.create({
    userId: req.user._id,
    title,
    subject,
    targetHours,
    completedHours: 0,
    completed: false,
    dueDate,
  });

  res.status(201).json({
    success: true,
    goal: formatLearningGoal(goal),
  });
});

export const updateGoal = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid learning goal ID.', 400);
  }

  const goal = await LearningGoal.findById(id);
  if (!goal) {
    throw new AppError('Learning goal not found.', 404);
  }
  if (String(goal.userId) !== String(req.user._id)) {
    throw new AppError('You do not have permission to update this goal.', 403);
  }

  if (req.body.title !== undefined) goal.title = asTrimmedString(req.body.title) || goal.title;
  if (req.body.subject !== undefined) goal.subject = asTrimmedString(req.body.subject) || goal.subject;
  if (req.body.dueDate !== undefined) goal.dueDate = asTrimmedString(req.body.dueDate) || goal.dueDate;
  if (req.body.targetHours !== undefined) {
    const val = Number(req.body.targetHours);
    if (!Number.isNaN(val) && val >= 0.5) goal.targetHours = val;
  }
  if (req.body.completedHours !== undefined) {
    const ch = Number(req.body.completedHours);
    if (!Number.isNaN(ch) && ch >= 0) goal.completedHours = ch;
  }
  if (typeof req.body.completed === 'boolean') {
    goal.completed = req.body.completed;
    if (goal.completed) {
      goal.completedHours = goal.targetHours;
    }
  }

  await goal.save();

  res.status(200).json({
    success: true,
    goal: formatLearningGoal(goal),
  });
});

export const toggleGoal = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid learning goal ID.', 400);
  }

  const goal = await LearningGoal.findById(id);
  if (!goal) {
    throw new AppError('Learning goal not found.', 404);
  }
  if (String(goal.userId) !== String(req.user._id)) {
    throw new AppError('You do not have permission to update this goal.', 403);
  }

  goal.completed = !goal.completed;
  goal.completedHours = goal.completed
    ? goal.targetHours
    : Math.min(goal.completedHours, goal.targetHours);

  await goal.save();

  res.status(200).json({
    success: true,
    goal: formatLearningGoal(goal),
  });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid learning goal ID.', 400);
  }

  const goal = await LearningGoal.findById(id);
  if (!goal) {
    throw new AppError('Learning goal not found.', 404);
  }
  if (String(goal.userId) !== String(req.user._id)) {
    throw new AppError('You do not have permission to delete this goal.', 403);
  }

  await goal.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Learning goal deleted.',
  });
});

export const getActivityLogs = asyncHandler(async (req, res) => {
  const logs = await StudyActivityLog.find({ userId: req.user._id }).sort({
    date: -1,
    createdAt: -1,
  });
  res.status(200).json({
    success: true,
    activityLogs: logs.map(formatStudyActivityLog),
  });
});

export const addActivityLog = asyncHandler(async (req, res) => {
  const subject = asTrimmedString(req.body.subject);
  const groupName = asTrimmedString(req.body.groupName, 'Independent Revision');
  const hours = Number(req.body.hours);
  const notes = asTrimmedString(req.body.notes);
  const date = asTrimmedString(req.body.date) || new Date().toISOString().split('T')[0];

  if (!subject) {
    throw new AppError('Subject is required when logging study activity.', 400);
  }
  if (Number.isNaN(hours) || hours < 0.25 || hours > 24) {
    throw new AppError('Hours must be between 0.25 and 24.', 400);
  }

  const log = await StudyActivityLog.create({
    userId: req.user._id,
    subject,
    groupName,
    hours,
    notes: notes || `Completed ${hours}h study session for ${subject}.`,
    date,
  });

  // Advance matching uncompleted learning goals for this subject
  const matchingGoals = await LearningGoal.find({
    userId: req.user._id,
    subject,
    completed: false,
  });

  for (const goal of matchingGoals) {
    const nextHours = Number((goal.completedHours + hours).toFixed(1));
    goal.completedHours = Math.min(goal.targetHours, nextHours);
    if (nextHours >= goal.targetHours) {
      goal.completed = true;
    }
    await goal.save();
  }

  res.status(201).json({
    success: true,
    activityLog: formatStudyActivityLog(log),
  });
});
