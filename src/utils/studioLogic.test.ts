import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyCenterSnap,
  buildCalendarData,
  buildGoogleCalendarUrl,
  buildGuestShareUrl,
  buildVietQrUrl,
  computeCountdown,
  escapeHtml,
  formatDentelleDateParts,
  getCoupleInitials,
  getDefaultState,
  sanitizeLoadedState,
  serializeLayerStyleCss,
} from './studioLogic';

test('computeCountdown calculates days, hours, minutes, seconds accurately', () => {
  const now = new Date('2026-12-18T17:30:00').getTime();
  const res = computeCountdown('2026-12-20', '17:30', now);
  assert.equal(res.days, '02');
  assert.equal(res.hours, '00');
  assert.equal(res.minutes, '00');
  assert.equal(res.seconds, '00');
});

test('computeCountdown clamps past dates to zero', () => {
  const now = new Date('2027-01-05T12:00:00').getTime();
  const res = computeCountdown('2026-12-20', '17:30', now);
  assert.deepEqual(res, { days: '00', hours: '00', minutes: '00', seconds: '00' });
});

test('buildCalendarData builds Monday-first grid for Dec 2026', () => {
  const cal = buildCalendarData('2026-12-20');
  assert.equal(cal.year, 2026);
  assert.equal(cal.month, 12);
  assert.equal(cal.weddingDay, 20);
  assert.equal(cal.daysInMonth, 31);
  // Dec 1, 2026 is Tuesday -> Monday-first offset is 1
  assert.equal(cal.leadingEmpty, 1);
  assert.deepEqual(cal.weekdays, ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
});

test('formatDentelleDateParts formats Vietnamese weekday and short formats', () => {
  const parts = formatDentelleDateParts('2026-12-20');
  assert.equal(parts.weekday, 'Chủ nhật');
  assert.equal(parts.shortDot, '20 · 12 · 2026');
  assert.equal(parts.shortCompact, '20.12.26');
  assert.equal(parts.fullVi, 'Chủ nhật, ngày 20 tháng 12 năm 2026');
});

test('getCoupleInitials extracts Vietnamese given name initials', () => {
  const res = getCoupleInitials('Hoàng Long', 'Minh Anh');
  assert.deepEqual(res, { g: 'L', b: 'A', label: 'L & A' });
});

test('buildGoogleCalendarUrl creates valid Google Calendar template URL', () => {
  const url = buildGoogleCalendarUrl(
    'Lễ thành hôn · Hoàng Long & Minh Anh',
    '2026-12-20',
    '17:30',
    'Biệt thự Hoa Hồng',
    'Thiệp mời cưới',
  );
  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(url.includes('dates=20261220T103000Z%2F20261220T133000Z'));
});

test('applyCenterSnap snaps within threshold and leaves outside values untouched', () => {
  assert.deepEqual(applyCenterSnap(4, 6), { dx: 0, snapped: true });
  assert.deepEqual(applyCenterSnap(-6, 6), { dx: 0, snapped: true });
  assert.deepEqual(applyCenterSnap(12, 6), { dx: 12, snapped: false });
});

test('serializeLayerStyleCss generates transform and typography CSS cleanly', () => {
  const css = serializeLayerStyleCss({
    dx: 10,
    dy: -5,
    scale: 1.2,
    fontSize: 28,
    whiteSpace: 'nowrap',
    textAlign: 'center',
  });
  assert.ok(css.includes('transform: translate(10px, -5px) scale(1.2)'));
  assert.ok(css.includes('font-size: 28px'));
  assert.ok(css.includes('white-space: nowrap'));
  assert.ok(css.includes('text-align: center'));
});

test('buildGuestShareUrl and buildVietQrUrl encode Vietnamese text safely', () => {
  const share = buildGuestShareUrl('https://mqstudio.vn/thiep.html', 'Anh Huy');
  assert.equal(share, 'https://mqstudio.vn/thiep.html?guest=Anh%20Huy');

  const qr = buildVietQrUrl('VCB', '0071 0012', 'NGUYEN HOANG LONG');
  assert.equal(
    qr,
    'https://img.vietqr.io/image/VCB-00710012-compact2.png?accountName=NGUYEN%20HOANG%20LONG',
  );
});

test('escapeHtml and sanitizeLoadedState handle unsafe/partial input safely', () => {
  assert.equal(escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  const def = getDefaultState();
  assert.equal(def.theme.id, 'dentelle-burgundy');
  const restored = sanitizeLoadedState({ couple: { groomShort: 'Quang Huy' } });
  assert.equal(restored.couple.groomShort, 'Quang Huy');
  assert.equal(restored.couple.brideShort, def.couple.brideShort);
  assert.equal(restored.schedule.timeline.length, 7);
});
