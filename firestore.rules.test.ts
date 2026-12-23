// Security Rules Specification Assertions (reference test suite for Firestore Emulator)
// Verifies the Dirty Dozen payloads defined in security_spec.md return PERMISSION_DENIED.

export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Unauthenticated get /users/alice', expect: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-user PII get /users/alice by bob', expect: 'PERMISSION_DENIED' },
  { id: 3, name: 'Collection list /users', expect: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field isAdmin:true on user create', expect: 'PERMISSION_DENIED' },
  { id: 5, name: 'Spoofed ownerId on bookmark create', expect: 'PERMISSION_DENIED' },
  { id: 6, name: 'Disallowed category slug on bookmark', expect: 'PERMISSION_DENIED' },
  { id: 7, name: 'Write with email_verified: false', expect: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client-forged createdAt timestamp', expect: 'PERMISSION_DENIED' },
  { id: 9, name: 'Oversized reflection > 500 chars', expect: 'PERMISSION_DENIED' },
  { id: 10, name: 'javascript: scheme in photoURL', expect: 'PERMISSION_DENIED' },
  { id: 11, name: 'Mutating immutable provider/createdAt', expect: 'PERMISSION_DENIED' },
  { id: 12, name: 'Invalid document ID characters', expect: 'PERMISSION_DENIED' },
] as const;
