# GOLDEN APPLE – TÁO VÀNG Security Specification (CMS & Fixed Admin RBAC)

## 1. Fixed Administrator Identity
- The **ONLY** authorized Administrator Google account is `truclinh3028@gmail.com` with `email_verified == true`.
- Every other Google or Facebook account automatically receives the regular `User` role.
- Regular users cannot access `/admin`, create/edit/delete/hide posts or categories, read drafts, upload media, or elevate their own role.

## 2. Data Invariants
1. `users/{userId}` contains private PII (`email`) and is readable/writable strictly by its verified owner. It has NO writable `role` field.
2. `categories/{categoryId}` is publicly readable; only `isAdmin()` can create, update, or delete.
3. `posts/{postId}` only exposes `status == 'published'` documents publicly. Creating, editing, hiding, publishing, and deleting posts require `isAdmin()`.
4. Regular verified users can only toggle their own like on a published post via atomic batch updating `likes/{uid}` and `likesCount` (+/- 1).
5. `media/{mediaId}` metadata is readable and writable strictly by `isAdmin()`.
6. Server-side image uploads (`POST /api/admin/upload`) verify the Firebase ID token against Google Identity Toolkit, confirm `email == 'truclinh3028@gmail.com'` and `emailVerified == true`, validate image magic bytes and <= 5MB limit, and confine writes inside `/uploads/`.

## 3. Dirty Dozen Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. Non-admin Google user (`vivimoon839@gmail.com`) creates a post in `/posts`.
2. Regular user sets `isAdmin: true` or `role: 'admin'` on `/users/{uid}`.
3. Unauthenticated user attempts to read a `draft` or `hidden` post.
4. Non-admin Google user edits or deletes a published post.
5. Non-admin user creates or deletes a category in `/categories`.
6. Unverified token matching `truclinh3028@gmail.com` (`email_verified: false`) writes to `/posts`.
7. Client sets `externalUrl: 'javascript:alert(1)'` on a post.
8. Regular user inflates `likesCount` by +10 in a single update.
9. Regular user reads `/media` metadata list.
10. Non-admin attempts to upload an image via `POST /api/admin/upload`.
11. Post created with > 12 tags or > 12,000 char body.
12. Poisoned document ID containing special characters or > 128 chars.
