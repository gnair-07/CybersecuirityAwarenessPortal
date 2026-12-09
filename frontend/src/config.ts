/**
 * Temporary identity configuration. Authentication is owned by another module
 * in the integrated project; this standalone build uses a fixed test user.
 */
export const TEMP_USER_ID =
  (import.meta.env.VITE_TEMP_USER_ID as string | undefined)?.trim() ||
  'demo-user-001';

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  '/api';

export const APP_NAME = 'CyberAware';
export const APP_DESCRIPTION = 'Cybersecurity Awareness Learning Portal';
