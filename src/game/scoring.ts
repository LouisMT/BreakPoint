/**
 * Table tennis scoring, as pure functions.
 *
 * Players are 0 and 1. Sides are 0 (left) and 1 (right). Which player stands on
 * which side changes when they swap ends, so the two are kept apart.
 */

export type Player = 0 | 1
export type Side = 0 | 1

/** One number per player, e.g. the score: [player 0, player 1]. */
export type PerPlayer = readonly [number, number]

export interface Game {
  scores: PerPlayer
  /** Players who won each point, in order, so a point can be removed. */
  history: readonly Player[]
  gamesWon: PerPlayer
  playerOnLeft: Player
}

export const POINTS_TO_WIN = 11
export const WIN_MARGIN = 2

export const initialGame: Game = {
  scores: [0, 0],
  history: [],
  gamesWon: [0, 0],
  playerOnLeft: 0
}

/** The other player (or side). */
export function opposite<T extends Player | Side> (value: T): T {
  return (value === 0 ? 1 : 0) as T
}

/** Adds `delta` to one player's number and returns a new pair. */
function adjust (pair: PerPlayer, player: Player, delta: number): PerPlayer {
  return player === 0 ? [pair[0] + delta, pair[1]] : [pair[0], pair[1] + delta]
}

export function playerOnSide (game: Game, side: Side): Player {
  return side === 0 ? game.playerOnLeft : opposite(game.playerOnLeft)
}

/** Which side a player is on right now: 0 (left) or 1 (right). */
export function sideOfPlayer (game: Game, player: Player): Side {
  return player === game.playerOnLeft ? 0 : 1
}

export function winner (game: Game): Player | null {
  const [a, b] = game.scores
  const someoneReachedTarget = Math.max(a, b) >= POINTS_TO_WIN
  const leadIsBigEnough = Math.abs(a - b) >= WIN_MARGIN
  if (!someoneReachedTarget || !leadIsBigEnough) return null
  return a > b ? 0 : 1
}

/**
 * The ball goes to whoever won the last point. Because this is read from the
 * point history, removing a point hands the ball back automatically.
 * Returns null before the first point of a game.
 */
export function ballHolder (game: Game): Player | null {
  return game.history.at(-1) ?? null
}

export function addPoint (game: Game, side: Side): Game {
  if (winner(game) !== null) return game

  const player = playerOnSide(game, side)
  return { ...game, scores: adjust(game.scores, player, 1), history: [...game.history, player] }
}

/** Removes the most recent point, whichever player won it. */
export function removeLastPoint (game: Game): Game {
  const player = ballHolder(game)
  if (player === null) return game

  return { ...game, scores: adjust(game.scores, player, -1), history: game.history.slice(0, -1) }
}

export function swapEnds (game: Game): Game {
  return { ...game, playerOnLeft: opposite(game.playerOnLeft) }
}

/** Starts the next game: the winner's tally goes up and the players change ends. */
export function nextGame (game: Game): Game {
  const gameWinner = winner(game)

  return {
    ...initialGame,
    gamesWon: gameWinner === null ? game.gamesWon : adjust(game.gamesWon, gameWinner, 1),
    playerOnLeft: opposite(game.playerOnLeft)
  }
}
