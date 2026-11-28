import { useEffect, useRef } from 'react'
import { COMMAND, SENSITIVITY_LEVELS, WORD_PRESETS, sideWord, spokenPhrase } from '../../speech/commands.js'
import { describeAppVersion } from '../../utils/appVersion.js'
import { canGoFullscreen, isInstalledApp } from '../../utils/fullscreen.js'
import { CloseIcon } from '../icons.jsx'
import { OptionGroup } from '../OptionGroup/OptionGroup.jsx'
import { SelectField } from '../SelectField/SelectField.jsx'
import styles from './SettingsDialog.module.css'

/** The four phrases for the chosen preset, for the help list. */
function commandList (presetId) {
  const sides = [0, 1]
  const effects = {
    [COMMAND.POINT]: word => `+1 for ${word}`,
    [COMMAND.CANCEL]: word => `Undo ${word}'s last point`
  }

  return Object.values(COMMAND).flatMap(command => sides.map(side => ({
    phrase: spokenPhrase(presetId, side, command),
    effect: effects[command](sideWord(presetId, side))
  })))
}

/** Popup with the voice settings and match actions. */
export function SettingsDialog ({ open, settings, onChange, onClose, onSwapEnds, onResetMatch }) {
  const dialogRef = useRef(null)

  // Keep the native <dialog> in step with the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) {
      dialog.showModal()
      // Browsers focus the first button (close) by default, which draws a focus ring on it.
      // Focusing the dialog itself avoids that, and Tab still reaches every control.
      dialog.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // A tap on the dimmed backdrop (outside the panel) closes the dialog.
  const closeOnBackdrop = event => {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} tabIndex={-1} onClose={onClose} onClick={closeOnBackdrop}>
      <div className={styles.layout}>
        <header className={styles.header}>
          <h2 className={styles.title}>Settings</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close settings">
            <CloseIcon />
          </button>
        </header>

        <div className={styles.content}>
          <SelectField
            label="Trigger words"
            options={WORD_PRESETS}
            value={settings.presetId}
            onChange={presetId => onChange({ presetId })}
          />

          <OptionGroup
            name="sensitivity"
            legend="Sensitivity"
            options={SENSITIVITY_LEVELS}
            value={settings.sensitivityId}
            onChange={sensitivityId => onChange({ sensitivityId })}
          />

          <section>
            <h3 className={styles.subtitle}>Say</h3>
            <dl className={styles.commands}>
              {commandList(settings.presetId).map(({ phrase, effect }) => (
                <div key={phrase} className={styles.command}>
                  <dt>“{phrase}”</dt>
                  <dd>{effect}</dd>
                </div>
              ))}
            </dl>
          </section>

          {!isInstalledApp() && !canGoFullscreen() && (
            <p className={styles.tip}>
              <strong>Full screen on iPhone:</strong> tap Share, then “Add to Home Screen”,
              and open BreakPoint from its icon.
            </p>
          )}

          <section className={styles.actions}>
            <button type="button" className={styles.action} onClick={onSwapEnds}>Swap ends</button>
            <button type="button" className={styles.dangerAction} onClick={onResetMatch}>Reset match</button>
          </section>

          <p className={styles.version}>{describeAppVersion()}</p>
        </div>
      </div>
    </dialog>
  )
}
