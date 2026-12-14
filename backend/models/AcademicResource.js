import mongoose from 'mongoose';

const academicResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required'],
      trim: true,
      minlength: [3, 'Resource title must be at least 3 characters'],
      maxlength: [200, 'Resource title cannot exceed 200 characters'],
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
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true,
    },
    fileType: {
      type: String,
      enum: ['PDF', 'Notes', 'Slides', 'Past Paper'],
      required: [true, 'File type is required'],
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      default: '',
    },
    mimeType: {
      type: String,
      default: 'text/plain',
    },
    uploaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    uploaderName: {
      type: String,
      required: true,
      trim: true,
    },
    uploadDate: {
      type: String,
      required: true,
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StudyGroup',
      default: null,
      index: true,
    },
    groupName: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    previewContent: {
      type: String,
      default: '',
      maxlength: [8000, 'Preview content cannot exceed 8000 characters'],
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export const AcademicResource = mongoose.model('AcademicResource', academicResourceSchema);
