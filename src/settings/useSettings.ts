import { useLocalStorage } from '../hooks/useLocalStorage'
import { isPresetId, isSensitivityId, type PresetId, type SensitivityId } from '../speech/commands'

export interface Settings {
  version: number
  presetId: PresetId
  sensitivityId: SensitivityId
}

/** What may be found in storage: anything saved by this or an older version. */
type StoredSettings = Partial<Record<keyof Settings, unknown>>

/**
 * Bump this when the defaults change in a way every player should get,
 * even if they saved other settings before.
 *   2: Red / Yellow with "goal", and High sensitivity, became the defaults.
 */
const SETTINGS_VERSION = 2

const DEFAULT_SETTINGS: Settings = {
  version: SETTINGS_VERSION,
  presetId: 'redYellowGoal',
  sensitivityId: 'high'
}

/** Presets that were renamed, so a saved choice survives the rename. */
const RENAMED_PRESETS: Record<string, PresetId> = {
  redYellow: 'redYellowGoal',
  leftRight: 'leftRightPoint'
}

/** Ignores stored values that no longer exist, and settings saved before the current defaults. */
function sanitize (stored: StoredSettings): Settings {
  if (stored.version !== SETTINGS_VERSION) return DEFAULT_SETTINGS

  const presetId = typeof stored.presetId === 'string'
    ? RENAMED_PRESETS[stored.presetId] ?? stored.presetId
    : undefined

  return {
    version: SETTINGS_VERSION,
    presetId: isPresetId(presetId) ? presetId : DEFAULT_SETTINGS.presetId,
    sensitivityId: isSensitivityId(stored.sensitivityId) ? stored.sensitivityId : DEFAULT_SETTINGS.sensitivityId
  }
}

export function useSettings (): [Settings, (changes: Partial<Settings>) => void] {
  const [stored, setStored] = useLocalStorage<StoredSettings>('breakpoint.settings', DEFAULT_SETTINGS)
  const settings = sanitize(stored)

  const updateSettings = (changes: Partial<Settings>) => setStored({ ...settings, ...changes })

  return [settings, updateSettings]
}
