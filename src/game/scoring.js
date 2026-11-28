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
  history: [], // players who won each point, in order, so a point can be cancelled
  gamesWon: [0, 0],
  playerOnLeft: 0,
  firstServer: 0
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

/** Serve changes every two points, and every point once both reach 10. */
export function server (game) {
  const pointsPlayed = game.scores[0] + game.scores[1]
  const deuceStart = (POINTS_TO_WIN - 1) * 2
  const serviceTurns = pointsPlayed < deuceStart
    ? Math.floor(pointsPlayed / 2)
    : (POINTS_TO_WIN - 1) + (pointsPlayed - deuceStart)
  return (game.firstServer + serviceTurns) % 2
}

export function canCancel (game, side) {
  return game.history.includes(playerOnSide(game, side))
}

export function addPoint (game, side) {
  if (winner(game) !== null) return game

  const player = playerOnSide(game, side)
  const scores = [...game.scores]
  scores[player] += 1
  return { ...game, scores, history: [...game.history, player] }
}

/** Removes the most recent point won by the player on this side. */
export function cancelPoint (game, side) {
  const player = playerOnSide(game, side)
  const index = game.history.lastIndexOf(player)
  if (index === -1) return game

  const scores = [...game.scores]
  scores[player] -= 1
  const history = game.history.filter((_, i) => i !== index)
  return { ...game, scores, history }
}

export function swapEnds (game) {
  return { ...game, playerOnLeft: 1 - game.playerOnLeft }
}

/** Starts the next game: the winner's tally goes up, players change ends and the other player serves first. */
export function nextGame (game) {
  const gameWinner = winner(game)
  const gamesWon = [...game.gamesWon]
  if (gameWinner !== null) gamesWon[gameWinner] += 1

  return {
    ...initialGame,
    gamesWon,
    playerOnLeft: 1 - game.playerOnLeft,
    firstServer: 1 - game.firstServer
  }
}
