import type { Side } from '../../game/scoring'
import { classNames } from '../../utils/classNames'
import styles from './PlayerPanel.module.css'

export type FeedbackKind = 'point' | 'remove' | 'refused'

/** The last thing that happened on a side, so that half can flash. */
export interface Feedback {
  /** New for every event, so the animation replays even for the same kind. */
  id: string
  side: Side
  kind: FeedbackKind
}

/** Class names for each kind of feedback: [score animation, colour flash]. */
const FEEDBACK_STYLES: Record<FeedbackKind, [string | undefined, string | undefined]> = {
  point: [styles.scorePoint, styles.flashPoint],
  remove: [styles.scoreRemove, styles.flashRemove],
  refused: [styles.scoreRefused, styles.flashRefused]
}

interface PlayerPanelProps {
  side: Side
  /** The trigger word of the player on this side, e.g. "red". */
  word: string
  score: number
  gamesWon: number
  hasBall: boolean
  /** The last thing that happened on this side, or null. */
  feedback: Feedback | null
  onTap: () => void
}

/**
 * One half of the table: the trigger word, score and games won of the player on it.
 *
 * Using the feedback id as a React key re-mounts the animated elements, so the
 * animation replays every time.
 */
export function PlayerPanel ({ side, word, score, gamesWon, hasBall, feedback, onTap }: PlayerPanelProps) {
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
