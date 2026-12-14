export type GroupPrivacy = 'Public' | 'Private';

export type ResourceFileType = 'PDF' | 'Notes' | 'Slides' | 'Past Paper';

export type MessageTag = 'Discussion' | 'Question' | 'Notes' | 'Exam Prep';

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  college: string;
  course: string;
  semester: string;
  avatarUrl: string;
  bio?: string;
  joinedAt: string;
}

export interface GroupMember {
  id: string;
  name: string;
  course: string;
  semester: string;
  college: string;
  role: 'Creator' | 'Member';
  avatarUrl: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  subject: string;
  course: string;
  semester: string;
  description: string;
  rules: string[];
  creatorId: string;
  creatorName: string;
  privacy: GroupPrivacy;
  maxMembers: number;
  members: GroupMember[];
  createdAt: string;
  nextSessionLabel?: string;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  content: string;
  tag: MessageTag;
  createdAt: string;
  upvotes: number;
  upvotedByCurrentUser?: boolean;
}

export interface AcademicResource {
  id: string;
  title: string;
  subject: string;
  course: string;
  semester: string;
  fileType: ResourceFileType;
  fileName: string;
  fileSize: string;
  uploaderId: string;
  uploaderName: string;
  uploadDate: string;
  groupId?: string;
  groupName?: string;
  description: string;
  previewContent: string;
  dataUrl?: string;
  downloads: number;
}

export interface StudySession {
  id: string;
  groupId: string;
  groupName: string;
  subject: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  hostName: string;
  mode: 'Online · Video Room' | 'Campus Library';
  attendeeIds: string[];
}

export interface LearningGoal {
  id: string;
  title: string;
  subject: string;
  targetHours: number;
  completedHours: number;
  completed: boolean;
  dueDate: string;
}

export interface WeeklyActivityDay {
  day: string;
  hours: number;
  sessions: number;
}

export interface StudyActivityLog {
  id: string;
  subject: string;
  groupName: string;
  hours: number;
  notes: string;
  date: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
