import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, FolderOpen, Heart, Search, Upload, X } from 'lucide-react';
import { AppLayout } from '../layouts/AppLayout';
import { MarketingLayout } from '../layouts/MarketingLayout';
import { useStudyCircle } from '../context/StudyCircleContext';
import { COURSE_OPTIONS, SEMESTER_OPTIONS, SUBJECT_OPTIONS } from '../data/mockData';
import { EmptyState } from '../components/EmptyState';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { AcademicResource, ResourceFileType } from '../types/studyCircle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ResourcesPage: React.FC = () => {
  useDocumentTitle('Academic Resource Library');
  const {
    isAuthenticated,
    currentUser,
    resources,
    favouriteResourceIds,
    groups,
    joinedGroupIds,
    uploadResource,
    toggleFavouriteResource,
    downloadResource,
    loginAsDemo,
  } = useStudyCircle();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState<'All' | ResourceFileType>('All');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [previewResource, setPreviewResource] = useState<AcademicResource | null>(null);

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [course, setCourse] = useState(currentUser?.course || COURSE_OPTIONS[0]);
  const [semester, setSemester] = useState(currentUser?.semester || 'Semester 5');
  const [fileType, setFileType] = useState<ResourceFileType>('Notes');
  const [groupId, setGroupId] = useState(joinedGroupIds[0] || '');
  const [description, setDescription] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [previewContent, setPreviewContent] = useState('');
  const [dataUrl, setDataUrl] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');

  const uniqueSubjects = useMemo(() => {
    const set = new Set([...SUBJECT_OPTIONS, ...resources.map((r) => r.subject)]);
    return Array.from(set);
  }, [resources]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((r) => {
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.subject.toLowerCase().includes(q) &&
        !r.uploaderName.toLowerCase().includes(q) &&
        !r.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (subjectFilter !== 'All' && r.subject !== subjectFilter) return false;
      if (typeFilter !== 'All' && r.fileType !== typeFilter) return false;
      if (onlyFavourites && !favouriteResourceIds.includes(r.id)) return false;
      return true;
    });
  }, [resources, searchQuery, subjectFilter, typeFilter, onlyFavourites, favouriteResourceIds]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFileSize(kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }

    const reader = new FileReader();
    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      reader.onload = () => {
        setPreviewContent(typeof reader.result === 'string' ? reader.result.slice(0, 3000) : '');
        setDataUrl(undefined);
      };
      reader.readAsText(file);
    } else {
      reader.onload = () => {
        setDataUrl(typeof reader.result === 'string' ? reader.result : undefined);
        setPreviewContent(`Uploaded attachment: ${file.name} (${file.type || 'Binary document'})`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 3) {
      setFormError('Please provide a descriptive resource title.');
      return;
    }
    if (!isAuthenticated) {
      loginAsDemo();
    }

    const linkedGroup = groups.find((g) => g.id === groupId);
    uploadResource({
      title,
      subject,
      course,
      semester,
      fileType,
      fileName: fileName || `${title.trim().replace(/\s+/g, '_')}.txt`,
      fileSize: fileSize || '310 KB',
      description:
        description.trim() || `Study material for ${subject} (${course} · ${semester}).`,
      previewContent:
        previewContent ||
        `${title}\nSubject: ${subject}\n\n${description || 'Student-shared academic resource.'}`,
      dataUrl,
      groupId: linkedGroup?.id,
      groupName: linkedGroup?.name,
    });

    setUploadModalOpen(false);
    setTitle('');
    setDescription('');
    setFileName('');
    setFileSize('');
    setPreviewContent('');
    setDataUrl(undefined);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSubjectFilter('All');
    setTypeFilter('All');
    setOnlyFavourites(false);
  };

  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Academic Resource Library
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Browse, preview, download, and save peer-shared lecture notes, PDFs, slides, and past exam papers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUploadModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Resource</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, subject, or uploader..."
              aria-label="Search resources"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter resources by subject"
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

          <div className="md:col-span-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All' | ResourceFileType)}
              aria-label="Filter resources by file type"
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              <option value="All">All File Types</option>
              <option value="Notes">Notes</option>
              <option value="PDF">PDF</option>
              <option value="Slides">Slides</option>
              <option value="Past Paper">Past Paper</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOnlyFavourites((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                onlyFavourites
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${onlyFavourites ? 'fill-rose-600 text-rose-600' : ''}`} />
              <span>Saved Favourites ({favouriteResourceIds.length})</span>
            </button>

            {(searchQuery || subjectFilter !== 'All' || typeFilter !== 'All' || onlyFavourites) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 px-2 py-1"
              >
                Reset filters
              </button>
            )}
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            Showing <strong className="text-slate-900">{filteredResources.length}</strong> of{' '}
            {resources.length} resources
          </span>
        </div>
      </div>

      {/* Resource List */}
      {filteredResources.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={onlyFavourites ? 'No saved favourite resources' : 'No resources match your filters'}
          description={
            onlyFavourites
              ? 'Click the heart icon on any study note or PDF to bookmark it here for quick exam revision.'
              : 'Try adjusting your subject or file type filters, or upload a new resource for your peers.'
          }
          actionLabel="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filteredResources.map((res) => {
            const isFav = favouriteResourceIds.includes(res.id);
            return (
              <div
                key={res.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-indigo-600">{res.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{res.fileType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{res.fileSize}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewResource(res)}
                      className="text-left font-display text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                    >
                      {res.title}
                    </button>

                    <p className="text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {res.description}
                    </p>

                    <p className="text-xs text-slate-500 mt-2 tabular-nums">
                      Uploaded by <strong className="text-slate-700">{res.uploaderName}</strong> ·{' '}
                      {res.uploadDate} · {res.downloads} downloads
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                  <button
                    type="button"
                    onClick={() => setPreviewResource(res)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleFavouriteResource(res.id)}
                    aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
                    className={`p-2 rounded-lg border transition-colors ${
                      isFav
                        ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-rose-600'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-600' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadResource(res)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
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

      {/* Upload Resource Modal */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Upload Academic Resource
              </h2>
              <button
                type="button"
                onClick={() => setUploadModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Attach study file
                </label>
                <input
                  type="file"
                  onChange={handleFilePick}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-slate-200 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100"
                />
                {fileName && (
                  <p className="text-xs text-indigo-600 mt-1">
                    Selected: {fileName} ({fileSize})
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Resource title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Operating Systems Page Replacement Summary"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    File type
                  </label>
                  <select
                    value={fileType}
                    onChange={(e) => setFileType(e.target.value as ResourceFileType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Notes">Notes</option>
                    <option value="PDF">PDF</option>
                    <option value="Slides">Slides</option>
                    <option value="Past Paper">Past Paper</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Course</label>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {COURSE_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {SEMESTER_OPTIONS.map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Link to study group (optional)
                </label>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="">General Resource Library</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Description & key takeaways
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize the chapters, formulas, or problem sets included..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Upload Resource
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
    return <AppLayout breadcrumb="Resources">{content}</AppLayout>;
  }

  return (
    <MarketingLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">{content}</div>
    </MarketingLayout>
  );
};
