export type ParticleEffect = 'petals' | 'hearts' | 'sparkles' | 'none';
export type FontPairId = 'classic' | 'modern' | 'romantic';
export type MusicMode = 'musicbox' | 'custom' | 'off';
export type DeviceMode = 'mobile' | 'desktop';
export type ActiveTab = 1 | 2 | 3 | 4 | 5 | 6;
export type LayerType = 'text' | 'block';

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  accent: string;
  bg: string;
  text: string;
  velvet: string;
}

export interface BankOption {
  code: string;
  name: string;
}

export interface SectionToggleItem {
  key: keyof StudioSections;
  label: string;
}

export interface StudioSections {
  envelope: boolean;
  countdown: boolean;
  family: boolean;
  story: boolean;
  calendar: boolean;
  timeline: boolean;
  album: boolean;
  dresscode: boolean;
  gift: boolean;
  rsvp: boolean;
}

export interface WeddingEvent {
  time: string;
  title: string;
  venue: string;
  address: string;
  mapUrl: string;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
}

export interface DressColor {
  name: string;
  hex: string;
}

export interface WeddingWish {
  id: string;
  name: string;
  side: string;
  attend: string;
  msg: string;
}

export interface LayerStyle {
  dx?: number;
  dy?: number;
  width?: number | null;
  scale?: number;
  fontSize?: number | null;
  lineHeight?: number | null;
  letterSpacing?: number | null;
  fontFamily?: string | null;
  color?: string | null;
  textAlign?: 'left' | 'center' | 'right';
  whiteSpace?: 'normal' | 'nowrap';
  zIndex?: number | null;
  hidden?: boolean;
  locked?: boolean;
}

export interface CustomLayer {
  id: string;
  kind: 'text' | 'sticker';
  name: string;
  text: string;
}

export interface LayerListItem {
  id: string;
  name: string;
  type: LayerType;
  isCustom?: boolean;
}

export interface StudioState {
  settings: {
    lock390: boolean;
  };
  theme: {
    id: string;
    primary: string;
    accent: string;
    bg: string;
    text: string;
    velvet: string;
    effect: ParticleEffect;
  };
  typography: {
    pair: FontPairId;
    scaleTitle: number;
    scaleCouple: number;
    scaleBody: number;
  };
  sections: StudioSections;
  couple: {
    previewGuest: string;
    topTitle: string;
    groomShort: string;
    brideShort: string;
    groomBio: string;
    brideBio: string;
    groomFather: string;
    groomMother: string;
    groomAddress: string;
    brideFather: string;
    brideMother: string;
    brideAddress: string;
    inviteTitle: string;
    inviteText: string;
    quote: string;
    storyP1: string;
    storyP2: string;
    thankYouNote: string;
  };
  schedule: {
    date: string;
    time: string;
    city: string;
    lunarDate: string;
    ev1: WeddingEvent;
    ev2: WeddingEvent;
    timeline: TimelineItem[];
    dressCodeNote: string;
    dressCodeColors: DressColor[];
  };
  media: {
    heroPhoto: string;
    groomPhoto: string;
    bridePhoto: string;
    album: string[];
    musicMode: MusicMode;
    musicUrl: string;
  };
  gift: {
    note: string;
    groomBank: string;
    groomAcc: string;
    groomHolder: string;
    brideBank: string;
    brideAcc: string;
    brideHolder: string;
  };
  rsvp: {
    note: string;
    wishes: WeddingWish[];
  };
  layers: Record<string, LayerStyle>;
  customLayers: CustomLayer[];
}

export interface ToastMessage {
  id: string;
  text: string;
}
