import './GameOverBanner.css'

/** Shown over the net when a game is won. */
export function GameOverBanner ({ winnerWord, winnerScore, loserScore, onNextGame }) {
  return (
    <div className="game-over" role="status">
      <p className="game-over__title">{winnerWord} wins</p>
      <p className="game-over__score">{winnerScore}–{loserScore}</p>
      <button type="button" className="button button--primary" onClick={onNextGame}>
        Next game · swap ends
      </button>
    </div>
  )
}
