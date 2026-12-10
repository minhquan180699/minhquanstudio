import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8'),
);

test('firestore.rules starts with global default-deny catch-all', () => {
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('firestore.rules enforces verified user, server timestamps, and immutable keys on invitations', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.ownerId == existing\(\)\.ownerId/);
  assert.match(rulesText, /incoming\(\)\.slug == existing\(\)\.slug/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly\(\[/);
});

test('firestore.rules blocks blanket list queries on invitations and enforces parent existence on wishes', () => {
  assert.match(rulesText, /allow list: if isSignedIn\(\) && existing\(\)\.ownerId == request\.auth\.uid;/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/invitations\/\$\(inviteId\)\)/);
  assert.match(rulesText, /allow update: if false;/);
});

test('firestore.rules validates all blueprint collections, per-link isPublic toggle, and 1MB ceiling', () => {
  const paths = Object.keys(blueprint.firestore);
  assert.ok(paths.includes('/invitations/{inviteId}'));
  assert.ok(paths.includes('/invitations/{inviteId}/wishes/{wishId}'));
  assert.match(rulesText, /data\.payloadSizeKb <= 1024/);
  assert.match(rulesText, /data\.isPublic is bool/);
  assert.match(rulesText, /isDocPublic\(existing\(\)\)/);
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly\(\['isPublic', 'updatedAt'\]\)/);
  assert.match(rulesText, /isValidInvitation\(incoming\(\), inviteId\)/);
  assert.match(rulesText, /isValidWish\(incoming\(\), inviteId\)/);
});
