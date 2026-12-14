import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { SUBJECT_OPTIONS } from '../data/mockData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const StudyProgressPage: React.FC = () => {
  useDocumentTitle('Study Progress');
  const {
    groups,
    joinedGroupIds,
    weeklyActivity,
    goals,
    activityLogs,
    addGoal,
    toggleGoal,
    deleteGoal,
    logStudySession,
  } = useStudyCircle();

  // Log session form
  const [logSubject, setLogSubject] = useState(SUBJECT_OPTIONS[0]);
  const [logHours, setLogHours] = useState(1.5);
  const [logGroupName, setLogGroupName] = useState(
    groups.find((g) => joinedGroupIds.includes(g.id))?.name || 'Independent Revision'
  );
  const [logNotes, setLogNotes] = useState('');

  // Add goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalSubject, setGoalSubject] = useState(SUBJECT_OPTIONS[0]);
  const [goalTargetHours, setGoalTargetHours] = useState(8);
  const [goalDueDate, setGoalDueDate] = useState('2026-12-22');

  const totalWeeklyHours = useMemo(
    () => weeklyActivity.reduce((sum, d) => sum + d.hours, 0),
    [weeklyActivity]
  );
  const totalSessionsCompleted = useMemo(
    () => weeklyActivity.reduce((sum, d) => sum + d.sessions, 0),
    [weeklyActivity]
  );
  const completedGoalsCount = useMemo(() => goals.filter((g) => g.completed).length, [goals]);
  const maxHours = Math.max(...weeklyActivity.map((d) => d.hours), 4);

  // Subject breakdown from activity logs
  const subjectBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    activityLogs.forEach((log) => {
      map[log.subject] = (map[log.subject] || 0) + log.hours;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, [, h]) => s + h, 0) || 1;
    return entries.map(([subject, hours]) => ({
      subject,
      hours,
      percent: Math.round((hours / total) * 100),
    }));
  }, [activityLogs]);

  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (logHours <= 0) return;
    logStudySession(logHours, logSubject, logGroupName, logNotes);
    setLogNotes('');
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal(goalTitle, goalSubject, goalTargetHours, goalDueDate);
    setGoalTitle('');
  };

  return (
    <AppLayout breadcrumb="Study Progress">
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Study Progress & Goals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Monitor weekly study consistency, group participation, and semester learning targets.
          </p>
        </div>

        {/* Metrics Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Weekly Study Hours</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {totalWeeklyHours.toFixed(1)} hrs
            </p>
            <p className="text-xs text-slate-500 mt-1">Target: 18.0 hrs / week</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Sessions Completed</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {totalSessionsCompleted}
            </p>
            <p className="text-xs text-slate-500 mt-1">Across 7 active days</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Group Participation</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {joinedGroupIds.length} circles
            </p>
            <p className="text-xs text-slate-500 mt-1">Active peer collaborations</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs font-medium text-slate-500">Learning Goals</p>
            <p className="font-display text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {completedGoalsCount} / {goals.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">Completed milestones</p>
          </div>
        </section>

        {/* Weekly Activity Chart + Log Study Session Form */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Weekly Activity Bar Visualization */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Weekly Activity Visualization
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daily focused study hours and completed sessions
                  </p>
                </div>
                <span className="font-mono text-xs font-medium text-indigo-600 tabular-nums">
                  {totalWeeklyHours.toFixed(1)} hrs total
                </span>
              </div>

              <div className="grid grid-cols-7 gap-3 items-end h-56 pt-4 pb-2">
                {weeklyActivity.map((day) => {
                  const pct = Math.max(8, Math.round((day.hours / maxHours) * 100));
                  return (
                    <div
                      key={day.day}
                      className="flex flex-col items-center h-full justify-end gap-2 group"
                    >
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        {day.hours.toFixed(1)}h
                      </span>
                      <div className="w-full max-w-[38px] bg-slate-100 rounded-lg h-36 flex items-end overflow-hidden border border-slate-200/70">
                        <div
                          style={{ height: `${pct}%` }}
                          className="w-full bg-indigo-600 group-hover:bg-indigo-700 rounded-t-md transition-all"
                          title={`${day.day}: ${day.hours}h (${day.sessions} sessions)`}
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold text-slate-800">{day.day}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {day.sessions} {day.sessions === 1 ? 'ses' : 'ses'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Subject Distribution */}
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Subject Time Distribution
              </h3>
              <div className="space-y-2.5">
                {subjectBreakdown.map((item) => (
                  <div key={item.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.subject}</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {item.hours.toFixed(1)} hrs ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${item.percent}%` }}
                        className="h-full bg-indigo-600 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Log Study Session Form */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
              Log Study Session
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Record a study block to update your weekly chart and subject goals immediately.
            </p>

            <form onSubmit={handleLogSession} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                <select
                  value={logSubject}
                  onChange={(e) => setLogSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {SUBJECT_OPTIONS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Study group or context
                </label>
                <select
                  value={logGroupName}
                  onChange={(e) => setLogGroupName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="Independent Revision">Independent Revision</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Duration (hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="12"
                  value={logHours}
                  onChange={(e) => setLogHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Topics covered
                </label>
                <textarea
                  rows={3}
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  placeholder="e.g. Solved 5 shortest path exercises and reviewed lecture 11..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Log Study Activity
              </button>
            </form>
          </div>
        </section>

        {/* Learning Goals & Recent Activity Logs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Learning Goals */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">Learning Goals</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track weekly milestones across your semester subjects
              </p>
            </div>

            <form onSubmit={handleAddGoal} className="space-y-3 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a new learning goal..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={goalSubject}
                  onChange={(e) => setGoalSubject(e.target.value)}
                  className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                >
                  {SUBJECT_OPTIONS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={goalTargetHours}
                  onChange={(e) => setGoalTargetHours(Number(e.target.value))}
                  aria-label="Target hours"
                  className="px-2.5 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg"
                />
                <input
                  type="date"
                  value={goalDueDate}
                  onChange={(e) => setGoalDueDate(e.target.value)}
                  className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </form>

            <div className="divide-y divide-slate-100">
              {goals.map((goal) => {
                const pct = Math.min(100, Math.round((goal.completedHours / Math.max(1, goal.targetHours)) * 100));
                return (
                  <div key={goal.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleGoal(goal.id)}
                        className="flex items-start gap-3 text-left group"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            goal.completed
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'bg-white border-slate-300 group-hover:border-indigo-500'
                          }`}
                        >
                          {goal.completed && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              goal.completed ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {goal.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {goal.subject} · Due {goal.dueDate}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteGoal(goal.id)}
                        aria-label="Delete goal"
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pl-8 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>
                          {goal.completedHours.toFixed(1)} / {goal.targetHours} hrs
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full ${
                            goal.completed ? 'bg-emerald-600' : 'bg-indigo-600'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Study Activity Log */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
              Recent Study Log
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              History of completed study blocks and group reviews
            </p>

            <div className="divide-y divide-slate-100">
              {activityLogs.map((log) => (
                <div key={log.id} className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{log.subject}</p>
                      <p className="text-xs text-indigo-600 truncate mt-0.5">{log.groupName}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{log.notes}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {log.hours.toFixed(1)} hrs
                    </p>
                    <p className="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">
                      {log.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};
