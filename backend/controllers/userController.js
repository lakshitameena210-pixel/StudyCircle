import fs from 'fs';
import { User } from '../models/User.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatStudentProfile } from '../utils/formatters.js';
import { asTrimmedString } from '../utils/sanitize.js';

function removeUploadedFile(file) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      // ignore cleanup errors
    }
  }
}

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatStudentProfile(req.user),
    favouriteResourceIds: (req.user.favouriteResourceIds || []).map((id) => String(id)),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const fullName =
    req.body.fullName !== undefined ? asTrimmedString(req.body.fullName) : req.user.fullName;
  const college =
    req.body.college !== undefined ? asTrimmedString(req.body.college) : req.user.college;
  const course =
    req.body.course !== undefined ? asTrimmedString(req.body.course) : req.user.course;
  const semester =
    req.body.semester !== undefined ? asTrimmedString(req.body.semester) : req.user.semester;
  const bio = req.body.bio !== undefined ? asTrimmedString(req.body.bio) : req.user.bio;

  if (fullName.length < 2) {
    removeUploadedFile(req.file);
    throw new AppError('Full name must be at least 2 characters.', 400);
  }
  if (college.length < 2) {
    removeUploadedFile(req.file);
    throw new AppError('College or university name is required.', 400);
  }

  let avatarUrl = req.user.avatarUrl;
  if (req.file) {
    avatarUrl = `/uploads/avatars/${req.file.filename}`;
  } else if (typeof req.body.avatarUrl === 'string') {
    const trimmedUrl = req.body.avatarUrl.trim();
    if (
      trimmedUrl === '' ||
      trimmedUrl.startsWith('/uploads/') ||
      trimmedUrl.startsWith('/src/assets/') ||
      trimmedUrl.startsWith('https://')
    ) {
      avatarUrl = trimmedUrl;
    }
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { fullName, college, course, semester, bio, avatarUrl },
    { returnDocument: 'after', runValidators: true }
  );

  // Keep embedded member summaries synchronized across joined study groups
  await StudyGroup.updateMany(
    { 'members.user': req.user._id },
    {
      $set: {
        'members.$.name': updated.fullName,
        'members.$.college': updated.college,
        'members.$.course': updated.course,
        'members.$.semester': updated.semester,
        'members.$.avatarUrl': updated.avatarUrl,
      },
    }
  );

  res.status(200).json({
    success: true,
    user: formatStudentProfile(updated),
  });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach an image file (PNG, JPG, JPEG, or WEBP).', 400);
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { avatarUrl },
    { returnDocument: 'after' }
  );

  await StudyGroup.updateMany(
    { 'members.user': req.user._id },
    { $set: { 'members.$.avatarUrl': avatarUrl } }
  );

  res.status(200).json({
    success: true,
    avatarUrl,
    user: formatStudentProfile(updated),
  });
});
