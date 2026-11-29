import { useLocalStorage } from '../hooks/useLocalStorage'
import { isPresetId, isSensitivityId, type PresetId, type SensitivityId } from '../speech/commands'

export interface Settings {
  presetId: PresetId
  sensitivityId: SensitivityId
}

/** What may be found in storage: possibly missing or no longer valid values. */
type StoredSettings = Partial<Record<keyof Settings, unknown>>

const DEFAULT_SETTINGS: Settings = {
  presetId: 'redYellowGoal',
  sensitivityId: 'high'
}

/** Uses the stored values where they are valid, and the defaults otherwise. */
function sanitize (stored: StoredSettings): Settings {
  return {
    presetId: isPresetId(stored.presetId) ? stored.presetId : DEFAULT_SETTINGS.presetId,
    sensitivityId: isSensitivityId(stored.sensitivityId) ? stored.sensitivityId : DEFAULT_SETTINGS.sensitivityId
  }
}

export function useSettings (): [Settings, (changes: Partial<Settings>) => void] {
  const [stored, setStored] = useLocalStorage<StoredSettings>('breakpoint.settings', DEFAULT_SETTINGS)
  const settings = sanitize(stored)

  const updateSettings = (changes: Partial<Settings>) => setStored({ ...settings, ...changes })

  return [settings, updateSettings]
}
