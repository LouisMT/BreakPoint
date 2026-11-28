/**
 * Table tennis scoring, as pure functions.
 *
 * Players are 0 and 1. Sides are 0 (left) and 1 (right). Which player stands on
 * which side changes when they swap ends, so the two are kept apart.
 */

export const POINTS_TO_WIN = 11
export const WIN_MARGIN = 2

export const initialGame = {
  scores: [0, 0], // indexed by player
  history: [], // players who won each point, in order, so a point can be removed
  gamesWon: [0, 0],
  playerOnLeft: 0
}

export function playerOnSide (game, side) {
  return side === 0 ? game.playerOnLeft : 1 - game.playerOnLeft
}

export function winner (game) {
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
export function ballHolder (game) {
  return game.history.length > 0 ? game.history[game.history.length - 1] : null
}

/** Which side a player is on right now: 0 (left) or 1 (right). */
export function sideOfPlayer (game, player) {
  return player === game.playerOnLeft ? 0 : 1
}

export function canRemoveLastPoint (game) {
  return game.history.length > 0
}

export function addPoint (game, side) {
  if (winner(game) !== null) return game

  const player = playerOnSide(game, side)
  const scores = [...game.scores]
  scores[player] += 1
  return { ...game, scores, history: [...game.history, player] }
}

/** Removes the most recent point, whichever player won it. */
export function removeLastPoint (game) {
  if (!canRemoveLastPoint(game)) return game

  const player = game.history[game.history.length - 1]
  const scores = [...game.scores]
  scores[player] -= 1
  return { ...game, scores, history: game.history.slice(0, -1) }
}

export function swapEnds (game) {
  return { ...game, playerOnLeft: 1 - game.playerOnLeft }
}

/** Starts the next game: the winner's tally goes up and the players change ends. */
export function nextGame (game) {
  const gameWinner = winner(game)
  const gamesWon = [...game.gamesWon]
  if (gameWinner !== null) gamesWon[gameWinner] += 1

  return {
    ...initialGame,
    gamesWon,
    playerOnLeft: 1 - game.playerOnLeft
  }
}
