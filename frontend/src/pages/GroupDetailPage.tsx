import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  Globe,
  Heart,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { AcademicResource, MessageTag, ResourceFileType } from '../types/studyCircle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type GroupTab = 'discussions' | 'resources' | 'sessions' | 'members';

export const GroupDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    currentUser,
    groups,
    joinedGroupIds,
    messagesByGroup,
    resources,
    favouriteResourceIds,
    sessions,
    joinGroup,
    leaveGroup,
    postMessage,
    toggleMessageUpvote,
    uploadResource,
    toggleFavouriteResource,
    downloadResource,
    createSession,
    toggleSessionRsvp,
    loginAsDemo,
  } = useStudyCircle();

  const group = groups.find((g) => g.id === id);
  useDocumentTitle(group ? group.name : 'Group Not Found');

  const [activeTab, setActiveTab] = useState<GroupTab>('discussions');
  const [messageInput, setMessageInput] = useState('');
  const [messageTag, setMessageTag] = useState<MessageTag>('Discussion');
  const [confirmLeave, setConfirmLeave] = useState(false);

  // Resource upload modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<ResourceFileType>('Notes');
  const [resDesc, setResDesc] = useState('');
  const [resFileName, setResFileName] = useState('');
  const [resFileSize, setResFileSize] = useState('');
  const [resPreviewText, setResPreviewText] = useState('');
  const [resDataUrl, setResDataUrl] = useState<string | undefined>(undefined);
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  // Schedule session modal state
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDate, setSessionDate] = useState('2026-12-16');
  const [sessionTime, setSessionTime] = useState('7:00 PM – 8:30 PM');
  const [sessionDuration, setSessionDuration] = useState(90);
  const [sessionMode, setSessionMode] = useState<'Online · Video Room' | 'Campus Library'>(
    'Online · Video Room'
  );

  if (!group) {
    const missingView = (
      <div className="max-w-xl mx-auto py-12">
        <EmptyState
          icon={Users}
          title="Study group not found"
          description="This study circle may have been removed or the URL is incorrect."
          actionLabel="Explore Study Groups"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
    return isAuthenticated ? (
      <AppLayout breadcrumb="Group Not Found">{missingView}</AppLayout>
    ) : (
      <MarketingLayout>
        <div className="max-w-7xl mx-auto px-4 py-10">{missingView}</div>
      </MarketingLayout>
    );
  }

  const isMember = isAuthenticated && joinedGroupIds.includes(group.id);
  const groupMessages = messagesByGroup[group.id] || [];
  const groupResources = resources.filter(
    (r) => r.groupId === group.id || r.subject === group.subject
  );
  const groupSessions = sessions.filter((s) => s.groupId === group.id);

  const handleJoinAction = () => {
    if (!isAuthenticated) {
      loginAsDemo();
    }
    joinGroup(group.id);
  };

  const handleLeaveAction = () => {
    leaveGroup(group.id);
    setConfirmLeave(false);
  };

  const handlePostMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    if (!isAuthenticated) {
      loginAsDemo();
      joinGroup(group.id);
    }
    postMessage(group.id, messageInput, messageTag);
    setMessageInput('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setResFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    if (!resTitle) {
      setResTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }

    const reader = new FileReader();
    if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      reader.onload = () => {
        const text = typeof reader.result === 'string' ? reader.result : '';
        setResPreviewText(text.slice(0, 2000));
        setResDataUrl(undefined);
      };
      reader.readAsText(file);
    } else {
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : undefined;
        setResDataUrl(result);
        setResPreviewText(`Uploaded file: ${file.name} (${file.type || 'document'})`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) return;
    if (!isAuthenticated) {
      loginAsDemo();
    }
    uploadResource({
      title: resTitle,
      subject: group.subject,
      course: group.course,
      semester: group.semester,
      fileType: resType,
      fileName: resFileName || `${resTitle.trim().replace(/\s+/g, '_')}.txt`,
      fileSize: resFileSize || '240 KB',
      description: resDesc || `Shared study material for ${group.name}.`,
      previewContent:
        resPreviewText ||
        `${resTitle}\nGroup: ${group.name}\n\n${resDesc || 'Student-contributed study notes.'}`,
      dataUrl: resDataUrl,
      groupId: group.id,
      groupName: group.name,
    });
    setUploadOpen(false);
    setResTitle('');
    setResDesc('');
    setResFileName('');
    setResFileSize('');
    setResPreviewText('');
    setResDataUrl(undefined);
  };

  const handleScheduleSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim()) return;
    createSession({
      groupId: group.id,
      title: sessionTitle,
      date: sessionDate,
      time: sessionTime,
      durationMinutes: sessionDuration,
      mode: sessionMode,
    });
    setSessionModalOpen(false);
    setSessionTitle('');
  };

  const content = (
    <div className="space-y-6">
      <div>
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Explore Groups</span>
        </Link>

        {/* Group Overview Header Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-indigo-600">{group.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{group.course}</span>
                <span aria-hidden="true">·</span>
                <span>{group.semester}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                  {group.privacy === 'Private' ? (
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  {group.privacy}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {group.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed pt-1">
                {group.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span>
                  Created by <strong className="text-slate-800">{group.creatorName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  <strong className="text-slate-800">{group.members.length}</strong> /{' '}
                  {group.maxMembers} members
                </span>
                {group.nextSessionLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Next session: {group.nextSessionLabel}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {!isMember ? (
                <button
                  type="button"
                  onClick={handleJoinAction}
                  disabled={group.members.length >= group.maxMembers}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  {group.members.length >= group.maxMembers ? 'Group Full' : 'Join Group'}
                </button>
              ) : !confirmLeave ? (
                <button
                  type="button"
                  onClick={() => setConfirmLeave(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Leave Group</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
                  <span className="text-xs font-medium text-rose-700">Leave this circle?</span>
                  <button
                    type="button"
                    onClick={handleLeaveAction}
                    className="px-2.5 py-1 text-xs font-semibold bg-rose-600 text-white rounded hover:bg-rose-700"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmLeave(false)}
                    className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Segmented Workspace Tabs */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'discussions', label: `Discussions (${groupMessages.length})`, icon: MessageSquare },
                { id: 'resources', label: `Shared Resources (${groupResources.length})`, icon: FileText },
                { id: 'sessions', label: `Study Sessions (${groupSessions.length})`, icon: Calendar },
                { id: 'members', label: `Members & Rules (${group.members.length})`, icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main 2-Column Collaboration Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Discussions Tab */}
          {activeTab === 'discussions' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Group Discussions
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {groupMessages.length} posts
                </span>
              </div>

              {/* Message Composer */}
              <form onSubmit={handlePostMessage} className="space-y-3 pb-6 border-b border-slate-200">
                <textarea
                  rows={3}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder={
                    isMember
                      ? 'Ask a coursework question, share an explanation, or summarize key exam points...'
                      : 'Join this group or post a discussion message to collaborate with peers...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label htmlFor="msg-tag" className="text-xs text-slate-500">
                      Topic tag:
                    </label>
                    <select
                      id="msg-tag"
                      value={messageTag}
                      onChange={(e) => setMessageTag(e.target.value as MessageTag)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="Discussion">Discussion</option>
                      <option value="Question">Question</option>
                      <option value="Notes">Notes</option>
                      <option value="Exam Prep">Exam Prep</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post Message</span>
                  </button>
                </div>
              </form>

              {/* Discussion Thread */}
              {groupMessages.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No discussions yet. Start the conversation by posting a topic or question above.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {groupMessages.map((msg) => (
                    <div key={msg.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                      <Avatar src={msg.authorAvatar} name={msg.authorName} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-display font-semibold text-slate-900">
                              {msg.authorName}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500">{msg.authorRole}</span>
                            <span className="text-slate-400">·</span>
                            <span className="font-medium text-indigo-600">{msg.tag}</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                            {new Date(msg.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 mt-1.5 leading-relaxed whitespace-pre-line">
                          {msg.content}
                        </p>

                        <div className="mt-2.5">
                          <button
                            type="button"
                            onClick={() => toggleMessageUpvote(group.id, msg.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                              msg.upvotedByCurrentUser
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span className="tabular-nums">{msg.upvotes}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Resources Tab */}
          {activeTab === 'resources' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Shared Academic Resources
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Notes, PDFs, slides, and past papers shared for {group.subject}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload Resource</span>
                </button>
              </div>

              {groupResources.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No resources uploaded yet"
                  description="Share lecture notes, solved lab manuals, or past exam papers with this group."
                  actionLabel="Upload First Resource"
                  onAction={() => setUploadOpen(true)}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {groupResources.map((res) => {
                    const isFav = favouriteResourceIds.includes(res.id);
                    return (
                      <div
                        key={res.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setPreviewResource(res)}
                            className="text-left font-display text-sm font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                          >
                            {res.title}
                          </button>
                          <p className="text-xs text-slate-500 mt-1">
                            {res.fileType} · {res.fileSize} · Uploaded by {res.uploaderName} ·{' '}
                            {res.uploadDate}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewResource(res)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavouriteResource(res.id)}
                            aria-label="Save resource to favourites"
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isFav
                                ? 'bg-rose-50 border-rose-200 text-rose-600'
                                : 'bg-white border-slate-200 text-slate-500 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-600' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadResource(res)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Study Sessions
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Coordinate live revision calls or library meetups with group peers
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>Schedule Session</span>
                </button>
              </div>

              {groupSessions.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="No study sessions scheduled yet"
                  description="Schedule a focused problem-solving or syllabus revision session for members of this group."
                  actionLabel="Schedule Study Session"
                  onAction={() => setSessionModalOpen(true)}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {groupSessions.map((ses) => {
                    const attending = currentUser
                      ? ses.attendeeIds.includes(currentUser.id)
                      : false;
                    return (
                      <div
                        key={ses.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <h3 className="font-display text-base font-semibold text-slate-900">
                            {ses.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 tabular-nums">
                            {ses.date} · {ses.time} ({ses.durationMinutes} min) · {ses.mode}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Hosted by {ses.hostName} · {ses.attendeeIds.length} attending
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isAuthenticated) loginAsDemo();
                            toggleSessionRsvp(ses.id);
                          }}
                          className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            attending
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {attending ? 'Attending' : 'RSVP to Session'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Members & Rules Tab */}
          {activeTab === 'members' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-4">
                  Group Members ({group.members.length} / {group.maxMembers})
                </h2>
                <div className="divide-y divide-slate-100">
                  {group.members.map((member) => (
                    <div
                      key={member.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={member.avatarUrl} name={member.name} size="md" />
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-slate-900 truncate">
                            {member.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {member.course} · {member.semester} · {member.college}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-slate-600 shrink-0">
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-200">
                <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                  Study Circle Guidelines
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {group.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-indigo-600 font-semibold mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Side Column: Quick Session, Rules & Members Summary */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Upcoming Study Session
              </h3>
              <button
                type="button"
                onClick={() => setSessionModalOpen(true)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                + Schedule
              </button>
            </div>
            {groupSessions.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-slate-900">{groupSessions[0].title}</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {groupSessions[0].date} · {groupSessions[0].time}
                </p>
                <p className="text-xs text-slate-500">{groupSessions[0].mode}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) loginAsDemo();
                    toggleSessionRsvp(groupSessions[0].id);
                  }}
                  className="mt-2 w-full py-2 px-3 text-xs font-medium rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                >
                  {currentUser && groupSessions[0].attendeeIds.includes(currentUser.id)
                    ? 'Attending Session'
                    : 'RSVP for Next Session'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No session scheduled yet. Click + Schedule to propose a study slot.
              </p>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Members ({group.members.length})
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('members')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {group.members.slice(0, 5).map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar src={m.avatarUrl} name={m.name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{m.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{m.semester}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">{m.role}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-display text-sm font-semibold text-slate-900 mb-2.5">
              Group Rules
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              {group.rules.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="font-mono text-indigo-600 font-semibold">0{i + 1}.</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Upload Resource Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Share Resource in {group.subject}
              </h2>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Select file (PDF, Notes, Slides, or Image)
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-slate-200 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                />
                {resFileName && (
                  <p className="text-xs text-indigo-600 mt-1">
                    Attached: {resFileName} ({resFileSize})
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Resource title
                  </label>
                  <input
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="e.g. Unit 3 Solved Numericals"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    File type
                  </label>
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as ResourceFileType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Notes">Notes</option>
                    <option value="PDF">PDF</option>
                    <option value="Slides">Slides</option>
                    <option value="Past Paper">Past Paper</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Short summary / notes
                </label>
                <textarea
                  rows={3}
                  value={resDesc}
                  onChange={(e) => setResDesc(e.target.value)}
                  placeholder="Describe what topics this file covers..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Publish Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Session Modal */}
      {sessionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Schedule Study Session
              </h2>
              <button
                type="button"
                onClick={() => setSessionModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleScheduleSession} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Session topic
                </label>
                <input
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder="e.g. Tree Traversals & Past Paper Walkthrough"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                  <input
                    type="text"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    placeholder="7:00 PM – 8:30 PM"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={240}
                    value={sessionDuration}
                    onChange={(e) => setSessionDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Mode</label>
                  <select
                    value={sessionMode}
                    onChange={(e) =>
                      setSessionMode(e.target.value as 'Online · Video Room' | 'Campus Library')
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Online · Video Room">Online · Video Room</option>
                    <option value="Campus Library">Campus Library</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSessionModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Schedule Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ResourcePreviewModal
        resource={previewResource}
        isFavourite={previewResource ? favouriteResourceIds.includes(previewResource.id) : false}
        onClose={() => setPreviewResource(null)}
        onDownload={downloadResource}
        onToggleFavourite={toggleFavouriteResource}
      />
    </div>
  );

  if (isAuthenticated) {
    return <AppLayout breadcrumb={group.subject}>{content}</AppLayout>;
  }

  return (
    <MarketingLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{content}</div>
    </MarketingLayout>
  );
};
