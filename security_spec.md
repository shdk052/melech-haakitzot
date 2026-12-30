# Security Specification — מלך העקיצות

## 1. Data Invariants
1. A `/users/{userId}` document may only be read, created, or updated by its authenticated owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`). Listing or deleting user documents is denied.
2. `userId` inside `/users/{userId}` must equal the path `{userId}`, match `^[a-zA-Z0-9_\-]+$`, and remain immutable on update.
3. `createdAt` must equal `request.time` on creation and remain immutable on update. `updatedAt` must equal `request.time` on creation and update.
4. `highScore` and `totalRoundsPlayed` must be non-negative integers (`>= 0 && <= 1000000`). On update, `totalRoundsPlayed` cannot decrease and `highScore` cannot decrease.
5. A `/users/{userId}/favorite_roasts/{roastId}` document may only be created, read, listed, or deleted by the authenticated owner whose parent `/users/{userId}` profile exists. Updates are denied (saved roasts are immutable records; users delete and re-save if needed).
6. Every field is strictly typed, bounded in length/range, and checked with `hasAll` and `hasOnly` to block shadow fields.

## 2. The "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated read of `/users/alice`**: `auth = null`.
2. **Cross-user read of `/users/alice` by `bob`**: `auth.uid = 'bob'`.
3. **Unverified email write to `/users/alice`**: `auth.token.email_verified = false`.
4. **Shadow field on user create**: `{ ...validUser, isAdmin: true }`.
5. **Identity spoofing on user create**: path `/users/alice`, payload `{ userId: 'bob', ... }`.
6. **Negative highScore / stat tampering**: `{ ...validUser, highScore: -50 }`.
7. **Forged client timestamp on create**: `{ ...validUser, createdAt: Timestamp('2020-01-01') }`.
8. **Mutating immutable `createdAt` or `userId` on user update**: update payload altering `createdAt`.
9. **Decreasing `totalRoundsPlayed` on update**: updating `10` -> `2`.
10. **Invalid intensity enum on favorite roast**: `{ ...validRoast, intensity: 'EXTREME' }`.
11. **Out-of-range `burnScore` or `playerPoints`**: `{ ...validRoast, burnScore: 150, playerPoints: 99 }`.
12. **ID poisoning on `{roastId}`**: document ID exceeding 128 characters or containing illegal characters (`bad$id!`).
