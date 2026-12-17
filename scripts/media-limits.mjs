// Size rules shared by scripts/import-media.mjs and tests/e2e/media.spec.ts.

/** Longest side of a committed photo, poster or video frame, in pixels. */
export const PHOTO_LONG_EDGE = 2000;
export const VIDEO_LONG_EDGE = 1280;

/** Largest committed video, in bytes (10 MB). */
export const MAX_VIDEO_BYTES = 10_000_000;

/** Largest total size of public/, in bytes (25 MB). */
export const MAX_PUBLIC_BYTES = 25_000_000;
