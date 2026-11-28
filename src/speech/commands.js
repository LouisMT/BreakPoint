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
  CANCEL: 'K AE1 N S AH0 L',
  UNDO: 'AH0 N D UW1'
}

/** What a command does, independent of the words used to say it. */
export const COMMAND = { POINT: 'point', CANCEL: 'cancel' }

/**
 * Trigger word sets. A command is always "<side word> <command word>", e.g.
 * "red goal". Side word index 0 is the left side of the phone.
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
    description: 'Most reliable. Say “red goal” or “yellow cancel”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    commandWords: { [COMMAND.POINT]: ['GOAL'], [COMMAND.CANCEL]: ['CANCEL'] }
  },
  redYellowScore: {
    label: 'Red / Yellow · score',
    description: 'Say “red score” or “yellow cancel”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    commandWords: { [COMMAND.POINT]: ['SCORE'], [COMMAND.CANCEL]: ['CANCEL'] }
  },
  leftRightPoint: {
    label: 'Left / Right · point',
    description: 'Say “left point” or “right cancel”. Sides as seen from the phone.',
    sideWords: ['LEFT', 'RIGHT'],
    // "undo" is accepted too, but "cancel" is recognised more reliably.
    commandWords: { [COMMAND.POINT]: ['POINT'], [COMMAND.CANCEL]: ['CANCEL', 'UNDO'] }
  },
  fireIcePoint: {
    label: 'Fire / Ice · point',
    description: 'Say “fire point” or “ice cancel”. Fire is on the left.',
    sideWords: ['FIRE', 'ICE'],
    commandWords: { [COMMAND.POINT]: ['POINT'], [COMMAND.CANCEL]: ['CANCEL'] }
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
