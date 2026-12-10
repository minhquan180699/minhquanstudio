import type { StudioState } from '../types/studio';
import {
  buildCalendarData,
  buildGoogleCalendarUrl,
  buildVietQrUrl,
  DENTELLE_ASSETS,
  escapeHtml,
  formatDentelleDateParts,
  getCoupleInitials,
  getFontVars,
  serializeLayerStyleCss,
} from './studioLogic';

export interface ExportAssetOverrides {
  silkBg?: string;
  silverTray?: string;
}

function buildOvalLaceSvg(uid: string, imgSrc: string, alt: string): string {
  const scallops = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return { cx: (110 + Math.cos(a) * 95).toFixed(1), cy: (135 + Math.sin(a) * 119).toFixed(1) };
  });
  const eyelets = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return {
      cx: (110 + Math.cos(a) * 79).toFixed(1),
      cy: (135 + Math.sin(a) * 102).toFixed(1),
      ang: ((a * 180) / Math.PI + 90).toFixed(1),
    };
  });
  return `<svg viewBox="0 0 220 270" style="width:100%;height:auto;display:block;filter:drop-shadow(0 10px 22px rgba(0,0,0,0.32))" role="img" aria-label="${escapeHtml(alt)}">
    <defs>
      <clipPath id="ov-${uid}"><ellipse cx="110" cy="135" rx="63" ry="84"/></clipPath>
      <mask id="lm-${uid}">
        <rect width="220" height="270" fill="black"/>
        <ellipse cx="110" cy="135" rx="95" ry="119" fill="white"/>
        ${scallops.map((s) => `<circle cx="${s.cx}" cy="${s.cy}" r="10.5" fill="white"/>`).join('')}
        ${scallops.map((s) => `<circle cx="${s.cx}" cy="${s.cy}" r="4.2" fill="black"/>`).join('')}
        ${eyelets.map((e) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="4.2" ry="6.8" transform="rotate(${e.ang} ${e.cx} ${e.cy})" fill="black"/>`).join('')}
        <ellipse cx="110" cy="135" rx="64" ry="85" fill="black"/>
      </mask>
    </defs>
    <rect width="220" height="270" fill="#f6f2eb" mask="url(#lm-${uid})"/>
    <ellipse cx="110" cy="135" rx="89" ry="113" fill="none" stroke="#dcd3c7" stroke-width="1.2" stroke-dasharray="3 3"/>
    <ellipse cx="110" cy="135" rx="71" ry="93" fill="none" stroke="#e5ddd2" stroke-width="2.2"/>
    <g clip-path="url(#ov-${uid})">
      <image href="${escapeHtml(imgSrc)}" x="44" y="48" width="132" height="174" preserveAspectRatio="xMidYMid slice" style="filter:grayscale(100%) contrast(1.06)"/>
    </g>
    <ellipse cx="110" cy="135" rx="63" ry="84" fill="none" stroke="rgba(45,25,20,0.18)" stroke-width="1.2"/>
  </svg>`;
}

function buildScallopSvg(pos: 'top' | 'bottom'): string {
  const circles = Array.from(
    { length: 22 },
    (_, i) => `<circle cx="${8 + i * 16}" cy="${pos === 'top' ? 8 : 0}" r="8" fill="#f9f5ee"/>`,
  ).join('');
  return `<svg viewBox="0 0 352 8" preserveAspectRatio="none" style="width:100%;height:9px;display:block" aria-hidden="true">${circles}</svg>`;
}

const DIVIDER_DARK = `<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 0"><span style="height:1px;width:54px;background:rgba(110,22,38,0.35)"></span><svg width="34" height="12" viewBox="0 0 34 12" fill="none"><circle cx="3" cy="6" r="1.2" fill="var(--primary)"/><path d="M7 8 C10 2.5,14 2.5,17 6 C20 2.5,24 2.5,27 8" stroke="var(--primary)" stroke-width="1" fill="none"/><circle cx="17" cy="9.5" r="1.1" fill="var(--primary)"/><circle cx="31" cy="6" r="1.2" fill="var(--primary)"/></svg><span style="height:1px;width:54px;background:rgba(110,22,38,0.35)"></span></div>`;

const DIVIDER_LIGHT = `<div style="display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 0"><span style="height:1px;width:54px;background:rgba(248,240,232,0.45)"></span><svg width="34" height="12" viewBox="0 0 34 12" fill="none"><circle cx="3" cy="6" r="1.2" fill="rgba(248,240,232,0.75)"/><path d="M7 8 C10 2.5,14 2.5,17 6 C20 2.5,24 2.5,27 8" stroke="rgba(248,240,232,0.75)" stroke-width="1" fill="none"/><circle cx="17" cy="9.5" r="1.1" fill="rgba(248,240,232,0.75)"/><circle cx="31" cy="6" r="1.2" fill="rgba(248,240,232,0.75)"/></svg><span style="height:1px;width:54px;background:rgba(248,240,232,0.45)"></span></div>`;

export function generateStandaloneHtml(
  state: StudioState,
  assets: ExportAssetOverrides = {},
): string {
  const fv = getFontVars(state.typography.pair);
  const dateParts = formatDentelleDateParts(state.schedule.date);
  const cal = buildCalendarData(state.schedule.date);
  const initials = getCoupleInitials(state.couple.groomShort, state.couple.brideShort);
  const gQr = buildVietQrUrl(state.gift.groomBank, state.gift.groomAcc, state.gift.groomHolder);
  const bQr = buildVietQrUrl(state.gift.brideBank, state.gift.brideAcc, state.gift.brideHolder);
  const silkUrl = assets.silkBg || DENTELLE_ASSETS.silkBg;
  const trayUrl = assets.silverTray || DENTELLE_ASSETS.silverTray;

  const albumFilled =
    state.media.album.length > 0
      ? Array.from({ length: 6 }, (_, i) => state.media.album[i % state.media.album.length])
      : [];

  const layerAttrs = (id: string, extraClass = '', extraStyle = '') => {
    const l = state.layers[id];
    const hiddenCls = l?.hidden ? ' mq-layer-hidden' : '';
    const css = serializeLayerStyleCss(l, id.startsWith('custom-'));
    const combinedStyle = [extraStyle, css].filter(Boolean).join('; ');
    const cls = ['mq-layer', extraClass, hiddenCls].filter(Boolean).join(' ');
    return `class="${cls}"${combinedStyle ? ` style="${escapeHtml(combinedStyle)}"` : ''}`;
  };

  const calGridHtml = [
    ...cal.weekdays.map(
      (d) =>
        `<div style="font-size:10px;letter-spacing:0.12em;color:#8b6b62;font-weight:600;padding-bottom:6px">${d}</div>`,
    ),
    ...Array.from({ length: cal.leadingEmpty }, () => '<div></div>'),
    ...Array.from({ length: cal.daysInMonth }, (_, i) => {
      const day = i + 1;
      if (day === cal.weddingDay) {
        return `<div class="de-cal-cell"><span style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px"><svg viewBox="0 0 32 30" style="width:30px;height:30px;position:absolute;inset:0"><path d="M16 28 C16 28,3 19.5,3 10.5 C3 5.5,7 2,11.5 2 C14.2 2,15.5 3.6,16 5 C16.5 3.6,17.8 2,20.5 2 C25 2,29 5.5,29 10.5 C29 19.5,16 28,16 28 Z" fill="var(--primary)"/></svg><span style="position:relative;z-index:2;font-size:12px;font-weight:600;color:#fdf9f4">${day}</span></span></div>`;
      }
      return `<div class="de-cal-cell">${day}</div>`;
    }),
  ].join('');

  const customLayersHtml = state.customLayers
    .map((cl) => {
      const baseStyle =
        cl.kind === 'sticker'
          ? 'font-size:38px; line-height:1'
          : 'font-size:18px; font-weight:600; color:#f9f3eb';
      return `<div ${layerAttrs(cl.id, 'mq-custom-layer', baseStyle)}>${escapeHtml(cl.text)}</div>`;
    })
    .join('\n');

  const cfg = JSON.stringify({
    date: state.schedule.date,
    time: state.schedule.time || '17:30',
    effect: state.theme.effect,
    primary: state.theme.primary,
    accent: state.theme.accent,
    musicMode: state.media.musicMode,
    musicUrl: state.media.musicUrl,
    defaultGuest: state.couple.previewGuest || 'Anh Huy',
    lock390: state.settings.lock390,
  }).replace(/</g, '\\u003c');

  const ev1Cal = buildGoogleCalendarUrl(
    `${state.schedule.ev1.title} · ${state.couple.groomShort} & ${state.couple.brideShort}`,
    state.schedule.date,
    state.schedule.ev1.time,
    `${state.schedule.ev1.venue}, ${state.schedule.ev1.address}`,
    `Thiệp mời cưới ${state.couple.groomShort} & ${state.couple.brideShort}`,
  );
  const ev2Cal = buildGoogleCalendarUrl(
    `${state.schedule.ev2.title} · ${state.couple.groomShort} & ${state.couple.brideShort}`,
    state.schedule.date,
    state.schedule.ev2.time,
    `${state.schedule.ev2.venue}, ${state.schedule.ev2.address}`,
    `Thiệp mời cưới ${state.couple.groomShort} & ${state.couple.brideShort}`,
  );

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thiệp Cưới ${escapeHtml(state.couple.groomShort)} &amp; ${escapeHtml(state.couple.brideShort)} — MQ Studio</title>
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Dancing+Script:wght@500;600;700&family=Great+Vibes&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@300;400;500;600;700&family=Pacifico&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; background: #1d050b; display: flex; justify-content: center; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
    #viewportScaler { width: 390px; transform-origin: top center; box-shadow: 0 24px 64px rgba(0,0,0,0.6); }
    .mq-card {
      --primary: ${state.theme.primary};
      --accent: ${state.theme.accent};
      --bg: ${state.theme.bg};
      --text: ${state.theme.text};
      --velvet: ${state.theme.velvet || '#3E0A16'};
      --font-display: ${fv.d};
      --font-heading: ${fv.h};
      --font-body: ${fv.b};
      --font-script: ${fv.script};
      --scale-title: ${state.typography.scaleTitle};
      --scale-couple: ${state.typography.scaleCouple};
      --scale-body: ${state.typography.scaleBody};
      width: 100%; min-height: 100vh; position: relative; overflow: hidden;
      font-family: var(--font-body); color: var(--text); background: var(--velvet); line-height: 1.55;
    }
    .mq-layer { position: relative; display: block; box-sizing: border-box; }
    .mq-layer-hidden { display: none !important; }
    .mq-custom-layer { position: absolute; top: 120px; left: 50%; z-index: 35; padding: 4px 10px; text-align: center; }
    .de-velvet {
      background-color: var(--velvet);
      background-image:
        radial-gradient(ellipse 85% 45% at 18% 12%, color-mix(in srgb, var(--primary) 78%, #b3425c) 0%, transparent 62%),
        radial-gradient(ellipse 70% 50% at 88% 28%, rgba(255,210,218,0.13) 0%, transparent 55%),
        radial-gradient(ellipse 90% 45% at 24% 56%, rgba(16,2,6,0.72) 0%, transparent 64%),
        radial-gradient(ellipse 75% 40% at 82% 72%, color-mix(in srgb, var(--primary) 65%, #9c2b43) 0%, transparent 58%),
        linear-gradient(132deg, rgba(255,220,226,0.08) 0%, rgba(15,2,6,0.35) 38%, rgba(185,58,86,0.16) 64%, rgba(18,3,7,0.62) 100%);
      color: #f8f1e8;
    }
    .de-silk {
      background-color: #dec7bc;
      background-image: linear-gradient(180deg, rgba(246,236,229,0.24) 0%, rgba(210,178,168,0.28) 100%), url("${escapeHtml(silkUrl)}");
      background-size: cover; background-position: center top; background-repeat: repeat-y;
    }
    .de-kicker { font-family: var(--font-heading); font-size: calc(10.5px * var(--scale-title)); letter-spacing: 0.28em; text-transform: uppercase; font-weight: 600; color: rgba(58,40,37,0.72); }
    .de-kicker-light { font-family: var(--font-heading); font-size: calc(10.5px * var(--scale-title)); letter-spacing: 0.28em; text-transform: uppercase; color: rgba(249,241,232,0.82); }
    .de-script { font-family: var(--font-display); font-size: calc(38px * var(--scale-title)); line-height: 1.15; color: var(--primary); font-weight: 400; margin: 4px 0 0; }
    .de-script-light { font-family: var(--font-display); font-size: calc(40px * var(--scale-title)); line-height: 1.15; color: #f8f1e8; font-weight: 400; margin: 4px 0 0; }
    .de-box { background: rgba(249,245,238,0.87); backdrop-filter: blur(4px); border: 1px solid rgba(110,22,38,0.16); box-shadow: 0 12px 30px rgba(62,16,26,0.12); padding: 6px; }
    .de-box-in { border: 1px solid rgba(110,22,38,0.22); padding: 20px 18px; }
    .de-film { background: #faf6ef; padding: 7px 7px 14px; box-shadow: 0 14px 28px rgba(32,8,14,0.3); }
    .de-film img { width: 100%; aspect-ratio: 4 / 3.2; object-fit: cover; display: block; filter: grayscale(100%) contrast(1.06); cursor: pointer; }
    .de-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px 2px; font-variant-numeric: tabular-nums; }
    .de-cal-cell { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; font-size: 13px; }
    body.env-locked { overflow: hidden; height: 100dvh; }
    .mq-envelope { position: fixed; inset: 0; width: 100vw; height: 100dvh; z-index: 80; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; overflow: hidden; visibility: visible; transition: visibility 0s linear 0s; }
    .mq-envelope.opened { pointer-events: none; visibility: hidden; transition: visibility 0s linear 0.8s; }
    .mq-curtain { position: absolute; top: 0; bottom: 0; width: 50.1%; z-index: 1; transition: transform 0.8s cubic-bezier(0.76, 0, 0.24, 1); will-change: transform; }
    .mq-curtain::after { content: ''; position: absolute; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, rgba(255,215,222,0.06) 16px, rgba(0,0,0,0.28) 34px, rgba(255,222,228,0.05) 52px); }
    .mq-curtain-l { left: 0; border-right: 1px solid rgba(236,204,178,0.28); box-shadow: 8px 0 28px rgba(0,0,0,0.52); }
    .mq-curtain-r { right: 0; border-left: 1px solid rgba(236,204,178,0.28); box-shadow: -8px 0 28px rgba(0,0,0,0.52); }
    .mq-envelope.opened .mq-curtain-l { transform: translateX(-105%); }
    .mq-envelope.opened .mq-curtain-r { transform: translateX(105%); }
    .mq-env-inner { position: relative; z-index: 3; display: flex; flex-direction: column; align-items: center; transition: opacity 0.32s ease-out, transform 0.36s ease-out; }
    .mq-envelope.opened .mq-env-inner { opacity: 0; transform: scale(0.92) translateY(-10px); }
    .de-env-box { position: relative; width: 286px; aspect-ratio: 1.44 / 1; background: linear-gradient(155deg, color-mix(in srgb, var(--primary) 88%, #1d0409), var(--velvet)); box-shadow: 0 24px 48px rgba(0,0,0,0.6); border-radius: 2px; overflow: hidden; cursor: pointer; }
    .de-env-flap { position: absolute; top: 0; left: 0; right: 0; height: 58%; background: linear-gradient(180deg, var(--primary), var(--velvet)); clip-path: polygon(0 0, 100% 0, 50% 100%); filter: drop-shadow(0 5px 8px rgba(0,0,0,0.38)); }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .spinning { animation: spin 9s linear infinite; }
    #previewParticles { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 50; }
    .fab-wrap { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); width: min(390px, 100vw); padding: 0 14px; display: flex; align-items: flex-end; justify-content: space-between; pointer-events: none; z-index: 70; }
    .fab-btn { pointer-events: auto; background: rgba(249,244,236,0.95); border: 1px solid rgba(110,22,38,0.55); color: var(--primary); border-radius: 999px; cursor: pointer; box-shadow: 0 6px 18px rgba(0,0,0,0.22); }
    .modal-bg { position: fixed; inset: 0; z-index: 95; background: rgba(0,0,0,0.8); display: none; align-items: center; justify-content: center; padding: 16px; }
    .modal-bg.open { display: flex; }
  </style>
</head>
<body class="${state.sections.envelope ? 'env-locked' : ''}">
  <canvas id="previewParticles"></canvas>
  <div id="viewportScaler">
    <div class="mq-card">
      ${
        state.sections.envelope
          ? `<div id="mqEnvelope" class="mq-envelope">
        <div class="mq-curtain mq-curtain-l de-velvet"></div>
        <div class="mq-curtain mq-curtain-r de-velvet"></div>
        <div class="mq-env-inner">
          <div style="text-align:center;margin-bottom:24px">
            <div style="font-family:var(--font-heading);font-size:10.5px;letter-spacing:0.34em;text-transform:uppercase;opacity:0.8">KÍNH GỬI</div>
            <div id="envGuest" style="font-family:var(--font-script);font-size:40px;line-height:1.15;color:#fdf9f4;margin-top:4px">${escapeHtml(state.couple.previewGuest || 'Anh Huy')}</div>
          </div>
          <div class="de-env-box" onclick="openCardEnvelope()" role="button" tabindex="0" aria-label="Mở thiệp">
            <div class="de-env-flap"></div>
            <div style="position:absolute;top:52%;left:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9d2236,#650d1c 55%,#2b030a);box-shadow:0 6px 14px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;color:rgba(255,220,224,0.8);font-size:20px;border:2px solid rgba(255,205,212,0.2)">✿</div>
          </div>
          <button type="button" onclick="openCardEnvelope()" style="margin-top:24px;background:none;border:none;color:rgba(246,235,224,0.88);font-family:var(--font-heading);font-style:italic;font-size:13px;cursor:pointer;border-bottom:1px solid rgba(246,235,224,0.4);padding-bottom:2px">— Chạm vào con dấu để mở thư —</button>
        </div>
      </div>`
          : ''
      }
      ${customLayersHtml}

      <!-- VELVET HERO + COUNTDOWN -->
      <div class="de-velvet">
        <div style="padding:32px 12px 36px;text-align:center">
          <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:20px">
            <span style="height:1px;width:32px;background:rgba(245,231,218,0.35)"></span>
            <div ${layerAttrs('hero-badge', 'de-kicker-light')}>${escapeHtml(state.couple.topTitle)}</div>
            <span style="height:1px;width:32px;background:rgba(245,231,218,0.35)"></span>
          </div>

          <div style="display:flex;align-items:flex-start;justify-content:space-between;position:relative">
            <div onclick="scrollSec('sec-letter')" style="cursor:pointer;width:64%;transform:rotate(-3.5deg);background:#f9f4ec;padding:8px;box-shadow:0 18px 36px rgba(0,0,0,0.45);z-index:10">
              <div style="border:1px solid rgba(110,22,38,0.25);padding:18px 10px;text-align:center">
                <div style="font-family:var(--font-heading);font-size:8.5px;letter-spacing:0.26em;text-transform:uppercase;color:#6e5650;margin-bottom:6px">${escapeHtml(state.couple.quote || 'LƯU LẠI NGÀY VUI')}</div>
                <div ${layerAttrs('groom-name', '', 'font-family:var(--font-display);font-size:calc(31px * var(--scale-couple));color:var(--primary);line-height:1.08')}>${escapeHtml(state.couple.groomShort)}</div>
                <div ${layerAttrs('amp-symbol', '', 'font-family:var(--font-heading);font-style:italic;font-size:15px;color:#8f6c60')}>&amp;</div>
                <div ${layerAttrs('bride-name', '', 'font-family:var(--font-display);font-size:calc(31px * var(--scale-couple));color:var(--primary);line-height:1.08')}>${escapeHtml(state.couple.brideShort)}</div>
                <div ${layerAttrs('wedding-date', '', 'margin-top:10px;padding-top:8px;border-top:1px solid rgba(110,22,38,0.2);font-family:var(--font-heading);font-size:13px;font-weight:600;letter-spacing:0.16em;color:#3a2825')}>${dateParts.shortDot}</div>
                <div style="font-family:var(--font-heading);font-style:italic;font-size:10px;color:#7a6159;margin-top:4px">${dateParts.weekday} · ${escapeHtml(state.schedule.time)} · ${escapeHtml(state.schedule.city || 'Hà Nội')}</div>
              </div>
            </div>
            <div ${layerAttrs('hero-photo', '', 'width:43%;margin-left:-24px;margin-top:12px;transform:rotate(4deg);z-index:15;cursor:pointer')} onclick="scrollSec('sec-story')">
              ${buildOvalLaceSvg('hero', state.media.heroPhoto, 'Ảnh cưới')}
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding:0 4px">
            <div onclick="scrollSec('sec-couple')" style="cursor:pointer;display:flex;gap:4px;align-items:center;background:rgba(249,244,236,0.12);padding:8px;border:1px solid rgba(249,244,236,0.22);border-radius:999px">
              <img src="${escapeHtml(state.media.groomPhoto)}" alt="Chú rể" style="width:54px;height:54px;border-radius:50%;object-fit:cover;filter:grayscale(100%);border:2px solid #e6dfd5"/>
              <img src="${escapeHtml(state.media.bridePhoto)}" alt="Cô dâu" style="width:54px;height:54px;border-radius:50%;object-fit:cover;filter:grayscale(100%);border:2px solid #e6dfd5"/>
            </div>
            <div onclick="scrollSec('sec-album')" class="de-film" style="width:124px;transform:rotate(5deg);cursor:pointer">
              <div style="display:flex;flex-direction:column;gap:5px">
                ${(albumFilled.slice(0, 3).length ? albumFilled.slice(0, 3) : [state.media.heroPhoto]).map((s) => `<img src="${escapeHtml(s)}" alt="Album"/>`).join('')}
              </div>
              <div style="margin-top:7px;font-family:var(--font-heading);font-style:italic;font-size:9.5px;color:#6c554d">${initials.label} · ${dateParts.shortCompact}</div>
            </div>
          </div>

          <div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:-12px">
            <div id="vinylDisc" onclick="toggleMusic()" style="width:118px;height:118px;margin-left:-24px;border-radius:50%;background:repeating-radial-gradient(circle,#111 0,#111 2px,#1c1c1e 3px,#0d0d0f 4px);box-shadow:0 12px 24px rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;cursor:pointer">
              <div style="width:48px;height:48px;border-radius:50%;background:var(--primary);border:1px solid rgba(231,214,200,0.75);display:flex;align-items:center;justify-content:center;font-family:var(--font-script);font-size:13px;color:#f9f3eb">${initials.label}</div>
            </div>
            <div onclick="scrollSec('sec-rsvp')" style="position:relative;width:230px;margin-right:-10px;border-radius:6px;overflow:hidden;box-shadow:0 16px 32px rgba(0,0,0,0.5);cursor:pointer">
              <img src="${escapeHtml(trayUrl)}" alt="Khay kỷ vật" style="width:100%;aspect-ratio:4/3;object-fit:cover;display:block"/>
              <div style="position:absolute;top:16%;left:28%;width:52%;transform:rotate(6deg);background:rgba(250,245,236,0.95);padding:4px;border:1px solid rgba(110,22,38,0.2)">
                <div style="border:1px solid rgba(110,22,38,0.25);padding:8px 4px;text-align:center">
                  <div style="font-size:6.5px;letter-spacing:0.2em;text-transform:uppercase;color:#7b5d56">KÍNH MỜI HỒI ÂM</div>
                  <div style="font-family:var(--font-script);font-size:20px;color:#6e1626;line-height:1.1">Hồi âm</div>
                </div>
              </div>
              <span style="position:absolute;bottom:8px;right:8px;transform:rotate(-3deg);background:#faf5ec;color:#5c1523;font-style:italic;font-size:10px;padding:2px 8px">• Xác nhận tham dự</span>
            </div>
          </div>

          <div style="margin-top:26px;font-family:var(--font-heading);font-style:italic;font-size:12px;opacity:0.8">Chạm vào từng kỷ vật, hoặc kéo xuống để đọc thư</div>
        </div>

        ${
          state.sections.countdown
            ? `<div id="sec-countdown" style="padding:26px 20px 40px;text-align:center;border-top:1px solid rgba(248,231,217,0.12)">
          <div class="de-kicker-light">ĐẾM NGƯỢC</div>
          <h2 class="de-script-light">Ngày chung đôi</h2>
          ${DIVIDER_LIGHT}
          <div ${layerAttrs('countdown-widget', '', 'display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px')}>
            <div style="border:1px solid rgba(247,231,218,0.28);background:rgba(0,0,0,0.15);padding:14px 4px"><div id="cdD" style="font-family:var(--font-heading);font-size:28px;line-height:1">00</div><div style="font-size:8.5px;letter-spacing:0.22em;opacity:0.75;margin-top:8px">NGÀY</div></div>
            <div style="border:1px solid rgba(247,231,218,0.28);background:rgba(0,0,0,0.15);padding:14px 4px"><div id="cdH" style="font-family:var(--font-heading);font-size:28px;line-height:1">00</div><div style="font-size:8.5px;letter-spacing:0.22em;opacity:0.75;margin-top:8px">GIỜ</div></div>
            <div style="border:1px solid rgba(247,231,218,0.28);background:rgba(0,0,0,0.15);padding:14px 4px"><div id="cdM" style="font-family:var(--font-heading);font-size:28px;line-height:1">00</div><div style="font-size:8.5px;letter-spacing:0.22em;opacity:0.75;margin-top:8px">PHÚT</div></div>
            <div style="border:1px solid rgba(247,231,218,0.28);background:rgba(0,0,0,0.15);padding:14px 4px"><div id="cdS" style="font-family:var(--font-heading);font-size:28px;line-height:1">00</div><div style="font-size:8.5px;letter-spacing:0.22em;opacity:0.75;margin-top:8px">GIÂY</div></div>
          </div>
          <p style="margin-top:18px;font-family:var(--font-heading);font-style:italic;font-size:12.5px;opacity:0.78">${dateParts.fullVi}</p>
        </div>`
            : ''
        }
      </div>

      <!-- CHAMPAGNE SILK SATIN EDITORIAL BODY -->
      <div class="de-silk" style="padding-bottom:92px">
        <!-- THƯ MỜI -->
        <div id="sec-letter" style="padding:36px 16px 28px">
          <div style="filter:drop-shadow(0 14px 28px rgba(56,15,24,0.18))">
            ${buildScallopSvg('top')}
            <div style="background:#f9f5ee;padding:18px 20px 24px;text-align:center">
              <div ${layerAttrs('invite-title', 'de-kicker', 'color:var(--primary);letter-spacing:0.32em')}>${escapeHtml(state.couple.inviteTitle)}</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px;padding-bottom:18px;border-bottom:1px solid rgba(110,22,38,0.14)">
                <div><div style="font-size:9.5px;letter-spacing:0.22em;color:#8b6b62;margin-bottom:4px">NHÀ TRAI</div><div style="font-size:13.5px;font-weight:500">${escapeHtml(state.couple.groomFather)}</div><div style="font-size:13.5px;font-weight:500">${escapeHtml(state.couple.groomMother)}</div></div>
                <div><div style="font-size:9.5px;letter-spacing:0.22em;color:#8b6b62;margin-bottom:4px">NHÀ GÁI</div><div style="font-size:13.5px;font-weight:500">${escapeHtml(state.couple.brideFather)}</div><div style="font-size:13.5px;font-weight:500">${escapeHtml(state.couple.brideMother)}</div></div>
              </div>
              <div style="margin-top:18px;font-size:10px;letter-spacing:0.28em;color:#8b6b62">TRÂN TRỌNG KÍNH MỜI</div>
              <div id="heroGuest" ${layerAttrs('guest-pill', '', 'font-family:var(--font-script);font-size:34px;color:var(--primary);line-height:1.2;margin:4px 0 8px')}>${escapeHtml(state.couple.previewGuest || 'Anh Huy')}</div>
              <p ${layerAttrs('invite-msg', '', 'font-size:13.5px;line-height:1.65;color:#4b3833;max-width:285px;margin:0 auto')}>${escapeHtml(state.couple.inviteText)}</p>
              <div style="margin-top:18px;font-family:var(--font-script);font-size:34px;color:var(--primary)">${escapeHtml(state.couple.groomShort)} <span style="font-size:22px;color:#9b7669">&amp;</span> ${escapeHtml(state.couple.brideShort)}</div>
              <div style="margin:18px auto 0;display:flex;align-items:center;justify-content:center;gap:14px;max-width:265px">
                <div style="flex:1;border-top:1px solid rgba(110,22,38,0.22);border-bottom:1px solid rgba(110,22,38,0.22);padding:6px 0"><div style="font-size:9.5px;letter-spacing:0.2em;text-transform:uppercase;color:#6e524a">${dateParts.weekday}</div><div style="font-size:12.5px">${escapeHtml(state.schedule.time)}</div></div>
                <div style="font-family:var(--font-heading);font-size:46px;line-height:1;color:var(--primary)">${dateParts.day}</div>
                <div style="flex:1;border-top:1px solid rgba(110,22,38,0.22);border-bottom:1px solid rgba(110,22,38,0.22);padding:6px 0"><div style="font-size:9.5px;letter-spacing:0.2em;text-transform:uppercase;color:#6e524a">THÁNG ${dateParts.month}</div><div style="font-size:12.5px">${dateParts.year}</div></div>
              </div>
              <p style="margin:12px 0 0;font-size:12.5px;font-style:italic;color:#7a6058">${escapeHtml(state.schedule.lunarDate)}</p>
              <div style="margin-top:14px;font-size:11px;font-weight:600;letter-spacing:0.24em;text-transform:uppercase;color:var(--primary)">${escapeHtml(state.schedule.ev1.venue)}</div>
              <p style="margin:2px 0 0;font-size:12.5px;color:#59443e">${escapeHtml(state.schedule.ev1.address)}</p>
            </div>
            ${buildScallopSvg('bottom')}
          </div>
        </div>

        ${
          state.sections.family
            ? `<div id="sec-couple" style="padding:32px 16px;text-align:center">
          <div class="de-kicker">CÔ DÂU &amp; CHÚ RỂ</div>
          <h2 class="de-script">Hai chúng mình</h2>
          ${DIVIDER_DARK}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start;margin-top:22px">
            <div ${layerAttrs('family-groom')}>
              ${buildOvalLaceSvg('groom', state.media.groomPhoto, state.couple.groomShort)}
              <div style="margin-top:-8px;background:rgba(249,245,238,0.92);padding:12px 8px;border:1px solid rgba(110,22,38,0.12)">
                <div style="font-size:9px;letter-spacing:0.26em;color:#8b6b62">CHÚ RỂ</div>
                <div style="font-family:var(--font-script);font-size:24px;color:var(--primary)">${escapeHtml(state.couple.groomShort)}</div>
                <p style="margin:4px 0 0;font-size:11.5px;font-style:italic;color:#5e4942">${escapeHtml(state.couple.groomBio)}</p>
              </div>
            </div>
            <div ${layerAttrs('family-bride', '', 'margin-top:28px')}>
              ${buildOvalLaceSvg('bride', state.media.bridePhoto, state.couple.brideShort)}
              <div style="margin-top:-8px;background:rgba(249,245,238,0.92);padding:12px 8px;border:1px solid rgba(110,22,38,0.12)">
                <div style="font-size:9px;letter-spacing:0.26em;color:#8b6b62">CÔ DÂU</div>
                <div style="font-family:var(--font-script);font-size:24px;color:var(--primary)">${escapeHtml(state.couple.brideShort)}</div>
                <p style="margin:4px 0 0;font-size:11.5px;font-style:italic;color:#5e4942">${escapeHtml(state.couple.brideBio)}</p>
              </div>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.story
            ? `<div id="sec-story" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">CÂU CHUYỆN</div>
          <h2 class="de-script">Chuyện chúng mình</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('story-block', 'de-box', 'margin-top:18px;text-align:left')}>
            <div class="de-box-in">
              <img src="${escapeHtml(albumFilled[0] || state.media.heroPhoto)}" alt="Câu chuyện tình yêu" style="width:100%;aspect-ratio:4/3;object-fit:cover;filter:grayscale(100%);margin-bottom:14px;display:block"/>
              <p style="margin:0;font-size:13.5px;line-height:1.65;color:#46332e">${escapeHtml(state.couple.storyP1)}</p>
              ${state.couple.storyP2 ? `<p style="margin:10px 0 0;font-size:13.5px;line-height:1.65;color:#46332e">${escapeHtml(state.couple.storyP2)}</p>` : ''}
              <div style="margin-top:14px;text-align:right;font-family:var(--font-script);font-size:24px;color:var(--primary)">${escapeHtml(state.couple.groomShort)} &amp; ${escapeHtml(state.couple.brideShort)}</div>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.calendar
            ? `<div id="sec-calendar" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">LƯU LẠI NGÀY NÀY</div>
          <h2 class="de-script">Tháng ${cal.month} · ${cal.year}</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('calendar-widget', 'de-box', 'margin-top:18px')}>
            <div class="de-box-in">
              <div class="de-cal-grid">${calGridHtml}</div>
              <div style="margin-top:16px;padding-top:12px;border-top:1px solid rgba(110,22,38,0.14)">
                <div style="font-size:12.5px;font-weight:500">${dateParts.fullVi}</div>
                <div style="font-size:11.5px;font-style:italic;color:#7a6058;margin-top:2px">${escapeHtml(state.schedule.lunarDate)}</div>
              </div>
            </div>
          </div>
        </div>`
            : ''
        }

        <!-- EVENTS -->
        <div id="sec-events" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">THỜI GIAN &amp; ĐỊA ĐIỂM</div>
          <h2 class="de-script">Hẹn gặp bạn</h2>
          ${DIVIDER_DARK}
          <div style="display:flex;flex-direction:column;gap:14px;margin-top:18px">
            ${[
              { id: 'event-1', ev: state.schedule.ev1, calUrl: ev1Cal },
              { id: 'event-2', ev: state.schedule.ev2, calUrl: ev2Cal },
            ]
              .map(
                ({ id, ev, calUrl }) => `<div ${layerAttrs(id, 'de-box')}>
              <div class="de-box-in">
                <div style="font-family:var(--font-script);font-size:26px;color:var(--primary)">${escapeHtml(ev.title)}</div>
                <div style="font-family:var(--font-heading);font-size:22px;font-weight:600;margin-top:4px">${escapeHtml(ev.time)}</div>
                <div style="font-size:12px;color:#7a6058">${dateParts.weekday} · ${dateParts.day}.${dateParts.month}.${dateParts.year}</div>
                <div style="margin-top:10px;font-size:13px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#4d2027">${escapeHtml(ev.venue)}</div>
                <div style="font-size:12.5px;color:#5e4942;margin-top:2px">${escapeHtml(ev.address)}</div>
                <div style="margin-top:14px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
                  <a href="${escapeHtml(ev.mapUrl)}" target="_blank" rel="noopener noreferrer" style="padding:6px 14px;border:1px solid rgba(110,22,38,0.45);color:var(--primary);text-decoration:none;font-size:11.5px">Chỉ đường</a>
                  <a href="${escapeHtml(calUrl)}" target="_blank" rel="noopener noreferrer" style="padding:6px 14px;border:1px solid rgba(139,107,98,0.38);color:#4b3833;text-decoration:none;font-size:11.5px">Thêm vào lịch</a>
                </div>
              </div>
            </div>`,
              )
              .join('')}
          </div>
        </div>

        ${
          state.sections.timeline && state.schedule.timeline.length > 0
            ? `<div id="sec-timeline" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">LỊCH TRÌNH</div>
          <h2 class="de-script">Ngày hôm ấy</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('timeline-block', 'de-box', 'margin-top:18px;text-align:left')}>
            <div class="de-box-in">
              <div style="display:flex;flex-direction:column;gap:12px">
                ${state.schedule.timeline.map((t) => `<div style="display:flex;gap:12px;align-items:baseline"><span style="font-weight:600;color:var(--primary);width:48px;flex-shrink:0">${escapeHtml(t.time)}</span><span style="font-size:13.5px">${escapeHtml(t.title)}</span></div>`).join('')}
              </div>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.album && albumFilled.length > 0
            ? `<div id="sec-album" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">ALBUM</div>
          <h2 class="de-script">Những khoảnh khắc</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('gallery-block', '', 'display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px')}>
            <div class="de-film" style="transform:rotate(-2.2deg)">
              <div style="display:flex;flex-direction:column;gap:7px">
                ${albumFilled.slice(0, 3).map((s, i) => `<img src="${escapeHtml(s)}" alt="Ảnh cưới ${i + 1}" onclick="openLightbox(this.src)"/>`).join('')}
              </div>
              <div style="margin-top:9px;font-style:italic;font-size:11px;color:#7a6058">${escapeHtml(state.couple.groomShort)} &amp; ${escapeHtml(state.couple.brideShort)}</div>
            </div>
            <div class="de-film" style="transform:rotate(2.2deg);margin-top:12px">
              <div style="display:flex;flex-direction:column;gap:7px">
                ${albumFilled.slice(3, 6).map((s, i) => `<img src="${escapeHtml(s)}" alt="Ảnh cưới ${i + 4}" onclick="openLightbox(this.src)"/>`).join('')}
              </div>
              <div style="margin-top:9px;font-style:italic;font-size:11px;color:#7a6058">${escapeHtml(state.couple.groomShort)} &amp; ${escapeHtml(state.couple.brideShort)}</div>
            </div>
          </div>
          <p style="margin-top:18px;display:inline-block;background:rgba(249,245,238,0.82);padding:4px 14px;font-size:11.5px;font-style:italic;color:#6d534b">Chạm vào ảnh để xem lớn</p>
        </div>`
            : ''
        }

        ${
          state.sections.dresscode
            ? `<div id="sec-dresscode" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">DRESS CODE</div>
          <h2 class="de-script">Trang phục</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('dresscode-block', 'de-box', 'margin-top:18px')}>
            <div class="de-box-in">
              <p style="margin:0;font-size:13px;font-style:italic;color:#4f3a34">${escapeHtml(state.schedule.dressCodeNote)}</p>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:18px">
                ${state.schedule.dressCodeColors.map((c) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span style="width:42px;height:42px;border-radius:50%;background:${escapeHtml(c.hex)};border:2px solid #f9f5ee;box-shadow:0 4px 10px rgba(0,0,0,0.18)"></span><span style="font-size:10.5px;color:#5e4942">${escapeHtml(c.name)}</span></div>`).join('')}
              </div>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.rsvp
            ? `<div id="sec-rsvp" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">HỒI ÂM</div>
          <h2 class="de-script">Bạn sẽ đến chứ?</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('rsvp-block', 'de-box', 'margin-top:18px;text-align:left')}>
            <div class="de-box-in">
              <p style="margin:0 0 14px;font-size:12.5px;font-style:italic;text-align:center;color:#6b524a">${escapeHtml(state.rsvp.note)}</p>
              <form onsubmit="submitCardWish(event)" style="display:flex;flex-direction:column;gap:10px">
                <input id="wName" required placeholder="Tên của bạn *" style="padding:8px 10px;border:1px solid rgba(110,22,38,0.25);background:#fff;font-size:13px" />
                <select id="wSide" style="padding:8px 10px;border:1px solid rgba(110,22,38,0.25);background:#fff;font-size:12.5px"><option value="khách nhà trai">Khách nhà trai</option><option value="khách nhà gái">Khách nhà gái</option></select>
                <textarea id="wMsg" rows="2" required placeholder="Gửi đôi lời chúc tới cô dâu chú rể" style="padding:8px 10px;border:1px solid rgba(110,22,38,0.25);background:#fff;font-size:13px"></textarea>
                <button type="submit" style="background:var(--primary);color:#faf5ee;border:none;padding:10px;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;font-weight:600;cursor:pointer">Gửi hồi âm</button>
              </form>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.gift
            ? `<div id="sec-gift" style="padding:28px 16px;text-align:center">
          <div class="de-kicker">MỪNG CƯỚI</div>
          <h2 class="de-script">Hộp mừng cưới</h2>
          ${DIVIDER_DARK}
          <div ${layerAttrs('gift-qr', 'de-box', 'margin-top:18px')}>
            <div class="de-box-in">
              <p style="margin:0;font-size:13px;font-style:italic;color:#4f3a34">${escapeHtml(state.gift.note)}</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
                <div style="background:#fff;padding:10px 6px;border:1px solid rgba(110,22,38,0.16)">
                  <div style="font-size:9.5px;letter-spacing:0.16em;color:#8b6b62">NHÀ TRAI</div>
                  <div style="font-size:11px;font-weight:700;color:var(--primary)">${escapeHtml(state.gift.groomHolder)}</div>
                  <img src="${escapeHtml(gQr)}" alt="QR Nhà Trai" style="width:136px;max-width:100%;margin:6px auto;display:block" onerror="this.style.display='none'"/>
                  <div style="font-size:10px;font-family:monospace">${escapeHtml(state.gift.groomBank)} · ${escapeHtml(state.gift.groomAcc)}</div>
                </div>
                <div style="background:#fff;padding:10px 6px;border:1px solid rgba(110,22,38,0.16)">
                  <div style="font-size:9.5px;letter-spacing:0.16em;color:#8b6b62">NHÀ GÁI</div>
                  <div style="font-size:11px;font-weight:700;color:var(--primary)">${escapeHtml(state.gift.brideHolder)}</div>
                  <img src="${escapeHtml(bQr)}" alt="QR Nhà Gái" style="width:136px;max-width:100%;margin:6px auto;display:block" onerror="this.style.display='none'"/>
                  <div style="font-size:10px;font-family:monospace">${escapeHtml(state.gift.brideBank)} · ${escapeHtml(state.gift.brideAcc)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>`
            : ''
        }

        ${
          state.sections.rsvp
            ? `<div style="padding:28px 16px;text-align:center">
          <div class="de-kicker">SỔ LƯU BÚT</div>
          <h2 class="de-script">Lời chúc phúc</h2>
          ${DIVIDER_DARK}
          <div id="wishBoard" style="margin-top:16px;display:flex;flex-direction:column;gap:10px;text-align:left">
            ${state.rsvp.wishes.map((w) => `<div class="de-box"><div class="de-box-in" style="padding:12px 14px"><p style="margin:0;font-size:13px;font-style:italic">“${escapeHtml(w.msg)}”</p><div style="margin-top:6px;font-size:11px;color:#83665d"><b style="color:var(--primary)">${escapeHtml(w.name)}</b> · ${escapeHtml(w.side)}</div></div></div>`).join('')}
          </div>
        </div>`
            : ''
        }

        <div style="padding:28px 16px 24px;text-align:center">
          <div class="de-box"><div class="de-box-in">
            <img src="${escapeHtml(state.media.heroPhoto)}" alt="Cảm ơn" style="width:100%;aspect-ratio:4/3;object-fit:cover;filter:grayscale(100%);margin-bottom:16px;display:block"/>
            <div ${layerAttrs('footer-text', 'de-script', 'font-size:34px')}>Cảm ơn</div>
            <p style="margin:10px 0 0;font-size:13px;font-style:italic;color:#4f3a34">${escapeHtml(state.couple.thankYouNote)}</p>
            <div style="margin-top:14px;font-family:var(--font-script);font-size:26px;color:var(--primary)">${escapeHtml(state.couple.groomShort)} &amp; ${escapeHtml(state.couple.brideShort)}</div>
            <div style="margin-top:4px;font-size:11.5px;letter-spacing:0.22em;color:#7a6058">${dateParts.shortDot}</div>
          </div></div>
          <div style="margin-top:20px;font-size:10.5px;letter-spacing:0.2em;text-transform:uppercase;opacity:0.7">Thiệp mời tạo bởi MQ Studio</div>
        </div>
      </div>
    </div>
  </div>

  <div class="fab-wrap">
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="fab-btn" type="button" onclick="scrollSec('sec-rsvp')" style="width:40px;height:40px;font-size:16px" aria-label="Hồi âm">✉</button>
      ${state.media.musicMode !== 'off' ? `<button class="fab-btn" id="musicFab" type="button" onclick="toggleMusic()" style="width:40px;height:40px;font-size:16px" aria-label="Bật/tắt nhạc">♪</button>` : ''}
    </div>
    ${state.sections.gift ? `<button class="fab-btn" type="button" onclick="scrollSec('sec-gift')" style="padding:8px 16px;font-size:12px;font-family:var(--font-heading)">🎁 Mừng cưới</button>` : ''}
  </div>

  <div id="lbModal" class="modal-bg" onclick="this.classList.remove('open')">
    <img id="lbImg" src="" alt="Ảnh phóng lớn" style="max-height:86vh;max-width:92vw;border-radius:6px"/>
  </div>

  <script>
    const CFG = ${cfg};
    function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function scrollSec(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
    function openLightbox(src) { document.getElementById('lbImg').src = src; document.getElementById('lbModal').classList.add('open'); }
    function scaleToFit() {
      if (!CFG.lock390) return;
      var el = document.getElementById('viewportScaler');
      var vw = window.innerWidth;
      if (vw < 440) { var s = vw / 390; el.style.transform = 'scale(' + s + ')'; document.body.style.height = (el.offsetHeight * s) + 'px'; }
      else { el.style.transform = 'none'; document.body.style.height = 'auto'; }
    }
    window.addEventListener('resize', scaleToFit);
    window.addEventListener('load', scaleToFit);

    var g = new URLSearchParams(location.search).get('guest') || CFG.defaultGuest;
    if (document.getElementById('envGuest')) document.getElementById('envGuest').textContent = g;
    if (document.getElementById('heroGuest')) document.getElementById('heroGuest').textContent = g;

    function openCardEnvelope() {
      var e = document.getElementById('mqEnvelope');
      if (e) e.classList.add('opened');
      document.body.classList.remove('env-locked');
      if (CFG.musicMode !== 'off' && !playing) toggleMusic();
    }

    function tick() {
      var diff = Math.max(0, new Date(CFG.date + 'T' + CFG.time + ':00').getTime() - Date.now());
      var set = function(id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v).padStart(2, '0'); };
      set('cdD', Math.floor(diff / 86400000));
      set('cdH', Math.floor((diff % 86400000) / 3600000));
      set('cdM', Math.floor((diff % 3600000) / 60000));
      set('cdS', Math.floor((diff % 60000) / 1000));
    }
    tick(); setInterval(tick, 1000);

    function submitCardWish(e) {
      e.preventDefault();
      var n = document.getElementById('wName').value.trim();
      var side = document.getElementById('wSide').value;
      var m = document.getElementById('wMsg').value.trim();
      if (!n || !m) return;
      var b = document.getElementById('wishBoard');
      if (b) b.insertAdjacentHTML('afterbegin', '<div class="de-box"><div class="de-box-in" style="padding:12px 14px"><p style="margin:0;font-size:13px;font-style:italic">“' + esc(m) + '”</p><div style="margin-top:6px;font-size:11px;color:#83665d"><b style="color:var(--primary)">' + esc(n) + '</b> · ' + esc(side) + '</div></div></div>');
      e.target.reset();
    }

    var playing = false, actx = null, tmr = null, aud = null, idx = 0;
    var notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5];
    function playNote() {
      if (!playing) return;
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), gNode = actx.createGain();
      o.frequency.value = notes[idx++ % notes.length];
      gNode.gain.setValueAtTime(0.055, actx.currentTime);
      gNode.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 1);
      o.connect(gNode); gNode.connect(actx.destination);
      o.start(); o.stop(actx.currentTime + 1.05);
      tmr = setTimeout(playNote, 680);
    }
    function toggleMusic() {
      playing = !playing;
      var vd = document.getElementById('vinylDisc');
      if (vd) vd.classList.toggle('spinning', playing);
      if (CFG.musicMode === 'custom' && CFG.musicUrl) {
        if (!aud) { aud = new Audio(CFG.musicUrl); aud.loop = true; }
        playing ? aud.play().catch(function(){}) : aud.pause();
      } else {
        playing ? playNote() : clearTimeout(tmr);
      }
    }
  <\/script>
</body>
</html>`;
}
