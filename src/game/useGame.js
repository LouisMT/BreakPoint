import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { addPoint, cancelPoint, initialGame, nextGame, swapEnds } from './scoring.js'

/**
 * The current game, saved so a page reload does not lose the score.
 */
export function useGame () {
  const [stored, setGame] = useLocalStorage('breakpoint.game', initialGame)
  const game = { ...initialGame, ...stored } // fills in fields saved by an older version

  return {
    game,
    addPoint: side => setGame(current => addPoint(current, side)),
    cancelPoint: side => setGame(current => cancelPoint(current, side)),
    swapEnds: () => setGame(swapEnds),
    nextGame: () => setGame(nextGame),
    resetMatch: () => setGame(initialGame)
  }
}
