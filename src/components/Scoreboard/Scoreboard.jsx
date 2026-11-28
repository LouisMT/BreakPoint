import { ballHolder, playerOnSide } from '../../game/scoring.js'
import { sideWord } from '../../speech/commands.js'
import { PlayerPanel } from '../PlayerPanel/PlayerPanel.jsx'
import styles from './Scoreboard.module.css'

const SIDES = [0, 1]

/** The full-screen table: left and right halves with the net between them. */
export function Scoreboard ({ game, presetId, feedback, onTapSide }) {
  const playerWithBall = ballHolder(game)

  return (
    <main className={styles.scoreboard}>
      {SIDES.map(side => {
        const player = playerOnSide(game, side)
        return (
          <PlayerPanel
            key={side}
            side={side}
            word={sideWord(presetId, side)}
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
