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
  YELLOW: 'Y EH1 L OW0',
  POINT: 'P OY1 N T',
  GOAL: 'G OW1 L',
  CANCEL: 'K AE1 N S AH0 L',
  UNDO: 'AH0 N D UW1'
}

/** What a command does, independent of the words used to say it. */
export const COMMAND = { POINT: 'point', CANCEL: 'cancel' }

/**
 * Word presets. A command is always "<side word> <command word>", e.g. "red goal".
 * Side word index 0 is the left side of the phone.
 *
 * Red / Yellow with "goal" was the most reliable combination in testing with
 * synthetic voices in noise; "left" in particular is often missed.
 */
export const WORD_PRESETS = {
  redYellow: {
    label: 'Red / Yellow',
    description: 'Most reliable. Red is on the left',
    sideWords: ['RED', 'YELLOW'],
    commandWords: { [COMMAND.POINT]: ['GOAL'], [COMMAND.CANCEL]: ['CANCEL'] }
  },
  leftRight: {
    label: 'Left / Right',
    description: 'Sides as seen from the phone',
    sideWords: ['LEFT', 'RIGHT'],
    // "undo" is accepted too, but "cancel" is recognised more reliably.
    commandWords: { [COMMAND.POINT]: ['POINT'], [COMMAND.CANCEL]: ['CANCEL', 'UNDO'] }
  }
}

/**
 * Detection settings. A lower threshold and a higher boost catch quieter calls,
 * but also make false points more likely.
 */
export const SENSITIVITY_LEVELS = {
  low: { label: 'Low', description: 'Fewest false points', threshold: 0.25, score: 1 },
  normal: { label: 'Normal', description: 'Balanced', threshold: 0.15, score: 2 },
  high: { label: 'High', description: 'Recommended', threshold: 0.08, score: 3 }
}

const toTokens = words => words.flatMap(word => PHONEMES[word].split(' '))

/** The lower-case word a player says for a side, e.g. "red". */
export function sideWord (presetId, side) {
  return WORD_PRESETS[presetId].sideWords[side].toLowerCase()
}

/** The main phrase for a command, as players should say it, e.g. "red goal". */
export function spokenPhrase (presetId, side, command) {
  const preset = WORD_PRESETS[presetId]
  return `${preset.sideWords[side]} ${preset.commandWords[command][0]}`.toLowerCase()
}

/**
 * Builds the keyword list for the spotter. Labels look like "0:point" so a
 * detection can be turned back into a side and a command with parseLabel().
 */
export function buildKeywords (presetId, sensitivityId) {
  const { sideWords, commandWords } = WORD_PRESETS[presetId]
  const { threshold, score } = SENSITIVITY_LEVELS[sensitivityId]

  return sideWords.flatMap((sideWordText, side) =>
    Object.values(COMMAND).map(command => ({
      label: `${side}:${command}`,
      threshold,
      score,
      matches: commandWords[command].map(word => ({ tokens: toTokens([sideWordText, word]) }))
    }))
  )
}

export function parseLabel (label) {
  const [side, command] = label.split(':')
  return { side: Number(side), command }
}
