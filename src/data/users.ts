import path from 'node:path';

/** Test accounts published on the SauceDemo login page. */
export const USERS = {
  standard: 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  error: 'error_user',
} as const;

export type Username = (typeof USERS)[keyof typeof USERS];

/** Shared password for every SauceDemo account (public demo credential). Overridable via env. */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

/** Where the setup project stores the authenticated standard_user session. */
export const STORAGE_STATE = path.join(__dirname, '..', '..', '.auth', 'standard_user.json');

/** Use with `test.use({ storageState: NO_AUTH })` for tests that must start logged out. */
export const NO_AUTH = { cookies: [], origins: [] };
