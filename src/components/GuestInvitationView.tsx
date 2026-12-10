import { useCallback, useEffect, useState } from 'react';
import { Heart, Loader2, Lock, Sparkles } from 'lucide-react';
import { fetchGuestInvitationLite, submitGuestWishLite } from '../services/guestInviteReader';
import type { StudioState, ToastMessage } from '../types/studio';
import { getDefaultState, sanitizeLoadedState, STORAGE_KEY } from '../utils/studioLogic';
import { ToastStack } from './Modals';
import { WeddingCardStage } from './WeddingCardStage';

interface GuestInvitationViewProps {
  inviteSlug: string | null;
  localReviewMode: boolean;
  guestParam: string;
}

const noop = () => {};

export default function GuestInvitationView({
  inviteSlug,
  localReviewMode,
  guestParam,
}: GuestInvitationViewProps) {
  const [state, setState] = useState<StudioState | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setNotFound(false);
      setIsPrivate(false);
      setErrorMsg('');

      if (localReviewMode) {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          const loaded = raw ? sanitizeLoadedState(JSON.parse(raw)) : getDefaultState();
          if (active) {
            setState(loaded);
            setEnvelopeOpen(!loaded.sections.envelope);
            setLoading(false);
          }
        } catch {
          const fallback = getDefaultState();
          if (active) {
            setState(fallback);
            setEnvelopeOpen(!fallback.sections.envelope);
            setLoading(false);
          }
        }
        return;
      }

      if (!inviteSlug) {
        if (active) {
          setNotFound(true);
          setLoading(false);
        }
        return;
      }

      try {
        const record = await fetchGuestInvitationLite(inviteSlug);
        if (!active) return;
        if (!record) {
          setNotFound(true);
        } else {
          setState(record.state);
          setEnvelopeOpen(!record.state.sections.envelope);
          document.title = `Thiệp cưới ${record.state.couple.groomShort} & ${record.state.couple.brideShort}`;
        }
      } catch (err) {
        if (active) {
          if (err instanceof Error && err.message === 'INVITE_PRIVATE') {
            setIsPrivate(true);
          } else {
            setErrorMsg('Không thể tải thiệp cưới lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.');
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [inviteSlug, localReviewMode]);

  const handleGuestSubmitWish = useCallback(
    async (name: string, msg: string, side?: string, attend?: string) => {
      const cleanSide = side || 'khách nhà trai';
      const cleanAttend = attend || 'Hân hạnh tham dự';

      if (localReviewMode || !inviteSlug) {
        setState((prev) =>
          prev
            ? {
                ...prev,
                rsvp: {
                  ...prev.rsvp,
                  wishes: [
                    {
                      id: `local-${Date.now()}`,
                      name,
                      side: cleanSide,
                      attend: cleanAttend,
                      msg,
                    },
                    ...prev.rsvp.wishes,
                  ],
                },
              }
            : prev,
        );
        showToast('Đã ghi nhận hồi âm & lời chúc (chế độ xem thử)!');
        return;
      }

      try {
        const saved = await submitGuestWishLite(inviteSlug, {
          name,
          side: cleanSide,
          attend: cleanAttend,
          msg,
        });
        setState((prev) =>
          prev
            ? {
                ...prev,
                rsvp: {
                  ...prev.rsvp,
                  wishes: [saved, ...prev.rsvp.wishes],
                },
              }
            : prev,
        );
        showToast('Cảm ơn bạn đã gửi hồi âm & lời chúc!');
      } catch {
        showToast('Chưa thể gửi lời chúc lúc này, vui lòng thử lại.');
      }
    },
    [inviteSlug, localReviewMode, showToast],
  );

  if (loading) {
    return (
      <div
        className="min-h-[100dvh] w-full de-velvet-surface flex flex-col items-center justify-center p-6 text-[#f8f1e8]"
        data-testid="guest-loading"
      >
        <Loader2 className="w-7 h-7 animate-spin text-[#e7c7b5] mb-3" aria-hidden="true" />
        <p className="text-sm italic tracking-wide opacity-85" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          Đang mở thiệp cưới...
        </p>
      </div>
    );
  }

  if (isPrivate) {
    return (
      <div
        className="min-h-[100dvh] w-full de-velvet-surface flex flex-col items-center justify-center p-6 text-center text-[#f8f1e8]"
        data-testid="guest-private"
      >
        <div className="max-w-sm w-full bg-[#f9f5ee]/10 border border-[#f5e7da]/20 backdrop-blur-sm p-6 rounded-2xl space-y-4">
          <Lock className="w-8 h-8 text-[#e4b8a5] mx-auto" aria-hidden="true" />
          <h1
            className="text-2xl text-[#fdf9f4]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Thiệp này đang ở chế độ riêng tư
          </h1>
          <p className="text-xs text-[#f5e7da]/75 leading-relaxed">
            Chủ nhân thiệp tạm tắt quyền xem công khai cho đường dẫn này. Hãy nhắn cô dâu chú rể bật chế độ Công khai (Public) nhé.
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f9f5ee] text-[#591623] text-xs font-semibold hover:bg-white transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tạo thiệp tại MQ Studio</span>
          </a>
        </div>
      </div>
    );
  }

  if (notFound || errorMsg || !state) {
    return (
      <div
        className="min-h-[100dvh] w-full de-velvet-surface flex flex-col items-center justify-center p-6 text-center text-[#f8f1e8]"
        data-testid="guest-not-found"
      >
        <div className="max-w-sm w-full bg-[#f9f5ee]/10 border border-[#f5e7da]/20 backdrop-blur-sm p-6 rounded-2xl space-y-4">
          <Heart className="w-8 h-8 text-[#e4b8a5] mx-auto" aria-hidden="true" />
          <h1
            className="text-2xl text-[#fdf9f4]"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            {errorMsg ? 'Chưa thể tải thiệp cưới' : 'Không tìm thấy thiệp cưới'}
          </h1>
          <p className="text-xs text-[#f5e7da]/75 leading-relaxed">
            {errorMsg ||
              'Đường dẫn thiệp có thể chưa được xuất bản hoặc đã thay đổi. Hãy kiểm tra lại đường link được gửi nhé.'}
          </p>
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f9f5ee] text-[#591623] text-xs font-semibold hover:bg-white transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tạo thiệp tại MQ Studio</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#24060d]" data-testid="guest-invitation-view">
      <WeddingCardStage
        state={state}
        editMode={false}
        deviceMode="mobile"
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
        onSubmitWish={handleGuestSubmitWish}
        onNotify={showToast}
        visibleOnMobile={true}
        standaloneGuest={true}
        guestNameOverride={guestParam || state.couple.previewGuest}
      />
      <ToastStack toasts={toasts} />
    </div>
  );
}
