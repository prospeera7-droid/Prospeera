/**
 * Firestore Security Rules Test Specification (Dirty Dozen Payloads)
 *
 * Run against the Firebase Local Emulator Suite when @firebase/rules-unit-testing
 * is installed locally:
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
export interface AdversarialCase {
  name: string;
  actor: 'anon' | 'user' | 'unverified-admin' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const validLeadPayload = {
  name: 'Jane Smith',
  email: 'jane@cpa-firm.com',
  service: 'Bookkeeping & Data Entry',
  software: 'QuickBooks',
  message: 'Looking for a dedicated monthly bookkeeping specialist.',
  status: 'New',
  notes: '',
  createdAt: 'SERVER_TIMESTAMP',
  updatedAt: 'SERVER_TIMESTAMP',
};

export const dirtyDozenCases: AdversarialCase[] = [
  {
    name: '1. Shadow field on lead create',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_shadow_01',
    payload: { ...validLeadPayload, isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Forged initial status on lead create',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_status_02',
    payload: { ...validLeadPayload, status: 'Closed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Pre-populated admin notes on lead create',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_notes_03',
    payload: { ...validLeadPayload, notes: 'Auto-approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Forged client timestamp on lead create',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_time_04',
    payload: { ...validLeadPayload, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Oversized message exceeding 3000 chars',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_big_05',
    payload: { ...validLeadPayload, message: 'a'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Poisoned document ID (>128 chars)',
    actor: 'anon',
    operation: 'create',
    path: `leads/${'x'.repeat(150)}`,
    payload: validLeadPayload,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Invalid email format',
    actor: 'anon',
    operation: 'create',
    path: 'leads/lead_email_07',
    payload: { ...validLeadPayload, email: 'not-an-email' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Unauthenticated list of leads (PII leak)',
    actor: 'anon',
    operation: 'list',
    path: 'leads',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Non-admin authenticated user reading leads (PII leak)',
    actor: 'user',
    operation: 'get',
    path: 'leads/lead_01',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Unverified spoofed admin email listing leads',
    actor: 'unverified-admin',
    operation: 'list',
    path: 'leads',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Admin mutating immutable email field on update',
    actor: 'admin',
    operation: 'update',
    path: 'leads/lead_01',
    payload: { email: 'tampered@example.com', status: 'Contacted', updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Self-assigned admin role escalation',
    actor: 'user',
    operation: 'create',
    path: 'admins/attacker_uid',
    payload: { email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
];
