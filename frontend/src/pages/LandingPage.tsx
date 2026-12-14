import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  FolderKanban,
  Lock,
  Globe,
  MessageSquare,
  TrendingUp,
  Users,
} from 'lucide-react';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { AVATAR_PATHS, HERO_IMAGE_PATH } from '../data/mockData';
import { Avatar } from '../components/Avatar';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Find your academic circle',
    description:
      'Filter study groups by subject, degree course, and current semester to connect with peers preparing for the exact same syllabus and exam dates.',
  },
  {
    number: '02.',
    title: 'Collaborate and share notes',
    description:
      'Discuss tricky problem sets in structured threads, upload concise PDFs or lab guides, and schedule focused peer revision sessions.',
  },
  {
    number: '03.',
    title: 'Track weekly consistency',
    description:
      'Log study hours by subject, maintain exam preparation goals, and keep every shared resource bookmarked in one clean workspace.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Sharma',
    role: 'B.Tech CSE · Semester 5, NIT',
    avatar: AVATAR_PATHS.ananya,
    quote:
      'Before StudyCircle, our semester notes were scattered across five messaging apps. Moving our DSA group here gave everyone one searchable place for DP sheets and weekly mock reviews.',
  },
  {
    name: 'Rohan Verma',
    role: 'B.Tech CSE · Semester 4, PES University',
    avatar: AVATAR_PATHS.rohan,
    quote:
      'Hosting our DBMS normalization lab circle kept fourteen students on track through midterms. Having discussions right beside our SQL schema guides saved hours every week.',
  },
  {
    name: 'Mei-Ling Chen',
    role: 'B.Tech CSE · Semester 5, DTU',
    avatar: AVATAR_PATHS.meiling,
    quote:
      'Logging my Operating Systems study blocks alongside our group sessions made exam prep predictable instead of last-minute cramming.',
  },
];

export const LandingPage: React.FC = () => {
  useDocumentTitle('Collaborative Learning Platform');
  const { groups, isAuthenticated, justLoggedOut, clearLoggedOutFlag } = useStudyCircle();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    if (justLoggedOut) {
      clearLoggedOutFlag();
    }
  }, [justLoggedOut, clearLoggedOutFlag]);

  const previewGroups = groups.slice(0, 3);

  return (
    <MarketingLayout>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 lg:pt-16 lg:pb-14">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <p className="text-sm font-medium text-indigo-600 mb-3">
            Collaborative learning for college students
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
            Learn Together. Grow Together.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            StudyCircle brings students in the same course and semester together to form focused study groups, exchange verified class notes, discuss tough assignments, and build steady weekly study habits.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Find Your Study Circle</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={isAuthenticated ? '/groups/create' : '/signup'}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Create a Study Group</span>
            </Link>
          </div>
        </div>

        <div className="mt-10 max-w-5xl mx-auto">
          <div className="aspect-[16/9] max-h-[460px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="College students collaborating around a study table in a sunlit university library"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-white to-slate-100 flex flex-col items-center justify-center p-8 text-center">
                <BookOpen className="w-10 h-10 text-indigo-600 mb-3" />
                <p className="font-display font-semibold text-slate-900">
                  StudyCircle Collaborative Workspace
                </p>
                <p className="text-sm text-slate-600 mt-1 max-w-xs">
                  Focused academic groups, shared course notes, and peer sessions.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Proof Strip below Hero Split */}
        <div className="mt-12 bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5 sm:p-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">14,200+</p>
            <p className="text-xs text-slate-600 mt-1">Active college students across 40+ campuses</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">480+</p>
            <p className="text-xs text-slate-600 mt-1">Subject and semester study circles</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">9,600+</p>
            <p className="text-xs text-slate-600 mt-1">Peer-reviewed notes and past papers</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">6.4 hrs</p>
            <p className="text-xs text-slate-600 mt-1">Average weekly peer study per member</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-200/80">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-indigo-600 mb-2">How it works</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            From solo revision to structured peer accountability in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-sm font-semibold text-indigo-600 mb-3">{step.number}</p>
                <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features — Asymmetric Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-200/80">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-indigo-600 mb-2">Key capabilities</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Everything a student cohort needs without noisy social feeds
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                Course & Semester-Matched Study Groups
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                Search public circles or start a private cohort with member caps and clear study rules. Every group connects students studying identical subjects—from Data Structures in Semester 5 to Machine Learning in Semester 7.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-500">
              <span>Subject filtering</span>
              <span aria-hidden="true">·</span>
              <span>Public & private visibility</span>
              <span aria-hidden="true">·</span>
              <span>Member capacity controls</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Focused Group Discussions
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tag posts as Questions, Notes, or Exam Prep so important clarifications stay easy to revisit before midterms and finals.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <FolderKanban className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Shared Academic Resource Library
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Upload lecture PDFs, cheat sheets, slides, and past exam papers. Preview contents inline, download copies, and bookmark favourites.
            </p>
          </div>

          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                Study Session Scheduling & Weekly Progress Tracking
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                RSVP to upcoming group revision calls, log completed study blocks, and track weekly hours against concrete subject-level learning goals.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-500">
              <span>Weekly activity breakdown</span>
              <span aria-hidden="true">·</span>
              <span>Goal completion tracking</span>
              <span aria-hidden="true">·</span>
              <span>Session RSVP calendar</span>
            </div>
          </div>
        </div>
      </section>

      {/* Study Group Preview Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-indigo-600 mb-2">Active study circles</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Explore live groups across semesters
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
          >
            <span>Browse all {groups.length} groups</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previewGroups.map((group) => (
            <div
              key={group.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-indigo-300 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
                  <span className="truncate">{group.subject}</span>
                  <span className="inline-flex items-center gap-1 shrink-0 font-medium text-slate-700">
                    {group.privacy === 'Private' ? (
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-indigo-600" />
                    )}
                    {group.privacy}
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug mb-2">
                  {group.name}
                </h3>

                <p className="text-xs text-slate-500 mb-3">
                  {group.course} · {group.semester}
                </p>

                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                  {group.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-600 tabular-nums">
                  <span className="font-medium text-slate-900">{group.members.length}</span> /{' '}
                  {group.maxMembers} members
                </div>
                <Link
                  to={`/groups/${group.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0"
                >
                  View Group →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* About & Testimonials */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-200/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-indigo-600 mb-2">About StudyCircle</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Built around how university students actually study
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-3 text-base text-slate-600 leading-relaxed">
            <p>
              Preparing for university exams is rarely effective in isolation, yet general chat apps bury past papers and key explanations under hundreds of off-topic messages.
            </p>
            <p>
              StudyCircle gives every subject cohort a clean academic workspace—combining peer discussions, structured study resources, session schedules, and personal progress logs in one dependable hub.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <p className="text-sm text-slate-700 leading-relaxed mb-6">“{item.quote}”</p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <Avatar src={item.avatar} name={item.name} size="md" />
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 truncate">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Conversion Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-indigo-600 rounded-2xl px-6 py-10 sm:px-10 sm:py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to study with peers in your semester?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-indigo-100 leading-relaxed">
              Join an active subject group today or start a new study circle for your upcoming coursework and exams.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-white text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>Find Your Study Circle</span>
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/signup'}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white border border-indigo-400 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}</span>
            </Link>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
};
