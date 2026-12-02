import { X, Download, ExternalLink } from 'lucide-react';
import { getModuleFileUrl, getModuleDownloadUrl } from '../../hooks/useModules';

export default function PdfPreviewModal({ moduleItem, onClose }) {
  const fileUrl = getModuleFileUrl(moduleItem.file_url);
  const downloadUrl = getModuleDownloadUrl(moduleItem.file_url, moduleItem.title);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-5xl h-[88vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
              {moduleItem.category}
            </span>
            <h3 className="text-base font-semibold text-slate-900 truncate">
              {moduleItem.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Tab Baru
            </a>
            <a
              href={downloadUrl}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-medium text-white"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh PDF
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100">
          <iframe
            src={fileUrl}
            title={moduleItem.title}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}