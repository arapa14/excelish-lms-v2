import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { getModuleFileUrl, getModuleDownloadUrl } from '../../hooks/useModules';

export default function PdfPreviewModal({ moduleItem, onClose }) {
  const fileUrl = getModuleFileUrl(moduleItem.file_url);
  const downloadUrl = getModuleDownloadUrl(moduleItem.file_url, moduleItem.title);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="w-full max-w-5xl h-[88vh] bg-[#0B1324] border border-white/[0.12] rounded-2xl shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
      >
        {/* Header Viewer */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.08] bg-[#070E1D]/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-400/25 shrink-0 hidden sm:flex">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-sky-400 block">
                {moduleItem.category || 'General'}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-100 truncate">
                {moduleItem.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary !px-3 !py-1.5 !text-xs"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Tab Baru</span>
            </a>
            <a href={downloadUrl} className="btn-primary !px-3 !py-1.5 !text-xs">
              <Download className="w-3.5 h-3.5" />
              <span>Unduh</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup preview"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Iframe Container */}
        <div className="flex-1 bg-slate-900">
          <iframe src={fileUrl} title={moduleItem.title} className="w-full h-full border-0" />
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}