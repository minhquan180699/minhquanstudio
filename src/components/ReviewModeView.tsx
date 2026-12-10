import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Gauge,
  Link2,
  MailOpen,
  Monitor,
  Smartphone,
  UserRound,
} from 'lucide-react';
import type { DeviceMode, StudioState } from '../types/studio';
import { calculateMobileBudget, formatKbLabel } from '../utils/publishOptimizer';
import { WeddingCardStage } from './WeddingCardStage';

interface ReviewModeViewProps {
  state: StudioState;
  onExitReview: () => void;
  onOpenPublish: () => void;
  onSubmitWish: (name: string, msg: string, side?: string, attend?: string) => void;
  onNotify: (msg: string) => void;
}

const noop = () => {};

export function ReviewModeView({
  state,
  onExitReview,
  onOpenPublish,
  onSubmitWish,
  onNotify,
}: ReviewModeViewProps) {
  const [reviewDevice, setReviewDevice] = useState<DeviceMode>('mobile');
  const [guestPreviewName, setGuestPreviewName] = useState(state.couple.previewGuest || 'Anh Huy');
  const [envelopeOpen, setEnvelopeOpen] = useState(!state.sections.envelope);

  const budget = useMemo(() => calculateMobileBudget(state), [state]);

  return (
    <div
      className="fixed inset-0 z-40 bg-[#17090d] text-slate-100 flex flex-col overflow-hidden"
      data-testid="review-mode-view"
    >
      {/* Review Top Bar */}
      <header className="min-h-14 bg-slate-950/95 border-b border-slate-800/90 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExitReview}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quay lại chỉnh sửa</span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-300">
            <span className="font-semibold text-white">Chế độ Review khách mời</span>
            <span className="text-slate-600">·</span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums ${
                budget.within1Mb
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                  : 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
              }`}
              data-testid="review-weight-badge"
            >
              {budget.within1Mb ? (
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Gauge className="w-3 h-3" aria-hidden="true" />
              )}
              <span>
                ~{formatKbLabel(budget.estimatedTotalKb)} / 1 MB
                {budget.within1Mb ? ' · Nhẹ cho điện thoại' : ' · Sẽ tự nén khi xuất'}
              </span>
            </span>
          </div>
        </div>

        {/* Center controls: Guest Name tester + Device Switch */}
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs">
            <UserRound className="w-3.5 h-3.5 text-rose-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-400 hidden sm:inline">Kính gửi:</span>
            <input
              type="text"
              aria-label="Tên khách mời để review"
              value={guestPreviewName}
              onChange={(e) => setGuestPreviewName(e.target.value)}
              placeholder="Nhập tên khách..."
              className="bg-transparent text-white text-xs w-28 sm:w-36 outline-none placeholder:text-slate-500"
            />
          </label>

          <div
            className="hidden sm:flex items-center bg-slate-900 p-0.5 rounded-xl border border-slate-700"
            role="group"
            aria-label="Khung màn hình review"
          >
            <button
              type="button"
              onClick={() => setReviewDevice('mobile')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                reviewDevice === 'mobile'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Điện thoại</span>
            </button>
            <button
              type="button"
              onClick={() => setReviewDevice('desktop')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                reviewDevice === 'desktop'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rộng</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setEnvelopeOpen(false)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MailOpen className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            <span className="hidden sm:inline">Thử mở phong bì</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublish}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold shadow-lg inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Xuất Link Thiệp</span>
          </button>
        </div>
      </header>

      {/* Clean Interactive Review Stage (No Editor Handles) */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        <WeddingCardStage
          state={state}
          editMode={false}
          deviceMode={reviewDevice}
          zoom={1}
          selectedLayerId={null}
          envelopeOpen={envelopeOpen}
          onOpenEnvelope={() => setEnvelopeOpen(true)}
          onSelectLayer={noop}
          onUpdateLayerLive={noop}
          onStepFontSize={noop}
          onToggleNowrap={noop}
          onSetAlign={noop}
          onStepZIndex={noop}
          onToggleLock={noop}
          onHideLayer={noop}
          onResetLayer={noop}
          onDeleteCustomLayer={noop}
          onInlineTextCommit={noop}
          onSubmitWish={onSubmitWish}
          onNotify={onNotify}
          visibleOnMobile={true}
          guestNameOverride={guestPreviewName}
        />
      </div>
    </div>
  );
}
