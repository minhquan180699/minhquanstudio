import test from 'node:test';
import assert from 'node:assert/strict';
import { getDefaultState } from './studioLogic';
import {
  buildFirestoreInvitationPayload,
  buildPublicInviteUrl,
  calculateMobileBudget,
  detectPrivateDevOrigin,
  formatKbLabel,
  isValidInviteSlug,
  normalizePublicOrigin,
  normalizeSlugInput,
  slugifyInviteName,
} from './publishOptimizer';

test('slugifyInviteName converts Vietnamese diacritics into valid URL slug', () => {
  const slug = slugifyInviteName('Hoàng Long', 'Minh Anh');
  assert.equal(slug, 'hoang-long-minh-anh');
  assert.equal(isValidInviteSlug(slug), true);

  const vnSlug = slugifyInviteName('Đức Đạt', 'Thảo Nguyên');
  assert.equal(vnSlug, 'duc-dat-thao-nguyen');
  assert.equal(isValidInviteSlug(vnSlug), true);
});

test('isValidInviteSlug rejects invalid characters and too-short slugs', () => {
  assert.equal(isValidInviteSlug('ab'), false);
  assert.equal(isValidInviteSlug('long & anh'), false);
  assert.equal(isValidInviteSlug('long-anh-2026'), true);
  assert.equal(normalizeSlugInput('Đám Cưới 2026!'), 'dam-cuoi-2026-');
});

test('calculateMobileBudget verifies default Dentelle invitation stays well under 1MB', () => {
  const state = getDefaultState();
  const report = calculateMobileBudget(state);
  assert.equal(report.within1Mb, true);
  assert.ok(report.estimatedTotalKb < 1024, `Expected <1024 KB, got ${report.estimatedTotalKb}`);
  assert.equal(report.hasLargeAudio, false);
  assert.equal(formatKbLabel(512), '512 KB');
  assert.equal(formatKbLabel(1536), '1.50 MB');
});

test('detectPrivateDevOrigin identifies AI Studio dev/pre preview and localhost vs public domains', () => {
  assert.equal(
    detectPrivateDevOrigin('https://ais-dev-e4nfi3cfihd24y47ltttsu-824521516800.asia-southeast1.run.app'),
    true,
  );
  assert.equal(
    detectPrivateDevOrigin('https://ais-pre-e4nfi3cfihd24y47ltttsu-824521516800.asia-southeast1.run.app'),
    true,
  );
  assert.equal(detectPrivateDevOrigin('http://localhost:3000'), true);
  assert.equal(detectPrivateDevOrigin('http://127.0.0.1:3000'), true);
  assert.equal(
    detectPrivateDevOrigin('https://mq-studio-824521516800.asia-southeast1.run.app'),
    false,
  );
  assert.equal(detectPrivateDevOrigin('https://mqstudio.app'), false);
});

test('normalizePublicOrigin strips paths/query params and adds https when omitted', () => {
  assert.equal(normalizePublicOrigin('mqstudio.app/test/?invite=abc'), 'https://mqstudio.app');
  assert.equal(normalizePublicOrigin('https://my-wedding.run.app/'), 'https://my-wedding.run.app');
  assert.equal(normalizePublicOrigin('   '), '');
});

test('buildPublicInviteUrl builds clean shareable invite URL with optional guest name', () => {
  const plain = buildPublicInviteUrl('hoang-long-minh-anh', '', 'https://mqstudio.app/');
  assert.equal(plain, 'https://mqstudio.app/?invite=hoang-long-minh-anh');

  const withGuest = buildPublicInviteUrl('hoang-long-minh-anh', 'Anh Huy', 'https://mqstudio.app');
  assert.equal(withGuest, 'https://mqstudio.app/?invite=hoang-long-minh-anh&guest=Anh%20Huy');
});

test('buildFirestoreInvitationPayload enforces blueprint string & array limits and per-link isPublic flag', () => {
  const state = getDefaultState();
  state.rsvp.note = 'a'.repeat(900);
  state.media.album = Array.from({ length: 10 }, (_, i) => `/img/${i}.jpg`);
  const payload = buildFirestoreInvitationPayload(state, 'long-anh', 'uid-123', 420);

  assert.equal(payload.slug, 'long-anh');
  assert.equal(payload.ownerId, 'uid-123');
  assert.equal(payload.isPublic, true);
  assert.equal(payload.rsvpNote.length, 400);
  assert.equal(payload.media.album.length, 6);
  assert.equal(payload.payloadSizeKb, 420);

  const privatePayload = buildFirestoreInvitationPayload(state, 'long-anh', 'uid-123', 420, false);
  assert.equal(privatePayload.isPublic, false);
});
