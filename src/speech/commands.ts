import type { KeywordEntry } from '@sherpaw/kws/core'
import type { Side } from '../game/scoring'

/**
 * Voice command definitions.
 *
 * The keyword model does not understand text, only phonemes (ARPAbet, as in
 * the model's en.phone dictionary). Every word used in a command is listed
 * here with one or more pronunciations. The first is the standard one; the
 * others cover accents, mostly Dutch-accented English:
 *   red    → "ret"   (Dutch speakers say a final d as t; confirmed on real recordings)
 *   yellow → "yella", and a stressed final o
 *   goal   → shorter vowel ("gall"), and a hard Dutch g ("kole")
 *   remove → "rimove", and a final v said as f ("remoof")
 * Every combination of the two words' pronunciations is accepted, so a phrase
 * with 2 × 3 pronunciations gives 6 matches.
 */
const PRONUNCIATIONS = {
  RED: ['R EH1 D', 'R EH1 T'],
  YELLOW: ['Y EH1 L OW0', 'Y EH1 L OW1', 'Y EH1 L AH0'],
  LEFT: ['L EH1 F T'],
  RIGHT: ['R AY1 T'],
  FIRE: ['F AY1 ER0'],
  ICE: ['AY1 S'],
  GOAL: ['G OW1 L', 'G AO1 L', 'K OW1 L'],
  SCORE: ['S K AO1 R'],
  POINT: ['P OY1 N T'],
  REMOVE: ['R IY0 M UW1 V', 'R IH0 M UW1 V', 'R IY0 M UW1 F']
} as const satisfies Record<string, readonly string[]>

type Word = keyof typeof PRONUNCIATIONS

/** What a command does, independent of the words used to say it. */
export const COMMAND = { POINT: 'point', REMOVE: 'remove' } as const

/** A recognised voice command. Remove has no side: it undoes the last point, whichever side won it. */
export type VoiceCommand =
  | { command: typeof COMMAND.POINT, side: Side }
  | { command: typeof COMMAND.REMOVE }

interface WordPreset {
  label: string
  /** Shown under the dropdown in Settings. */
  description: string
  /** [left side, right side] */
  sideWords: readonly [Word, Word]
  pointWord: Word
}

/**
 * Trigger word sets. A point is "<side word> <point word>", e.g. "red goal".
 * Undoing is a single "remove <point word>", e.g. "remove goal", which takes
 * away the most recent point, whichever side won it. ("Cancel" was replaced:
 * the model rarely recognised it in real recordings.) Side word index 0 is the left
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
    description: 'Most reliable. Say “red goal”, “yellow goal” or “remove goal”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    pointWord: 'GOAL'
  },
  redYellowScore: {
    label: 'Red / Yellow · score',
    description: 'Say “red score”, “yellow score” or “remove score”. Red is on the left.',
    sideWords: ['RED', 'YELLOW'],
    pointWord: 'SCORE'
  },
  leftRightPoint: {
    label: 'Left / Right · point',
    description: 'Say “left point”, “right point” or “remove point”. Sides as seen from the phone.',
    sideWords: ['LEFT', 'RIGHT'],
    pointWord: 'POINT'
  },
  fireIcePoint: {
    label: 'Fire / Ice · point',
    description: 'Say “fire point”, “ice point” or “remove point”. Fire is on the left.',
    sideWords: ['FIRE', 'ICE'],
    pointWord: 'POINT'
  }
} as const satisfies Record<string, WordPreset>

export type PresetId = keyof typeof WORD_PRESETS

/**
 * Detection settings. A lower threshold and a higher boost catch quieter calls,
 * but also make false points more likely.
 */
interface SensitivityLevel {
  label: string
  description: string
  /** Probability a detection must reach, 0 to 1. Lower catches more. */
  threshold: number
  /** Boost for the keyword paths during decoding. Higher catches more. */
  score: number
}

export const SENSITIVITY_LEVELS = {
  low: { label: 'Low', description: 'Fewest false points, but misses more calls.', threshold: 0.25, score: 1 },
  normal: { label: 'Normal', description: 'A balance between missed calls and false points.', threshold: 0.15, score: 2 },
  high: { label: 'High (recommended)', description: 'Catches the most calls. No false points in testing.', threshold: 0.08, score: 3 }
} as const satisfies Record<string, SensitivityLevel>

export type SensitivityId = keyof typeof SENSITIVITY_LEVELS

export function isPresetId (value: unknown): value is PresetId {
  return typeof value === 'string' && value in WORD_PRESETS
}

export function isSensitivityId (value: unknown): value is SensitivityId {
  return typeof value === 'string' && value in SENSITIVITY_LEVELS
}

/** All token sequences for a two-word phrase: every pronunciation of the first word with every one of the second. */
function phraseTokenVariants (firstWord: Word, secondWord: Word): string[][] {
  return PRONUNCIATIONS[firstWord].flatMap(first =>
    PRONUNCIATIONS[secondWord].map(second => `${first} ${second}`.split(' '))
  )
}

const REMOVE_LABEL = 'remove'
const POINT_LABEL_PREFIX = `${COMMAND.POINT}:`

/** The lower-case word a player says for a side, e.g. "red". */
export function sideWord (presetId: PresetId, side: Side): string {
  return WORD_PRESETS[presetId].sideWords[side].toLowerCase()
}

/** The phrase that gives a side a point, e.g. "red goal". */
export function pointPhrase (presetId: PresetId, side: Side): string {
  const { sideWords, pointWord } = WORD_PRESETS[presetId]
  return `${sideWords[side]} ${pointWord}`.toLowerCase()
}

/** The phrase that takes away the last point, e.g. "remove goal". */
export function removePhrase (presetId: PresetId): string {
  return `REMOVE ${WORD_PRESETS[presetId].pointWord}`.toLowerCase()
}

/**
 * Builds the keyword list for the spotter. Labels are "point:0", "point:1" and
 * "remove", so parseLabel() can turn a detection back into a command.
 */
export function buildKeywords (presetId: PresetId, sensitivityId: SensitivityId): KeywordEntry[] {
  const { sideWords, pointWord } = WORD_PRESETS[presetId]
  const { threshold, score } = SENSITIVITY_LEVELS[sensitivityId]

  const pointKeywords = sideWords.map((word, side): KeywordEntry => ({
    label: `${POINT_LABEL_PREFIX}${side}`,
    threshold,
    score,
    matches: phraseTokenVariants(word, pointWord).map(tokens => ({ tokens }))
  }))

  const removeKeyword: KeywordEntry = {
    label: REMOVE_LABEL,
    threshold,
    score,
    matches: phraseTokenVariants('REMOVE', pointWord).map(tokens => ({ tokens }))
  }

  return [...pointKeywords, removeKeyword]
}

/** Turns a keyword label back into a command, or null for a label this app didn't create. */
export function parseLabel (label: string): VoiceCommand | null {
  if (label === REMOVE_LABEL) return { command: COMMAND.REMOVE }
  if (label === `${POINT_LABEL_PREFIX}0`) return { command: COMMAND.POINT, side: 0 }
  if (label === `${POINT_LABEL_PREFIX}1`) return { command: COMMAND.POINT, side: 1 }
  return null
}
