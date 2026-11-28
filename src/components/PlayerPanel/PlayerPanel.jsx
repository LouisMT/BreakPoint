import './PlayerPanel.css'

/**
 * One half of the table: the side's trigger word, its score and its games won.
 *
 * `feedback` describes the last thing that happened on this side
 * ({ id, kind: 'point' | 'cancel' | 'refused' }). Using its id as a React key
 * re-mounts the animated elements, so the animation replays every time.
 */
export function PlayerPanel ({ side, word, score, gamesWon, isServing, feedback, onTap }) {
  const sideClass = side === 0 ? 'panel--left' : 'panel--right'

  return (
    <button type="button" className={`panel ${sideClass}`} onClick={onTap}
      aria-label={`${word}: ${score} points. Tap to add a point.`}>

      <span className="panel__header">
        <span className="panel__word">{word}</span>
        {isServing && <span className="panel__serve" title="Serving" />}
        <span className="panel__games">Games {gamesWon}</span>
      </span>

      <span key={feedback?.id} className={`panel__score ${feedback ? `panel__score--${feedback.kind}` : ''}`}>
        {score}
      </span>

      {feedback && <span key={`flash-${feedback.id}`} className={`panel__flash panel__flash--${feedback.kind}`} />}
    </button>
  )
}
