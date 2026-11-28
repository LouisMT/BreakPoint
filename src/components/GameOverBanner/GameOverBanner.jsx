import styles from './GameOverBanner.module.css'

/** Shown over the net when a game is won. */
export function GameOverBanner ({ winnerWord, winnerScore, loserScore, onNextGame }) {
  return (
    <div className={styles.banner} role="status">
      <p className={styles.title}>{winnerWord} wins</p>
      <p className={styles.score}>{winnerScore}–{loserScore}</p>
      <button type="button" className={styles.nextGame} onClick={onNextGame}>
        Next game · swap ends
      </button>
    </div>
  )
}
