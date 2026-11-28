/**
 * Voice command definitions.
 *
 * The keyword model does not understand text, only phonemes (ARPAbet, from the
 * model's en.phone dictionary). Every word used in a command is listed here.
 */
const PHONEMES = {
  LEFT: 'L EH1 F T',
  RIGHT: 'R AY1 T',
  RED: 'R EH1 D',
  BLACK: 'B L AE1 K',
  POINT: 'P OY1 N T',
  CANCEL: 'K AE1 N S AH0 L',
  UNDO: 'AH0 N D UW1'
}

/** Which word names each side of the table. Index 0 is the left side. */
export const WORD_PRESETS = {
  leftRight: { label: 'Left / Right', description: 'Sides as seen from the phone', sideWords: ['LEFT', 'RIGHT'] },
  redBlack: { label: 'Red / Black', description: 'Bat colours, red on the left', sideWords: ['RED', 'BLACK'] }
}

/**
 * Detection settings. A lower threshold and a higher boost catch quieter calls,
 * but also make false points more likely.
 */
export const SENSITIVITY_LEVELS = {
  low: { label: 'Low', description: 'Fewest false points', threshold: 0.25, score: 1 },
  normal: { label: 'Normal', description: 'Recommended', threshold: 0.15, score: 2 },
  high: { label: 'High', description: 'Catches quieter calls', threshold: 0.08, score: 3 }
}

export const COMMAND = { POINT: 'point', CANCEL: 'cancel' }

const toTokens = words => words.flatMap(word => PHONEMES[word].split(' '))

/** The lower-case word a player says for a side, e.g. "left". */
export function sideWord (presetId, side) {
  return WORD_PRESETS[presetId].sideWords[side].toLowerCase()
}

/**
 * Builds the keyword list for the spotter. Labels look like "0:point" so a
 * detection can be turned back into a side and a command with parseLabel().
 */
export function buildKeywords (presetId, sensitivityId) {
  const { sideWords } = WORD_PRESETS[presetId]
  const { threshold, score } = SENSITIVITY_LEVELS[sensitivityId]

  return sideWords.flatMap((word, side) => [
    {
      label: `${side}:${COMMAND.POINT}`,
      threshold,
      score,
      matches: [{ tokens: toTokens([word, 'POINT']) }]
    },
    {
      label: `${side}:${COMMAND.CANCEL}`,
      threshold,
      score,
      // "undo" is accepted too, but "cancel" is recognised more reliably.
      matches: [{ tokens: toTokens([word, 'CANCEL']) }, { tokens: toTokens([word, 'UNDO']) }]
    }
  ])
}

export function parseLabel (label) {
  const [side, command] = label.split(':')
  return { side: Number(side), command }
}
