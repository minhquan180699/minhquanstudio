import {
  AlignCenter,
  Crosshair,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  RotateCcw,
  Trash2,
  Type,
} from 'lucide-react';
import type { FontPairId, LayerListItem, LayerStyle, StudioState } from '../../types/studio';
import { FONT_OPTIONS, FONT_PAIRS } from '../../utils/studioLogic';

interface LayerTabProps {
  state: StudioState;
  layers: LayerListItem[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onUpdateSelectedLayer: <K extends keyof LayerStyle>(prop: K, val: LayerStyle[K]) => void;
  onCenterSelectedLayer: () => void;
  onResetLayer: (id: string) => void;
  onToggleLayerProp: (id: string, prop: 'hidden' | 'locked') => void;
  onUpdateTypography: (
    field: 'pair' | 'scaleTitle' | 'scaleCouple' | 'scaleBody',
    val: FontPairId | number,
  ) => void;
  onAddCustomText: () => void;
  onAddCustomSticker: (char: string, name: string) => void;
  onDeleteCustomLayer: (id: string) => void;
}

export function LayerTab({
  state,
  layers,
  selectedLayerId,
  onSelectLayer,
  onUpdateSelectedLayer,
  onCenterSelectedLayer,
  onResetLayer,
  onToggleLayerProp,
  onUpdateTypography,
  onAddCustomText,
  onAddCustomSticker,
  onDeleteCustomLayer,
}: LayerTabProps) {
  const selectedMeta = layers.find((l) => l.id === selectedLayerId) || null;
  const selectedStyle: LayerStyle = selectedLayerId ? state.layers[selectedLayerId] || {} : {};

  return (
    <div className="space-y-4">
      {/* Selected Layer Inspector */}
      <div className="bg-slate-800/60 border border-rose-500/40 rounded-2xl p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold tracking-wider text-rose-400 flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Layer đang chọn</span>
          </h2>
          <span className="text-xs font-bold text-amber-300 truncate max-w-[175px]">
            {selectedMeta ? selectedMeta.name : 'Chưa chọn Layer'}
          </span>
        </div>

        {!selectedLayerId || !selectedMeta ? (
          <div className="text-xs text-slate-400 bg-slate-900/70 rounded-xl p-3 text-center leading-relaxed">
            Nhấp vào bất kỳ chữ, ảnh hoặc khung nào bên thiệp để kéo thả &amp; tinh chỉnh chi tiết.
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Tọa độ X, Y */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="inspX" className="text-[10px] text-slate-400 block mb-0.5">
                  Vị trí X (px)
                </label>
                <input
                  id="inspX"
                  type="number"
                  value={selectedStyle.dx ?? 0}
                  onChange={(e) => onUpdateSelectedLayer('dx', Number(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="inspY" className="text-[10px] text-slate-400 block mb-0.5">
                  Vị trí Y (px)
                </label>
                <input
                  id="inspY"
                  type="number"
                  value={selectedStyle.dy ?? 0}
                  onChange={(e) => onUpdateSelectedLayer('dy', Number(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Rộng & Scale */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="inspW" className="text-[10px] text-slate-400 block mb-0.5">
                  Rộng (px, trống = auto)
                </label>
                <input
                  id="inspW"
                  type="number"
                  placeholder="auto"
                  value={selectedStyle.width ?? ''}
                  onChange={(e) =>
                    onUpdateSelectedLayer('width', e.target.value ? Number(e.target.value) : null)
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="inspScale" className="text-[10px] text-slate-400 block mb-0.5">
                  Tỉ lệ Scale (%)
                </label>
                <input
                  id="inspScale"
                  type="number"
                  min={30}
                  max={250}
                  value={Math.round((selectedStyle.scale ?? 1) * 100)}
                  onChange={(e) =>
                    onUpdateSelectedLayer('scale', Math.max(0.3, (Number(e.target.value) || 100) / 100))
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Cỡ chữ, Giãn dòng, Giãn chữ */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="inspFontSize" className="text-[10px] text-slate-400 block mb-0.5">
                  Cỡ chữ (px)
                </label>
                <input
                  id="inspFontSize"
                  type="number"
                  min={8}
                  max={96}
                  placeholder="mặc định"
                  value={selectedStyle.fontSize ?? ''}
                  onChange={(e) =>
                    onUpdateSelectedLayer(
                      'fontSize',
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="inspLineHeight" className="text-[10px] text-slate-400 block mb-0.5">
                  Giãn dòng
                </label>
                <input
                  id="inspLineHeight"
                  type="number"
                  step={0.05}
                  min={0.8}
                  max={2.5}
                  placeholder="1.4"
                  value={selectedStyle.lineHeight ?? ''}
                  onChange={(e) =>
                    onUpdateSelectedLayer(
                      'lineHeight',
                      e.target.value ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
              <div>
                <label
                  htmlFor="inspLetterSpacing"
                  className="text-[10px] text-slate-400 block mb-0.5"
                >
                  Giãn chữ (px)
                </label>
                <input
                  id="inspLetterSpacing"
                  type="number"
                  step={0.5}
                  min={-2}
                  max={15}
                  placeholder="0"
                  value={selectedStyle.letterSpacing ?? ''}
                  onChange={(e) =>
                    onUpdateSelectedLayer(
                      'letterSpacing',
                      e.target.value !== '' ? Number(e.target.value) : null,
                    )
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Font & Màu chữ */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label htmlFor="inspFontFamily" className="text-[10px] text-slate-400 block mb-0.5">
                  Font chữ tiếng Việt
                </label>
                <select
                  id="inspFontFamily"
                  value={selectedStyle.fontFamily || ''}
                  onChange={(e) => onUpdateSelectedLayer('fontFamily', e.target.value || null)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="inspColor" className="text-[10px] text-slate-400 block mb-0.5">
                  Màu chữ
                </label>
                <input
                  id="inspColor"
                  type="color"
                  value={selectedStyle.color || state.theme.primary}
                  onChange={(e) => onUpdateSelectedLayer('color', e.target.value)}
                  className="w-full h-8 bg-slate-900 border border-slate-700 rounded-lg p-0.5 cursor-pointer"
                />
              </div>
            </div>

            {/* Chống xuống dòng & Z-index */}
            <div className="grid grid-cols-2 gap-2 items-center pt-0.5">
              <label className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedStyle.whiteSpace === 'nowrap'}
                  onChange={(e) =>
                    onUpdateSelectedLayer('whiteSpace', e.target.checked ? 'nowrap' : 'normal')
                  }
                  className="accent-rose-500"
                />
                <span className="text-[11px] font-medium">Chống xuống dòng</span>
              </label>
              <div className="flex items-center gap-1.5">
                <label htmlFor="inspZ" className="text-[10px] text-slate-400">
                  Z:
                </label>
                <input
                  id="inspZ"
                  type="number"
                  value={selectedStyle.zIndex ?? 1}
                  onChange={(e) => onUpdateSelectedLayer('zIndex', Number(e.target.value) || 1)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            {/* Căn giữa & Reset Layer */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onCenterSelectedLayer}
                className="flex-1 py-1.5 px-3 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Căn giữa ngang</span>
              </button>
              <button
                type="button"
                onClick={() => onResetLayer(selectedLayerId)}
                className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Reset Layer
              </button>
              {selectedMeta.isCustom && (
                <button
                  type="button"
                  onClick={() => onDeleteCustomLayer(selectedLayerId)}
                  aria-label="Xóa Layer tự do"
                  className="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-700/60 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Đồng bộ chữ toàn thiệp */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <label htmlFor="selFontPair" className="block text-[11px] font-bold tracking-wider text-slate-400">
          Đồng bộ chữ toàn thiệp
        </label>
        <select
          id="selFontPair"
          value={state.typography.pair}
          onChange={(e) => onUpdateTypography('pair', e.target.value as FontPairId)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs"
        >
          {FONT_PAIRS.map((fp) => (
            <option key={fp.value} value={fp.value}>
              {fp.label}
            </option>
          ))}
        </select>

        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-[11px] mb-0.5">
              <span>Tỉ lệ Tiêu đề</span>
              <span className="font-mono tabular-nums text-slate-300">
                {Math.round(state.typography.scaleTitle * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Tỉ lệ Tiêu đề"
              min={75}
              max={135}
              value={Math.round(state.typography.scaleTitle * 100)}
              onChange={(e) => onUpdateTypography('scaleTitle', Number(e.target.value) / 100)}
              className="w-full accent-rose-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] mb-0.5">
              <span>Tỉ lệ Tên Dâu Rể</span>
              <span className="font-mono tabular-nums text-slate-300">
                {Math.round(state.typography.scaleCouple * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Tỉ lệ Tên Dâu Rể"
              min={70}
              max={135}
              value={Math.round(state.typography.scaleCouple * 100)}
              onChange={(e) => onUpdateTypography('scaleCouple', Number(e.target.value) / 100)}
              className="w-full accent-rose-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px] mb-0.5">
              <span>Tỉ lệ Nội dung</span>
              <span className="font-mono tabular-nums text-slate-300">
                {Math.round(state.typography.scaleBody * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Tỉ lệ Nội dung"
              min={80}
              max={130}
              value={Math.round(state.typography.scaleBody * 100)}
              onChange={(e) => onUpdateTypography('scaleBody', Number(e.target.value) / 100)}
              className="w-full accent-rose-500"
            />
          </div>
        </div>
      </div>

      {/* Thêm Layer tự do */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">Thêm Layer tự do</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onAddCustomText}
            className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Type className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thêm chữ mới</span>
          </button>
          <div className="grid grid-cols-4 gap-1">
            {[
              { char: '囍', name: 'Chữ Song Hỷ', cls: 'text-amber-300' },
              { char: '♥', name: 'Trái tim', cls: 'text-rose-400' },
              { char: '💍', name: 'Nhẫn cưới', cls: '' },
              { char: '🌸', name: 'Hoa đào', cls: '' },
            ].map((st) => (
              <button
                key={st.name}
                type="button"
                onClick={() => onAddCustomSticker(st.char, st.name)}
                title={`Thêm ${st.name}`}
                aria-label={`Thêm ${st.name}`}
                className={`py-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-700 text-sm transition-colors ${st.cls}`}
              >
                {st.char}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Danh sách Layer */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold tracking-wider text-slate-400">Danh sách Layer</h2>
          <span className="text-[11px] font-mono tabular-nums text-slate-500">
            {layers.length} lớp
          </span>
        </div>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          {layers.map((item) => {
            const st = state.layers[item.id] || {};
            const active = item.id === selectedLayerId;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors ${
                  active
                    ? 'bg-rose-600/25 border border-rose-500/50 text-white'
                    : 'bg-slate-900/70 hover:bg-slate-800 text-slate-300 border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectLayer(item.id)}
                  className="truncate flex-1 text-left font-medium"
                >
                  {item.name}
                </button>
                <div className="flex items-center gap-1 ml-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleLayerProp(item.id, 'hidden')}
                    title={`Ẩn/Hiện ${item.name}`}
                    aria-label={`Ẩn hoặc hiện ${item.name}`}
                    className={`p-1 rounded hover:bg-slate-700 ${
                      st.hidden ? 'text-rose-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st.hidden ? (
                      <EyeOff className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Eye className="w-3 h-3" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLayerProp(item.id, 'locked')}
                    title={`Khóa ${item.name}`}
                    aria-label={`Khóa hoặc mở khóa ${item.name}`}
                    className={`p-1 rounded hover:bg-slate-700 ${
                      st.locked ? 'text-amber-400' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st.locked ? (
                      <Lock className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <LockOpen className="w-3 h-3" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onResetLayer(item.id)}
                    title={`Đặt lại ${item.name}`}
                    aria-label={`Đặt lại ${item.name}`}
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
