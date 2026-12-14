import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Globe, Lock, Plus, Search, Users, X } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { COURSE_OPTIONS, SEMESTER_OPTIONS, SUBJECT_OPTIONS } from '../data/mockData';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

type PrivacyFilter = 'All' | 'Public' | 'Private';
type SortOption = 'popular' | 'recent';

export const ExploreGroupsPage: React.FC = () => {
  useDocumentTitle('Explore Study Groups');
  const navigate = useNavigate();
  const {
    isAuthenticated,
    groups,
    joinedGroupIds,
    joinGroup,
    loginAsDemo,
  } = useStudyCircle();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [privacyFilter, setPrivacyFilter] = useState<PrivacyFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [pendingJoinGroupId, setPendingJoinGroupId] = useState<string | null>(null);

  const uniqueSubjects = useMemo(() => {
    const set = new Set([...SUBJECT_OPTIONS, ...groups.map((g) => g.subject)]);
    return Array.from(set);
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return groups
      .filter((group) => {
        if (
          query &&
          !group.name.toLowerCase().includes(query) &&
          !group.subject.toLowerCase().includes(query) &&
          !group.description.toLowerCase().includes(query) &&
          !group.creatorName.toLowerCase().includes(query)
        ) {
          return false;
        }
        if (subjectFilter !== 'All' && group.subject !== subjectFilter) return false;
        if (semesterFilter !== 'All' && group.semester !== semesterFilter) return false;
        if (courseFilter !== 'All' && group.course !== courseFilter) return false;
        if (privacyFilter !== 'All' && group.privacy !== privacyFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') {
          return b.members.length - a.members.length;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [groups, searchQuery, subjectFilter, semesterFilter, courseFilter, privacyFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    subjectFilter !== 'All' ||
    semesterFilter !== 'All' ||
    courseFilter !== 'All' ||
    privacyFilter !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSubjectFilter('All');
    setSemesterFilter('All');
    setCourseFilter('All');
    setPrivacyFilter('All');
  };

  const handleJoinClick = (groupId: string) => {
    if (!isAuthenticated) {
      setPendingJoinGroupId(groupId);
      return;
    }
    const ok = joinGroup(groupId);
    if (ok) {
      navigate(`/groups/${groupId}`);
    }
  };

  const handleDemoAuthAndJoin = () => {
    loginAsDemo();
    if (pendingJoinGroupId) {
      joinGroup(pendingJoinGroupId);
      const id = pendingJoinGroupId;
      setPendingJoinGroupId(null);
      navigate(`/groups/${id}`);
    }
  };

  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Explore Study Groups
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Find active peer circles filtered by subject, degree course, semester, and privacy.
          </p>
        </div>
        <Link
          to={isAuthenticated ? '/groups/create' : '/login'}
          state={!isAuthenticated ? { from: '/groups/create' } : undefined}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Study Group</span>
        </Link>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by group name, subject, or creator..."
              aria-label="Search study groups"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
            />
          </div>

          {/* Subject Filter */}
          <div className="md:col-span-3">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Subjects</option>
              {uniqueSubjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>

          {/* Semester Filter */}
          <div className="md:col-span-2">
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              aria-label="Filter by semester"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Semesters</option>
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
          </div>

          {/* Course Filter */}
          <div className="md:col-span-2">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All Courses</option>
              {COURSE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Privacy Filter */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg" role="group" aria-label="Privacy filter">
              {(['All', 'Public', 'Private'] as PrivacyFilter[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPrivacyFilter(option)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    privacyFilter === option
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 px-2 py-1"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <span className="text-xs text-slate-500 tabular-nums">
              Showing <strong className="text-slate-900">{filteredGroups.length}</strong> of{' '}
              {groups.length} groups
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-groups" className="text-xs text-slate-500 whitespace-nowrap">
                Sort by
              </label>
              <select
                id="sort-groups"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="popular">Most Popular</option>
                <option value="recent">Recently Created</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredGroups.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No study groups match these filters"
          description="Try broadening your search terms or clearing subject, course, and semester filters — or start a new study circle for this topic."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredGroups.map((group) => {
            const isJoined = isAuthenticated && joinedGroupIds.includes(group.id);
            const isFull = group.members.length >= group.maxMembers;

            return (
              <article
                key={group.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-indigo-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <span className="truncate font-medium text-indigo-600">{group.subject}</span>
                    <span className="inline-flex items-center gap-1 shrink-0 font-medium text-slate-700">
                      {group.privacy === 'Private' ? (
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                      ) : (
                        <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      {group.privacy}
                    </span>
                  </div>

                  <Link
                    to={`/groups/${group.id}`}
                    className="font-display text-lg font-semibold text-slate-900 hover:text-indigo-600 transition-colors leading-snug block mb-2"
                  >
                    {group.name}
                  </Link>

                  <p className="text-xs text-slate-500 mb-3">
                    {group.course} · {group.semester}
                  </p>

                  <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-4">
                    {group.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">Created by {group.creatorName}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums shrink-0 font-medium text-slate-700">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {group.members.length}/{group.maxMembers}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/groups/${group.id}`}
                      className="flex-1 text-center px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      View Details
                    </Link>

                    {isJoined ? (
                      <Link
                        to={`/groups/${group.id}`}
                        className="flex-1 text-center px-3 py-2 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Joined · Open
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={isFull}
                        onClick={() => handleJoinClick(group.id)}
                        className="flex-1 px-3 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                      >
                        {isFull ? 'Group Full' : 'Join Group'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sign-in Prompt Modal if visitor clicks Join while logged out */}
      {pendingJoinGroupId && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Sign in to join this study group
              </h2>
              <button
                type="button"
                onClick={() => setPendingJoinGroupId(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              Sign in or continue with our demo student account so your joined groups, discussions, and progress stay saved in your workspace.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleDemoAuthAndJoin}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Continue as Demo Student & Join
              </button>
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  state={{ from: `/groups/${pendingJoinGroupId}` }}
                  className="flex-1 text-center py-2 px-3 border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-lg"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center py-2 px-3 border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium rounded-lg"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isAuthenticated) {
    return <AppLayout breadcrumb="Explore Study Groups">{content}</AppLayout>;
  }

  return (
    <MarketingLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">{content}</div>
    </MarketingLayout>
  );
};
