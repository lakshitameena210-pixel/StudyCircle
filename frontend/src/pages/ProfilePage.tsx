import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Download, Eye, Heart, Users } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { AVATAR_PATHS, COURSE_OPTIONS, SEMESTER_OPTIONS } from '../data/mockData';
import { Avatar } from '../components/Avatar';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { AcademicResource } from '../types/studyCircle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ProfilePage: React.FC = () => {
  useDocumentTitle('Student Profile');
  const {
    currentUser,
    groups,
    joinedGroupIds,
    resources,
    favouriteResourceIds,
    updateProfile,
    leaveGroup,
    downloadResource,
    toggleFavouriteResource,
  } = useStudyCircle();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [college, setCollege] = useState(currentUser?.college || '');
  const [course, setCourse] = useState(currentUser?.course || COURSE_OPTIONS[0]);
  const [semester, setSemester] = useState(currentUser?.semester || 'Semester 5');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || '');
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  if (!currentUser) return null;

  const joinedGroups = groups.filter((g) => joinedGroupIds.includes(g.id));
  const sharedResources = resources.filter((r) => r.uploaderId === currentUser.id);
  const favouriteResources = resources.filter((r) => favouriteResourceIds.includes(r.id));

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
        updateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !college.trim()) return;
    updateProfile({
      fullName: fullName.trim(),
      college: college.trim(),
      course,
      semester,
      bio: bio.trim(),
      avatarUrl,
    });
  };

  return (
    <AppLayout breadcrumb="Profile">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Profile Header & Avatar Upload */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-5">
              <Avatar src={avatarUrl} name={fullName || currentUser.fullName} size="xl" />
              <div>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  {currentUser.fullName}
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">{currentUser.email}</p>
                <p className="text-xs text-indigo-600 font-medium mt-1">
                  {currentUser.course} · {currentUser.semester} · {currentUser.college}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-2">
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                <Camera className="w-4 h-4 text-slate-500" />
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                />
              </label>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>Presets:</span>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl(AVATAR_PATHS.rohan);
                    updateProfile({ avatarUrl: AVATAR_PATHS.rohan });
                  }}
                  className="hover:text-indigo-600 underline"
                >
                  Portrait 1
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl(AVATAR_PATHS.ananya);
                    updateProfile({ avatarUrl: AVATAR_PATHS.ananya });
                  }}
                  className="hover:text-indigo-600 underline"
                >
                  Portrait 2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarUrl(AVATAR_PATHS.meiling);
                    updateProfile({ avatarUrl: AVATAR_PATHS.meiling });
                  }}
                  className="hover:text-indigo-600 underline"
                >
                  Portrait 3
                </button>
              </div>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSaveProfile} className="pt-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Academic Profile Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Full name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="prof-college" className="block text-sm font-medium text-slate-700 mb-1.5">
                  College / University
                </label>
                <input
                  id="prof-college"
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-course" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Course
                </label>
                <select
                  id="prof-course"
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
                <label htmlFor="prof-semester" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Current semester
                </label>
                <select
                  id="prof-semester"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {SEMESTER_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="block text-sm font-medium text-slate-700 mb-1.5">
                Study focus & bio
              </label>
              <textarea
                id="prof-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your current exam goals, favourite subjects, or study style..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </section>

        {/* Joined Groups & Shared Resources */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Joined Study Groups ({joinedGroups.length})
                </h2>
              </div>
              <Link to="/explore" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                Explore →
              </Link>
            </div>

            {joinedGroups.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                You have not joined any groups yet. Explore study circles to connect with peers.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {joinedGroups.map((group) => (
                  <div
                    key={group.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/groups/${group.id}`}
                        className="font-display text-sm font-semibold text-slate-900 hover:text-indigo-600 truncate block"
                      >
                        {group.name}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {group.subject} · {group.semester}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => leaveGroup(group.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 bg-white border border-slate-200 hover:border-rose-200 rounded-lg transition-colors shrink-0"
                    >
                      Leave
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                My Shared & Saved Resources
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {sharedResources.length} uploaded · {favouriteResources.length} saved favourites
              </p>
            </div>

            {sharedResources.length === 0 && favouriteResources.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                Upload notes or bookmark favourites from the Resource Library to access them here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {[...sharedResources, ...favouriteResources]
                  .filter((res, index, self) => self.findIndex((r) => r.id === res.id) === index)
                  .map((res) => {
                    const isFav = favouriteResourceIds.includes(res.id);
                    return (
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
                            {res.subject} · {res.fileType} · {res.uploadDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewResource(res)}
                            aria-label="Preview resource"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFavouriteResource(res.id)}
                            aria-label="Toggle favourite"
                            className={`p-1.5 rounded-lg ${
                              isFav ? 'text-rose-600' : 'text-slate-400 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-600' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadResource(res)}
                            aria-label="Download resource"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </section>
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
