import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Compass,
  Download,
  FileText,
  FolderPlus,
  MessageSquare,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { Avatar } from '../components/Avatar';
import { EmptyState } from '../components/EmptyState';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { AcademicResource } from '../types/studyCircle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Student Dashboard');
  const navigate = useNavigate();
  const {
    currentUser,
    groups,
    joinedGroupIds,
    sessions,
    messagesByGroup,
    resources,
    favouriteResourceIds,
    weeklyActivity,
    goals,
    joinGroup,
    toggleSessionRsvp,
    downloadResource,
    toggleFavouriteResource,
  } = useStudyCircle();

  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  const firstName = currentUser?.fullName.split(' ')[0] || 'Student';
  const joinedGroups = groups.filter((g) => joinedGroupIds.includes(g.id));
  const recommendedGroups = groups
    .filter((g) => !joinedGroupIds.includes(g.id))
    .sort((a, b) => {
      const aMatch = a.semester === currentUser?.semester ? 1 : 0;
      const bMatch = b.semester === currentUser?.semester ? 1 : 0;
      return bMatch - aMatch || b.members.length - a.members.length;
    })
    .slice(0, 3);

  const upcomingSessions = sessions
    .filter((s) => joinedGroupIds.includes(s.groupId))
    .slice(0, 3);

  // Gather recent messages across joined groups
  const recentMessages = joinedGroupIds
    .flatMap((gid) =>
      (messagesByGroup[gid] || []).map((msg) => ({
        ...msg,
        groupName: groups.find((g) => g.id === gid)?.name || 'Study Group',
      }))
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const recentResources = resources.slice(0, 4);

  const totalWeeklyHours = weeklyActivity.reduce((sum, d) => sum + d.hours, 0);
  const completedGoalsCount = goals.filter((g) => g.completed).length;
  const maxDayHours = Math.max(...weeklyActivity.map((d) => d.hours), 1);

  return (
    <AppLayout breadcrumb="Dashboard">
      <div className="space-y-8">
        {/* Welcome Header & Quick Actions */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {firstName}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {currentUser?.course} · {currentUser?.semester} · {currentUser?.college}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="w-4 h-4 text-slate-500" />
              <span>Explore Groups</span>
            </Link>
            <Link
              to="/groups/create"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Study Group</span>
            </Link>
          </div>
        </section>

        {/* KPI Overview Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Joined Study Groups</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {joinedGroups.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Active peer cohorts</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Upcoming Sessions</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {upcomingSessions.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Scheduled this week</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Weekly Study Time</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {totalWeeklyHours.toFixed(1)} hrs
            </p>
            <p className="text-xs text-slate-500 mt-1">Logged across subjects</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Saved Resources</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {favouriteResourceIds.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">{resources.length} total in library</p>
          </div>
        </section>

        {/* Joined Study Groups */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Your Study Groups
            </h2>
            <Link
              to="/explore"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              Find more groups →
            </Link>
          </div>

          {joinedGroups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="You have not joined any study groups yet"
              description="Browse subject and semester groups to collaborate on coursework, share notes, and join exam prep sessions."
              actionLabel="Explore Study Groups"
              onAction={() => navigate('/explore')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {joinedGroups.map((group) => (
                <div
                  key={group.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-indigo-300 transition-colors"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5">
                      {group.subject} · {group.semester}
                    </p>
                    <h3 className="font-display text-base font-semibold text-slate-900 leading-snug mb-2">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {group.members.length}/{group.maxMembers} members
                    </span>
                    <Link
                      to={`/groups/${group.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
                    >
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming Sessions & Study Progress Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upcoming Study Sessions */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Upcoming Study Sessions
                </h2>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {upcomingSessions.length} scheduled
              </span>
            </div>

            {upcomingSessions.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No upcoming sessions in your joined groups yet. Open any group to schedule one.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {upcomingSessions.map((session) => {
                  const isAttending = currentUser
                    ? session.attendeeIds.includes(currentUser.id)
                    : false;
                  return (
                    <div
                      key={session.id}
                      className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/groups/${session.groupId}`}
                          className="text-xs font-medium text-indigo-600 hover:underline truncate block"
                        >
                          {session.subject}
                        </Link>
                        <p className="font-display text-sm font-semibold text-slate-900 mt-0.5">
                          {session.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 tabular-nums">
                          {session.date} · {session.time} · {session.mode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSessionRsvp(session.id)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          isAttending
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isAttending ? 'Attending' : 'RSVP'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Study Progress Overview */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Study Progress Overview
                  </h2>
                </div>
                <Link
                  to="/progress"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
                >
                  Full tracker →
                </Link>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2 mb-4">
                {weeklyActivity.map((day) => {
                  const heightPercent = Math.max(12, Math.round((day.hours / maxDayHours) * 100));
                  return (
                    <div key={day.day} className="flex flex-col items-center h-full justify-end gap-1.5">
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                        {day.hours}h
                      </span>
                      <div className="w-full max-w-[26px] bg-slate-100 rounded-md h-20 flex items-end overflow-hidden">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className="w-full bg-indigo-600 rounded-md transition-all"
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-600">{day.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="tabular-nums">
                Goals completed:{' '}
                <strong className="text-slate-900">
                  {completedGoalsCount} / {goals.length}
                </strong>
              </span>
              <Link
                to="/progress"
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Log study session
              </Link>
            </div>
          </div>
        </section>

        {/* Recent Group Activities & Recently Shared Resources */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Group Activity */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Recent Group Activity
                </h2>
              </div>
            </div>

            {recentMessages.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Join a study group to follow discussions and peer Q&A.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentMessages.map((msg) => (
                  <Link
                    key={msg.id}
                    to={`/groups/${msg.groupId}`}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3 group"
                  >
                    <Avatar src={msg.authorAvatar} name={msg.authorName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 truncate group-hover:text-indigo-600">
                          {msg.authorName}
                        </p>
                        <span className="text-[11px] text-slate-400 shrink-0">{msg.tag}</span>
                      </div>
                      <p className="text-xs text-indigo-600 truncate mt-0.5">{msg.groupName}</p>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                        {msg.content}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recently Shared Resources */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-indigo-600" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Recently Shared Resources
                </h2>
              </div>
              <Link
                to="/resources"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
              >
                All resources →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentResources.map((res) => (
                <div
                  key={res.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setPreviewResource(res)}
                      className="text-left text-sm font-medium text-slate-900 hover:text-indigo-600 truncate block w-full"
                    >
                      {res.title}
                    </button>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {res.subject} · {res.fileType} · {res.uploaderName}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewResource(res)}
                      aria-label={`Preview ${res.title}`}
                      className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadResource(res)}
                      aria-label={`Download ${res.title}`}
                      className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recommended Study Groups */}
        {recommendedGroups.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Recommended for your semester
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Study circles matching your academic profile that you have not joined yet
                </p>
              </div>
              <Link
                to="/explore"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
              >
                Explore all →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {recommendedGroups.map((group) => (
                <div
                  key={group.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5">
                      {group.subject} · {group.semester}
                    </p>
                    <h3 className="font-display text-base font-semibold text-slate-900 leading-snug mb-2">
                      {group.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {group.members.length}/{group.maxMembers} members
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/groups/${group.id}`}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => joinGroup(group.id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Join Group
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <ResourcePreviewModal
        resource={previewResource}
        isFavourite={previewResource ? favouriteResourceIds.includes(previewResource.id) : false}
        onClose={() => setPreviewResource(null)}
        onDownload={downloadResource}
        onToggleFavourite={toggleFavouriteResource}
      />
    </AppLayout>
  );
};
