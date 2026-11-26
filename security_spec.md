# SCENE Security Specification (Phase 0)

## 1. Data Invariants
1. **PII Isolation**: User emails, blocked user lists, and private preferences live exclusively in `/users/{userId}`, readable only by `userId` or a verified admin. Public attendee identity lives in `/publicProfiles/{userId}` without PII.
2. **Role Integrity**: No user may assign themselves `role: 'admin'` during registration or profile updates. Admin privileges require either the bootstrapped verified admin email (`khushisainiwork@gmail.com` with `email_verified == true`) or an entry in `/admins/{uid}`.
3. **One Review Per User Per Event**: `/reviews/{reviewId}` requires `reviewId == request.auth.uid + '_' + incoming().eventId`, preventing duplicate reviews at the rules layer.
4. **Verified Identity for Writes**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
5. **Immutable Ownership & Temporal Integrity**: `userId`, `reporterId`, `followerId`, and `createdAt` cannot be modified after document creation; `createdAt` and `updatedAt` must equal `request.time`.
6. **Private List Scoping**: `allow list` on `/users`, `/savedEvents`, `/reports`, and `/promoterRequests` strictly evaluates `resource.data` ownership or admin status without `get()`/`exists()` inside list rules.
7. **Deterministic Composite Keys**: Bookmarks (`/savedEvents/{uid}_{eventId}`), attendance (`/attending/{uid}_{eventId}`), likes (`/reviewLikes/{uid}_{reviewId}`, `/photoLikes/{uid}_{photoId}`), and follows (`/follows/{uid}_{targetUid}`) enforce deterministic composite IDs matching the authenticated caller.

## 2. The Dirty Dozen Adversarial Payloads
1. **Role Self-Escalation**: Creating `/users/{uid}` with `role: "admin"` by a non-admin user -> `PERMISSION_DENIED`.
2. **Shadow Field Injection**: Updating `/users/{uid}` with extra ghost field `isVerifiedAttendee: true` -> `PERMISSION_DENIED`.
3. **Duplicate Review Spoof**: Creating `/reviews/random_id_123` instead of `${uid}_${eventId}` -> `PERMISSION_DENIED`.
4. **Impersonated Review Author**: Creating `/reviews/${otherUid}_${eventId}` with `userId: otherUid` -> `PERMISSION_DENIED`.
5. **Unverified Email Bypass**: Attempting write with `email_verified: false` -> `PERMISSION_DENIED`.
6. **PII Snooping**: Reading `/users/{otherUid}` as an authenticated non-owner non-admin -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/posts/<1500-char-junk>` -> `PERMISSION_DENIED` (`isValidId` max 128 chars).
8. **Payload Bloat (Denial of Wallet)**: Creating a review comment exceeding `maxLength` (2000+ chars) -> `PERMISSION_DENIED`.
9. **Public Catalog Tampering**: Non-admin attempting to create or update `/events/{eventId}` or `/venues/{venueId}` -> `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: Updating a review while changing `userId`, `eventId`, or `createdAt` -> `PERMISSION_DENIED`.
11. **Report Snooping**: Non-admin listing `/reports` belonging to another reporter -> `PERMISSION_DENIED`.
12. **Fake Helpful Count**: Creating `/reviews/{id}` with `helpfulCount: 9999` instead of `0` -> `PERMISSION_DENIED`.
