/*
 * Browser features BreakPoint uses that TypeScript's built-in DOM types don't
 * include (yet).
 */
interface Navigator {
  /** Safari: how the page's audio mixes with recording and other apps. Missing in other browsers. */
  audioSession?: { type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record' }
}
