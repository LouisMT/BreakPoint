import { playerOnSide, server, winner } from '../../game/scoring.js'
import { sideWord } from '../../speech/commands.js'
import { PlayerPanel } from '../PlayerPanel/PlayerPanel.jsx'
import './Scoreboard.css'

const SIDES = [0, 1]

/** The full-screen table: left and right halves with the net between them. */
export function Scoreboard ({ game, presetId, feedback, onTapSide }) {
  const gameIsOver = winner(game) !== null
  const servingPlayer = server(game)

  return (
    <main className="scoreboard">
      {SIDES.map(side => {
        const player = playerOnSide(game, side)
        return (
          <PlayerPanel
            key={side}
            side={side}
            word={sideWord(presetId, side)}
            score={game.scores[player]}
            gamesWon={game.gamesWon[player]}
            isServing={!gameIsOver && servingPlayer === player}
            feedback={feedback?.side === side ? feedback : null}
            onTap={() => onTapSide(side)}
          />
        )
      })}
      <div className="scoreboard__net" aria-hidden="true" />
    </main>
  )
}
