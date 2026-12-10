import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { StudioState } from '../../types/studio';
import { buildGuestShareUrl } from '../../utils/studioLogic';

interface CoupleTabProps {
  couple: StudioState['couple'];
  onChangeCouple: <K extends keyof StudioState['couple']>(
    field: K,
    value: StudioState['couple'][K],
  ) => void;
  onCopyGuestLink: (url: string) => void;
}

export function CoupleTab({ couple, onChangeCouple, onCopyGuestLink }: CoupleTabProps) {
  const [baseUrl, setBaseUrl] = useState('https://mqstudio.vn/thiep-cuoi.html');

  const handleCopy = () => {
    const shareUrl = buildGuestShareUrl(baseUrl, couple.previewGuest);
    onCopyGuestLink(shareUrl);
  };

  return (
    <div className="space-y-3.5">
      {/* Link khách mời */}
      <div className="bg-rose-950/30 border border-rose-800/50 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-rose-300">
          Cá nhân hóa tên khách (?guest=)
        </h2>
        <input
          type="text"
          aria-label="Tên khách mời xem trước"
          value={couple.previewGuest}
          onChange={(e) => onChangeCouple('previewGuest', e.target.value)}
          placeholder="Tên khách mời xem trước..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100"
        />
        <div className="flex gap-1.5">
          <input
            type="text"
            aria-label="Đường dẫn cơ sở thiệp cưới"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-mono text-slate-300 min-w-0"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Copy className="w-3 h-3" aria-hidden="true" />
            <span>Copy Link</span>
          </button>
        </div>
      </div>

      {/* Nhà Trai */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-blue-400">
          Chú Rể &amp; Nhà Trai
        </h2>
        <input
          type="text"
          aria-label="Tên hiển thị Chú rể"
          value={couple.groomShort}
          onChange={(e) => onChangeCouple('groomShort', e.target.value)}
          placeholder="Tên hiển thị Chú rể"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <input
          type="text"
          aria-label="Giới thiệu ngắn Chú rể"
          value={couple.groomBio}
          onChange={(e) => onChangeCouple('groomBio', e.target.value)}
          placeholder="Giới thiệu ngắn về Chú rể..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            aria-label="Tên Cha Chú rể"
            value={couple.groomFather}
            onChange={(e) => onChangeCouple('groomFather', e.target.value)}
            placeholder="Tên Cha (Ông)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            aria-label="Tên Mẹ Chú rể"
            value={couple.groomMother}
            onChange={(e) => onChangeCouple('groomMother', e.target.value)}
            placeholder="Tên Mẹ (Bà)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Nhà Gái */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-rose-400">
          Cô Dâu &amp; Nhà Gái
        </h2>
        <input
          type="text"
          aria-label="Tên hiển thị Cô dâu"
          value={couple.brideShort}
          onChange={(e) => onChangeCouple('brideShort', e.target.value)}
          placeholder="Tên hiển thị Cô dâu"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <input
          type="text"
          aria-label="Giới thiệu ngắn Cô dâu"
          value={couple.brideBio}
          onChange={(e) => onChangeCouple('brideBio', e.target.value)}
          placeholder="Giới thiệu ngắn về Cô dâu..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            aria-label="Tên Cha Cô dâu"
            value={couple.brideFather}
            onChange={(e) => onChangeCouple('brideFather', e.target.value)}
            placeholder="Tên Cha (Ông)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            aria-label="Tên Mẹ Cô dâu"
            value={couple.brideMother}
            onChange={(e) => onChangeCouple('brideMother', e.target.value)}
            placeholder="Tên Mẹ (Bà)"
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Lời ngỏ & Câu chuyện */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          Thư mời &amp; Câu chuyện tình yêu
        </h2>
        <input
          type="text"
          aria-label="Tiêu đề trên cùng"
          value={couple.topTitle}
          onChange={(e) => onChangeCouple('topTitle', e.target.value)}
          placeholder="Tiêu đề trên cùng"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <input
          type="text"
          aria-label="Tiêu đề lời mời"
          value={couple.inviteTitle}
          onChange={(e) => onChangeCouple('inviteTitle', e.target.value)}
          placeholder="Tiêu đề lời mời"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <textarea
          rows={2}
          aria-label="Nội dung lời mời"
          value={couple.inviteText}
          onChange={(e) => onChangeCouple('inviteText', e.target.value)}
          placeholder="Nội dung lời mời..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <textarea
          rows={3}
          aria-label="Câu chuyện tình yêu đoạn 1"
          value={couple.storyP1}
          onChange={(e) => onChangeCouple('storyP1', e.target.value)}
          placeholder="Câu chuyện tình yêu (đoạn 1)..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <textarea
          rows={2}
          aria-label="Câu chuyện tình yêu đoạn 2"
          value={couple.storyP2}
          onChange={(e) => onChangeCouple('storyP2', e.target.value)}
          placeholder="Câu chuyện tình yêu (đoạn 2)..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
        <textarea
          rows={2}
          aria-label="Lời cảm ơn cuối thiệp"
          value={couple.thankYouNote}
          onChange={(e) => onChangeCouple('thankYouNote', e.target.value)}
          placeholder="Lời cảm ơn cuối thiệp..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
        />
      </div>
    </div>
  );
}
