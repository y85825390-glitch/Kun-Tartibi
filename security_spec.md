# Security Specification — Kunlik Hayot & Ibodat Kundaligi

## 1. Data Invariants
1. **Strict Ownership**: A `UserProfile` document at `/users/{userId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Subcollection Ownership**: Every `DailyLog` document at `/users/{userId}/dailyLogs/{dateKey}` must have `ownerId == userId == request.auth.uid` and `dateKey` matching `^\d{4}-\d{2}-\d{2}$` and equal to the path variable `{dateKey}`.
3. **Immutable Identity & Creation Timestamp**: `uid` and `createdAt` on `UserProfile`, and `ownerId` and `dateKey` on `DailyLog`, are immutable after creation.
4. **Temporal Integrity**: `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time`.
5. **Bounded Payloads**: Every string field has strict `.size()` limits, every numeric metric is range-checked, and arrays (`vazifalar`, `amallar.customDeeds`) are capped in length (`<= 40` and `<= 20`) to prevent resource exhaustion.
6. **Zero Shadow Fields**: `keys().hasAll(...)` and `keys().hasOnly(...)` on create, plus `affectedKeys().hasOnly(...)` on update, reject any unexpected keys.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/userA`.
2. Authenticated `userB` attempting to read `/users/userA`.
3. Authenticated `userB` attempting to list `/users/userA/dailyLogs`.
4. Creating `/users/userA` with `uid: "userB"` (Identity Spoofing).
5. Creating `/users/userA` with an extra shadow field `isAdmin: true`.
6. Updating `/users/userA` while attempting to overwrite `createdAt` or `uid`.
7. Creating `/users/userA` with a forged client-supplied `createdAt` not equal to `request.time`.
8. Creating `/users/userA` with `displayName` exceeding 80 characters (Value Poisoning).
9. Creating `/users/userA` with invalid `theme: "rainbow"`.
10. Creating `/users/userA/dailyLogs/invalid_id` where `dateKey` does not match `YYYY-MM-DD`.
11. Creating `/users/userA/dailyLogs/2026-12-14` with `ownerId: "userB"`.
12. Creating `/users/userA/dailyLogs/2026-12-14` with `vazifalar` exceeding 40 items or `namoz.sunnatCompleted > 12`.
