import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  QrCode,
  Smartphone,
  UserPlus,
  X,
} from 'lucide-react';
import type { PublishResult, UserInvitationSummary } from '../services/invitationService';
import type { StudioState } from '../types/studio';
import {
  buildPublicInviteUrl,
  calculateMobileBudget,
  detectPrivateDevOrigin,
  formatKbLabel,
  isValidInviteSlug,
  normalizePublicOrigin,
  normalizeSlugInput,
  slugifyInviteName,
} from '../utils/publishOptimizer';

interface PublishLinkModalProps {
  open: boolean;
  state: StudioState;
  user: User | null;
  authReady: boolean;
  publishedResult: PublishResult | null;
  myInvitations: UserInvitationSummary[];
  isPublishing: boolean;
  togglingSlug: string | null;
  isExportingHtml: boolean;
  publishError: string;
  publicOrigin: string;
  onChangePublicOrigin: (origin: string) => void;
  onClose: () => void;
  onSignInGoogle: () => void;
  onSignOut: () => void;
  onPublish: (slug: string, isPublic: boolean) => void;
  onToggleLinkPublic: (slug: string, nextPublic: boolean) => void;
  onExportHtmlFallback: () => void;
  onOpenReviewMode: () => void;
  onNotify: (msg: string) => void;
}

export function PublishLinkModal({
  open,
  state,
  user,
  authReady,
  publishedResult,
  myInvitations,
  isPublishing,
  togglingSlug,
  isExportingHtml,
  publishError,
  publicOrigin,
  onChangePublicOrigin,
  onClose,
  onSignInGoogle,
  onSignOut,
  onPublish,
  onToggleLinkPublic,
  onExportHtmlFallback,
  onOpenReviewMode,
  onNotify,
}: PublishLinkModalProps) {
  const suggestedSlug = useMemo(
    () => slugifyInviteName(state.couple.groomShort, state.couple.brideShort),
    [state.couple.groomShort, state.couple.brideShort],
  );
  const [slug, setSlug] = useState(suggestedSlug);
  const [isPublic, setIsPublic] = useState(true);
  const [customGuest, setCustomGuest] = useState(state.couple.previewGuest || '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (open && !publishedResult?.slug) {
      setSlug(suggestedSlug);
    } else if (publishedResult?.slug) {
      setSlug(publishedResult.slug);
      setIsPublic(publishedResult.isPublic);
    }
  }, [open, publishedResult?.slug, publishedResult?.isPublic, suggestedSlug]);

  const budget = useMemo(() => calculateMobileBudget(state), [state]);
  const slugValid = isValidInviteSlug(slug);
  const activeSlug = publishedResult?.slug || slug;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const normalizedCustomOrigin = useMemo(() => normalizePublicOrigin(publicOrigin), [publicOrigin]);
  const isPrivateDevHost = useMemo(
    () => detectPrivateDevOrigin(normalizedCustomOrigin || currentOrigin),
    [normalizedCustomOrigin, currentOrigin],
  );

  const liveUrl = useMemo(
    () => buildPublicInviteUrl(activeSlug, '', normalizedCustomOrigin),
    [activeSlug, normalizedCustomOrigin],
  );
  const guestUrl = useMemo(
    () => buildPublicInviteUrl(activeSlug, customGuest, normalizedCustomOrigin),
    [activeSlug, customGuest, normalizedCustomOrigin],
  );

  if (!open) return null;

  const copyText = (text: string, key: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopiedKey(key);
          onNotify(`Đã sao chép ${label}!`);
          window.setTimeout(() => setCopiedKey(null), 2000);
        })
        .catch(() => onNotify('Không thể tự động sao chép, bạn hãy bôi đen link để copy.'));
    } else {
      onNotify('Hãy chọn và sao chép đường link.');
    }
  };

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(
    liveUrl,
  )}`;

  const budgetPct = Math.min(100, Math.round((budget.estimatedTotalKb / 1024) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-modal-title"
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      data-testid="publish-link-modal"
    >
      <div className="bg-slate-900 border border-slate-700/90 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center">
              <Globe className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div>
              <h2 id="publish-modal-title" className="text-sm font-bold text-white">
                Xuất Link Thiệp Cưới Online
              </h2>
              <p className="text-[11px] text-slate-400">
                Bật/tắt Công khai (Public) riêng từng link — siêu nhẹ dưới 1 MB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại xuất link"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* 0. Private Dev Preview Host Guidance */}
          {detectPrivateDevOrigin(currentOrigin) && (
            <div
              className={`rounded-xl border p-3 space-y-2 ${
                isPrivateDevHost
                  ? 'bg-amber-950/45 border-amber-700/70'
                  : 'bg-emerald-950/30 border-emerald-700/60'
              }`}
              data-testid="public-domain-banner"
            >
              <div className="flex items-start gap-2">
                {isPrivateDevHost ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="text-[11px] leading-relaxed">
                  {isPrivateDevHost ? (
                    <>
                      <p className="font-semibold text-amber-200">
                        Link xem trước (ais-dev / ais-pre) bị khóa bởi tài khoản Google
                      </p>
                      <p className="text-amber-200/80 mt-0.5">
                        Đường link có tiền tố <code className="font-mono text-amber-100">ais-dev-</code> hoặc <code className="font-mono text-amber-100">ais-pre-</code> là link xem thử nội bộ của AI Studio nên người dùng tài khoản khác / mở trên Safari sẽ bị chặn màn hình <em>&quot;Action required / Authenticate&quot;</em>. Hãy bấm <strong className="text-white">Publish (Deploy Cloud Run công khai)</strong> để lấy tên miền thật (không có chữ <code className="font-mono text-amber-100">ais-dev/ais-pre</code>), rồi mở web từ tên miền đó hoặc dán vào ô dưới.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold text-emerald-200">
                        Đang tạo link theo tên miền công khai của bạn
                      </p>
                      <p className="text-emerald-200/80 mt-0.5">
                        Mọi đường link thiệp được bật <strong className="text-white">Công khai</strong> dưới đây đều có thể gửi ngay cho khách mời mở trên điện thoại.
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  value={publicOrigin}
                  onChange={(e) => onChangePublicOrigin(e.target.value)}
                  placeholder="Dán tên miền đã Publish (VD: https://ten-app.run.app)"
                  aria-label="Tên miền công khai đã Publish"
                  data-testid="public-origin-input"
                  className="flex-1 bg-slate-950/90 border border-slate-700 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-100 placeholder:text-slate-500 outline-none"
                />
                {publicOrigin && (
                  <button
                    type="button"
                    onClick={() => onChangePublicOrigin('')}
                    className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 cursor-pointer shrink-0"
                  >
                    Xóa
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 1. Mobile Page Weight Meter (< 1MB target) */}
          <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-200 inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
                <span>Dung lượng trang di động ước tính</span>
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  budget.within1Mb ? 'text-emerald-400' : 'text-amber-400'
                }`}
                data-testid="publish-size-readout"
              >
                ~{formatKbLabel(budget.estimatedTotalKb)} / 1.00 MB
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  budget.within1Mb
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                    : 'bg-gradient-to-r from-amber-500 to-rose-500'
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                {budget.within1Mb ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300/90">
                      Đạt chuẩn siêu nhẹ (&lt; 1 MB) — mở mượt trên 4G/5G
                    </span>
                  </>
                ) : (
                  <>
                    <Gauge className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span className="text-amber-300/90">
                      Sẽ tự động nén ảnh WebP/JPEG gọn nhẹ dưới 1 MB khi xuất
                    </span>
                  </>
                )}
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                Data: {formatKbLabel(budget.dataPayloadKb)}
              </span>
            </div>
            {budget.hasLargeAudio && (
              <p className="text-[11px] text-amber-300/90 bg-amber-950/50 border border-amber-800/50 rounded-lg px-2.5 py-1.5">
                File MP3 tải từ máy khá nặng; khi xuất link sẽ tự chuyển sang hộp nhạc nhẹ (hoặc bạn dán link MP3 online ở tab Ảnh &amp; Nhạc).
              </p>
            )}
          </div>

          {/* 2. Account Status / Google Sign-in */}
          <div className="rounded-xl bg-slate-800/60 border border-slate-700/80 p-3 flex items-center justify-between gap-3">
            {!authReady ? (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Đang kiểm tra tài khoản...</span>
              </div>
            ) : user ? (
              <>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    {user.displayName || user.email}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-300 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white">
                    Đăng nhập Google để lưu &amp; xuất link
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Khách mời mở link công khai xem ngay không cần đăng nhập
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Đăng nhập Google</span>
                </button>
              </>
            )}
          </div>

          {/* 3. Custom Slug + Per-Link Public Toggle + Publish CTA */}
          <div className="space-y-2.5">
            <label
              htmlFor="publish-slug-input"
              className="block text-xs font-semibold text-slate-200"
            >
              Đường dẫn thiệp của bạn
            </label>
            <div className="flex items-center rounded-xl bg-slate-950 border border-slate-700 focus-within:border-rose-500 overflow-hidden">
              <span className="px-2.5 py-2 text-[11px] text-slate-500 bg-slate-900 border-r border-slate-800 shrink-0 font-mono">
                /?invite=
              </span>
              <input
                id="publish-slug-input"
                type="text"
                value={slug}
                onChange={(e) => setSlug(normalizeSlugInput(e.target.value))}
                placeholder="hoang-long-minh-anh"
                className="flex-1 bg-transparent px-2.5 py-2 text-xs font-mono text-white outline-none"
              />
            </div>
            {!slugValid && (
              <p className="text-[11px] text-rose-400">
                Đường dẫn cần từ 3–64 ký tự (chữ không dấu, số, dấu gạch ngang - hoặc _).
              </p>
            )}

            {/* Per-link Public / Private toggle */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0">
                {isPublic ? (
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100">
                    {isPublic ? 'Công khai (Public) cho link này' : 'Riêng tư (chỉ mình bạn xem)'}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {isPublic
                      ? 'Ai có đường link này đều xem thiệp & gửi lời chúc được'
                      : 'Khách mời mở link sẽ thấy thông báo thiệp đang ở chế độ riêng tư'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPublic}
                aria-label="Bật tắt chế độ công khai cho link này"
                data-testid="publish-public-toggle"
                onClick={() => setIsPublic((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  isPublic ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {publishError && (
            <div className="rounded-xl bg-rose-950/60 border border-rose-800/70 px-3 py-2 text-xs text-rose-200">
              {publishError}
            </div>
          )}

          <button
            type="button"
            disabled={isPublishing || !slugValid}
            onClick={() => (user ? onPublish(slug, isPublic) : onSignInGoogle())}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {isPublishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Đang tối ưu &lt; 1 MB và xuất bản link...</span>
              </>
            ) : !user ? (
              <>
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Đăng nhập Google &amp; Xuất Link Online</span>
              </>
            ) : (
              <>
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {publishedResult?.slug === slug
                    ? 'Cập nhật nội dung lên Link đang dùng'
                    : isPublic
                      ? 'Xuất Link Công Khai Ngay'
                      : 'Lưu Link Riêng Tư Ngay'}
                </span>
              </>
            )}
          </button>

          {/* 4. Published Share Result Box */}
          {publishedResult && (
            <div
              className={`rounded-xl border p-4 space-y-3 ${
                publishedResult.isPublic
                  ? 'bg-emerald-950/35 border-emerald-700/60'
                  : 'bg-amber-950/30 border-amber-700/60'
              }`}
              data-testid="published-link-result"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                    publishedResult.isPublic ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {publishedResult.isPublic ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {publishedResult.isPublic
                      ? publishedResult.isUpdate
                        ? 'Đã cập nhật link công khai!'
                        : 'Link thiệp công khai đã sẵn sàng!'
                      : 'Link đang ở chế độ riêng tư'}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={togglingSlug === publishedResult.slug}
                    onClick={() => onToggleLinkPublic(publishedResult.slug, !publishedResult.isPublic)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer transition-colors ${
                      publishedResult.isPublic
                        ? 'bg-slate-900/80 border-slate-600 text-slate-200 hover:border-amber-400'
                        : 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
                    }`}
                  >
                    {togglingSlug === publishedResult.slug
                      ? 'Đang lưu...'
                      : publishedResult.isPublic
                        ? 'Chuyển Riêng tư'
                        : 'Bật Public ngay'}
                  </button>
                  <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                    ~{formatKbLabel(publishedResult.estimatedTotalKb)}
                  </span>
                </div>
              </div>

              {/* Public Link Copy Row */}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  aria-label="Link thiệp cưới công khai"
                  value={liveUrl}
                  className="flex-1 bg-slate-950 border border-emerald-800/60 rounded-lg px-2.5 py-2 text-[11px] font-mono text-emerald-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => copyText(liveUrl, 'main', 'link thiệp')}
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copiedKey === 'main' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Copy</span>
                </button>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Mở link thiệp ở tab mới"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Personalized Guest Link + QR */}
              <div className="pt-2 border-t border-slate-700/50 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-center">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-200 flex items-center gap-1">
                    <UserPlus className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Gửi link kèm tên riêng từng khách</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={customGuest}
                      onChange={(e) => setCustomGuest(e.target.value)}
                      placeholder="VD: Anh Huy & Gia đình"
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => copyText(guestUrl, 'guest', 'link riêng cho khách')}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white shrink-0 cursor-pointer"
                    >
                      {copiedKey === 'guest' ? 'Đã copy' : 'Copy link khách'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col items-center bg-white p-1.5 rounded-xl w-fit mx-auto">
                  <img
                    src={qrUrl}
                    alt="Mã QR mở thiệp cưới trên điện thoại"
                    className="w-20 h-20 block"
                    loading="lazy"
                  />
                  <span className="text-[9px] font-semibold text-slate-700 mt-0.5 inline-flex items-center gap-0.5">
                    <QrCode className="w-2.5 h-2.5" aria-hidden="true" />
                    Quét mở ĐT
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 5. Manage Per-Link Public/Private List */}
          {myInvitations.length > 0 && (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-2" data-testid="my-invitations-list">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  Quản lý từng link đã xuất ({myInvitations.length})
                </span>
                <span className="text-[10px] text-slate-500">Bật/tắt Public riêng từng link</span>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                {myInvitations.map((inv) => {
                  const invUrl = buildPublicInviteUrl(inv.slug, '', normalizedCustomOrigin);
                  const isBusy = togglingSlug === inv.slug;
                  return (
                    <div
                      key={inv.slug}
                      className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 ${
                        slug === inv.slug
                          ? 'bg-rose-950/35 border-rose-500/70'
                          : 'bg-slate-900/80 border-slate-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSlug(inv.slug);
                          setIsPublic(inv.isPublic);
                        }}
                        className="min-w-0 flex-1 text-left cursor-pointer bg-transparent border-0 p-0"
                      >
                        <div className="text-[11px] font-mono text-slate-100 truncate">
                          {inv.slug}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {inv.groomShort} &amp; {inv.brideShort} · ~{formatKbLabel(inv.payloadSizeKb)}
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onToggleLinkPublic(inv.slug, !inv.isPublic)}
                          title={inv.isPublic ? 'Bấm để chuyển sang Riêng tư' : 'Bấm để bật Công khai (Public)'}
                          className={`px-2 py-1 rounded-md text-[10px] font-semibold inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                            inv.isPublic
                              ? 'bg-emerald-950/70 border-emerald-600/70 text-emerald-300 hover:bg-emerald-900/70'
                              : 'bg-amber-950/70 border-amber-600/70 text-amber-300 hover:bg-amber-900/70'
                          }`}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          ) : inv.isPublic ? (
                            <Globe className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <Lock className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{inv.isPublic ? 'Public' : 'Riêng tư'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => copyText(invUrl, `list-${inv.slug}`, `link ${inv.slug}`)}
                          aria-label={`Sao chép link ${inv.slug}`}
                          className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
                        >
                          {copiedKey === `list-${inv.slug}` ? (
                            <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer helper actions */}
          <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReviewMode();
              }}
              className="text-rose-300 hover:text-rose-200 underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0"
            >
              Mở chế độ Review trước khi gửi
            </button>

            <button
              type="button"
              onClick={onExportHtmlFallback}
              disabled={isExportingHtml}
              className="text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 cursor-pointer bg-transparent border-0 p-0"
            >
              <Download className="w-3 h-3" aria-hidden="true" />
              <span>{isExportingHtml ? 'Đang tải...' : 'Tải file HTML dự phòng'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
