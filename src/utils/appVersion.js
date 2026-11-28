/* global __APP_COMMIT__, __APP_BUILT_AT__ */

/**
 * Which build is running. The values are filled in by vite.config.js at build time.
 */
export const APP_VERSION = {
  commit: __APP_COMMIT__,
  builtAt: new Date(__APP_BUILT_AT__)
}

/** e.g. "Version a1b2c3d · built 28 Nov, 17:20" in the phone's own time zone. */
export function describeAppVersion () {
  const built = APP_VERSION.builtAt.toLocaleString(undefined, {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  })
  return `Version ${APP_VERSION.commit} · built ${built}`
}
