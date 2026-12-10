# FindIE Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **User Profile Isolation (`/users/{userId}`)**: A user profile contains PII (`email`, `phone`) and can ONLY be read or written by the authenticated user whose `request.auth.uid == userId` and whose email is verified (`email_verified == true`). No collection-level `list` is allowed on `/users`.
2. **Public Item Reports Without PII (`/items/{itemId}`)**: Every item report must have `ownerId == request.auth.uid`, valid `id` matching path `itemId`, valid enum values (`type` in `['lost', 'found']`, `status` in `['active', 'claimed', 'returned']`), `isPublic == true`, server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`), and strict string length bounds. `items` never stores raw email, phone, or studentId.
3. **Private Contact Subcollection (`/items/{itemId}/private/contact`)**: Stores reporter PII (`email`, `phone`, `studentId`). Must verify parent item existence and `get(.../items/$(itemId)).data.ownerId == request.auth.uid` on read/write.
4. **Targeted Notifications (`/notifications/{notificationId}`)**: Can only be read (`get`, `list`, `update`, `delete`) by `recipientId == request.auth.uid`. Can only be created by a verified user with `senderId == request.auth.uid` referencing an existing `/items/{itemId}` document. Recipient can only update `read` and `updatedAt`.
5. **Claims (`/claims/{claimId}`)**: Can only be read (`get`, `list`) by `claimantId == request.auth.uid` or `itemOwnerId == request.auth.uid`. On create, `claimantId == request.auth.uid`, `status == 'pending'`, and `itemOwnerId` must match the actual `ownerId` of `/items/{itemId}`. Terminal state locking prevents modifying a claim once `status` is `'approved'` or `'declined'`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Item Create**: Unverified or impersonating user sets `ownerId: "victim-uid"` -> Rejected (`incoming().ownerId == request.auth.uid`).
2. **Unverified Email Bypass**: User signs in with `email_verified: false` -> Rejected (`isVerified()` checks `request.auth.token.email_verified == true`).
3. **Shadow / Ghost Field Injection**: Client sends extra `isAdmin: true` or `verified: true` on `/items/{itemId}` -> Rejected (`keys().hasOnly(...)`).
4. **Resource / ID Poisoning**: Client uses a 1KB junk document ID `items/aaaa...` -> Rejected (`isValidId(itemId)` enforces `size() <= 128` and `^[a-zA-Z0-9_\-]+$`).
5. **Timestamp Forgery**: Client passes past or future `createdAt` instead of `serverTimestamp()` -> Rejected (`incoming().createdAt == request.time`).
6. **Immutable Owner Tampering**: Attacker updates `ownerId` or `createdAt` on an existing item -> Rejected (`incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`).
7. **PII Blanket Read on `/users`**: Signed-in user runs `getDocs(collection(db, 'users'))` -> Rejected (no `allow list` on `/users`).
8. **PII Leak on `/items/{itemId}/private/contact`**: Non-owner reads another user's private contact doc -> Rejected (`get(/databases/$(database)/documents/items/$(itemId)).data.ownerId == request.auth.uid`).
9. **Notification Spoofing / Scraping**: User queries all `/notifications` without `where('recipientId', '==', uid)` or sends a notification with `senderId: "someone-else"` -> Rejected (`allow list` requires `resource.data.recipientId == request.auth.uid`; `create` requires `senderId == request.auth.uid`).
10. **Orphaned Notification / Claim**: Attacker sends notification or claim for non-existent `itemId: "fake-item"` -> Rejected (`exists(/databases/$(database)/documents/items/$(incoming().itemId))`).
11. **Claim Owner Impersonation**: Claimant submits claim with `itemOwnerId: request.auth.uid` to approve their own claim -> Rejected (`get(.../items/$(incoming().itemId)).data.ownerId == incoming().itemOwnerId`).
12. **Terminal State Bypass on Claim**: Item owner tries to flip an already `'approved'` claim back to `'pending'` -> Rejected (terminal state gate requires `existing().status == 'pending'`).
