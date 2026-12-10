# MQ Studio Firestore Security Specification

## 1. Data Invariants
1. **Invitation Ownership & Identity Integrity**: Every `/invitations/{inviteId}` document must have `ownerId == request.auth.uid`, `slug == inviteId`, and can only be created, updated, or deleted by an authenticated user with a verified email (`request.auth.token.email_verified == true`).
2. **Public Guest Access Without Blanket Scraping**: Guests opening a shared wedding link may `get` a single invitation by its exact `inviteId` (validated by `isValidId`), while `list` queries on `/invitations` are strictly restricted to `resource.data.ownerId == request.auth.uid`.
3. **Immutable Audit Fields & Server Timestamps**: `ownerId`, `slug`, and `createdAt` cannot change after creation; `createdAt` (on create) and `updatedAt` (on create/update) must strictly equal `request.time`.
4. **Strict Payload Boundaries (<= 1MB Mobile Budget)**: Every string, map, and bounded list (`customLayers.size() <= 20`, `media.album.size() <= 6`, `payloadSizeKb <= 1024`) is validated against exact key allowlists (`hasAll`/`hasOnly`) and size bounds to prevent resource exhaustion and shadow-field injection.
5. **Relational Wish Scoping**: Every `/invitations/{inviteId}/wishes/{wishId}` document requires the parent invitation to exist (`exists(...)`), must bind `inviteId == path inviteId`, restricts `side` and `attend` to explicit allowlists, is immutable after creation (`allow update: if false`), and may only be deleted by the parent invitation's verified owner.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field on Invitation Create**: Valid invitation payload plus `isAdmin: true`.
2. **Identity Spoofing on Create**: Invitation create where `ownerId` is another user's UID.
3. **Unverified Email Create**: Authenticated user with `email_verified: false` creating `/invitations/{id}`.
4. **Slug Mismatch / Path Poisoning**: Creating `/invitations/valid-slug` with `slug: "other-slug"` or oversized ID (> 64 chars / invalid characters).
5. **Client-Spoofed Timestamp**: Creating or updating an invitation with a client timestamp not equal to `request.time`.
6. **Immutable Field Hijack on Update**: Owner attempting to change `ownerId`, `slug`, or `createdAt` during update.
7. **Shadow Field on Update**: Owner sending an extra undocumented key (`publishedByAdmin: true`) during update.
8. **Resource Exhaustion / Value Poisoning**: Setting `rsvpNote` to 10,000 characters, `payloadSizeKb: 5000`, or `customLayers` with 25 entries.
9. **Blanket Invitation List Scraping**: Signed-in user querying `/invitations` without `where('ownerId', '==', uid)` or unauthenticated `list` on `/invitations`.
10. **Orphaned Wish Creation**: Creating a wish under `/invitations/nonexistent-id/wishes/w1`.
11. **Wish Enum / Shadow Poisoning**: Creating a wish with `attend: "Free text"` or extra field `verified: true` or `msg` > 400 chars.
12. **Unauthorized Wish Moderation**: Non-owner attempting to update or delete a guest wish in `/invitations/{inviteId}/wishes/{wishId}`.
