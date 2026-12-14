import React from 'react';
import { Download, Heart, X, FileText } from 'lucide-react';
import { AcademicResource } from '../types/studyCircle';

interface ResourcePreviewModalProps {
  resource: AcademicResource | null;
  isFavourite: boolean;
  onClose: () => void;
  onDownload: (resource: AcademicResource) => void;
  onToggleFavourite: (id: string) => void;
}

export const ResourcePreviewModal: React.FC<ResourcePreviewModalProps> = ({
  resource,
  isFavourite,
  onClose,
  onDownload,
  onToggleFavourite,
}) => {
  if (!resource) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-indigo-600 mb-1">
              {resource.subject} · {resource.fileType} · {resource.fileSize}
            </p>
            <h2
              id="preview-modal-title"
              className="font-display text-lg font-semibold text-slate-900 truncate"
            >
              {resource.title}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Uploaded by {resource.uploaderName} · {resource.uploadDate}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">{resource.description}</p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
              <FileText className="w-4 h-4 text-indigo-600" />
              <span>Document Preview — {resource.fileName}</span>
            </div>
            {resource.dataUrl && resource.dataUrl.startsWith('data:image/') ? (
              <img
                src={resource.dataUrl}
                alt={resource.title}
                className="max-h-72 rounded-md border border-slate-200 object-contain mx-auto"
              />
            ) : (
              <pre className="font-mono text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                {resource.previewContent}
              </pre>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleFavourite(resource.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              isFavourite
                ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-rose-600 text-rose-600' : ''}`} />
            <span>{isFavourite ? 'Saved' : 'Save Favourite'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onDownload(resource)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
