import { Lock } from 'lucide-react';
import type { ParticleEffect, StudioSections, StudioState } from '../../types/studio';
import { SECTION_LIST, THEMES } from '../../utils/studioLogic';

interface AppearanceTabProps {
  state: StudioState;
  onToggleLock390: (checked: boolean) => void;
  onApplyTheme: (themeId: string) => void;
  onUpdateThemeColor: (key: 'primary' | 'accent' | 'bg' | 'text', value: string) => void;
  onUpdateEffect: (effect: ParticleEffect) => void;
  onToggleSection: (key: keyof StudioSections, checked: boolean) => void;
}

export function AppearanceTab({
  state,
  onToggleLock390,
  onApplyTheme,
  onUpdateThemeColor,
  onUpdateEffect,
  onToggleSection,
}: AppearanceTabProps) {
  return (
    <div className="space-y-4">
      {/* Khóa khung tỉ lệ 390px */}
      <div className="bg-emerald-950/40 border border-emerald-700/50 rounded-2xl p-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Khóa khung tỉ lệ 390px</span>
          </div>
          <p className="text-[11px] text-emerald-200/80 mt-0.5 leading-snug">
            Chống vỡ chữ &amp; xuống hàng trên mọi màn hình điện thoại khi xuất file.
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            aria-label="Khóa khung tỉ lệ 390px"
            checked={state.settings.lock390}
            onChange={(e) => onToggleLock390(e.target.checked)}
            className="sr-only peer"
          />
          <span className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-transform peer-checked:after:translate-x-4" />
        </label>
      </div>

      {/* 1. Bộ giao diện cưới Việt Nam */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          01. Bộ giao diện cưới Việt Nam
        </h2>
        <div className="space-y-1.5">
          {THEMES.map((t) => {
            const active = state.theme.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onApplyTheme(t.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? 'border-rose-500 bg-rose-950/35 text-white'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-600'
                }`}
              >
                <span className="text-xs font-semibold">{t.name}</span>
                <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/15"
                    style={{ backgroundColor: t.primary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/15"
                    style={{ backgroundColor: t.accent }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Màu sắc tùy chỉnh */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          02. Màu sắc tùy chỉnh
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ['primary', 'Màu chính'],
              ['accent', 'Màu nhấn'],
              ['bg', 'Màu nền'],
              ['text', 'Màu chữ'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 cursor-pointer hover:border-slate-600 transition-colors"
            >
              <span className="text-xs text-slate-200">{label}</span>
              <input
                type="color"
                aria-label={label}
                value={state.theme[key]}
                onChange={(e) => onUpdateThemeColor(key, e.target.value)}
                className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      {/* 3. Hiệu ứng rơi */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <label htmlFor="selEffect" className="block text-[11px] font-bold tracking-wider text-slate-400">
          03. Hiệu ứng rơi
        </label>
        <select
          id="selEffect"
          value={state.theme.effect}
          onChange={(e) => onUpdateEffect(e.target.value as ParticleEffect)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <option value="petals">Cánh hoa đào rơi</option>
          <option value="hearts">Tim bay lãng mạn</option>
          <option value="sparkles">Ánh kim tuyến lấp lánh</option>
          <option value="none">Không hiệu ứng</option>
        </select>
      </div>

      {/* 4. Bật / Tắt từng khối nội dung */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          04. Bật / Tắt từng khối nội dung
        </h2>
        <div className="space-y-1.5">
          {SECTION_LIST.map((s) => (
            <label
              key={s.key}
              className="flex items-center justify-between bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 cursor-pointer hover:border-slate-600 transition-colors"
            >
              <span className="text-xs text-slate-200">{s.label}</span>
              <input
                type="checkbox"
                checked={state.sections[s.key]}
                onChange={(e) => onToggleSection(s.key, e.target.checked)}
                className="accent-rose-500 w-4 h-4 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
