import { Maximize2, X } from 'lucide-react';
import type { ToastMessage } from '../types/studio';

interface FullscreenPreviewModalProps {
  open: boolean;
  htmlDoc: string;
  onClose: () => void;
}

export function FullscreenPreviewModal({ open, htmlDoc, onClose }: FullscreenPreviewModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem trước toàn màn hình"
      className="fixed inset-0 bg-slate-950/95 z-50 flex flex-col"
    >
      <div className="h-12 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0">
        <span className="text-xs font-bold text-white flex items-center gap-2">
          <Maximize2 className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
          <span>Xem trước toàn màn hình (Chế độ khách mời)</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Đóng</span>
        </button>
      </div>
      <iframe
        title="Xem trước thiệp cưới MQ Studio"
        srcDoc={htmlDoc}
        className="flex-1 w-full border-0 bg-slate-950"
      />
    </div>
  );
}

interface ResetConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ResetConfirmModal({ open, onCancel, onConfirm }: ResetConfirmModalProps) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
        <h3 id="reset-modal-title" className="text-sm font-bold text-white">
          Khôi phục mặc định toàn bộ?
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Mọi thông tin, ảnh và vị trí kéo thả Layer sẽ trở về mẫu ban đầu của MQ Studio.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors"
          >
            Khôi phục
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-slate-900 border border-slate-700 text-white text-xs font-medium px-3.5 py-2 rounded-xl shadow-xl"
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
