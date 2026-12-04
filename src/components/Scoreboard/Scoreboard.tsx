import { ballHolder, playerOnSide, type Game, type Side } from '../../game/scoring'
import { playerWord, type PresetId } from '../../speech/commands'
import { PlayerPanel, type Feedback } from '../PlayerPanel/PlayerPanel'
import styles from './Scoreboard.module.css'

const SIDES: readonly Side[] = [0, 1]

interface ScoreboardProps {
  game: Game
  presetId: PresetId
  /** The last thing that happened, shown on the side it happened to. */
  feedback: Feedback | null
  onTapSide: (side: Side) => void
}

/** The full-screen table: left and right halves with the net between them. */
export function Scoreboard ({ game, presetId, feedback, onTapSide }: ScoreboardProps) {
  const playerWithBall = ballHolder(game)

  return (
    <main className={styles.scoreboard}>
      {SIDES.map(side => {
        const player = playerOnSide(game, side)
        return (
          <PlayerPanel
            key={side}
            side={side}
            word={playerWord(presetId, player)}
            score={game.scores[player]}
            gamesWon={game.gamesWon[player]}
            hasBall={playerWithBall === player}
            feedback={feedback?.side === side ? feedback : null}
            onTap={() => onTapSide(side)}
          />
        )
      })}
      <div className={styles.net} aria-hidden="true" />
    </main>
  )
}
