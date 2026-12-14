import { GroupMessage } from '../models/GroupMessage.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatGroupMessage } from '../utils/formatters.js';
import { asTrimmedString, isValidObjectId } from '../utils/sanitize.js';

const VALID_TAGS = new Set(['Discussion', 'Question', 'Notes', 'Exam Prep']);

export const getMessagesByGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  if (!isValidObjectId(groupId)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const group = await StudyGroup.findById(groupId);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  if (group.privacy === 'Private') {
    const isMember =
      req.user && group.members.some((m) => String(m.user) === String(req.user._id));
    if (!isMember) {
      throw new AppError('Only members can view messages in a private study group.', 403);
    }
  }

  const messages = await GroupMessage.find({ groupId }).sort({ createdAt: 1 });
  const currentUserId = req.user ? req.user._id : null;

  res.status(200).json({
    success: true,
    count: messages.length,
    messages: messages.map((m) => formatGroupMessage(m, currentUserId)),
  });
});

export const postMessage = asyncHandler(async (req, res) => {
  const { groupId } = req.params;
  if (!isValidObjectId(groupId)) {
    throw new AppError('Invalid study group ID.', 400);
  }

  const group = await StudyGroup.findById(groupId);
  if (!group) {
    throw new AppError('Study group not found.', 404);
  }

  const membership = group.members.find(
    (m) => String(m.user) === String(req.user._id)
  );
  if (!membership) {
    throw new AppError('Only members of this study group can post messages.', 403);
  }

  const content = asTrimmedString(req.body.content);
  if (!content) {
    throw new AppError('Message content cannot be empty.', 400);
  }

  const rawTag = asTrimmedString(req.body.tag, 'Discussion');
  const tag = VALID_TAGS.has(rawTag) ? rawTag : 'Discussion';

  const message = await GroupMessage.create({
    groupId: group._id,
    authorId: req.user._id,
    authorName: req.user.fullName,
    authorAvatar: req.user.avatarUrl || '',
    authorRole: membership.role || 'Member',
    content,
    tag,
    upvotedBy: [],
  });

  res.status(201).json({
    success: true,
    message: formatGroupMessage(message, req.user._id),
  });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  if (!isValidObjectId(messageId)) {
    throw new AppError('Invalid message ID.', 400);
  }

  const message = await GroupMessage.findById(messageId);
  if (!message) {
    throw new AppError('Message not found.', 404);
  }

  if (String(message.authorId) !== String(req.user._id)) {
    throw new AppError('You can only delete your own discussion messages.', 403);
  }

  await message.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Message deleted successfully.',
  });
});

export const addUpvote = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  if (!isValidObjectId(messageId)) {
    throw new AppError('Invalid message ID.', 400);
  }

  const updated = await GroupMessage.findByIdAndUpdate(
    messageId,
    { $addToSet: { upvotedBy: req.user._id } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    throw new AppError('Message not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: formatGroupMessage(updated, req.user._id),
  });
});

export const removeUpvote = asyncHandler(async (req, res) => {
  const { messageId } = req.params;
  if (!isValidObjectId(messageId)) {
    throw new AppError('Invalid message ID.', 400);
  }

  const updated = await GroupMessage.findByIdAndUpdate(
    messageId,
    { $pull: { upvotedBy: req.user._id } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    throw new AppError('Message not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: formatGroupMessage(updated, req.user._id),
  });
});
