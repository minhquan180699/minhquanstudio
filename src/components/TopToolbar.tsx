import {
  Eye,
  Heart,
  Link2,
  MailOpen,
  Monitor,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { DeviceMode } from '../types/studio';

interface TopToolbarProps {
  editMode: boolean;
  onToggleEditMode: (next: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  deviceMode: DeviceMode;
  onChangeDeviceMode: (mode: DeviceMode) => void;
  zoom: number;
  onChangeZoom: (zoom: number) => void;
  onReplayEnvelope: () => void;
  onOpenReview: () => void;
  onResetLayout: () => void;
  onOpenResetModal: () => void;
  onOpenPublish: () => void;
  hasPublishedLink: boolean;
  mobileView: 'editor' | 'preview';
  onChangeMobileView: (view: 'editor' | 'preview') => void;
}

export function TopToolbar({
  editMode,
  onToggleEditMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  deviceMode,
  onChangeDeviceMode,
  zoom,
  onChangeZoom,
  onReplayEnvelope,
  onOpenReview,
  onResetLayout,
  onOpenResetModal,
  onOpenPublish,
  hasPublishedLink,
  mobileView,
  onChangeMobileView,
}: TopToolbarProps) {
  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 px-2 sm:px-3 flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 z-40">
      {/* Left: Brand + Drag Mode + Undo/Redo */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center shadow-sm">
            <Heart className="w-4 h-4 text-white fill-white" aria-hidden="true" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold text-white leading-none whitespace-nowrap">
              MQ Studio
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 whitespace-nowrap">
              Kéo thả Layer chuẩn Canva
            </p>
          </div>
        </div>

        {/* Toggle Chế độ Kéo Thả Layer */}
        <label className="hidden md:flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-2.5 py-1.5 rounded-xl cursor-pointer hover:border-rose-500/60 transition whitespace-nowrap shrink-0">
          <input
            type="checkbox"
            checked={editMode}
            onChange={(e) => onToggleEditMode(e.target.checked)}
            className="sr-only peer"
          />
          <span className="w-8 h-[18px] bg-slate-600 rounded-full peer-checked:bg-rose-600 relative transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-3.5 after:h-3.5 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-3.5" />
          <span className="text-xs font-semibold text-white">Chế độ Kéo Thả Layer</span>
        </label>

        {/* Mobile editor/preview switch */}
        <div className="flex lg:hidden items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 shrink-0">
          <button
            type="button"
            onClick={() => onChangeMobileView('editor')}
            className={`px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors ${
              mobileView === 'editor'
                ? 'bg-rose-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thiết kế</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMobileView('preview')}
            className={`px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors ${
              mobileView === 'preview'
                ? 'bg-rose-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xem thiệp</span>
          </button>
        </div>

        {/* Undo / Redo */}
        <div className="hidden md:flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Hoàn tác (Ctrl+Z)"
            aria-label="Hoàn tác"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Làm lại (Ctrl+Y)"
            aria-label="Làm lại"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Center: Device & Zoom Controls */}
      <div className="hidden lg:flex items-center gap-2 shrink-0">
        <div
          className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700"
          role="group"
          aria-label="Khung thiết bị xem trước"
        >
          <button
            type="button"
            onClick={() => onChangeDeviceMode('mobile')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              deviceMode === 'mobile'
                ? 'bg-rose-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">390px</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeDeviceMode('desktop')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              deviceMode === 'desktop'
                ? 'bg-rose-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>
        </div>

        <select
          aria-label="Tỉ lệ thu phóng khung xem trước"
          value={String(zoom)}
          onChange={(e) => onChangeZoom(Number(e.target.value))}
          className="bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono tabular-nums rounded-xl px-2.5 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <option value="0.75">75%</option>
          <option value="0.9">90%</option>
          <option value="1">100%</option>
          <option value="1.15">115%</option>
        </select>
      </div>

      {/* Right: Review Mode, Envelope, Reset & Publish Link CTA */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenReview}
          title="Xem trước toàn bộ thiệp như khách mời"
          aria-label="Xem Review"
          className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-rose-500/45 text-rose-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
          <span>Xem Review</span>
        </button>

        <button
          type="button"
          onClick={onReplayEnvelope}
          title="Xem hiệu ứng mở phong bì"
          aria-label="Xem Phong Bì"
          className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
        >
          <MailOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span className="hidden xl:inline">Xem Phong Bì</span>
        </button>

        <button
          type="button"
          onClick={onResetLayout}
          title="Đặt lại vị trí & kích thước mọi Layer"
          aria-label="Reset Bố Cục"
          className="hidden sm:inline-flex p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenResetModal}
          title="Khôi phục mặc định toàn bộ"
          aria-label="Khôi phục mặc định toàn bộ"
          className="hidden sm:inline-flex p-2 rounded-xl bg-slate-800 hover:bg-rose-900/60 border border-slate-700 text-slate-300 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onOpenPublish}
          className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg shadow-rose-950/50 flex items-center gap-1.5 whitespace-nowrap transition active:scale-95 cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="sm:hidden">Xuất Link</span>
          <span className="hidden sm:inline">
            {hasPublishedLink ? 'Quản lý Link Thiệp' : 'Xuất Link Thiệp'}
          </span>
        </button>
      </div>
    </header>
  );
}
