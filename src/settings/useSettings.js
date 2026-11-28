import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { SENSITIVITY_LEVELS, WORD_PRESETS } from '../speech/commands.js'

const DEFAULT_SETTINGS = {
  presetId: 'leftRight',
  sensitivityId: 'normal'
}

/** Ignores stored values that no longer exist, e.g. after a preset is renamed. */
function sanitize (settings) {
  return {
    presetId: settings.presetId in WORD_PRESETS ? settings.presetId : DEFAULT_SETTINGS.presetId,
    sensitivityId: settings.sensitivityId in SENSITIVITY_LEVELS ? settings.sensitivityId : DEFAULT_SETTINGS.sensitivityId
  }
}

export function useSettings () {
  const [stored, setStored] = useLocalStorage('breakpoint.settings', DEFAULT_SETTINGS)
  const settings = sanitize({ ...DEFAULT_SETTINGS, ...stored })

  const updateSettings = changes => setStored(current => ({ ...current, ...changes }))

  return [settings, updateSettings]
}
