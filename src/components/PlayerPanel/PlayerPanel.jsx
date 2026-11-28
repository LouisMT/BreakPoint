import { classNames } from '../../utils/classNames.js'
import styles from './PlayerPanel.module.css'

/** Class names for each kind of feedback: [score animation, colour flash]. */
const FEEDBACK_STYLES = {
  point: [styles.scorePoint, styles.flashPoint],
  remove: [styles.scoreRemove, styles.flashRemove],
  refused: [styles.scoreRefused, styles.flashRefused]
}

/**
 * One half of the table: the side's trigger word, its score and its games won.
 *
 * `feedback` describes the last thing that happened on this side
 * ({ id, kind: 'point' | 'remove' | 'refused' }). Using its id as a React key
 * re-mounts the animated elements, so the animation replays every time.
 */
export function PlayerPanel ({ side, word, score, gamesWon, hasBall, feedback, onTap }) {
  const [scoreAnimation, flashStyle] = feedback ? FEEDBACK_STYLES[feedback.kind] : []

  return (
    <button type="button" className={classNames(styles.panel, side === 0 ? styles.left : styles.right)}
      onClick={onTap} aria-label={`${word}: ${score} points. Tap to add a point.`}>

      <span className={styles.header}>
        <span>{word}</span>
        {hasBall && <span className={styles.ball} title="Has the ball" />}
        <span className={styles.games}>Games {gamesWon}</span>
      </span>

      <span key={feedback?.id} className={classNames(styles.score, scoreAnimation)}>
        {score}
      </span>

      {feedback && <span key={`flash-${feedback.id}`} className={flashStyle} />}
    </button>
  )
}
