import { StudyGroup } from '../models/StudyGroup.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatStudyGroup } from '../utils/formatters.js';
import { asTrimmedString, escapeRegex, isValidObjectId } from '../utils/sanitize.js';

export const createGroup = asyncHandler(async (req, res) => {
  const name = asTrimmedString(req.body.name);
  const subject = asTrimmedString(req.body.subject);
  const course = asTrimmedString(req.body.course);
  const semester = asTrimmedString(req.body.semester);
  const description = asTrimmedString(req.body.description);
  const privacy = req.body.privacy === 'Private' ? 'Private' : 'Public';
  const maxMembers = Number(req.body.maxMembers || 20);
  const rules = Array.isArray(req.body.rules)
    ? req.body.rules.map((r) => asTrimmedString(r)).filter(Boolean)
    : [];

  if (name.length < 4) {
    throw new AppError('Group name must be at least 4 characters.', 400);
  }
  if (!subject || !course || !semester) {
    throw new AppError('Subject, course, and semester are required.', 400);
  }
  if (description.length < 10) {
    throw new AppError('Group description must be at least 10 characters.', 400);
  }
  if (Number.isNaN(maxMembers) || maxMembers < 2 || maxMembers > 100) {
    throw new AppError('Maximum member limit must be between 2 and 100.', 400);
  }

  const group = await StudyGroup.create({
    name,
    subject,
    course,
    semester,
    description,
    rules,
    creatorId: req.user._id,
    creatorName: req.user.fullName,
    privacy,
    maxMembers,
    nextSessionLabel: 'Schedule upcoming session',
    members: [
      {
        user: req.user._id,
        name: req.user.fullName,
        course: req.user.course,
        semester: req.user.semester,
        college: req.user.college,
        role: 'Creator',
        avatarUrl: req.user.avatarUrl || '',
      },
    ],
  });

  res.status(201).json({
    success: true,
    group: formatStudyGroup(group),
  });
});

export const getGroups = asyncHandler(async (req, res) => {
  const search = asTrimmedString(req.query.search);
  const subject = asTrimmedString(req.query.subject);
  const course = asTrimmedString(req.query.course);
  const semester = asTrimmedString(req.query.semester);
  const privacy = asTrimmedString(req.query.privacy);
  const sort = asTrimmedString(req.query.sort, 'recent');

  const filter = {};

  // Default to public groups unless explicitly requesting joined private groups or ?privacy=Private
  if (privacy === 'Public' || privacy === 'Private') {
    filter.privacy = privacy;
  } else if (!req.query.includePrivate) {
    if (req.user) {
      filter.$or = [{ privacy: 'Public' }, { 'members.user': req.user._id }];
    } else {
      filter.privacy = 'Public';
    }
  }

  if (subject && subject !== 'All') filter.subject = subject;
  if (course && course !== 'All') filter.course = course;
  if (semester && semester !== 'All') filter.semester = semester;

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    const searchCondition = [
      { name: safePattern },
      { subject: safePattern },
      { description: safePattern },
      { creatorName: safePattern },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchCondition }];
      delete filter.$or;
    } else {
      filter.$or = searchCondition;
    }
  }

  let groups = await StudyGroup.find(filter).sort({ createdAt: -1 });

  if (sort === 'popular') {
    groups = groups.sort((a, b) => (b.members?.length || 0) - (a.members?.length || 0));
  }

  res.status(200).json({
    success: true,
    count: groups.length,
    groups: groups.map(formatStudyGroup),
  });
});

export const getGroupById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const group = await StudyGroup.findById(id);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  if (group.privacy === 'Private') {
    const isMember =
      req.user &&
      group.members.some((m) => String(m.user) === String(req.user._id));
    if (!isMember) {
      throw new AppError('You do not have permission to view this private study group.', 403);
    }
  }

  res.status(200).json({
    success: true,
    group: formatStudyGroup(group),
  });
});

export const getCreatedGroups = asyncHandler(async (req, res) => {
  const groups = await StudyGroup.find({ creatorId: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: groups.length,
    groups: groups.map(formatStudyGroup),
  });
});

export const getJoinedGroups = asyncHandler(async (req, res) => {
  const groups = await StudyGroup.find({ 'members.user': req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: groups.length,
    groups: groups.map(formatStudyGroup),
  });
});

export const joinGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const group = await StudyGroup.findById(id);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  const alreadyMember = group.members.some(
    (m) => String(m.user) === String(req.user._id)
  );
  if (alreadyMember) {
    throw new AppError('You are already a member of this study group.', 409);
  }

  if (group.members.length >= group.maxMembers) {
    throw new AppError('This study group has reached its maximum member limit.', 400);
  }

  group.members.push({
    user: req.user._id,
    name: req.user.fullName,
    course: req.user.course,
    semester: req.user.semester,
    college: req.user.college,
    role: String(group.creatorId) === String(req.user._id) ? 'Creator' : 'Member',
    avatarUrl: req.user.avatarUrl || '',
  });

  await group.save();

  res.status(200).json({
    success: true,
    group: formatStudyGroup(group),
  });
});

export const leaveGroup = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const group = await StudyGroup.findById(id);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  const isMember = group.members.some((m) => String(m.user) === String(req.user._id));
  if (!isMember) {
    throw new AppError('You are not a member of this study group.', 400);
  }

  group.members = group.members.filter((m) => String(m.user) !== String(req.user._id));
  await group.save();

  res.status(200).json({
    success: true,
    message: 'Successfully left the study group.',
    group: formatStudyGroup(group),
  });
});
