/**
 * Voice command definitions.
 *
 * The keyword model does not understand text, only phonemes (ARPAbet, as in
 * the model's en.phone dictionary). Every word used in a command is listed here.
 */
const PHONEMES = {
  RED: 'R EH1 D',
  YELLOW: 'Y EH1 L OW0',
  LEFT: 'L EH1 F T',
  RIGHT: 'R AY1 T',
  FIRE: 'F AY1 ER0',
  ICE: 'AY1 S',
  GOAL: 'G OW1 L',
  SCORE: 'S K AO1 R',
  POINT: 'P OY1 N T',
  CANCEL: 'K AE1 N S AH0 L'
}

/** What a command does, independent of the words used to say it. */
export const COMMAND = { POINT: 'point', CANCEL: 'cancel' }

/**
 * Trigger word sets. A point is "<side word> <point word>", e.g. "red goal".
 * Undoing is a single "cancel <point word>", e.g. "cancel goal", which removes
 * the most recent point, whichever side won it. Side word index 0 is the left
 * side of the phone.
 *
 * Every set follows the usual wake word advice: two words (single words were
 * missed more often and fired on chat such as "ready" or "yellow card"), at
 * least six sounds, and words that rarely come up at the table. They are
 * ordered by how reliably they were recognised in testing with synthetic
 * voices in noise. Longer or more "distinctive" words (tiger/lion, home/away,
 * north/south, sun/moon) did worse with this small model and were left out.
 */
export const WORD_PRESETS = {
  redYellowGoal: {
    label: 'Red / Yellow · goal',
    description: 'Most reliable. Say “red goal”, “yellow goal” or “cancel goal”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    pointWord: 'GOAL'
  },
  redYellowScore: {
    label: 'Red / Yellow · score',
    description: 'Say “red score”, “yellow score” or “cancel score”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    pointWord: 'SCORE'
  },
  leftRightPoint: {
    label: 'Left / Right · point',
    description: 'Say “left point”, “right point” or “cancel point”. Sides as seen from the phone.',
    sideWords: ['LEFT', 'RIGHT'],
    pointWord: 'POINT'
  },
  fireIcePoint: {
    label: 'Fire / Ice · point',
    description: 'Say “fire point”, “ice point” or “cancel point”. Fire is on the left.',
    sideWords: ['FIRE', 'ICE'],
    pointWord: 'POINT'
  }
}

/**
 * Detection settings. A lower threshold and a higher boost catch quieter calls,
 * but also make false points more likely.
 */
export const SENSITIVITY_LEVELS = {
  low: { label: 'Low', description: 'Fewest false points, but misses more calls.', threshold: 0.25, score: 1 },
  normal: { label: 'Normal', description: 'A balance between missed calls and false points.', threshold: 0.15, score: 2 },
  high: { label: 'High (recommended)', description: 'Catches the most calls. No false points in testing.', threshold: 0.08, score: 3 }
}

const toTokens = words => words.flatMap(word => PHONEMES[word].split(' '))

const CANCEL_LABEL = 'cancel'

/** The lower-case word a player says for a side, e.g. "red". */
export function sideWord (presetId, side) {
  return WORD_PRESETS[presetId].sideWords[side].toLowerCase()
}

/** The phrase that gives a side a point, e.g. "red goal". */
export function pointPhrase (presetId, side) {
  const { sideWords, pointWord } = WORD_PRESETS[presetId]
  return `${sideWords[side]} ${pointWord}`.toLowerCase()
}

/** The phrase that undoes the last point, e.g. "cancel goal". */
export function cancelPhrase (presetId) {
  return `CANCEL ${WORD_PRESETS[presetId].pointWord}`.toLowerCase()
}

/**
 * Builds the keyword list for the spotter. Labels are "point:0", "point:1" and
 * "cancel", so parseLabel() can turn a detection back into a command.
 */
export function buildKeywords (presetId, sensitivityId) {
  const { sideWords, pointWord } = WORD_PRESETS[presetId]
  const { threshold, score } = SENSITIVITY_LEVELS[sensitivityId]

  const pointKeywords = sideWords.map((word, side) => ({
    label: `${COMMAND.POINT}:${side}`,
    threshold,
    score,
    matches: [{ tokens: toTokens([word, pointWord]) }]
  }))

  const cancelKeyword = {
    label: CANCEL_LABEL,
    threshold,
    score,
    matches: [{ tokens: toTokens(['CANCEL', pointWord]) }]
  }

  return [...pointKeywords, cancelKeyword]
}

/** Turns a keyword label into { command, side }. Cancel has no side. */
export function parseLabel (label) {
  if (label === CANCEL_LABEL) return { command: COMMAND.CANCEL, side: null }

  const [, side] = label.split(':')
  return { command: COMMAND.POINT, side: Number(side) }
}
