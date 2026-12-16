import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import {
  DEMO_STUDENT,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_GOALS,
  INITIAL_GROUPS,
  INITIAL_MESSAGES,
  INITIAL_RESOURCES,
  INITIAL_SESSIONS,
  INITIAL_WEEKLY_ACTIVITY,
} from '../data/mockData';
import {
  AcademicResource,
  GroupMessage,
  GroupPrivacy,
  LearningGoal,
  MessageTag,
  ResourceFileType,
  StudentProfile,
  StudyActivityLog,
  StudyGroup,
  StudySession,
  ToastMessage,
  WeeklyActivityDay,
} from '../types/studyCircle';

interface SignupInput {
  fullName: string;
  email: string;
  password: string;
  college: string;
  course: string;
  semester: string;
}

interface CreateGroupInput {
  name: string;
  subject: string;
  course: string;
  semester: string;
  description: string;
  rules: string[];
  privacy: GroupPrivacy;
  maxMembers: number;
}

interface UploadResourceInput {
  title: string;
  subject: string;
  course: string;
  semester: string;
  fileType: ResourceFileType;
  fileName: string;
  fileSize: string;
  description: string;
  previewContent: string;
  dataUrl?: string;
  groupId?: string;
  groupName?: string;
}

interface CreateSessionInput {
  groupId: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  mode: 'Online Ã‚Â· Video Room' | 'Campus Library';
}

interface StudyCircleContextValue {
  currentUser: StudentProfile | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  justLoggedOut: boolean;
  clearLoggedOutFlag: () => void;
  groups: StudyGroup[];
  joinedGroupIds: string[];
  messagesByGroup: Record<string, GroupMessage[]>;
  resources: AcademicResource[];
  favouriteResourceIds: string[];
  sessions: StudySession[];
  weeklyActivity: WeeklyActivityDay[];
  goals: LearningGoal[];
  activityLogs: StudyActivityLog[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAsDemo: () => void;
  signup: (input: SignupInput) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<StudentProfile>) => Promise<void>;
  createGroup: (input: CreateGroupInput) => StudyGroup;
  joinGroup: (groupId: string) => boolean;
  leaveGroup: (groupId: string) => void;
  postMessage: (groupId: string, content: string, tag?: MessageTag) => void;
  toggleMessageUpvote: (groupId: string, messageId: string) => void;
  uploadResource: (input: UploadResourceInput) => AcademicResource;
  toggleFavouriteResource: (resourceId: string) => void;
  downloadResource: (resource: AcademicResource) => void;
  createSession: (input: CreateSessionInput) => StudySession | null;
  toggleSessionRsvp: (sessionId: string) => void;
  addGoal: (title: string, subject: string, targetHours: number, dueDate: string) => void;
  toggleGoal: (goalId: string) => void;
  deleteGoal: (goalId: string) => void;
  logStudySession: (hours: number, subject: string, groupName: string, notes: string) => void;
}

const STORAGE_KEYS = {
  user: 'studycircle_v1_user',
  registeredUsers: 'studycircle_v1_registered_users',
  groups: 'studycircle_v1_groups',
  joinedIds: 'studycircle_v1_joined_ids',
  messages: 'studycircle_v1_messages',
  resources: 'studycircle_v1_resources',
  favourites: 'studycircle_v1_favourites',
  sessions: 'studycircle_v1_sessions',
  weekly: 'studycircle_v1_weekly',
  goals: 'studycircle_v1_goals',
  logs: 'studycircle_v1_logs',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely
  }
}

const StudyCircleContext = createContext<StudyCircleContextValue | undefined>(undefined);

interface StoredAccount extends StudentProfile {
  password: string;
}

export const StudyCircleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [registeredAccounts, setRegisteredAccounts] = useState<StoredAccount[]>(() =>
    readStorage<StoredAccount[]>(STORAGE_KEYS.registeredUsers, [
      { ...DEMO_STUDENT, password: 'password123' },
    ])
  );
  const [groups, setGroups] = useState<StudyGroup[]>(() =>
    readStorage<StudyGroup[]>(STORAGE_KEYS.groups, INITIAL_GROUPS)
  );
  const [joinedGroupIds, setJoinedGroupIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.joinedIds, ['grp-dsa-5', 'grp-os-5', 'grp-cn-5'])
  );
  const [messagesByGroup, setMessagesByGroup] = useState<Record<string, GroupMessage[]>>(() =>
    readStorage<Record<string, GroupMessage[]>>(STORAGE_KEYS.messages, INITIAL_MESSAGES)
  );
  const [resources, setResources] = useState<AcademicResource[]>(() =>
    readStorage<AcademicResource[]>(STORAGE_KEYS.resources, INITIAL_RESOURCES)
  );
  const [favouriteResourceIds, setFavouriteResourceIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favourites, ['res-1', 'res-2'])
  );
  const [sessions, setSessions] = useState<StudySession[]>(() =>
    readStorage<StudySession[]>(STORAGE_KEYS.sessions, INITIAL_SESSIONS)
  );
  const [weeklyActivity, setWeeklyActivity] = useState<WeeklyActivityDay[]>(() =>
    readStorage<WeeklyActivityDay[]>(STORAGE_KEYS.weekly, INITIAL_WEEKLY_ACTIVITY)
  );
  const [goals, setGoals] = useState<LearningGoal[]>(() =>
    readStorage<LearningGoal[]>(STORAGE_KEYS.goals, INITIAL_GOALS)
  );
  const [activityLogs, setActivityLogs] = useState<StudyActivityLog[]>(() =>
    readStorage<StudyActivityLog[]>(STORAGE_KEYS.logs, INITIAL_ACTIVITY_LOGS)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('studycircle_token');

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        setCurrentUser(response.data.user);
        if (response.data.favouriteResourceIds) {
          setFavouriteResourceIds(response.data.favouriteResourceIds);
        }
      } catch {
        localStorage.removeItem('studycircle_token');
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    if (!authLoading) {
      writeStorage(STORAGE_KEYS.user, currentUser);
    }
  }, [currentUser, authLoading]);

  useEffect(() => writeStorage(STORAGE_KEYS.registeredUsers, registeredAccounts), [registeredAccounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.groups, groups), [groups]);
  useEffect(() => writeStorage(STORAGE_KEYS.joinedIds, joinedGroupIds), [joinedGroupIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.messages, messagesByGroup), [messagesByGroup]);
  useEffect(() => writeStorage(STORAGE_KEYS.resources, resources), [resources]);
  useEffect(() => writeStorage(STORAGE_KEYS.favourites, favouriteResourceIds), [favouriteResourceIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.sessions, sessions), [sessions]);
  useEffect(() => writeStorage(STORAGE_KEYS.weekly, weeklyActivity), [weeklyActivity]);
  useEffect(() => writeStorage(STORAGE_KEYS.goals, goals), [goals]);
  useEffect(() => writeStorage(STORAGE_KEYS.logs, activityLogs), [activityLogs]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('studycircle_token', response.data.token);
      setCurrentUser(response.data.user);
      setJustLoggedOut(false);
      showToast(`Welcome back, ${response.data.user.fullName.split(' ')[0]}.`);
      return { ok: true };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message || 'Unable to sign in. Please try again.',
      };
    }
  };

  const loginAsDemo = () => {
    localStorage.removeItem('studycircle_token');
    setJustLoggedOut(false);
    setCurrentUser(DEMO_STUDENT);
    showToast(`Signed in as ${DEMO_STUDENT.fullName}.`);
  };

  const signup = async (input: SignupInput) => {
    try {
      const response = await api.post('/auth/register', input);
      localStorage.setItem('studycircle_token', response.data.token);
      setCurrentUser(response.data.user);
      setJustLoggedOut(false);
      showToast('Account created. Welcome to StudyCircle!');
      return { ok: true };
    } catch (error: any) {
      return {
        ok: false,
        error: error.response?.data?.message || 'Could not create account.',
      };
    }
  };

  const logout = () => {
    api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('studycircle_token');
    setJustLoggedOut(true);
    setCurrentUser(null);
    showToast('Signed out of StudyCircle.', 'info');
  };

  const clearLoggedOutFlag = () => {
    setJustLoggedOut(false);
  };

  const updateProfile = async (updates: Partial<StudentProfile>): Promise<void> => {
    if (!currentUser) return;

    try {
      let updated: StudentProfile;
      const token = localStorage.getItem('studycircle_token');

      if (token) {
        const response = await api.patch('/auth/me', updates);
        updated = response.data.user;
      } else {
        updated = { ...currentUser, ...updates };
      }

      setCurrentUser(updated);

      setRegisteredAccounts((prev) =>
        prev.map((acc) =>
          acc.id === updated.id ? { ...acc, ...updates } : acc
        )
      );

      setGroups((prev) =>
        prev.map((grp) => ({
          ...grp,
          members: grp.members.map((m) =>
            m.id === updated.id
              ? {
                  ...m,
                  name: updated.fullName,
                  course: updated.course,
                  semester: updated.semester,
                  college: updated.college,
                  avatarUrl: updated.avatarUrl,
                }
              : m
          ),
        }))
      );

      showToast('Profile details updated successfully.');
    } catch (error: any) {
      showToast(
        error.response?.data?.message || 'Unable to update profile. Please try again.',
        'error'
      );
    }
  };

  const createGroup = (input: CreateGroupInput): StudyGroup => {
    const activeUser = currentUser || DEMO_STUDENT;
    const newGroup: StudyGroup = {
      id: `grp-${Date.now()}`,
      name: input.name.trim(),
      subject: input.subject,
      course: input.course,
      semester: input.semester,
      description: input.description.trim(),
      rules: input.rules.filter((r) => r.trim().length > 0),
      creatorId: activeUser.id,
      creatorName: activeUser.fullName,
      privacy: input.privacy,
      maxMembers: input.maxMembers,
      createdAt: new Date().toISOString(),
      nextSessionLabel: 'Schedule upcoming session',
      members: [
        {
          id: activeUser.id,
          name: activeUser.fullName,
          course: activeUser.course,
          semester: activeUser.semester,
          college: activeUser.college,
          role: 'Creator',
          avatarUrl: activeUser.avatarUrl,
        },
      ],
    };
    setGroups((prev) => [newGroup, ...prev]);
    setJoinedGroupIds((prev) => (prev.includes(newGroup.id) ? prev : [newGroup.id, ...prev]));
    setMessagesByGroup((prev) => ({
      ...prev,
      [newGroup.id]: [{
        id: `msg-${Date.now()}`,
        groupId: newGroup.id,
        authorId: activeUser.id,
        authorName: activeUser.fullName,
        authorAvatar: activeUser.avatarUrl,
        authorRole: 'Creator',
        content: `Created ${newGroup.name}. Introduce yourself and share which topics you want to cover first.`,
        tag: 'Discussion',
        createdAt: new Date().toISOString(),
        upvotes: 1,
      }],
    }));
    showToast(`Created "${newGroup.name}" and added you as a member.`);
    return newGroup;
  };

  const joinGroup = (groupId: string): boolean => {
    const activeUser = currentUser || DEMO_STUDENT;
    const target = groups.find((g) => g.id === groupId);
    if (!target) return false;
    if (joinedGroupIds.includes(groupId)) return true;
    if (target.members.length >= target.maxMembers) {
      showToast('This study group has reached its maximum member limit.', 'error');
      return false;
    }
    setGroups((prev) => prev.map((g) => {
      if (g.id !== groupId) return g;
      if (g.members.some((m) => m.id === activeUser.id)) return g;
      return {
        ...g,
        members: [...g.members, {
          id: activeUser.id,
          name: activeUser.fullName,
          course: activeUser.course,
          semester: activeUser.semester,
          college: activeUser.college,
          role: 'Member',
          avatarUrl: activeUser.avatarUrl,
        }],
      };
    }));
    setJoinedGroupIds((prev) => [...prev, groupId]);
    showToast(`Joined "${target.name}".`);
    return true;
  };

  const leaveGroup = (groupId: string) => {
    const activeUser = currentUser || DEMO_STUDENT;
    const target = groups.find((g) => g.id === groupId);
    setJoinedGroupIds((prev) => prev.filter((id) => id !== groupId));
    setGroups((prev) => prev.map((g) =>
      g.id === groupId ? { ...g, members: g.members.filter((m) => m.id !== activeUser.id) } : g
    ));
    if (target) showToast(`Left "${target.name}".`, 'info');
  };

  const postMessage = (groupId: string, content: string, tag: MessageTag = 'Discussion') => {
    const activeUser = currentUser || DEMO_STUDENT;
    const group = groups.find((g) => g.id === groupId);
    const newMsg: GroupMessage = {
      id: `msg-${Date.now()}`,
      groupId,
      authorId: activeUser.id,
      authorName: activeUser.fullName,
      authorAvatar: activeUser.avatarUrl,
      authorRole: group?.creatorId === activeUser.id ? 'Creator' : 'Member',
      content: content.trim(),
      tag,
      createdAt: new Date().toISOString(),
      upvotes: 0,
    };
    setMessagesByGroup((prev) => ({
      ...prev,
      [groupId]: [...(prev[groupId] || []), newMsg],
    }));
    showToast('Discussion message posted.');
  };

  const toggleMessageUpvote = (groupId: string, messageId: string) => {
    setMessagesByGroup((prev) => ({
      ...prev,
      [groupId]: (prev[groupId] || []).map((msg) => {
        if (msg.id !== messageId) return msg;
        const already = Boolean(msg.upvotedByCurrentUser);
        return { ...msg, upvotedByCurrentUser: !already, upvotes: already ? Math.max(0, msg.upvotes - 1) : msg.upvotes + 1 };
      }),
    }));
  };

  const uploadResource = (input: UploadResourceInput): AcademicResource => {
    const activeUser = currentUser || DEMO_STUDENT;
    const newResource: AcademicResource = {
      id: `res-${Date.now()}`,
      title: input.title.trim(),
      subject: input.subject,
      course: input.course,
      semester: input.semester,
      fileType: input.fileType,
      fileName: input.fileName,
      fileSize: input.fileSize,
      uploaderId: activeUser.id,
      uploaderName: activeUser.fullName,
      uploadDate: new Date().toISOString().split('T')[0],
      groupId: input.groupId,
      groupName: input.groupName,
      description: input.description.trim(),
      previewContent: input.previewContent,
      dataUrl: input.dataUrl,
      downloads: 0,
    };
    setResources((prev) => [newResource, ...prev]);
    showToast(`Uploaded "${newResource.title}" to the resource library.`);
    return newResource;
  };

  const toggleFavouriteResource = (resourceId: string) => {
    setFavouriteResourceIds((prev) => {
      const exists = prev.includes(resourceId);
      showToast(exists ? 'Removed from saved favourites.' : 'Saved to favourite resources.', 'info');
      return exists ? prev.filter((id) => id !== resourceId) : [...prev, resourceId];
    });
  };

  const downloadResource = (resource: AcademicResource) => {
    setResources((prev) => prev.map((r) => r.id === resource.id ? { ...r, downloads: r.downloads + 1 } : r));
    const anchor = document.createElement('a');
    if (resource.dataUrl) {
      anchor.href = resource.dataUrl;
      anchor.download = resource.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } else {
      const textBody = `${resource.title}\nSubject: ${resource.subject} (${resource.course} Ã‚Â· ${resource.semester})\nUploaded by: ${resource.uploaderName} on ${resource.uploadDate}\n\n${resource.description}\n\n---\n\n${resource.previewContent}\n`;
      const blob = new Blob([textBody], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      anchor.href = url;
      anchor.download = resource.fileName || `${resource.title.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    showToast(`Downloaded "${resource.fileName}".`);
  };

  const createSession = (input: CreateSessionInput): StudySession | null => {
    const activeUser = currentUser || DEMO_STUDENT;
    const grp = groups.find((g) => g.id === input.groupId);
    if (!grp) return null;
    const newSession: StudySession = {
      id: `ses-${Date.now()}`,
      groupId: grp.id,
      groupName: grp.name,
      subject: grp.subject,
      title: input.title.trim(),
      date: input.date,
      time: input.time,
      durationMinutes: input.durationMinutes,
      hostName: activeUser.fullName,
      mode: input.mode,
      attendeeIds: [activeUser.id],
    };
    setSessions((prev) => [newSession, ...prev]);
    setGroups((prev) => prev.map((g) =>
      g.id === grp.id ? { ...g, nextSessionLabel: `${input.date} Ã‚Â· ${input.time}` } : g
    ));
    showToast(`Scheduled "${newSession.title}".`);
    return newSession;
  };

  const toggleSessionRsvp = (sessionId: string) => {
    const activeUser = currentUser || DEMO_STUDENT;
    setSessions((prev) => prev.map((s) => {
      if (s.id !== sessionId) return s;
      const attending = s.attendeeIds.includes(activeUser.id);
      return { ...s, attendeeIds: attending ? s.attendeeIds.filter((id) => id !== activeUser.id) : [...s.attendeeIds, activeUser.id] };
    }));
    showToast('Updated session RSVP.');
  };

  const addGoal = (title: string, subject: string, targetHours: number, dueDate: string) => {
    setGoals((prev) => [{
      id: `goal-${Date.now()}`, title: title.trim(), subject, targetHours,
      completedHours: 0, completed: false, dueDate,
    }, ...prev]);
    showToast('Learning goal added.');
  };

  const toggleGoal = (goalId: string) => {
    setGoals((prev) => prev.map((g) => g.id === goalId ? {
      ...g,
      completed: !g.completed,
      completedHours: !g.completed ? g.targetHours : Math.min(g.completedHours, g.targetHours),
    } : g));
  };

  const deleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    showToast('Goal removed.', 'info');
  };

  const logStudySession = (hours: number, subject: string, groupName: string, notes: string) => {
    const todayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const todayDay = todayNames[new Date().getDay()];
    setWeeklyActivity((prev) => prev.map((entry) => entry.day === todayDay ? {
      ...entry,
      hours: Number((entry.hours + hours).toFixed(1)),
      sessions: entry.sessions + 1,
    } : entry));
    setActivityLogs((prev) => [{
      id: `log-${Date.now()}`,
      subject,
      groupName,
      hours,
      notes: notes.trim() || `Completed ${hours}h study session for ${subject}.`,
      date: new Date().toISOString().split('T')[0],
    }, ...prev]);
    setGoals((prev) => prev.map((g) => {
      if (g.subject !== subject || g.completed) return g;
      const nextHours = Number((g.completedHours + hours).toFixed(1));
      return { ...g, completedHours: Math.min(g.targetHours, nextHours), completed: nextHours >= g.targetHours };
    }));
    showToast(`Logged ${hours}h study session for ${subject}.`);
  };

  return (
    <StudyCircleContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authLoading,
        justLoggedOut,
        clearLoggedOutFlag,
        groups,
        joinedGroupIds,
        messagesByGroup,
        resources,
        favouriteResourceIds,
        sessions,
        weeklyActivity,
        goals,
        activityLogs,
        toasts,
        dismissToast,
        showToast,
        login,
        loginAsDemo,
        signup,
        logout,
        updateProfile,
        createGroup,
        joinGroup,
        leaveGroup,
        postMessage,
        toggleMessageUpvote,
        uploadResource,
        toggleFavouriteResource,
        downloadResource,
        createSession,
        toggleSessionRsvp,
        addGoal,
        toggleGoal,
        deleteGoal,
        logStudySession,
      }}
    >
      {children}
    </StudyCircleContext.Provider>
  );
};

export function useStudyCircle(): StudyCircleContextValue {
  const ctx = useContext(StudyCircleContext);
  if (!ctx) throw new Error('useStudyCircle must be used inside a StudyCircleProvider');
  return ctx;
}
