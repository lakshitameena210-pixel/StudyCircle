import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Lock, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { COURSE_OPTIONS, SEMESTER_OPTIONS, SUBJECT_OPTIONS } from '../data/mockData';
import { GroupPrivacy } from '../types/studyCircle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const CreateGroupPage: React.FC = () => {
  useDocumentTitle('Create Study Group');
  const navigate = useNavigate();
  const { currentUser, createGroup } = useStudyCircle();

  const [name, setName] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [customSubject, setCustomSubject] = useState('');
  const [course, setCourse] = useState(currentUser?.course || COURSE_OPTIONS[0]);
  const [semester, setSemester] = useState(currentUser?.semester || 'Semester 5');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState<string[]>([
    'Share concise explanations and cite textbook or lecture references when possible.',
    'Keep group discussions focused on coursework and exam preparation.',
  ]);
  const [newRule, setNewRule] = useState('');
  const [privacy, setPrivacy] = useState<GroupPrivacy>('Public');
  const [maxMembers, setMaxMembers] = useState(20);
  const [error, setError] = useState('');

  const handleAddRule = () => {
    if (!newRule.trim()) return;
    setRules((prev) => [...prev, newRule.trim()]);
    setNewRule('');
  };

  const handleRemoveRule = (index: number) => {
    setRules((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const resolvedSubject = subject === 'Other' ? customSubject.trim() : subject;
    if (name.trim().length < 4) {
      setError('Group name should be at least 4 characters long.');
      return;
    }
    if (!resolvedSubject) {
      setError('Please specify a subject for this study group.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please write a short description (at least 15 characters) so peers know what to expect.');
      return;
    }
    if (maxMembers < 2 || maxMembers > 100) {
      setError('Maximum member limit must be between 2 and 100.');
      return;
    }

    const created = createGroup({
      name,
      subject: resolvedSubject,
      course,
      semester,
      description,
      rules,
      privacy,
      maxMembers,
    });

    navigate(`/groups/${created.id}`);
  };

  return (
    <AppLayout breadcrumb="Create Study Group">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Create a Study Group
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Launch a subject-focused peer group. You will automatically join as the group creator.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          noValidate
        >
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="group-name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Group name
            </label>
            <input
              id="group-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Compiler Design — Midterm & Lab Revision"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="group-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Subject
              </label>
              <select
                id="group-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {SUBJECT_OPTIONS.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
                <option value="Other">Other Subject...</option>
              </select>
            </div>

            <div>
              <label htmlFor="group-course" className="block text-sm font-medium text-slate-700 mb-1.5">
                Course
              </label>
              <select
                id="group-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {COURSE_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="group-semester" className="block text-sm font-medium text-slate-700 mb-1.5">
                Semester
              </label>
              <select
                id="group-semester"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                {SEMESTER_OPTIONS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {subject === 'Other' && (
            <div>
              <label htmlFor="custom-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                Custom subject name
              </label>
              <input
                id="custom-subject"
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="e.g. Theory of Computation"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          )}

          <div>
            <label htmlFor="group-description" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="group-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline key syllabus units, weekly study schedule, and what members will collaborate on..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              required
            />
          </div>

          {/* Group Rules */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Group rules
            </label>
            <div className="space-y-2 mb-3">
              {rules.map((rule, index) => (
                <div
                  key={`${rule}-${index}`}
                  className="flex items-center justify-between gap-3 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700"
                >
                  <span className="flex-1">
                    <span className="font-mono text-xs text-slate-400 mr-2">0{index + 1}.</span>
                    {rule}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(index)}
                    aria-label="Remove rule"
                    className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddRule();
                  }
                }}
                placeholder="Add another group guideline..."
                className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <button
                type="button"
                onClick={handleAddRule}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Rule</span>
              </button>
            </div>
          </div>

          {/* Privacy & Member Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2">
            <div className="sm:col-span-8">
              <span className="block text-sm font-medium text-slate-700 mb-2">
                Group visibility
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPrivacy('Public')}
                  className={`p-3.5 rounded-xl border text-left transition-colors ${
                    privacy === 'Public'
                      ? 'border-indigo-600 bg-indigo-50/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                    <Globe className="w-4 h-4 text-indigo-600" />
                    <span>Public Group</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Visible to all students in Explore Groups. Anyone can join directly.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPrivacy('Private')}
                  className={`p-3.5 rounded-xl border text-left transition-colors ${
                    privacy === 'Private'
                      ? 'border-indigo-600 bg-indigo-50/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                    <Lock className="w-4 h-4 text-amber-600" />
                    <span>Private Group</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Listed as private for tight-knit cohorts and focused project teams.
                  </p>
                </button>
              </div>
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="max-members" className="block text-sm font-medium text-slate-700 mb-2">
                Maximum member limit
              </label>
              <input
                id="max-members"
                type="number"
                min={2}
                max={100}
                value={maxMembers}
                onChange={(e) => setMaxMembers(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
              <p className="text-xs text-slate-500 mt-1.5">Recommended: 10–30 students</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Create Study Group
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
};
