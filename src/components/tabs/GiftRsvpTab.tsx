import { Trash2 } from 'lucide-react';
import type { StudioState } from '../../types/studio';
import { BANKS } from '../../utils/studioLogic';

interface GiftRsvpTabProps {
  gift: StudioState['gift'];
  rsvp: StudioState['rsvp'];
  onChangeGift: <K extends keyof StudioState['gift']>(
    field: K,
    value: StudioState['gift'][K],
  ) => void;
  onChangeRsvpNote: (note: string) => void;
  onDeleteWish: (id: string) => void;
}

export function GiftRsvpTab({
  gift,
  rsvp,
  onChangeGift,
  onChangeRsvpNote,
  onDeleteWish,
}: GiftRsvpTabProps) {
  return (
    <div className="space-y-3.5">
      {/* VietQR Nhà Trai */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-blue-400">VietQR — Nhà Trai</h2>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Ngân hàng Nhà Trai"
            value={gift.groomBank}
            onChange={(e) => onChangeGift('groomBank', e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          >
            {BANKS.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Số tài khoản Nhà Trai"
            value={gift.groomAcc}
            onChange={(e) => onChangeGift('groomAcc', e.target.value)}
            placeholder="Số tài khoản"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
          />
        </div>
        <input
          type="text"
          aria-label="Tên chủ tài khoản Nhà Trai"
          value={gift.groomHolder}
          onChange={(e) => onChangeGift('groomHolder', e.target.value)}
          placeholder="Tên chủ tài khoản"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs uppercase"
        />
      </div>

      {/* VietQR Nhà Gái */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-rose-400">VietQR — Nhà Gái</h2>
        <div className="grid grid-cols-2 gap-2">
          <select
            aria-label="Ngân hàng Nhà Gái"
            value={gift.brideBank}
            onChange={(e) => onChangeGift('brideBank', e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          >
            {BANKS.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Số tài khoản Nhà Gái"
            value={gift.brideAcc}
            onChange={(e) => onChangeGift('brideAcc', e.target.value)}
            placeholder="Số tài khoản"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
          />
        </div>
        <input
          type="text"
          aria-label="Tên chủ tài khoản Nhà Gái"
          value={gift.brideHolder}
          onChange={(e) => onChangeGift('brideHolder', e.target.value)}
          placeholder="Tên chủ tài khoản"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs uppercase"
        />
      </div>

      {/* Lời nhắn RSVP & Sổ lưu bút */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <label htmlFor="inpRsvpNote" className="block text-[11px] font-bold tracking-wider text-slate-400">
          Lời nhắn RSVP &amp; Sổ lưu bút
        </label>
        <textarea
          id="inpRsvpNote"
          rows={3}
          value={rsvp.note}
          onChange={(e) => onChangeRsvpNote(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
        />

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Lời chúc mẫu ({rsvp.wishes.length})</span>
          </div>
          {rsvp.wishes.length === 0 ? (
            <p className="text-[11px] text-slate-500 text-center py-2">
              Chưa có lời chúc nào.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {rsvp.wishes.map((w) => (
                <div
                  key={w.id}
                  className="flex items-start justify-between gap-2 bg-slate-900/80 border border-slate-700/70 rounded-xl px-2.5 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-rose-300 truncate">{w.name}</div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">{w.msg}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteWish(w.id)}
                    aria-label={`Xóa lời chúc của ${w.name}`}
                    className="p-1 text-slate-400 hover:text-rose-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
