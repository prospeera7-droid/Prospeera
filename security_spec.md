# Prospeera Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every document path not explicitly matched is denied for all reads and writes.
2. **PII Isolation**: Lead documents contain PII (`name`, `email`, `message`). Only verified administrators (`isAdmin()`) may `get`, `list`, `update`, or `delete` any document in `/leads/{leadId}`. Neither unauthenticated visitors nor non-admin signed-in users may read leads.
3. **Public Lead Submission Integrity**: Unauthenticated visitors on `/contact` may `create` a document in `/leads/{leadId}` **only** when:
   - `leadId` matches `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
   - Exact schema keys match (`hasAll` and `hasOnly` the 9 allowed fields—no shadow fields).
   - Every string field has strict type and `size()` bounds.
   - `email` passes format regex.
   - `status == 'New'` and `notes == ''` (visitors cannot pre-populate statuses or admin notes).
   - `createdAt == request.time` and `updatedAt == request.time` (no forged timestamps).
4. **Immutable Fields on Update**: When an admin updates a lead, only `['status', 'notes', 'updatedAt']` may change. `name`, `email`, `service`, `software`, `message`, and `createdAt` are strictly immutable. `updatedAt` must equal `request.time`.
5. **No Self-Assigned Admin Roles**: `/admins/{adminId}` denies all client writes (`create`, `update`, `delete`) and denies `list`. Only `prospeera7@gmail.com` with `email_verified == true` or an existing `/admins/{uid}` document grants admin privileges.
6. **Email Verification Gate**: Any email-based admin grant strictly requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Create**: Valid lead payload + `isVerified: true`. Expected: `PERMISSION_DENIED`.
2. **Forged Initial Status**: Lead create with `status: 'Closed'`. Expected: `PERMISSION_DENIED`.
3. **Pre-populated Admin Notes**: Lead create with `notes: 'VIP auto-approved'`. Expected: `PERMISSION_DENIED`.
4. **Forged Timestamp on Create**: Lead create with `createdAt: new Date('2020-01-01')`. Expected: `PERMISSION_DENIED`.
5. **Oversized Message (Denial of Wallet)**: Lead create with `message: 'a'.repeat(5000)`. Expected: `PERMISSION_DENIED`.
6. **Poisoned Document ID**: Lead create with ID `bad/id$with*symbols` or length > 128. Expected: `PERMISSION_DENIED`.
7. **Invalid Email Format**: Lead create with `email: 'not-an-email'`. Expected: `PERMISSION_DENIED`.
8. **Unauthenticated PII Read/List**: Anonymous `get` or `list` on `/leads`. Expected: `PERMISSION_DENIED`.
9. **Non-Admin Signed-In PII Read**: Verified user `attacker@example.com` tries `get`/`list` on `/leads`. Expected: `PERMISSION_DENIED`.
10. **Spoofed Unverified Admin Email**: User with `email: 'prospeera7@gmail.com'` and `email_verified: false` tries `list` on `/leads`. Expected: `PERMISSION_DENIED`.
11. **Admin Mutating Immutable Field**: Admin attempts `update` changing `email` or `createdAt` on a lead. Expected: `PERMISSION_DENIED`.
12. **Self-Assigned Admin Privilege Escalation**: Signed-in user attempts `create` on `/admins/{theirUid}`. Expected: `PERMISSION_DENIED`.

## 3. Red Team Audit Summary
- **Identity Spoofing**: Closed via `request.auth.token.email_verified == true` and client-immutable `/admins`.
- **Shadow Update / Ghost Fields**: Closed via `hasAll` + `hasOnly` in `isValidLead` and `affectedKeys().hasOnly(['status', 'notes', 'updatedAt'])` on update.
- **Value Poisoning**: Closed via `isValidLead(incoming())` executing before `affectedKeys()` on every update, enforcing types and `.size()` caps.
- **Resource Poisoning**: Closed via `isValidId()` on single-doc paths and `.size()` bounds on every string field.
- **PII Blanket Read**: Closed; no `isSignedIn()` read exists on `/leads`.
