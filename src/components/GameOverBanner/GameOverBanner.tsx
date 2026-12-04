import { useState, type FormEvent } from 'react'
import type { Player } from '../../game/scoring'
import styles from './GameOverBanner.module.css'

/** One player as seen on screen: their trigger word and score. */
export interface BannerPlayer {
  player: Player
  /** The player's trigger word, e.g. "red". */
  word: string
  score: number
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed'

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: '',
  saving: '',
  saved: '',
  failed: 'Could not save. Check the connection and try again.'
}

interface GameOverBannerProps {
  /** The winner's trigger word, e.g. "red". */
  winnerWord: string
  winnerScore: number
  loserScore: number
  /** Both players, left side first. */
  players: readonly BannerPlayer[]
  names: readonly [string, string]
  onNameChange: (player: Player, name: string) => void
  /** Sends the result; rejects if it could not be sent. */
  onSave: () => Promise<void>
  onNextGame: () => void
}

/** Shown over the net when a game is won. */
export function GameOverBanner ({
  winnerWord, winnerScore, loserScore, players, names, onNameChange, onSave, onNextGame
}: GameOverBannerProps) {
  const [status, setStatus] = useState<SaveStatus>('idle')

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'saving' || status === 'saved') return
    setStatus('saving')
    try {
      await onSave()
      setStatus('saved')
    } catch {
      setStatus('failed')
    }
  }

  const locked = status === 'saving' || status === 'saved'

  return (
    <div className={styles.banner} role="status">
      <p className={styles.title}>{winnerWord} wins</p>
      <p className={styles.score}>{winnerScore}–{loserScore}</p>

      <form className={styles.form} onSubmit={save}>
        <div className={styles.names}>
          {players.map(({ player, word, score }) => (
            <label key={player} className={styles.field}>
              <span className={styles.fieldLabel}>{word} · {score}</span>
              <input
                className={styles.input}
                type="text"
                value={names[player]}
                onChange={event => onNameChange(player, event.target.value)}
                placeholder="Name"
                autoComplete="off"
                maxLength={40}
                required
                disabled={locked}
              />
            </label>
          ))}
        </div>
        <button type="submit" className={styles.save} disabled={locked}>
          {status === 'saved' ? 'Saved ✓' : status === 'saving' ? 'Saving…' : 'Save score'}
        </button>
        <p className={styles.status} aria-live="polite">{STATUS_TEXT[status]}</p>
      </form>

      <button type="button" className={styles.nextGame} onClick={onNextGame}>
        Next game · swap ends
      </button>
    </div>
  )
}
