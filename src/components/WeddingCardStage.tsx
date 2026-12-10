import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  ChevronDown,
  Copy,
  EyeOff,
  Gift,
  Heart,
  Lock,
  Mail,
  MapPin,
  Music,
  QrCode,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { DeviceMode, LayerStyle, StudioState } from '../types/studio';
import {
  applyCenterSnap,
  buildCalendarData,
  buildGoogleCalendarUrl,
  buildLayerStyleObject,
  buildVietQrUrl,
  clamp,
  computeCountdown,
  DENTELLE_ASSETS,
  formatDentelleDateParts,
  getCoupleInitials,
  getFontVars,
} from '../utils/studioLogic';
import {
  DentelleDivider,
  DoubleHeartLocket,
  LaceDoilyOvalFrame,
  RoseWaxSeal,
  SatinRibbonBow,
  ScallopedLaceEdge,
  SpinningVinyl,
} from './DentelleOrnaments';

interface WeddingCardStageProps {
  state: StudioState;
  editMode: boolean;
  deviceMode: DeviceMode;
  zoom: number;
  selectedLayerId: string | null;
  envelopeOpen: boolean;
  onOpenEnvelope: () => void;
  onSelectLayer: (id: string | null) => void;
  onUpdateLayerLive: (id: string, patch: Partial<LayerStyle>, commitHistory: boolean) => void;
  onStepFontSize: (id: string, delta: number, computedFallback: number) => void;
  onToggleNowrap: (id: string) => void;
  onSetAlign: (id: string, align: 'left' | 'center' | 'right') => void;
  onStepZIndex: (id: string, delta: number) => void;
  onToggleLock: (id: string) => void;
  onHideLayer: (id: string) => void;
  onResetLayer: (id: string) => void;
  onDeleteCustomLayer: (id: string) => void;
  onInlineTextCommit: (
    id: string,
    bindPath: string | undefined,
    isCustom: boolean,
    text: string,
  ) => void;
  onSubmitWish: (name: string, msg: string, side?: string, attend?: string) => void;
  onNotify: (msg: string) => void;
  visibleOnMobile: boolean;
  standaloneGuest?: boolean;
  guestNameOverride?: string;
}

interface OverlayBox {
  top: number;
  left: number;
  width: number;
  height: number;
  toolbarTop: number;
  toolbarLeft: number;
  isText: boolean;
  isCustom: boolean;
}

interface ActiveDragState {
  mode: 'move' | 'resize';
  handle?: string;
  id: string;
  layerType: 'text' | 'block';
  startX: number;
  startY: number;
  initDx: number;
  initDy: number;
  initW: number;
  initScale: number;
  initFontSize: number;
  changed: boolean;
}

function ResilientPhoto({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-200 to-rose-50 text-stone-500 p-3 ${className || ''}`}
        role="img"
        aria-label={alt}
      >
        <Heart className="w-5 h-5 opacity-40 mb-1" aria-hidden="true" />
        <span className="text-[10px] font-medium opacity-70">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function VietQrImage({
  url,
  alt,
  bank,
  acc,
}: {
  url: string;
  alt: string;
  bank: string;
  acc: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  if (failed) {
    return (
      <div className="w-[126px] h-[126px] mx-auto my-2 rounded-lg border border-dashed border-stone-300 bg-stone-50 flex flex-col items-center justify-center p-2 text-stone-500">
        <QrCode className="w-7 h-7 opacity-45 mb-1" aria-hidden="true" />
        <span className="text-[10px] font-mono font-semibold">{bank}</span>
        <span className="text-[9px] font-mono truncate max-w-full">{acc}</span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      className="mq-qr-img"
      onError={() => setFailed(true)}
    />
  );
}

export function WeddingCardStage({
  state,
  editMode,
  deviceMode,
  zoom,
  selectedLayerId,
  envelopeOpen,
  onOpenEnvelope,
  onSelectLayer,
  onUpdateLayerLive,
  onStepFontSize,
  onToggleNowrap,
  onSetAlign,
  onStepZIndex,
  onToggleLock,
  onHideLayer,
  onResetLayer,
  onDeleteCustomLayer,
  onInlineTextCommit,
  onSubmitWish,
  onNotify,
  visibleOnMobile,
  standaloneGuest = false,
  guestNameOverride,
}: WeddingCardStageProps) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<ActiveDragState | null>(null);

  // Audio playback state for live vinyl / floating music button
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const noteIdxRef = useRef(0);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const [overlay, setOverlay] = useState<OverlayBox | null>(null);
  const [snapVisible, setSnapVisible] = useState(false);
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(() =>
    computeCountdown(state.schedule.date, state.schedule.time),
  );
  const [wishName, setWishName] = useState(guestNameOverride || state.couple.previewGuest || '');
  const [wishSide, setWishSide] = useState<'khách nhà trai' | 'khách nhà gái'>('khách nhà trai');
  const [wishAttend, setWishAttend] = useState<'Hân hạnh tham dự' | 'Rất tiếc, mình bận'>(
    'Hân hạnh tham dự',
  );
  const [wishMsg, setWishMsg] = useState('');
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  useEffect(() => {
    setWishName(guestNameOverride || state.couple.previewGuest || '');
  }, [guestNameOverride, state.couple.previewGuest]);

  // Countdown tick
  useEffect(() => {
    setCountdown(computeCountdown(state.schedule.date, state.schedule.time));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(state.schedule.date, state.schedule.time));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.schedule.date, state.schedule.time]);

  // Reset scroll when replaying envelope
  useEffect(() => {
    if (!envelopeOpen && screenRef.current) {
      screenRef.current.scrollTop = 0;
    }
  }, [envelopeOpen]);

  // Stop music cleanly on unmount or mode change
  const stopMusic = useCallback(() => {
    setMusicPlaying(false);
    if (noteTimerRef.current !== null) {
      window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  }, []);

  useEffect(() => {
    return () => stopMusic();
  }, [stopMusic]);

  const startMusic = useCallback(
    (notifyIfOff = false) => {
      if (state.media.musicMode === 'off') {
        if (notifyIfOff) {
          onNotify('Nhạc nền đang tắt (bật lại ở tab Ảnh & Nhạc)');
        }
        return;
      }
      if (musicPlaying) return;
      setMusicPlaying(true);
      if (state.media.musicMode === 'custom' && state.media.musicUrl) {
        if (!audioElRef.current || audioElRef.current.src !== state.media.musicUrl) {
          audioElRef.current = new Audio(state.media.musicUrl);
          audioElRef.current.loop = true;
        }
        audioElRef.current.play().catch(() => {
          if (notifyIfOff) onNotify('Không thể phát link nhạc này');
          setMusicPlaying(false);
        });
      } else {
        const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25];
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && AudioCtor) {
          audioCtxRef.current = new AudioCtor();
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        const playStep = () => {
          const ctx = audioCtxRef.current;
          if (!ctx) return;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = notes[noteIdxRef.current++ % notes.length];
          g.gain.setValueAtTime(0.055, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
          o.connect(g);
          g.connect(ctx.destination);
          o.start();
          o.stop(ctx.currentTime + 1.05);
          noteTimerRef.current = window.setTimeout(playStep, 680);
        };
        playStep();
      }
    },
    [musicPlaying, onNotify, state.media.musicMode, state.media.musicUrl],
  );

  const toggleMusic = useCallback(() => {
    if (musicPlaying) {
      stopMusic();
      return;
    }
    startMusic(true);
  }, [musicPlaying, startMusic, stopMusic]);

  const handleOpenEnvelopeClick = useCallback(() => {
    startMusic(false);
    onOpenEnvelope();
  }, [onOpenEnvelope, startMusic]);

  // Falling particle canvas effect (when enabled)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (
      state.theme.effect === 'none' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const width = canvas.offsetWidth || 390;
    const height = Math.max(canvas.offsetHeight || 2000, 1400);
    canvas.width = width;
    canvas.height = height;

    const items = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 3.5 + Math.random() * 3.5,
      vy: 0.55 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
    }));

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of items) {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        ctx.fillStyle =
          state.theme.effect === 'sparkles' ? '#f5e0c3' : state.theme.primary;
        ctx.globalAlpha = 0.42;
        if (state.theme.effect === 'hearts') {
          ctx.font = '12px serif';
          ctx.fillText('♥', p.x, p.y);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [state.theme.effect, state.theme.primary, deviceMode, state.sections]);

  // Selection bounding box measurement for Canva layer handles
  const measureSelection = useCallback(() => {
    if (!editMode || !selectedLayerId || !screenRef.current || !stageRef.current) {
      setOverlay(null);
      return;
    }
    const el = stageRef.current.querySelector<HTMLElement>(
      `[data-layer-id="${CSS.escape(selectedLayerId)}"]`,
    );
    if (!el || el.classList.contains('mq-layer-hidden')) {
      setOverlay(null);
      return;
    }
    const sRect = screenRef.current.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const tbW = toolbarRef.current?.offsetWidth || 320;
    const tbH = toolbarRef.current?.offsetHeight || 36;

    let tbTop = eRect.top - tbH - 10;
    if (tbTop < 64) tbTop = eRect.bottom + 10;
    const tbLeft = clamp(
      eRect.left + eRect.width / 2 - tbW / 2,
      12,
      Math.max(12, window.innerWidth - tbW - 12),
    );

    setOverlay({
      top: (eRect.top - sRect.top) / zoom + screenRef.current.scrollTop,
      left: (eRect.left - sRect.left) / zoom + screenRef.current.scrollLeft,
      width: eRect.width / zoom,
      height: eRect.height / zoom,
      toolbarTop: tbTop,
      toolbarLeft: tbLeft,
      isText: el.dataset.layerType === 'text',
      isCustom: el.dataset.custom === '1',
    });
  }, [editMode, selectedLayerId, zoom]);

  useLayoutEffect(() => {
    measureSelection();
  }, [measureSelection, state, deviceMode]);

  useEffect(() => {
    const onResize = () => measureSelection();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [measureSelection]);

  // Global pointer drag/resize
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dxRaw = (e.clientX - drag.startX) / zoom;
      const dyRaw = (e.clientY - drag.startY) / zoom;

      if (drag.mode === 'move') {
        if (Math.abs(dxRaw) > 2 || Math.abs(dyRaw) > 2) drag.changed = true;
        const rawDx = Math.round(drag.initDx + dxRaw);
        const snapped = applyCenterSnap(rawDx, 6);
        setSnapVisible(snapped.snapped);
        onUpdateLayerLive(
          drag.id,
          { dx: snapped.dx, dy: Math.round(drag.initDy + dyRaw) },
          false,
        );
      } else if (drag.mode === 'resize') {
        drag.changed = true;
        const h = drag.handle || 'se';
        if (h === 'e' || h === 'w') {
          const delta = h === 'e' ? dxRaw : -dxRaw;
          onUpdateLayerLive(
            drag.id,
            { width: Math.max(60, Math.round(drag.initW + delta * 2)) },
            false,
          );
        } else {
          const delta = h.includes('e') ? dxRaw : -dxRaw;
          if (drag.layerType === 'text') {
            onUpdateLayerLive(
              drag.id,
              { fontSize: clamp(Math.round(drag.initFontSize + delta * 0.25), 10, 96) },
              false,
            );
          } else {
            onUpdateLayerLive(
              drag.id,
              { scale: clamp(Number((drag.initScale + delta / 220).toFixed(2)), 0.35, 2.2) },
              false,
            );
          }
        }
      }
    };

    const onPointerUp = () => {
      const drag = dragRef.current;
      if (!drag) return;
      setSnapVisible(false);
      const { id, changed } = drag;
      dragRef.current = null;
      if (changed) {
        onUpdateLayerLive(id, {}, true);
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [zoom, onUpdateLayerLive]);

  const scrollToSection = (sectionId: string) => {
    const el = stageRef.current?.querySelector<HTMLElement>(`#${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleScreenPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!editMode) return;
    const target = e.target as HTMLElement;

    const handleEl = target.closest<HTMLElement>('.resize-handle');
    if (handleEl && selectedLayerId && stageRef.current) {
      const layerEl = stageRef.current.querySelector<HTMLElement>(
        `[data-layer-id="${CSS.escape(selectedLayerId)}"]`,
      );
      if (!layerEl || state.layers[selectedLayerId]?.locked) return;
      e.preventDefault();
      e.stopPropagation();
      const l = state.layers[selectedLayerId] || {};
      const comp = window.getComputedStyle(layerEl);
      dragRef.current = {
        mode: 'resize',
        handle: handleEl.dataset.handle,
        id: selectedLayerId,
        layerType: (layerEl.dataset.layerType as 'text' | 'block') || 'block',
        startX: e.clientX,
        startY: e.clientY,
        initDx: l.dx || 0,
        initDy: l.dy || 0,
        initW: l.width || layerEl.offsetWidth,
        initScale: l.scale || 1,
        initFontSize: l.fontSize || parseFloat(comp.fontSize) || 16,
        changed: false,
      };
      return;
    }

    const layerEl = target.closest<HTMLElement>('[data-layer-id]');
    if (!layerEl) {
      onSelectLayer(null);
      return;
    }
    const id = layerEl.dataset.layerId;
    if (!id) return;
    if (editingLayerId === id) return;

    onSelectLayer(id);
    const l = state.layers[id] || {};
    if (l.locked) return;

    if (['INPUT', 'TEXTAREA', 'BUTTON', 'A', 'LABEL'].includes(target.tagName)) return;

    e.preventDefault();
    dragRef.current = {
      mode: 'move',
      id,
      layerType: (layerEl.dataset.layerType as 'text' | 'block') || 'block',
      startX: e.clientX,
      startY: e.clientY,
      initDx: l.dx || 0,
      initDy: l.dy || 0,
      initW: l.width || layerEl.offsetWidth,
      initScale: l.scale || 1,
      initFontSize: l.fontSize || 16,
      changed: false,
    };
  };

  const handleStageDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editMode) return;
    const layerEl = (e.target as HTMLElement).closest<HTMLElement>('[data-layer-id]');
    if (!layerEl || layerEl.dataset.layerType !== 'text') return;
    const id = layerEl.dataset.layerId;
    if (!id || state.layers[id]?.locked) return;

    setEditingLayerId(id);
    layerEl.contentEditable = 'true';
    layerEl.focus();

    const finishEdit = () => {
      layerEl.contentEditable = 'false';
      setEditingLayerId(null);
      const txt = layerEl.innerText.trim();
      onInlineTextCommit(id, layerEl.dataset.bind, layerEl.dataset.custom === '1', txt);
      layerEl.removeEventListener('blur', finishEdit);
    };
    layerEl.addEventListener('blur', finishEdit);
  };

  const handleWishFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const n = wishName.trim();
    const m = wishMsg.trim() || (wishAttend === 'Hân hạnh tham dự' ? 'Hẹn gặp hai bạn trong ngày vui!' : 'Chúc hai bạn trăm năm hạnh phúc!');
    if (!n) return;
    onSubmitWish(n, m, wishSide, wishAttend);
    setWishMsg('');
  };

  const handleCopyAccount = (acc: string, label: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(acc).catch(() => {});
    }
    onNotify(`Đã sao chép STK ${label}: ${acc}`);
  };

  const fontVars = useMemo(() => getFontVars(state.typography.pair), [state.typography.pair]);
  const cal = useMemo(() => buildCalendarData(state.schedule.date), [state.schedule.date]);
  const dateParts = useMemo(
    () => formatDentelleDateParts(state.schedule.date),
    [state.schedule.date],
  );
  const initials = useMemo(
    () => getCoupleInitials(state.couple.groomShort, state.couple.brideShort),
    [state.couple.groomShort, state.couple.brideShort],
  );
  const groomQr = useMemo(
    () => buildVietQrUrl(state.gift.groomBank, state.gift.groomAcc, state.gift.groomHolder),
    [state.gift.groomBank, state.gift.groomAcc, state.gift.groomHolder],
  );
  const brideQr = useMemo(
    () => buildVietQrUrl(state.gift.brideBank, state.gift.brideAcc, state.gift.brideHolder),
    [state.gift.brideBank, state.gift.brideAcc, state.gift.brideHolder],
  );

  // Prepare 6 frames for the 2 photobooth strips
  const albumPhotos = useMemo(() => {
    const src = state.media.album;
    if (src.length === 0) return [];
    const filled = [...src];
    while (filled.length < 6) {
      filled.push(src[filled.length % src.length]);
    }
    return filled.slice(0, 6);
  }, [state.media.album]);

  const cardCssVars = useMemo(
    () =>
      ({
        '--primary': state.theme.primary,
        '--accent': state.theme.accent,
        '--bg': state.theme.bg,
        '--text': state.theme.text,
        '--velvet': state.theme.velvet || '#3E0A16',
        '--font-display': fontVars.d,
        '--font-heading': fontVars.h,
        '--font-body': fontVars.b,
        '--font-script': fontVars.script,
        '--scale-title': state.typography.scaleTitle,
        '--scale-couple': state.typography.scaleCouple,
        '--scale-body': state.typography.scaleBody,
      }) as CSSProperties,
    [state.theme, state.typography, fontVars],
  );

  const getLayerProps = (
    id: string,
    name: string,
    type: 'text' | 'block',
    baseClass: string,
    extraStyle?: CSSProperties,
    bindPath?: string,
    isCustom = false,
  ) => {
    const l = state.layers[id];
    const cls = [
      'mq-layer',
      baseClass,
      l?.hidden ? 'mq-layer-hidden' : '',
      l?.locked ? 'is-locked' : '',
      selectedLayerId === id && editMode ? 'is-selected' : '',
      editingLayerId === id ? 'is-editing' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return {
      'data-layer-id': id,
      'data-layer-name': name,
      'data-layer-type': type,
      ...(bindPath ? { 'data-bind': bindPath } : {}),
      ...(isCustom ? { 'data-custom': '1' } : {}),
      className: cls,
      style: { ...extraStyle, ...buildLayerStyleObject(l, isCustom) },
    };
  };

  const selectedStyle = selectedLayerId ? state.layers[selectedLayerId] || {} : {};
  const guestDisplay = guestNameOverride?.trim() || state.couple.previewGuest || 'Anh Huy';

  return (
    <section
      id="canvasWorkspace"
      aria-label={standaloneGuest ? 'Thiệp cưới trực tuyến' : 'Khung thiết kế thiệp cưới trực tiếp'}
      className={
        standaloneGuest
          ? 'w-full min-h-[100dvh] bg-[#24060d] flex justify-center items-start overflow-hidden'
          : `${
              visibleOnMobile ? 'flex' : 'hidden lg:flex'
            } flex-1 studio-grid-bg overflow-auto justify-center items-start p-4 sm:p-5 relative`
      }
    >
      <div
        className={
          standaloneGuest
            ? 'w-full max-w-[430px] h-[100dvh] shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden relative'
            : deviceMode === 'mobile'
              ? 'device-shell-mobile'
              : 'device-shell-desktop'
        }
        style={standaloneGuest ? undefined : { transform: `scale(${zoom})` }}
      >
        <div
          className={standaloneGuest ? 'device-viewport device-viewport-standalone' : 'device-viewport'}
        >
          {/* ==================== FULL-SCREEN 0.8s VELVET CURTAIN ENVELOPE OVERLAY ==================== */}
          {state.sections.envelope && (
            <div
              className={`mq-envelope ${envelopeOpen ? 'opened' : ''}`}
              style={cardCssVars}
              data-testid="envelope-overlay"
              aria-hidden={envelopeOpen}
            >
              {/* Left & Right Velvet Drapery Curtains */}
              <div
                className="mq-curtain-panel mq-curtain-left de-velvet-surface"
                data-testid="envelope-curtain-left"
                aria-hidden="true"
              />
              <div
                className="mq-curtain-panel mq-curtain-right de-velvet-surface"
                data-testid="envelope-curtain-right"
                aria-hidden="true"
              />

              {/* Centered Envelope & Wax Seal */}
              <div className="mq-envelope-content">
                <div className="text-center mb-6">
                  <div
                    className="text-[10.5px] tracking-[0.34em] uppercase text-[#f7ece2]/80"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    KÍNH GỬI
                  </div>
                  <div
                    className="text-[40px] leading-tight text-[#fdf9f4] mt-1"
                    style={{ fontFamily: 'var(--font-script)' }}
                  >
                    {guestDisplay}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenEnvelopeClick}
                  aria-label="Mở thiệp"
                  className="group relative border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f5e1cf]"
                >
                  <div className="de-env-box">
                    <div className="de-env-fold-left" />
                    <div className="de-env-fold-right" />
                    <div className="de-env-fold-bottom" />
                    <div className="de-env-flap-top" />
                    <div className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 transition-transform duration-300 group-hover:scale-105">
                      <RoseWaxSeal size={68} />
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleOpenEnvelopeClick}
                  className="mt-6 flex items-center gap-3 bg-transparent border-0 cursor-pointer text-[#f6ebe0]/85 hover:text-white transition-colors"
                >
                  <span className="h-px w-6 bg-[#f6ebe0]/45" aria-hidden="true" />
                  <span
                    className="text-[13px] italic border-b border-[#f6ebe0]/40 pb-0.5"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Chạm vào con dấu để mở thư
                  </span>
                  <span className="h-px w-6 bg-[#f6ebe0]/45" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <div
            ref={screenRef}
            onScroll={measureSelection}
            onPointerDown={handleScreenPointerDown}
            className={`${standaloneGuest ? 'device-screen device-screen-standalone' : 'device-screen'} ${
              state.sections.envelope && !envelopeOpen ? 'device-screen-locked' : ''
            }`}
            data-testid="wedding-card-screen"
          >
            {/* Smart Center Snap Guide */}
            {snapVisible && <div className="center-snap-guide" />}

            {/* Selection Overlay + 6 Resize Handles */}
            {overlay && editMode && selectedLayerId && (
              <div
                className="selection-overlay"
                style={{
                  top: overlay.top,
                  left: overlay.left,
                  width: overlay.width,
                  height: overlay.height,
                }}
              >
                <div className="resize-handle handle-corner handle-nw" data-handle="nw" />
                <div className="resize-handle handle-corner handle-ne" data-handle="ne" />
                <div className="resize-handle handle-corner handle-sw" data-handle="sw" />
                <div className="resize-handle handle-corner handle-se" data-handle="se" />
                <div
                  className="resize-handle handle-edge handle-w"
                  data-handle="w"
                  title="Kéo chỉnh chiều rộng"
                />
                <div
                  className="resize-handle handle-edge handle-e"
                  data-handle="e"
                  title="Kéo chỉnh chiều rộng"
                />
              </div>
            )}

            {/* Live Dentelle Wedding Card */}
            <div
              ref={stageRef}
              onDoubleClick={handleStageDoubleClick}
              className={`mq-card ${editMode ? 'edit-mode-active' : ''}`}
              style={cardCssVars}
              data-testid="wedding-card-stage"
            >
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none z-50"
                aria-hidden="true"
              />

              {/* Custom Free Layers */}
            {state.customLayers.map((cl) => (
              <div
                key={cl.id}
                {...getLayerProps(
                  cl.id,
                  cl.name,
                  cl.kind === 'sticker' ? 'block' : 'text',
                  'mq-custom-layer',
                  cl.kind === 'sticker'
                    ? { fontSize: 38, lineHeight: 1 }
                    : { fontSize: 18, fontWeight: 600, color: '#f9f3eb' },
                  undefined,
                  true,
                )}
              >
                {cl.text}
              </div>
            ))}

            {/* ==================== PART 1: VELVET HERO FLATLAY + COUNTDOWN ==================== */}
            <div className="de-velvet-surface text-[#f8f1e8]">
              {/* 1. KEEPSAKE FLATLAY HERO ("Bìa thiệp") */}
              <div className="relative pt-8 pb-9 px-3 overflow-hidden" id="sec-hero">
                {/* Top caption */}
                <div className="flex items-center justify-center gap-3 mb-5">
                  <span className="h-px w-8 bg-[#f5e7da]/35" aria-hidden="true" />
                  <div
                    {...getLayerProps(
                      'hero-badge',
                      'Tiêu đề bìa thiệp',
                      'text',
                      'de-kicker-light',
                      undefined,
                      'couple.topTitle',
                    )}
                  >
                    {state.couple.topTitle}
                  </div>
                  <span className="h-px w-8 bg-[#f5e7da]/35" aria-hidden="true" />
                </div>

                {/* Flatlay Keepsakes Canvas */}
                <div className="relative max-w-[366px] mx-auto">
                  {/* ROW 1: Save-the-date Ivory Card (left) + Oval Lace Doily Photo (right) */}
                  <div className="relative flex items-start justify-between pt-2">
                    {/* Tilted Save-the-Date Card */}
                    <div
                      onClick={() => {
                        if (!editMode) scrollToSection('sec-letter');
                      }}
                      className={`de-keepsake-btn relative w-[64%] -rotate-[3.5deg] bg-[#f9f4ec] p-2 shadow-[0_18px_36px_rgba(0,0,0,0.45)] z-10 ${
                        !editMode ? 'cursor-pointer' : ''
                      }`}
                    >
                      {/* Burgundy Satin Bow pinned top-left */}
                      <SatinRibbonBow
                        size={58}
                        className="absolute -top-5 -left-6 -rotate-[22deg] drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] pointer-events-none z-20"
                      />
                      <div className="border border-[#6e1626]/25 px-3 py-5 text-center">
                        <div
                          className="text-[8.5px] tracking-[0.26em] uppercase text-[#6e5650] mb-1.5"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {state.couple.quote || 'LƯU LẠI NGÀY VUI'}
                        </div>
                        <div
                          {...getLayerProps(
                            'groom-name',
                            'Tên Chú Rể (Bìa)',
                            'text',
                            '',
                            {
                              fontFamily: 'var(--font-display)',
                              fontSize: `calc(31px * var(--scale-couple))`,
                              color: 'var(--primary)',
                              lineHeight: 1.08,
                            },
                            'couple.groomShort',
                          )}
                        >
                          {state.couple.groomShort}
                        </div>
                        <div
                          {...getLayerProps('amp-symbol', 'Ký hiệu &', 'text', '', {
                            fontFamily: 'var(--font-heading)',
                            fontStyle: 'italic',
                            fontSize: `calc(15px * var(--scale-couple))`,
                            color: '#8f6c60',
                            lineHeight: 1,
                            margin: '2px 0',
                          })}
                        >
                          &amp;
                        </div>
                        <div
                          {...getLayerProps(
                            'bride-name',
                            'Tên Cô Dâu (Bìa)',
                            'text',
                            '',
                            {
                              fontFamily: 'var(--font-display)',
                              fontSize: `calc(31px * var(--scale-couple))`,
                              color: 'var(--primary)',
                              lineHeight: 1.08,
                            },
                            'couple.brideShort',
                          )}
                        >
                          {state.couple.brideShort}
                        </div>

                        <div className="flex items-center justify-center gap-1.5 my-2.5" aria-hidden="true">
                          <span className="h-px w-8 bg-[#6e1626]/35" />
                          <span className="w-1 h-1 rotate-45 bg-[#6e1626]" />
                          <span className="h-px w-8 bg-[#6e1626]/35" />
                        </div>

                        <div
                          {...getLayerProps('wedding-date', 'Ngày Cưới (Bìa)', 'text', '', {
                            fontFamily: 'var(--font-heading)',
                            fontSize: 13,
                            fontWeight: 600,
                            letterSpacing: '0.16em',
                            color: '#3a2825',
                            fontVariantNumeric: 'tabular-nums',
                          })}
                        >
                          {dateParts.shortDot}
                        </div>
                        <div
                          className="text-[10px] italic text-[#7a6159] mt-1"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {dateParts.weekday} · {state.schedule.time} · {state.schedule.city || 'Hà Nội'}
                        </div>
                      </div>
                    </div>

                    {/* Oval White Lace Doily Photo Frame */}
                    <div
                      {...getLayerProps(
                        'hero-photo',
                        'Khung Ren Ảnh Bìa',
                        'block',
                        'de-keepsake-btn w-[43%] -ml-6 mt-3 rotate-[4deg] z-20',
                      )}
                      onClick={() => {
                        if (!editMode) scrollToSection('sec-story');
                      }}
                    >
                      <LaceDoilyOvalFrame
                        src={state.media.heroPhoto}
                        alt={`Ảnh cưới ${state.couple.groomShort} & ${state.couple.brideShort}`}
                      />
                    </div>
                  </div>

                  {/* ROW 2: Double-Heart Vintage Locket (left) + Photobooth Film Strip (right) */}
                  <div className="relative flex items-center justify-between -mt-2 px-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (!editMode) scrollToSection('sec-couple');
                      }}
                      aria-label="Cô dâu và chú rể"
                      className="de-keepsake-btn bg-transparent border-0 p-0 -ml-2 mt-4 cursor-pointer text-left"
                    >
                      <DoubleHeartLocket
                        groomSrc={state.media.groomPhoto}
                        brideSrc={state.media.bridePhoto}
                        groomName={state.couple.groomShort}
                        brideName={state.couple.brideShort}
                      />
                    </button>

                    {/* Tilted 3-Frame Photobooth Strip */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!editMode) scrollToSection('sec-album');
                      }}
                      aria-label="Album ảnh"
                      className="de-keepsake-btn de-filmstrip w-[128px] rotate-[5.5deg] border-0 cursor-pointer text-center mr-1 -mt-2"
                    >
                      <div className="flex flex-col gap-1.5">
                        {(albumPhotos.slice(0, 3).length > 0
                          ? albumPhotos.slice(0, 3)
                          : [state.media.heroPhoto, state.media.groomPhoto, state.media.bridePhoto]
                        ).map((imgSrc, idx) => (
                          <ResilientPhoto
                            key={`hero-strip-${idx}`}
                            src={imgSrc}
                            alt={`Khoảnh khắc ${idx + 1}`}
                            className="w-full aspect-[4/3.1] object-cover"
                          />
                        ))}
                      </div>
                      <div
                        className="mt-2 text-[9.5px] italic text-[#6c554d] tracking-wider"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {initials.label} · {dateParts.shortCompact}
                      </div>
                    </button>
                  </div>

                  {/* ROW 3: Spinning Vinyl Record (bottom-left) + Antique Silver Tray & RSVP Note (bottom-right) */}
                  <div className="relative flex items-end justify-between -mt-5 pt-2">
                    {/* Vinyl Disc */}
                    <button
                      type="button"
                      onClick={toggleMusic}
                      aria-label={musicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                      className="de-keepsake-btn bg-transparent border-0 p-0 -ml-8 mb-4 cursor-pointer z-20 relative"
                    >
                      <SpinningVinyl initials={initials} playing={musicPlaying} />
                      <span
                        className="absolute bottom-0 left-12 bg-[#f9f4ec] text-[#591623] text-[9px] italic px-2 py-0.5 shadow-md whitespace-nowrap"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        • {musicPlaying ? 'Đang phát' : 'Bật nhạc'}
                      </span>
                    </button>

                    {/* Ornate Silver Tray with Pearls, Ring Box & RSVP Card */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!editMode) scrollToSection('sec-rsvp');
                      }}
                      aria-label="Xác nhận tham dự"
                      className="de-keepsake-btn relative w-[246px] bg-transparent border-0 p-0 cursor-pointer -mr-3 z-10 text-left"
                    >
                      <div className="relative">
                        <div
                          style={{
                            WebkitMaskImage:
                              'radial-gradient(ellipse 90% 88% at 50% 50%, #000 66%, transparent 99%)',
                            maskImage:
                              'radial-gradient(ellipse 90% 88% at 50% 50%, #000 66%, transparent 99%)',
                          }}
                        >
                          <ResilientPhoto
                            src={DENTELLE_ASSETS.silverTray}
                            alt="Khay bạc kỷ vật cùng nhẫn cưới và ngọc trai"
                            className="w-full aspect-[4/3] object-cover block drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
                          />
                        </div>
                        {/* Tilted RSVP letterpress card resting on tray */}
                        <div className="absolute top-[16%] left-[29%] w-[52%] rotate-[6deg] bg-[#faf5ec]/95 p-1 shadow-lg border border-[#6e1626]/20">
                          <div className="border border-[#6e1626]/25 px-2 py-2.5 text-center">
                            <div
                              className="text-[6.5px] tracking-[0.2em] uppercase text-[#7b5d56]"
                              style={{ fontFamily: 'var(--font-heading)' }}
                            >
                              KÍNH MỜI HỒI ÂM
                            </div>
                            <div
                              className="text-[21px] leading-tight text-[#6e1626] my-0.5"
                              style={{ fontFamily: 'var(--font-script)' }}
                            >
                              Hồi âm
                            </div>
                            <div
                              className="text-[7px] italic text-[#7b5d56]"
                              style={{ fontFamily: 'var(--font-heading)' }}
                            >
                              trước ngày vui
                            </div>
                          </div>
                        </div>
                        {/* Paper keepsake tag */}
                        <span
                          className="absolute bottom-2.5 right-3 -rotate-[3deg] bg-[#faf5ec] text-[#5c1523] text-[10px] italic px-2.5 py-0.5 shadow-md"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          • Xác nhận tham dự
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Scroll cue */}
                <button
                  type="button"
                  onClick={() => scrollToSection('sec-countdown')}
                  className="mt-7 mx-auto flex flex-col items-center gap-1.5 bg-transparent border-0 text-[#f5e9dd]/80 hover:text-white cursor-pointer"
                >
                  <span
                    className="text-[12px] italic"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Chạm vào từng kỷ vật, hoặc kéo xuống để đọc thư
                  </span>
                  <ChevronDown className="w-4 h-4 opacity-70" aria-hidden="true" />
                </button>
              </div>

              {/* 2. ĐẾM NGƯỢC ("Ngày chung đôi" over burgundy velvet) */}
              {state.sections.countdown && (
                <div
                  id="sec-countdown"
                  className="px-5 pt-7 pb-11 text-center border-t border-[#f8e7d9]/12"
                >
                  <div className="de-kicker-light">ĐẾM NGƯỢC</div>
                  <h2 className="de-script-heading-light mt-1">Ngày chung đôi</h2>
                  <DentelleDivider light />

                  <div
                    {...getLayerProps(
                      'countdown-widget',
                      'Khối Đếm Ngược',
                      'block',
                      'grid grid-cols-4 gap-2.5 mt-5',
                    )}
                  >
                    {[
                      { val: countdown.days, label: 'NGÀY' },
                      { val: countdown.hours, label: 'GIỜ' },
                      { val: countdown.minutes, label: 'PHÚT' },
                      { val: countdown.seconds, label: 'GIÂY' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="border border-[#f7e7da]/28 bg-black/15 py-4 px-1 text-center"
                      >
                        <div
                          className="text-[28px] leading-none text-[#f9f2ea] font-normal tabular-nums"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {item.val}
                        </div>
                        <div
                          className="text-[8.5px] tracking-[0.22em] text-[#f3dfd0]/75 mt-2"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p
                    className="mt-5 text-[12.5px] italic text-[#f5e7da]/75"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    {dateParts.fullVi}
                  </p>
                </div>
              )}
            </div>

            {/* ==================== PART 2: CHAMPAGNE SILK SATIN EDITORIAL BODY ==================== */}
            <div className="de-silk-surface pb-24">
              {/* 3. THƯ MỜI (Scalloped Lace Cotton Paper Sheet) */}
              <div id="sec-letter" className="px-4 pt-9 pb-8">
                <div className="de-scallop-letter">
                  <ScallopedLaceEdge position="top" />
                  <div className="de-scallop-body text-center">
                    {/* Perforated lace dots */}
                    <div
                      className="flex items-center justify-center gap-2.5 mb-5 opacity-30"
                      aria-hidden="true"
                    >
                      {Array.from({ length: 13 }, (_, i) => (
                        <span key={i} className="w-1 h-1 rounded-full bg-[#7c5c54]" />
                      ))}
                    </div>

                    <div
                      {...getLayerProps(
                        'invite-title',
                        'Tiêu đề Thư Mời',
                        'text',
                        'de-kicker',
                        { color: 'var(--primary)', letterSpacing: '0.32em' },
                        'couple.inviteTitle',
                      )}
                    >
                      {state.couple.inviteTitle}
                    </div>

                    {/* Two families */}
                    <div className="grid grid-cols-2 gap-3 mt-5 pb-5 border-b border-[#6e1626]/14">
                      <div>
                        <div className="text-[9.5px] tracking-[0.22em] uppercase text-[#8b6b62] mb-1">
                          NHÀ TRAI
                        </div>
                        <div className="text-[13.5px] font-medium text-[#3a2825] leading-snug">
                          {state.couple.groomFather}
                        </div>
                        <div className="text-[13.5px] font-medium text-[#3a2825] leading-snug">
                          {state.couple.groomMother}
                        </div>
                      </div>
                      <div>
                        <div className="text-[9.5px] tracking-[0.22em] uppercase text-[#8b6b62] mb-1">
                          NHÀ GÁI
                        </div>
                        <div className="text-[13.5px] font-medium text-[#3a2825] leading-snug">
                          {state.couple.brideFather}
                        </div>
                        <div className="text-[13.5px] font-medium text-[#3a2825] leading-snug">
                          {state.couple.brideMother}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 text-[10px] tracking-[0.28em] uppercase text-[#8b6b62]">
                      TRÂN TRỌNG KÍNH MỜI
                    </div>

                    <div
                      {...getLayerProps('guest-pill', 'Tên Khách Mời (Thư mời)', 'text', '', {
                        fontFamily: 'var(--font-script)',
                        fontSize: 34,
                        color: 'var(--primary)',
                        lineHeight: 1.2,
                        margin: '4px 0 8px',
                      })}
                    >
                      {guestDisplay}
                    </div>

                    <p
                      {...getLayerProps(
                        'invite-msg',
                        'Nội dung Thư Mời',
                        'text',
                        'text-[13.5px] leading-relaxed text-[#4b3833] max-w-[285px] mx-auto',
                        undefined,
                        'couple.inviteText',
                      )}
                    >
                      {state.couple.inviteText}
                    </p>

                    <div
                      className="mt-5 text-[34px] leading-tight"
                      style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                    >
                      <span>{state.couple.groomShort}</span>
                      <span className="mx-2 text-[22px] text-[#9b7669]">&amp;</span>
                      <span>{state.couple.brideShort}</span>
                    </div>

                    {/* Signature Dentelle Date Lockup */}
                    <div className="mt-5 flex items-center justify-center gap-3.5 max-w-[270px] mx-auto">
                      <div className="flex-1 border-t border-b border-[#6e1626]/22 py-1.5 text-center">
                        <div className="text-[9.5px] tracking-[0.2em] uppercase text-[#6e524a]">
                          {dateParts.weekday}
                        </div>
                        <div className="text-[12.5px] text-[#3a2825] tabular-nums mt-0.5">
                          {state.schedule.time}
                        </div>
                      </div>
                      <div
                        className="text-[46px] leading-none font-normal tabular-nums px-1"
                        style={{ fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}
                      >
                        {dateParts.day}
                      </div>
                      <div className="flex-1 border-t border-b border-[#6e1626]/22 py-1.5 text-center">
                        <div className="text-[9.5px] tracking-[0.2em] uppercase text-[#6e524a]">
                          THÁNG {dateParts.month}
                        </div>
                        <div className="text-[12.5px] text-[#3a2825] tabular-nums mt-0.5">
                          {dateParts.year}
                        </div>
                      </div>
                    </div>

                    <p className="mt-3.5 text-[12.5px] italic text-[#7a6058]">
                      {state.schedule.lunarDate}
                    </p>

                    <div
                      className="mt-4 text-[11px] font-semibold tracking-[0.24em] uppercase"
                      style={{ color: 'var(--primary)' }}
                    >
                      {state.schedule.ev1.venue}
                    </div>
                    <p className="text-[12.5px] text-[#59443e] mt-0.5">
                      {state.schedule.ev1.address}
                    </p>
                  </div>
                  <ScallopedLaceEdge position="bottom" />
                </div>
              </div>

              {/* 4. CÔ DÂU & CHÚ RỂ ("Hai chúng mình" — Staggered Oval Lace Doily Frames) */}
              {state.sections.family && (
                <div id="sec-couple" className="px-4 py-9 text-center">
                  <div className="de-kicker">CÔ DÂU &amp; CHÚ RỂ</div>
                  <h2 className="de-script-heading mt-1">Hai chúng mình</h2>
                  <DentelleDivider />

                  <div className="relative grid grid-cols-2 gap-2.5 items-start mt-6">
                    {/* Groom — higher */}
                    <div
                      {...getLayerProps('family-groom', 'Khung Ren Chú Rể', 'block', 'flex flex-col items-center')}
                    >
                      <LaceDoilyOvalFrame
                        src={state.media.groomPhoto}
                        alt={`Chú rể ${state.couple.groomShort}`}
                        className="w-[156px]"
                      />
                      <div className="w-full -mt-2 bg-[#f9f5ee]/92 px-2.5 py-3.5 shadow-[0_8px_20px_rgba(58,20,28,0.12)] border border-[#6e1626]/12">
                        <div className="text-[9px] tracking-[0.26em] uppercase text-[#8b6b62]">
                          CHÚ RỂ
                        </div>
                        <div
                          className="text-[24px] leading-tight mt-0.5"
                          style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                        >
                          {state.couple.groomShort}
                        </div>
                        <p className="text-[11.5px] italic text-[#5e4942] mt-1 leading-snug">
                          {state.couple.groomBio}
                        </p>
                      </div>
                    </div>

                    {/* Floating "&" between portraits */}
                    <span
                      className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-[22px] italic pointer-events-none z-10"
                      style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                      aria-hidden="true"
                    >
                      &amp;
                    </span>

                    {/* Bride — staggered slightly lower */}
                    <div
                      {...getLayerProps(
                        'family-bride',
                        'Khung Ren Cô Dâu',
                        'block',
                        'flex flex-col items-center mt-8',
                      )}
                    >
                      <LaceDoilyOvalFrame
                        src={state.media.bridePhoto}
                        alt={`Cô dâu ${state.couple.brideShort}`}
                        className="w-[156px]"
                      />
                      <div className="w-full -mt-2 bg-[#f9f5ee]/92 px-2.5 py-3.5 shadow-[0_8px_20px_rgba(58,20,28,0.12)] border border-[#6e1626]/12">
                        <div className="text-[9px] tracking-[0.26em] uppercase text-[#8b6b62]">
                          CÔ DÂU
                        </div>
                        <div
                          className="text-[24px] leading-tight mt-0.5"
                          style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                        >
                          {state.couple.brideShort}
                        </div>
                        <p className="text-[11.5px] italic text-[#5e4942] mt-1 leading-snug">
                          {state.couple.brideBio}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. CÂU CHUYỆN TÌNH YÊU ("Chuyện chúng mình") */}
              {state.sections.story && (
                <div id="sec-story" className="px-4 py-8 text-center">
                  <div className="de-kicker">CÂU CHUYỆN</div>
                  <h2 className="de-script-heading mt-1">Chuyện chúng mình</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'story-block',
                      'Khối Câu Chuyện',
                      'block',
                      'de-stationery-card mt-5 text-left',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <div className="overflow-hidden mb-4 border border-[#6e1626]/15">
                        <ResilientPhoto
                          src={albumPhotos[0] || state.media.heroPhoto}
                          alt="Khoảnh khắc câu chuyện tình yêu"
                          className="w-full aspect-[4/3] object-cover grayscale contrast-105"
                        />
                      </div>
                      <p className="text-[13.5px] leading-relaxed text-[#46332e]">
                        {state.couple.storyP1}
                      </p>
                      {state.couple.storyP2 && (
                        <p className="text-[13.5px] leading-relaxed text-[#46332e] mt-3">
                          {state.couple.storyP2}
                        </p>
                      )}
                      <div
                        className="mt-4 text-right text-[24px]"
                        style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                      >
                        {state.couple.groomShort} &amp; {state.couple.brideShort}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. LỊCH NGÀY CƯỚI ("Lưu lại ngày này") */}
              {state.sections.calendar && (
                <div id="sec-calendar" className="px-4 py-8 text-center">
                  <div className="de-kicker">LƯU LẠI NGÀY NÀY</div>
                  <h2 className="de-script-heading mt-1">
                    Tháng {cal.month} · {cal.year}
                  </h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'calendar-widget',
                      'Khối Lịch Tháng',
                      'block',
                      'de-stationery-card mt-5',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <div className="de-cal-grid">
                        {cal.weekdays.map((dow) => (
                          <div
                            key={dow}
                            className="text-[10px] tracking-widest uppercase text-[#8b6b62] font-semibold pb-1.5"
                          >
                            {dow}
                          </div>
                        ))}
                        {Array.from({ length: cal.leadingEmpty }, (_, i) => (
                          <div key={`empty-${i}`} />
                        ))}
                        {Array.from({ length: cal.daysInMonth }, (_, i) => {
                          const day = i + 1;
                          const isWed = day === cal.weddingDay;
                          return (
                            <div key={day} className="de-cal-cell">
                              {isWed ? (
                                <span className="relative inline-flex items-center justify-center w-8 h-8">
                                  <svg
                                    viewBox="0 0 32 30"
                                    className="w-8 h-8 absolute inset-0"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="M16 28 C16 28, 3 19.5, 3 10.5 C3 5.5, 7 2, 11.5 2 C14.2 2, 15.5 3.6, 16 5 C16.5 3.6, 17.8 2, 20.5 2 C25 2, 29 5.5, 29 10.5 C29 19.5, 16 28, 16 28 Z"
                                      fill="var(--primary)"
                                    />
                                  </svg>
                                  <span className="relative z-10 text-[12px] font-semibold text-[#fdf9f4]">
                                    {day}
                                  </span>
                                </span>
                              ) : (
                                <span>{day}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-[#6e1626]/14">
                        <div className="text-[12.5px] font-medium text-[#3f2c28]">
                          {dateParts.fullVi}
                        </div>
                        <div className="text-[11.5px] italic text-[#7a6058] mt-0.5">
                          {state.schedule.lunarDate}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 7. THỜI GIAN & ĐỊA ĐIỂM ("Hẹn gặp bạn") */}
              <div id="sec-events" className="px-4 py-8 text-center">
                <div className="de-kicker">THỜI GIAN &amp; ĐỊA ĐIỂM</div>
                <h2 className="de-script-heading mt-1">Hẹn gặp bạn</h2>
                <DentelleDivider />

                <div className="space-y-4 mt-5">
                  {[
                    { id: 'event-1', name: 'Thẻ Sự Kiện 1', ev: state.schedule.ev1 },
                    { id: 'event-2', name: 'Thẻ Sự Kiện 2', ev: state.schedule.ev2 },
                  ].map(({ id, name, ev }) => {
                    const gcalUrl = buildGoogleCalendarUrl(
                      `${ev.title} · ${state.couple.groomShort} & ${state.couple.brideShort}`,
                      state.schedule.date,
                      ev.time,
                      `${ev.venue}, ${ev.address}`,
                      `Thiệp mời cưới của ${state.couple.groomShort} & ${state.couple.brideShort}`,
                    );
                    return (
                      <div
                        key={id}
                        {...getLayerProps(id, name, 'block', 'de-stationery-card text-center')}
                      >
                        <div className="de-stationery-inner">
                          <h3
                            className="text-[26px] leading-tight"
                            style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                          >
                            {ev.title}
                          </h3>
                          <div
                            className="text-[22px] font-semibold text-[#3a2825] tabular-nums mt-1"
                            style={{ fontFamily: 'var(--font-heading)' }}
                          >
                            {ev.time}
                          </div>
                          <div className="text-[12px] tracking-wide text-[#7a6058]">
                            {dateParts.weekday} · {dateParts.day}.{dateParts.month}.{dateParts.year}
                          </div>
                          <div className="mt-3 text-[13px] font-semibold tracking-wider uppercase text-[#4d2027]">
                            {ev.venue}
                          </div>
                          <div className="text-[12.5px] text-[#5e4942] mt-0.5">{ev.address}</div>
                          <div className="mt-4 flex items-center justify-center gap-2.5 flex-wrap">
                            <a
                              href={ev.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                if (editMode) e.preventDefault();
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11.5px] font-medium border border-[#6e1626]/40 text-[#6e1626] hover:bg-[#6e1626] hover:text-white transition-colors"
                            >
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Chỉ đường</span>
                            </a>
                            <a
                              href={gcalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                if (editMode) e.preventDefault();
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11.5px] font-medium border border-[#8b6b62]/35 text-[#4b3833] hover:bg-[#4b3833] hover:text-white transition-colors"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Thêm vào lịch</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 8. LỊCH TRÌNH ("Ngày hôm ấy") */}
              {state.sections.timeline && state.schedule.timeline.length > 0 && (
                <div id="sec-timeline" className="px-4 py-8 text-center">
                  <div className="de-kicker">LỊCH TRÌNH</div>
                  <h2 className="de-script-heading mt-1">Ngày hôm ấy</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'timeline-block',
                      'Khối Lịch Trình',
                      'block',
                      'de-stationery-card mt-5',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <ol className="relative space-y-3.5 text-left pl-6 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[#6e1626]/25">
                        {state.schedule.timeline.map((item) => (
                          <li key={item.id} className="relative flex items-baseline gap-3">
                            <span
                              className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border border-[#6e1626] bg-[#f9f5ee]"
                              aria-hidden="true"
                            />
                            <span
                              className="text-[13.5px] font-semibold tabular-nums w-12 shrink-0"
                              style={{ color: 'var(--primary)' }}
                            >
                              {item.time}
                            </span>
                            <span className="text-[13.5px] text-[#43302b]">{item.title}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              )}

              {/* 9. ALBUM ẢNH ("Những khoảnh khắc" — Twin Tilted Photobooth Strips) */}
              {state.sections.album && albumPhotos.length > 0 && (
                <div id="sec-album" className="px-4 py-8 text-center">
                  <div className="de-kicker">ALBUM</div>
                  <h2 className="de-script-heading mt-1">Những khoảnh khắc</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'gallery-block',
                      'Khối Album Photobooth',
                      'block',
                      'grid grid-cols-2 gap-3 mt-6 px-1',
                    )}
                  >
                    {[albumPhotos.slice(0, 3), albumPhotos.slice(3, 6)].map((strip, stripIdx) => (
                      <div
                        key={`strip-${stripIdx}`}
                        className={`de-filmstrip ${
                          stripIdx === 0 ? '-rotate-[2.2deg]' : 'rotate-[2.2deg] mt-3'
                        }`}
                      >
                        <div className="flex flex-col gap-2">
                          {strip.map((src, idx) => (
                            <button
                              key={`photo-${stripIdx}-${idx}`}
                              type="button"
                              onClick={() => {
                                if (!editMode) setLightboxSrc(src);
                              }}
                              aria-label={`Xem lớn ảnh cưới ${stripIdx * 3 + idx + 1}`}
                              className="border-0 p-0 bg-transparent cursor-pointer overflow-hidden block"
                            >
                              <ResilientPhoto
                                src={src}
                                alt={`Ảnh cưới ${stripIdx * 3 + idx + 1}`}
                                className="w-full aspect-[4/3.2] object-cover hover:scale-105 transition-transform duration-300"
                              />
                            </button>
                          ))}
                        </div>
                        <div
                          className="mt-2.5 text-[11px] italic text-[#7a6058]"
                          style={{ fontFamily: 'var(--font-heading)' }}
                        >
                          {state.couple.groomShort} &amp; {state.couple.brideShort}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 inline-block bg-[#f9f5ee]/80 px-4 py-1 text-[11.5px] italic text-[#6d534b]">
                    Chạm vào ảnh để xem lớn
                  </p>
                </div>
              )}

              {/* 10. DRESS CODE ("Trang phục") */}
              {state.sections.dresscode && (
                <div id="sec-dresscode" className="px-4 py-8 text-center">
                  <div className="de-kicker">DRESS CODE</div>
                  <h2 className="de-script-heading mt-1">Trang phục</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'dresscode-block',
                      'Khối Dress Code',
                      'block',
                      'de-stationery-card mt-5',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <p className="text-[13px] italic leading-relaxed text-[#4f3a34]">
                        {state.schedule.dressCodeNote}
                      </p>
                      <div className="grid grid-cols-4 gap-2 mt-5">
                        {state.schedule.dressCodeColors.map((c) => (
                          <div key={c.name} className="flex flex-col items-center gap-1.5">
                            <span
                              className="w-11 h-11 rounded-full border-2 border-[#f9f5ee] shadow-md block"
                              style={{ backgroundColor: c.hex }}
                              aria-hidden="true"
                            />
                            <span className="text-[10.5px] text-[#5e4942] leading-tight">
                              {c.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 11. HỒI ÂM ("Bạn sẽ đến chứ?") */}
              {state.sections.rsvp && (
                <div id="sec-rsvp" className="px-4 py-8 text-center">
                  <div className="de-kicker">HỒI ÂM</div>
                  <h2 className="de-script-heading mt-1">Bạn sẽ đến chứ?</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'rsvp-block',
                      'Khối Hồi Âm RSVP',
                      'block',
                      'de-stationery-card mt-5 text-left',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <p className="text-[12.5px] italic text-center text-[#6b524a] mb-4">
                        {state.rsvp.note}
                      </p>
                      <form onSubmit={handleWishFormSubmit} className="space-y-3">
                        <div>
                          <label
                            htmlFor="dentelle-guest-name"
                            className="block text-[11px] uppercase tracking-wider text-[#6e524a] mb-1"
                          >
                            Tên của bạn *
                          </label>
                          <input
                            id="dentelle-guest-name"
                            type="text"
                            required
                            value={wishName}
                            onChange={(e) => setWishName(e.target.value)}
                            placeholder="Nhập tên của bạn..."
                            className="w-full px-3 py-2 border border-[#6e1626]/25 bg-white/85 text-[13px] text-[#3a2825] outline-none focus:border-[#6e1626]"
                          />
                        </div>

                        <fieldset>
                          <legend className="text-[11px] uppercase tracking-wider text-[#6e524a] mb-1.5">
                            Bạn là khách của
                          </legend>
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                ['khách nhà trai', 'Nhà trai'],
                                ['khách nhà gái', 'Nhà gái'],
                              ] as const
                            ).map(([val, label]) => (
                              <label
                                key={val}
                                className={`flex items-center justify-center gap-1.5 py-2 px-2 border text-[12px] cursor-pointer transition-colors ${
                                  wishSide === val
                                    ? 'border-[#6e1626] bg-[#6e1626]/10 text-[#6e1626] font-semibold'
                                    : 'border-[#6e1626]/20 bg-white/70 text-[#5e4942]'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="dentelle-side"
                                  checked={wishSide === val}
                                  onChange={() => setWishSide(val)}
                                  className="sr-only"
                                />
                                <span>{label}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>

                        <fieldset>
                          <legend className="text-[11px] uppercase tracking-wider text-[#6e524a] mb-1.5">
                            Bạn sẽ đến chứ? *
                          </legend>
                          <div className="grid grid-cols-2 gap-2">
                            {(['Hân hạnh tham dự', 'Rất tiếc, mình bận'] as const).map((opt) => (
                              <label
                                key={opt}
                                className={`flex items-center justify-center text-center py-2 px-2 border text-[11.5px] cursor-pointer transition-colors ${
                                  wishAttend === opt
                                    ? 'border-[#6e1626] bg-[#6e1626]/10 text-[#6e1626] font-semibold'
                                    : 'border-[#6e1626]/20 bg-white/70 text-[#5e4942]'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="dentelle-attend"
                                  checked={wishAttend === opt}
                                  onChange={() => setWishAttend(opt)}
                                  className="sr-only"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </fieldset>

                        <div>
                          <label
                            htmlFor="dentelle-wish-msg"
                            className="block text-[11px] uppercase tracking-wider text-[#6e524a] mb-1"
                          >
                            Lời nhắn
                          </label>
                          <textarea
                            id="dentelle-wish-msg"
                            rows={2}
                            value={wishMsg}
                            onChange={(e) => setWishMsg(e.target.value)}
                            placeholder="Gửi đôi lời chúc tới cô dâu chú rể"
                            className="w-full px-3 py-2 border border-[#6e1626]/25 bg-white/85 text-[13px] text-[#3a2825] outline-none focus:border-[#6e1626]"
                          />
                        </div>

                        <button
                          type="submit"
                          style={{ backgroundColor: 'var(--primary)' }}
                          className="w-full py-2.5 text-[12.5px] tracking-[0.18em] uppercase font-semibold text-[#faf5ee] border-0 cursor-pointer hover:opacity-95 transition-opacity"
                        >
                          Gửi hồi âm
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {/* 12. HỘP MỪNG CƯỚI ("Mừng cưới") */}
              {state.sections.gift && (
                <div id="sec-gift" className="px-4 py-8 text-center">
                  <div className="de-kicker">MỪNG CƯỚI</div>
                  <h2 className="de-script-heading mt-1">Hộp mừng cưới</h2>
                  <DentelleDivider />

                  <div
                    {...getLayerProps(
                      'gift-qr',
                      'Khối Hộp Mừng Cưới',
                      'block',
                      'de-stationery-card mt-5',
                    )}
                  >
                    <div className="de-stationery-inner">
                      <p className="text-[13px] italic leading-relaxed text-[#4f3a34]">
                        {state.gift.note}
                      </p>
                      <button
                        type="button"
                        onClick={() => setGiftModalOpen(true)}
                        style={{ backgroundColor: 'var(--primary)' }}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-[12px] tracking-[0.16em] uppercase font-semibold text-[#faf5ee] border-0 cursor-pointer hover:opacity-95 transition-opacity"
                      >
                        <Gift className="w-4 h-4" aria-hidden="true" />
                        <span>Gửi mừng cưới</span>
                      </button>

                      {/* Inline compact VietQR preview */}
                      <div className="grid grid-cols-2 gap-2.5 mt-5 pt-4 border-t border-[#6e1626]/14">
                        <div className="bg-white/75 p-2.5 border border-[#6e1626]/15">
                          <div className="text-[9.5px] tracking-widest uppercase text-[#8b6b62]">
                            NHÀ TRAI
                          </div>
                          <div
                            className="text-[11px] font-semibold mt-0.5 truncate"
                            style={{ color: 'var(--primary)' }}
                          >
                            {state.gift.groomHolder}
                          </div>
                          <VietQrImage
                            url={groomQr}
                            alt="QR Nhà Trai"
                            bank={state.gift.groomBank}
                            acc={state.gift.groomAcc}
                          />
                          <div className="text-[10px] font-mono text-[#4c3832] tabular-nums">
                            {state.gift.groomBank} · {state.gift.groomAcc}
                          </div>
                        </div>
                        <div className="bg-white/75 p-2.5 border border-[#6e1626]/15">
                          <div className="text-[9.5px] tracking-widest uppercase text-[#8b6b62]">
                            NHÀ GÁI
                          </div>
                          <div
                            className="text-[11px] font-semibold mt-0.5 truncate"
                            style={{ color: 'var(--primary)' }}
                          >
                            {state.gift.brideHolder}
                          </div>
                          <VietQrImage
                            url={brideQr}
                            alt="QR Nhà Gái"
                            bank={state.gift.brideBank}
                            acc={state.gift.brideAcc}
                          />
                          <div className="text-[10px] font-mono text-[#4c3832] tabular-nums">
                            {state.gift.brideBank} · {state.gift.brideAcc}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 13. SỔ LƯU BÚT ("Lời chúc phúc") */}
              {state.sections.rsvp && (
                <div id="sec-wishes" className="px-4 py-8 text-center">
                  <div className="de-kicker">SỔ LƯU BÚT</div>
                  <h2 className="de-script-heading mt-1">Lời chúc phúc</h2>
                  <DentelleDivider />

                  <div className="mt-5 space-y-3 text-left" data-testid="wish-board">
                    {state.rsvp.wishes.map((w) => (
                      <div key={w.id} className="de-stationery-card">
                        <div className="de-stationery-inner !py-3.5 !px-4">
                          <p className="text-[13px] italic text-[#3f2c28] leading-relaxed">
                            “{w.msg}”
                          </p>
                          <div className="mt-2 text-[11px] text-[#83665d]">
                            <span className="font-semibold" style={{ color: 'var(--primary)' }}>
                              {w.name}
                            </span>
                            {w.side ? ` · ${w.side}` : ''}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 14. LỜI CẢM ƠN ("Cảm ơn") */}
              <div id="sec-thanks" className="px-4 pt-8 pb-6 text-center">
                <div className="de-stationery-card">
                  <div className="de-stationery-inner">
                    <div className="overflow-hidden mb-5 border border-[#6e1626]/15">
                      <ResilientPhoto
                        src={state.media.heroPhoto}
                        alt={`Cảm ơn từ ${state.couple.groomShort} và ${state.couple.brideShort}`}
                        className="w-full aspect-[4/3] object-cover grayscale contrast-105"
                      />
                    </div>
                    <div
                      {...getLayerProps(
                        'footer-text',
                        'Lời Cảm Ơn',
                        'text',
                        'de-script-heading',
                        { fontSize: 34 },
                      )}
                    >
                      Cảm ơn
                    </div>
                    <p className="mt-2.5 text-[13px] italic leading-relaxed text-[#4f3a34]">
                      {state.couple.thankYouNote}
                    </p>
                    <div
                      className="mt-4 text-[26px]"
                      style={{ fontFamily: 'var(--font-script)', color: 'var(--primary)' }}
                    >
                      {state.couple.groomShort} &amp; {state.couple.brideShort}
                    </div>
                    <div className="mt-1 text-[11.5px] tracking-[0.22em] text-[#7a6058] tabular-nums">
                      {dateParts.shortDot}
                    </div>
                  </div>
                </div>

                <div className="mt-6 text-[10.5px] tracking-[0.2em] uppercase text-[#5c423b]/75">
                  Thiệp mời tạo bởi MQ Studio
                </div>
              </div>
            </div>

            {/* ==================== STICKY DENTELLE FLOATING ACTION CONTROLS ==================== */}
            <div className="sticky bottom-3 left-0 right-0 px-3.5 pb-1 flex items-end justify-between pointer-events-none z-40">
              <div className="flex flex-col gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => scrollToSection('sec-rsvp')}
                  aria-label="Đi tới xác nhận tham dự"
                  className="w-10 h-10 rounded-full bg-[#f9f4ec]/95 border border-[#6e1626]/55 text-[#6e1626] shadow-md flex items-center justify-center hover:bg-[#6e1626] hover:text-white transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-label={musicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                  data-testid="music-fab-btn"
                  data-playing={musicPlaying ? 'true' : 'false'}
                  className={`w-10 h-10 rounded-full border shadow-md flex items-center justify-center transition-colors cursor-pointer ${
                    musicPlaying
                      ? 'bg-[#6e1626] border-[#6e1626] text-white'
                      : 'bg-[#f9f4ec]/95 border-[#6e1626]/55 text-[#6e1626] hover:bg-[#6e1626] hover:text-white'
                  }`}
                >
                  <Music className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {state.sections.gift && (
                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f9f4ec]/95 border border-[#6e1626]/55 text-[#6e1626] shadow-md text-[12px] font-medium hover:bg-[#6e1626] hover:text-white transition-colors cursor-pointer"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Mừng cưới</span>
                </button>
              )}
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Album Photo Lightbox */}
      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem lớn ảnh cưới"
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Đóng ảnh"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={lightboxSrc}
            alt="Ảnh cưới phóng lớn"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-lg shadow-2xl object-contain"
          />
        </div>
      )}

      {/* Dentelle Gift Box Modal (VietQR) */}
      {giftModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hộp mừng cưới VietQR"
          onClick={() => setGiftModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#f9f5ee] text-[#3a2825] border border-[#6e1626]/30 p-5 shadow-2xl relative"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            <button
              type="button"
              onClick={() => setGiftModalOpen(false)}
              aria-label="Đóng hộp mừng cưới"
              className="absolute top-3 right-3 p-1.5 text-[#6e1626] hover:bg-[#6e1626]/10 rounded-full"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <div className="text-center mb-4">
              <div className="text-[10px] tracking-[0.26em] uppercase text-[#8b6b62]">
                MỪNG CƯỚI
              </div>
              <h3
                className="text-[32px] leading-tight text-[#6e1626]"
                style={{ fontFamily: "'Great Vibes', cursive" }}
              >
                Hộp mừng cưới
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  title: 'NHÀ TRAI',
                  holder: state.gift.groomHolder,
                  bank: state.gift.groomBank,
                  acc: state.gift.groomAcc,
                  qr: groomQr,
                },
                {
                  title: 'NHÀ GÁI',
                  holder: state.gift.brideHolder,
                  bank: state.gift.brideBank,
                  acc: state.gift.brideAcc,
                  qr: brideQr,
                },
              ].map((g) => (
                <div
                  key={g.title}
                  className="bg-white border border-[#6e1626]/20 p-3 text-center"
                >
                  <div className="text-[10px] tracking-widest uppercase text-[#8b6b62]">
                    {g.title}
                  </div>
                  <div className="text-[11px] font-bold text-[#6e1626] mt-0.5">{g.holder}</div>
                  <VietQrImage url={g.qr} alt={`QR ${g.title}`} bank={g.bank} acc={g.acc} />
                  <div className="text-[11px] font-mono text-[#3a2825] tabular-nums">
                    {g.bank} · {g.acc}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount(g.acc, g.title)}
                    className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans border border-[#6e1626]/35 text-[#6e1626] hover:bg-[#6e1626] hover:text-white transition-colors"
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Sao chép STK</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Mini-Toolbar for Selected Layer */}
      {overlay && editMode && selectedLayerId && (
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label="Thanh công cụ nhanh cho Layer"
          style={{ top: overlay.toolbarTop, left: overlay.toolbarLeft }}
          className="fixed z-50 flex items-center gap-0.5 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-xl px-1.5 py-1 shadow-2xl text-slate-100 text-[11px] whitespace-nowrap"
        >
          {overlay.isText && (
            <>
              <button
                type="button"
                onClick={() => {
                  const el = stageRef.current?.querySelector<HTMLElement>(
                    `[data-layer-id="${CSS.escape(selectedLayerId)}"]`,
                  );
                  const fallback = el ? parseFloat(window.getComputedStyle(el).fontSize) || 16 : 16;
                  onStepFontSize(selectedLayerId, -2, fallback);
                }}
                title="Giảm cỡ chữ"
                className="px-1.5 py-1 rounded-md hover:bg-slate-800 font-semibold"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = stageRef.current?.querySelector<HTMLElement>(
                    `[data-layer-id="${CSS.escape(selectedLayerId)}"]`,
                  );
                  const fallback = el ? parseFloat(window.getComputedStyle(el).fontSize) || 16 : 16;
                  onStepFontSize(selectedLayerId, 2, fallback);
                }}
                title="Tăng cỡ chữ"
                className="px-1.5 py-1 rounded-md hover:bg-slate-800 font-semibold"
              >
                A+
              </button>
              <span className="w-px h-4 bg-slate-700 mx-0.5" aria-hidden="true" />
            </>
          )}

          <button
            type="button"
            onClick={() => onToggleNowrap(selectedLayerId)}
            title="Chống xuống dòng (1 dòng)"
            className={`px-1.5 py-1 rounded-md font-semibold transition-colors ${
              selectedStyle.whiteSpace === 'nowrap'
                ? 'bg-rose-600 text-white'
                : 'hover:bg-slate-800 text-slate-200'
            }`}
          >
            1 dòng
          </button>

          <span className="w-px h-4 bg-slate-700 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onSetAlign(selectedLayerId, 'left')}
            title="Căn trái"
            aria-label="Căn trái"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <AlignLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSetAlign(selectedLayerId, 'center')}
            title="Căn giữa"
            aria-label="Căn giữa"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSetAlign(selectedLayerId, 'right')}
            title="Căn phải"
            aria-label="Căn phải"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <AlignRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span className="w-px h-4 bg-slate-700 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onStepZIndex(selectedLayerId, 1)}
            title="Đưa lên trên"
            aria-label="Đưa lên trên"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onStepZIndex(selectedLayerId, -1)}
            title="Đưa xuống dưới"
            aria-label="Đưa xuống dưới"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span className="w-px h-4 bg-slate-700 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onToggleLock(selectedLayerId)}
            title="Khóa / Mở khóa"
            aria-label="Khóa hoặc mở khóa Layer"
            className={`p-1.5 rounded-md transition-colors ${
              selectedStyle.locked ? 'bg-rose-600 text-white' : 'hover:bg-slate-800'
            }`}
          >
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onHideLayer(selectedLayerId)}
            title="Ẩn layer"
            aria-label="Ẩn Layer"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onResetLayer(selectedLayerId)}
            title="Reset vị trí & cỡ"
            aria-label="Đặt lại Layer"
            className="p-1.5 rounded-md hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {overlay.isCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustomLayer(selectedLayerId)}
              title="Xóa layer tự do"
              aria-label="Xóa Layer tự do"
              className="p-1.5 rounded-md text-rose-400 hover:bg-rose-900/50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
