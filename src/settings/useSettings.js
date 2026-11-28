import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { SENSITIVITY_LEVELS, WORD_PRESETS } from '../speech/commands.js'

/**
 * Bump this when the defaults change in a way every player should get,
 * even if they saved other settings before.
 *   2: Red / Yellow with "goal", and High sensitivity, became the defaults.
 */
const SETTINGS_VERSION = 2

const DEFAULT_SETTINGS = {
  version: SETTINGS_VERSION,
  presetId: 'redYellowGoal',
  sensitivityId: 'high'
}

/** Presets that were renamed, so a saved choice survives the rename. */
const RENAMED_PRESETS = {
  redYellow: 'redYellowGoal',
  leftRight: 'leftRightPoint'
}

/** Ignores stored values that no longer exist, and settings saved before the current defaults. */
function sanitize (stored) {
  if (stored?.version !== SETTINGS_VERSION) return DEFAULT_SETTINGS

  const presetId = RENAMED_PRESETS[stored.presetId] ?? stored.presetId

  return {
    version: SETTINGS_VERSION,
    presetId: presetId in WORD_PRESETS ? presetId : DEFAULT_SETTINGS.presetId,
    sensitivityId: stored.sensitivityId in SENSITIVITY_LEVELS ? stored.sensitivityId : DEFAULT_SETTINGS.sensitivityId
  }
}

export function useSettings () {
  const [stored, setStored] = useLocalStorage('breakpoint.settings', DEFAULT_SETTINGS)
  const settings = sanitize(stored)

  const updateSettings = changes => setStored({ ...settings, ...changes })

  return [settings, updateSettings]
}
