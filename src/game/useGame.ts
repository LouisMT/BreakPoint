import { useLocalStorage } from '../hooks/useLocalStorage'
import { addPoint, initialGame, nextGame, removeLastPoint, swapEnds, type Game, type Side } from './scoring'

/**
 * The current game, saved so a page reload does not lose the score.
 */
export function useGame () {
  const [stored, setGame] = useLocalStorage<Partial<Game>>('breakpoint.game', initialGame)
  const game: Game = { ...initialGame, ...stored } // fills in fields saved by an older version

  // Each update starts from the full game, so fields missing from old saves are filled in.
  const update = (change: (current: Game) => Game) =>
    setGame(current => change({ ...initialGame, ...current }))

  return {
    game,
    addPoint: (side: Side) => update(current => addPoint(current, side)),
    removeLastPoint: () => update(removeLastPoint),
    swapEnds: () => update(swapEnds),
    nextGame: () => update(nextGame),
    resetMatch: () => setGame(initialGame)
  }
}
