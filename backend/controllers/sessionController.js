import { StudyGroup } from '../models/StudyGroup.js';
import { StudySession } from '../models/StudySession.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatStudySession } from '../utils/formatters.js';
import { asTrimmedString, isValidObjectId } from '../utils/sanitize.js';

export const createSession = asyncHandler(async (req, res) => {
  const groupId = asTrimmedString(req.body.groupId);
  const title = asTrimmedString(req.body.title);
  const date = asTrimmedString(req.body.date);
  const time = asTrimmedString(req.body.time);
  const durationMinutes =
    req.body.durationMinutes !== undefined ? Number(req.body.durationMinutes) : 60;
  const mode =
    req.body.mode === 'Campus Library' ? 'Campus Library' : 'Online · Video Room';

  if (!isValidObjectId(groupId)) {
    throw new AppError('Valid study group ID is required.', 400);
  }
  if (!title || !date || !time) {
    throw new AppError('Title, date, and time are required.', 400);
  }
  if (Number.isNaN(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
    throw new AppError('Session duration must be between 15 and 480 minutes.', 400);
  }

  const group = await StudyGroup.findById(groupId);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  const isMember = group.members.some(
    (m) => String(m.user) === String(req.user._id)
  );
  if (!isMember) {
    throw new AppError('Only members of this study group can schedule a session.', 403);
  }

  const session = await StudySession.create({
    groupId: group._id,
    groupName: group.name,
    subject: group.subject,
    title,
    date,
    time,
    durationMinutes,
    hostId: req.user._id,
    hostName: req.user.fullName,
    mode,
    attendeeIds: [req.user._id],
  });

  group.nextSessionLabel = `${date} · ${time}`;
  await group.save();

  res.status(201).json({
    success: true,
    session: formatStudySession(session),
  });
});

export const getSessions = asyncHandler(async (req, res) => {
  const groupId = asTrimmedString(req.query.groupId);
  const joinedOnly = req.query.joinedOnly === 'true';

  const filter = {};
  if (groupId) {
    if (!isValidObjectId(groupId)) {
      throw new AppError('Invalid groupId filter.', 400);
    }
    const targetGroup = await StudyGroup.findById(groupId).select('privacy members');
    if (targetGroup && targetGroup.privacy === 'Private') {
      const isMember =
        req.user && targetGroup.members.some((m) => String(m.user) === String(req.user._id));
      if (!isMember) {
        throw new AppError('You do not have permission to view sessions of a private group.', 403);
      }
    }
    filter.groupId = groupId;
  } else if (joinedOnly) {
    if (!req.user) {
      throw new AppError('Authentication required to filter joined group sessions.', 401);
    }
    const joinedGroups = await StudyGroup.find({ 'members.user': req.user._id }).select('_id');
    filter.groupId = { $in: joinedGroups.map((g) => g._id) };
  } else {
    const privateQuery = req.user
      ? { privacy: 'Private', 'members.user': { $ne: req.user._id } }
      : { privacy: 'Private' };
    const inaccessibleGroups = await StudyGroup.find(privateQuery).select('_id');
    if (inaccessibleGroups.length > 0) {
      filter.groupId = { $nin: inaccessibleGroups.map((g) => g._id) };
    }
  }

  const sessions = await StudySession.find(filter).sort({ date: 1, createdAt: -1 });
  res.status(200).json({
    success: true,
    count: sessions.length,
    sessions: sessions.map(formatStudySession),
  });
});

export const getSessionsByGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  if (!isValidObjectId(groupId)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const targetGroup = await StudyGroup.findById(groupId).select('privacy members');
  if (!targetGroup) {
    throw new AppError('Study group not found.', 404);
  }
  if (targetGroup.privacy === 'Private') {
    const isMember =
      req.user && targetGroup.members.some((m) => String(m.user) === String(req.user._id));
    if (!isMember) {
      throw new AppError('You do not have permission to view sessions of a private group.', 403);
    }
  }

  const sessions = await StudySession.find({ groupId }).sort({ date: 1 });
  res.status(200).json({
    success: true,
    count: sessions.length,
    sessions: sessions.map(formatStudySession),
  });
});

export const rsvpSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid session ID.', 400);
  }

  const existing = await StudySession.findById(id);
  if (!existing) {
    throw new AppError('Study session not found.', 404);
  }

  const alreadyAttending = (existing.attendeeIds || []).some(
    (uid) => String(uid) === String(req.user._id)
  );
  if (alreadyAttending) {
    throw new AppError('You have already RSVPed to this study session.', 409);
  }

  const updated = await StudySession.findByIdAndUpdate(
    id,
    { $addToSet: { attendeeIds: req.user._id } },
    { returnDocument: 'after' }
  );

  res.status(200).json({
    success: true,
    session: formatStudySession(updated),
  });
});

export const cancelRsvpSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid session ID.', 400);
  }

  const updated = await StudySession.findByIdAndUpdate(
    id,
    { $pull: { attendeeIds: req.user._id } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    throw new AppError('Study session not found.', 404);
  }

  res.status(200).json({
    success: true,
    session: formatStudySession(updated),
  });
});
