import { CalendarDays, Heart, Images, Layers, Palette, QrCode } from 'lucide-react';
import type {
  ActiveTab,
  DressColor,
  FontPairId,
  LayerListItem,
  LayerStyle,
  MusicMode,
  ParticleEffect,
  StudioSections,
  StudioState,
  TimelineItem,
  WeddingEvent,
} from '../types/studio';
import { AppearanceTab } from './tabs/AppearanceTab';
import { CoupleTab } from './tabs/CoupleTab';
import { GiftRsvpTab } from './tabs/GiftRsvpTab';
import { LayerTab } from './tabs/LayerTab';
import { MediaTab } from './tabs/MediaTab';
import { ScheduleTab } from './tabs/ScheduleTab';

interface EditorSidebarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  state: StudioState;
  layers: LayerListItem[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onToggleLock390: (checked: boolean) => void;
  onApplyTheme: (themeId: string) => void;
  onUpdateThemeColor: (key: 'primary' | 'accent' | 'bg' | 'text', value: string) => void;
  onUpdateEffect: (effect: ParticleEffect) => void;
  onToggleSection: (key: keyof StudioSections, checked: boolean) => void;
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
  onChangeCouple: <K extends keyof StudioState['couple']>(
    field: K,
    value: StudioState['couple'][K],
  ) => void;
  onCopyGuestLink: (url: string) => void;
  onChangeScheduleMain: (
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
  onUploadSingleImage: (file: File, target: 'heroPhoto' | 'groomPhoto' | 'bridePhoto') => void;
  onUploadAlbumImages: (files: File[]) => void;
  onRemoveAlbumImage: (index: number) => void;
  onChangeMusicMode: (mode: MusicMode) => void;
  onChangeMusicUrl: (url: string) => void;
  onUploadAudio: (file: File) => void;
  onChangeGift: <K extends keyof StudioState['gift']>(
    field: K,
    value: StudioState['gift'][K],
  ) => void;
  onChangeRsvpNote: (note: string) => void;
  onDeleteWish: (id: string) => void;
  visibleOnMobile: boolean;
}

const TABS: { id: ActiveTab; label: string; Icon: typeof Palette }[] = [
  { id: 1, label: 'Giao diện', Icon: Palette },
  { id: 2, label: 'Layer', Icon: Layers },
  { id: 3, label: 'Thông tin', Icon: Heart },
  { id: 4, label: 'Sự kiện', Icon: CalendarDays },
  { id: 5, label: 'Ảnh & Nhạc', Icon: Images },
  { id: 6, label: 'QR & RSVP', Icon: QrCode },
];

export function EditorSidebar({
  activeTab,
  onChangeTab,
  state,
  layers,
  selectedLayerId,
  onSelectLayer,
  onToggleLock390,
  onApplyTheme,
  onUpdateThemeColor,
  onUpdateEffect,
  onToggleSection,
  onUpdateSelectedLayer,
  onCenterSelectedLayer,
  onResetLayer,
  onToggleLayerProp,
  onUpdateTypography,
  onAddCustomText,
  onAddCustomSticker,
  onDeleteCustomLayer,
  onChangeCouple,
  onCopyGuestLink,
  onChangeScheduleMain,
  onChangeEvent,
  onUpdateTimeline,
  onUpdateDressColors,
  onUploadSingleImage,
  onUploadAlbumImages,
  onRemoveAlbumImage,
  onChangeMusicMode,
  onChangeMusicUrl,
  onUploadAudio,
  onChangeGift,
  onChangeRsvpNote,
  onDeleteWish,
  visibleOnMobile,
}: EditorSidebarProps) {
  return (
    <aside
      className={`${
        visibleOnMobile ? 'flex' : 'hidden lg:flex'
      } w-full lg:w-[410px] xl:w-[435px] bg-slate-900 border-r border-slate-800 flex-col shrink-0 z-30 min-h-0`}
    >
      {/* 6 Tabs Navigation */}
      <nav
        aria-label="Công cụ thiết kế thiệp cưới"
        className="grid grid-cols-6 bg-slate-950/80 border-b border-slate-800 px-1 pt-1.5 shrink-0"
      >
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(id)}
              className={`py-2 px-0.5 text-[10px] flex flex-col items-center gap-1 border-b-2 rounded-t-lg transition-colors whitespace-nowrap ${
                active
                  ? 'border-rose-500 text-rose-400 bg-slate-900 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200 font-medium'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 text-slate-200">
        {activeTab === 1 && (
          <AppearanceTab
            state={state}
            onToggleLock390={onToggleLock390}
            onApplyTheme={onApplyTheme}
            onUpdateThemeColor={onUpdateThemeColor}
            onUpdateEffect={onUpdateEffect}
            onToggleSection={onToggleSection}
          />
        )}
        {activeTab === 2 && (
          <LayerTab
            state={state}
            layers={layers}
            selectedLayerId={selectedLayerId}
            onSelectLayer={onSelectLayer}
            onUpdateSelectedLayer={onUpdateSelectedLayer}
            onCenterSelectedLayer={onCenterSelectedLayer}
            onResetLayer={onResetLayer}
            onToggleLayerProp={onToggleLayerProp}
            onUpdateTypography={onUpdateTypography}
            onAddCustomText={onAddCustomText}
            onAddCustomSticker={onAddCustomSticker}
            onDeleteCustomLayer={onDeleteCustomLayer}
          />
        )}
        {activeTab === 3 && (
          <CoupleTab
            couple={state.couple}
            onChangeCouple={onChangeCouple}
            onCopyGuestLink={onCopyGuestLink}
          />
        )}
        {activeTab === 4 && (
          <ScheduleTab
            schedule={state.schedule}
            onChangeMain={onChangeScheduleMain}
            onChangeEvent={onChangeEvent}
            onUpdateTimeline={onUpdateTimeline}
            onUpdateDressColors={onUpdateDressColors}
          />
        )}
        {activeTab === 5 && (
          <MediaTab
            media={state.media}
            onUploadSingleImage={onUploadSingleImage}
            onUploadAlbumImages={onUploadAlbumImages}
            onRemoveAlbumImage={onRemoveAlbumImage}
            onChangeMusicMode={onChangeMusicMode}
            onChangeMusicUrl={onChangeMusicUrl}
            onUploadAudio={onUploadAudio}
          />
        )}
        {activeTab === 6 && (
          <GiftRsvpTab
            gift={state.gift}
            rsvp={state.rsvp}
            onChangeGift={onChangeGift}
            onChangeRsvpNote={onChangeRsvpNote}
            onDeleteWish={onDeleteWish}
          />
        )}
      </div>

      {/* Studio Tip Bar */}
      <div className="px-3.5 py-2 border-t border-slate-800 bg-slate-950/70 text-[10px] text-slate-400 shrink-0">
        Mẹo: Kéo cạnh trái/phải để chỉnh rộng chống xuống dòng · Double-click để sửa chữ trực tiếp
      </div>
    </aside>
  );
}
