import { Plus, Trash2 } from 'lucide-react';
import type { DressColor, StudioState, TimelineItem, WeddingEvent } from '../../types/studio';

interface ScheduleTabProps {
  schedule: StudioState['schedule'];
  onChangeMain: (
    field: 'date' | 'time' | 'city' | 'lunarDate' | 'dressCodeNote',
    value: string,
  ) => void;
  onChangeEvent: <K extends keyof WeddingEvent>(
    eventKey: 'ev1' | 'ev2',
    field: K,
    value: WeddingEvent[K],
  ) => void;
  onUpdateTimeline: (items: TimelineItem[]) => void;
  onUpdateDressColors: (colors: DressColor[]) => void;
}

export function ScheduleTab({
  schedule,
  onChangeMain,
  onChangeEvent,
  onUpdateTimeline,
  onUpdateDressColors,
}: ScheduleTabProps) {
  const handleTimelineEdit = (id: string, field: 'time' | 'title', val: string) => {
    onUpdateTimeline(
      schedule.timeline.map((item) => (item.id === id ? { ...item, [field]: val } : item)),
    );
  };

  const handleAddTimeline = () => {
    onUpdateTimeline([
      ...schedule.timeline,
      { id: `tl-${Date.now()}`, time: '22:00', title: 'Hoạt động mới' },
    ]);
  };

  const handleRemoveTimeline = (id: string) => {
    onUpdateTimeline(schedule.timeline.filter((item) => item.id !== id));
  };

  const handleDressColorChange = (idx: number, field: 'name' | 'hex', val: string) => {
    onUpdateDressColors(
      schedule.dressCodeColors.map((c, i) => (i === idx ? { ...c, [field]: val } : c)),
    );
  };

  return (
    <div className="space-y-3.5">
      {/* Ngày cưới chính */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          Ngày cưới chính (Đếm ngược &amp; Lịch)
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            aria-label="Ngày cưới dương lịch"
            value={schedule.date}
            onChange={(e) => onChangeMain('date', e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono tabular-nums"
          />
          <input
            type="time"
            aria-label="Giờ cưới chính"
            value={schedule.time}
            onChange={(e) => onChangeMain('time', e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs font-mono tabular-nums"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            aria-label="Thành phố tổ chức"
            value={schedule.city}
            onChange={(e) => onChangeMain('city', e.target.value)}
            placeholder="Hà Nội"
            className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            aria-label="Ngày âm lịch"
            value={schedule.lunarDate}
            onChange={(e) => onChangeMain('lunarDate', e.target.value)}
            placeholder="Ngày Âm lịch"
            className="col-span-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Sự kiện 1 */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-amber-400">
          Sự kiện 1 (Lễ thành hôn)
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            aria-label="Giờ sự kiện 1"
            value={schedule.ev1.time}
            onChange={(e) => onChangeEvent('ev1', 'time', e.target.value)}
            placeholder="17:30"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
          />
          <input
            type="text"
            aria-label="Tên sự kiện 1"
            value={schedule.ev1.title}
            onChange={(e) => onChangeEvent('ev1', 'title', e.target.value)}
            placeholder="Tên sự kiện"
            className="col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          />
        </div>
        <input
          type="text"
          aria-label="Địa điểm sự kiện 1"
          value={schedule.ev1.venue}
          onChange={(e) => onChangeEvent('ev1', 'venue', e.target.value)}
          placeholder="Địa điểm"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
        />
        <input
          type="text"
          aria-label="Địa chỉ sự kiện 1"
          value={schedule.ev1.address}
          onChange={(e) => onChangeEvent('ev1', 'address', e.target.value)}
          placeholder="Địa chỉ"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
        />
        <input
          type="url"
          aria-label="Link Google Maps sự kiện 1"
          value={schedule.ev1.mapUrl}
          onChange={(e) => onChangeEvent('ev1', 'mapUrl', e.target.value)}
          placeholder="Link Google Maps"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono"
        />
      </div>

      {/* Sự kiện 2 */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-rose-400">
          Sự kiện 2 (Tiệc cưới)
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            aria-label="Giờ sự kiện 2"
            value={schedule.ev2.time}
            onChange={(e) => onChangeEvent('ev2', 'time', e.target.value)}
            placeholder="18:45"
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
          />
          <input
            type="text"
            aria-label="Tên sự kiện 2"
            value={schedule.ev2.title}
            onChange={(e) => onChangeEvent('ev2', 'title', e.target.value)}
            placeholder="Tên sự kiện"
            className="col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
          />
        </div>
        <input
          type="text"
          aria-label="Địa điểm sự kiện 2"
          value={schedule.ev2.venue}
          onChange={(e) => onChangeEvent('ev2', 'venue', e.target.value)}
          placeholder="Địa điểm"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
        />
        <input
          type="text"
          aria-label="Địa chỉ sự kiện 2"
          value={schedule.ev2.address}
          onChange={(e) => onChangeEvent('ev2', 'address', e.target.value)}
          placeholder="Địa chỉ"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
        />
        <input
          type="url"
          aria-label="Link Google Maps sự kiện 2"
          value={schedule.ev2.mapUrl}
          onChange={(e) => onChangeEvent('ev2', 'mapUrl', e.target.value)}
          placeholder="Link Google Maps"
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono"
        />
      </div>

      {/* Lịch trình Ngày hôm ấy */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
            Lịch trình Ngày hôm ấy
          </h2>
          <button
            type="button"
            onClick={handleAddTimeline}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10.5px] font-semibold text-slate-200 transition-colors"
          >
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Thêm mốc</span>
          </button>
        </div>
        <div className="space-y-1.5">
          {schedule.timeline.map((item) => (
            <div key={item.id} className="flex items-center gap-1.5">
              <input
                type="text"
                aria-label={`Giờ ${item.title}`}
                value={item.time}
                onChange={(e) => handleTimelineEdit(item.id, 'time', e.target.value)}
                className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono tabular-nums"
              />
              <input
                type="text"
                aria-label={`Nội dung mốc ${item.time}`}
                value={item.title}
                onChange={(e) => handleTimelineEdit(item.id, 'title', e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs min-w-0"
              />
              <button
                type="button"
                onClick={() => handleRemoveTimeline(item.id)}
                aria-label={`Xóa mốc ${item.title}`}
                className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Dress code Trang phục */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          Dress code Trang phục
        </h2>
        <textarea
          rows={2}
          aria-label="Lời nhắn dress code"
          value={schedule.dressCodeNote}
          onChange={(e) => onChangeMain('dressCodeNote', e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs"
        />
        <div className="grid grid-cols-2 gap-1.5">
          {schedule.dressCodeColors.map((c, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1"
            >
              <input
                type="color"
                aria-label={`Màu trang phục ${idx + 1}`}
                value={c.hex}
                onChange={(e) => handleDressColorChange(idx, 'hex', e.target.value)}
                className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer shrink-0"
              />
              <input
                type="text"
                aria-label={`Tên màu trang phục ${idx + 1}`}
                value={c.name}
                onChange={(e) => handleDressColorChange(idx, 'name', e.target.value)}
                className="flex-1 bg-transparent text-[11px] text-slate-200 outline-none min-w-0"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
