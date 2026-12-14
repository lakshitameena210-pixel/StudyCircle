import fs from 'fs';
import path from 'path';
import { AcademicResource } from '../models/AcademicResource.js';
import { StudyGroup } from '../models/StudyGroup.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { RESOURCES_UPLOAD_DIR } from '../middleware/uploadMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { formatAcademicResource } from '../utils/formatters.js';
import {
  asTrimmedString,
  escapeRegex,
  formatFileSize,
  isValidObjectId,
} from '../utils/sanitize.js';

const VALID_FILE_TYPES = new Set(['PDF', 'Notes', 'Slides', 'Past Paper']);

function removeUploadedFile(file) {
  if (file?.path && fs.existsSync(file.path)) {
    try {
      fs.unlinkSync(file.path);
    } catch {
      // ignore cleanup errors
    }
  }
}

export const uploadResource = asyncHandler(async (req, res) => {
  const title = asTrimmedString(req.body.title);
  const subject = asTrimmedString(req.body.subject);
  const course = asTrimmedString(req.body.course, req.user.course);
  const semester = asTrimmedString(req.body.semester, req.user.semester);
  const fileType = asTrimmedString(req.body.fileType, 'Notes');
  const description = asTrimmedString(req.body.description);
  const groupIdRaw = asTrimmedString(req.body.groupId);

  if (title.length < 3) {
    removeUploadedFile(req.file);
    throw new AppError('Resource title must be at least 3 characters.', 400);
  }
  if (!subject) {
    removeUploadedFile(req.file);
    throw new AppError('Subject is required.', 400);
  }
  if (!VALID_FILE_TYPES.has(fileType)) {
    removeUploadedFile(req.file);
    throw new AppError('Invalid fileType. Allowed values: PDF, Notes, Slides, Past Paper.', 400);
  }

  let linkedGroup = null;
  if (groupIdRaw) {
    if (!isValidObjectId(groupIdRaw)) {
      removeUploadedFile(req.file);
      throw new AppError('Invalid study group ID.', 400);
    }
    linkedGroup = await StudyGroup.findById(groupIdRaw);
    if (!linkedGroup) {
      removeUploadedFile(req.file);
      throw new AppError('Linked study group not found.', 404);
    }
  }

  let fileName = asTrimmedString(req.body.fileName) || `${title.replace(/\s+/g, '_')}.txt`;
  let fileSize = asTrimmedString(req.body.fileSize) || '1 KB';
  let filePath = '';
  let mimeType = 'text/plain';
  let previewContent = asTrimmedString(req.body.previewContent);

  if (req.file) {
    fileName = req.file.originalname;
    fileSize = formatFileSize(req.file.size);
    filePath = req.file.filename;
    mimeType = req.file.mimetype;

    if (!previewContent) {
      if (mimeType.startsWith('text/') || fileName.endsWith('.md') || fileName.endsWith('.txt')) {
        const resolved = path.resolve(RESOURCES_UPLOAD_DIR, filePath);
        if (resolved.startsWith(RESOURCES_UPLOAD_DIR + path.sep) && fs.existsSync(resolved)) {
          previewContent = fs.readFileSync(resolved, 'utf-8').slice(0, 4000);
        }
      } else {
        previewContent = `Uploaded file: ${fileName} (${fileSize})`;
      }
    }
  } else if (!previewContent) {
    previewContent = `${title}\nSubject: ${subject}\n\n${description || 'Student-shared academic notes.'}`;
  }

  const resource = await AcademicResource.create({
    title,
    subject,
    course,
    semester,
    fileType,
    fileName,
    fileSize,
    filePath,
    mimeType,
    uploaderId: req.user._id,
    uploaderName: req.user.fullName,
    uploadDate: new Date().toISOString().split('T')[0],
    groupId: linkedGroup ? linkedGroup._id : null,
    groupName: linkedGroup ? linkedGroup.name : '',
    description: description || `Study material for ${subject} (${course} · ${semester}).`,
    previewContent,
    downloads: 0,
  });

  res.status(201).json({
    success: true,
    resource: formatAcademicResource(resource),
  });
});

export const getResources = asyncHandler(async (req, res) => {
  const search = asTrimmedString(req.query.search);
  const subject = asTrimmedString(req.query.subject);
  const fileType = asTrimmedString(req.query.fileType);
  const course = asTrimmedString(req.query.course);
  const semester = asTrimmedString(req.query.semester);
  const groupId = asTrimmedString(req.query.groupId);
  const favouritesOnly = req.query.favouritesOnly === 'true';

  const filter = {};
  if (subject && subject !== 'All') filter.subject = subject;
  if (fileType && fileType !== 'All') filter.fileType = fileType;
  if (course && course !== 'All') filter.course = course;
  if (semester && semester !== 'All') filter.semester = semester;

  if (groupId) {
    if (!isValidObjectId(groupId)) {
      throw new AppError('Invalid groupId filter.', 400);
    }
    const targetGroup = await StudyGroup.findById(groupId).select('privacy members');
    if (targetGroup && targetGroup.privacy === 'Private') {
      const isMember =
        req.user && targetGroup.members.some((m) => String(m.user) === String(req.user._id));
      if (!isMember) {
        throw new AppError('You do not have permission to view resources of a private group.', 403);
      }
    }
    filter.groupId = groupId;
  } else {
    const privateQuery = req.user
      ? { privacy: 'Private', 'members.user': { $ne: req.user._id } }
      : { privacy: 'Private' };
    const inaccessibleGroups = await StudyGroup.find(privateQuery).select('_id');
    if (inaccessibleGroups.length > 0) {
      filter.groupId = { $nin: inaccessibleGroups.map((g) => g._id) };
    }
  }

  if (favouritesOnly) {
    if (!req.user) {
      throw new AppError('Authentication required to filter favourite resources.', 401);
    }
    filter._id = { $in: req.user.favouriteResourceIds || [] };
  }

  if (search) {
    const safePattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { title: safePattern },
      { subject: safePattern },
      { uploaderName: safePattern },
      { description: safePattern },
    ];
  }

  const resources = await AcademicResource.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: resources.length,
    resources: resources.map(formatAcademicResource),
  });
});

async function assertCanAccessResourceGroup(resource, user) {
  if (!resource.groupId) return;
  const group = await StudyGroup.findById(resource.groupId).select('privacy members');
  if (group && group.privacy === 'Private') {
    const isMember = user && group.members.some((m) => String(m.user) === String(user._id));
    if (!isMember) {
      throw new AppError('You do not have permission to access resources of a private study group.', 403);
    }
  }
}

export const getResourceById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid resource ID.', 400);
  }

  const resource = await AcademicResource.findById(id);
  if (!resource) {
    throw new AppError('Academic resource not found.', 404);
  }

  await assertCanAccessResourceGroup(resource, req.user);

  res.status(200).json({
    success: true,
    resource: formatAcademicResource(resource),
  });
});

export const downloadResource = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid resource ID.', 400);
  }

  const existing = await AcademicResource.findById(id);
  if (!existing) {
    throw new AppError('Academic resource not found.', 404);
  }

  await assertCanAccessResourceGroup(existing, req.user);

  const resource = await AcademicResource.findByIdAndUpdate(
    id,
    { $inc: { downloads: 1 } },
    { returnDocument: 'after' }
  );

  if (resource.filePath) {
    const resolvedPath = path.resolve(RESOURCES_UPLOAD_DIR, resource.filePath);
    if (!resolvedPath.startsWith(RESOURCES_UPLOAD_DIR + path.sep)) {
      throw new AppError('Invalid file path reference.', 403);
    }
    if (fs.existsSync(resolvedPath)) {
      return res.download(resolvedPath, resource.fileName);
    }
  }

  // Fallback for seeded text resources without binary files on disk
  const fallbackName = resource.fileName || `${resource.title.replace(/\s+/g, '_')}.txt`;
  const textBody = `${resource.title}\nSubject: ${resource.subject} (${resource.course} · ${resource.semester})\nUploaded by: ${resource.uploaderName} on ${resource.uploadDate}\n\n${resource.description}\n\n---\n\n${resource.previewContent}\n`;
  res.setHeader('Content-Disposition', `attachment; filename="${fallbackName.replace(/"/g, '')}"`);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(textBody);
});

export const getFavouriteResources = asyncHandler(async (req, res) => {
  const ids = req.user.favouriteResourceIds || [];
  const resources = await AcademicResource.find({ _id: { $in: ids } }).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    favouriteResourceIds: ids.map((id) => String(id)),
    resources: resources.map(formatAcademicResource),
  });
});

export const addFavouriteResource = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid resource ID.', 400);
  }

  const exists = await AcademicResource.exists({ _id: id });
  if (!exists) {
    throw new AppError('Academic resource not found.', 404);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $addToSet: { favouriteResourceIds: id } },
    { returnDocument: 'after' }
  );

  res.status(200).json({
    success: true,
    favouriteResourceIds: (user.favouriteResourceIds || []).map((fid) => String(fid)),
  });
});

export const removeFavouriteResource = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid resource ID.', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $pull: { favouriteResourceIds: id } },
    { returnDocument: 'after' }
  );

  res.status(200).json({
    success: true,
    favouriteResourceIds: (user.favouriteResourceIds || []).map((fid) => String(fid)),
  });
});
