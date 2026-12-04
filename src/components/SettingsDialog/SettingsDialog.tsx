import { useEffect, useRef, type MouseEvent } from 'react'
import type { Player } from '../../game/scoring'
import type { Settings } from '../../settings/useSettings'
import { SENSITIVITY_LEVELS, WORD_PRESETS, playerWord, pointPhrase, removePhrase, type PresetId } from '../../speech/commands'
import { describeAppVersion } from '../../utils/appVersion'
import { canGoFullscreen, isInstalledApp } from '../../utils/fullscreen'
import { CloseIcon } from '../icons'
import { SelectField } from '../SelectField/SelectField'
import styles from './SettingsDialog.module.css'

/** The three phrases for the chosen preset, for the help list. */
function commandList (presetId: PresetId): Array<{ phrase: string, effect: string }> {
  const players: Player[] = [0, 1]
  const points = players.map(player => ({
    phrase: pointPhrase(presetId, player),
    effect: `+1 for ${playerWord(presetId, player)}`
  }))
  const remove = { phrase: removePhrase(presetId), effect: 'Undo the last point' }

  return [...points, remove]
}

interface SettingsDialogProps {
  open: boolean
  settings: Settings
  onChange: (changes: Partial<Settings>) => void
  onClose: () => void
  onSwapEnds: () => void
  onResetMatch: () => void
}

/** Popup with the voice settings and match actions. */
export function SettingsDialog ({ open, settings, onChange, onClose, onSwapEnds, onResetMatch }: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Keep the native <dialog> in step with the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Browsers focus the first button (close) by default, which draws a focus ring on it.
      // Focusing the dialog itself avoids that, and Tab still reaches every control.
      dialog.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // A tap on the dimmed backdrop (outside the panel) closes the dialog.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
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

          <SelectField
            label="Sensitivity"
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
