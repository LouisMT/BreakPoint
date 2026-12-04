import { useLocalStorage } from '../hooks/useLocalStorage'
import type { Player } from '../game/scoring'

export type PlayerNames = readonly [string, string]

function isNamePair (value: unknown): value is PlayerNames {
  return Array.isArray(value) && value.length === 2 && value.every(name => typeof name === 'string')
}

/** The players' names, remembered so the next game is prefilled. */
export function usePlayerNames (): [PlayerNames, (player: Player, name: string) => void] {
  const [stored, setStored] = useLocalStorage<unknown>('breakpoint.playerNames', ['', ''])
  const names: PlayerNames = isNamePair(stored) ? stored : ['', '']

  const setName = (player: Player, name: string) =>
    setStored(player === 0 ? [name, names[1]] : [names[0], name])

  return [names, setName]
}
