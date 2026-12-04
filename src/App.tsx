import { useState } from 'react'
import styles from './App.module.css'
import { ControlBar } from './components/ControlBar/ControlBar'
import { Confetti } from './components/Confetti/Confetti'
import { GameOverBanner } from './components/GameOverBanner/GameOverBanner'
import type { Feedback, FeedbackKind } from './components/PlayerPanel/PlayerPanel'
import { Scoreboard } from './components/Scoreboard/Scoreboard'
import { SettingsDialog } from './components/SettingsDialog/SettingsDialog'
import { ballHolder, opposite, playerOnSide, sideOfPlayer, winner, type Side } from './game/scoring'
import { useGame } from './game/useGame'
import { submitGameResult } from './results/scoreForm'
import { usePlayerNames } from './results/usePlayerNames'
import { useTimedMessage } from './hooks/useTimedMessage'
import { useWakeLock } from './hooks/useWakeLock'
import { useSettings } from './settings/useSettings'
import { COMMAND, playerWord, pointPhrase, removePhrase, type VoiceCommand } from './speech/commands'
import { useVoiceCommands } from './speech/useVoiceCommands'

const TOAST_DURATION_MS = 2000

export function App () {
  const [settings, updateSettings] = useSettings()
  const { game, addPoint, removeLastPoint, swapEnds, nextGame, resetMatch } = useGame()
  const [playerNames, setPlayerName] = usePlayerNames()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, showToast] = useTimedMessage(TOAST_DURATION_MS)

  // What just happened, and on which side, so that half can flash.
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const flash = (side: Side, kind: FeedbackKind) => setFeedback({ id: crypto.randomUUID(), side, kind })

  const gameWinner = winner(game)

  const scorePoint = (side: Side) => {
    if (gameWinner !== null) {
      flash(side, 'refused')
      showToast('Game over. Tap “Next game” to continue.')
      return
    }
    addPoint(side)
    flash(side, 'point')
  }

  const undoLastPoint = () => {
    // Whoever won the last point is the one who loses it.
    const lastWinner = ballHolder(game)
    if (lastWinner === null) {
      showToast('Nothing to remove')
      return
    }
    // Flash that side before the history changes.
    flash(sideOfPlayer(game, lastWinner), 'remove')
    removeLastPoint()
  }

  const handleVoiceCommand = (voiceCommand: VoiceCommand) => {
    if (voiceCommand.command === COMMAND.POINT) {
      // Words belong to players, so find the side that player is on right now.
      showToast(`“${pointPhrase(settings.presetId, voiceCommand.player)}”`)
      scorePoint(sideOfPlayer(game, voiceCommand.player))
    } else {
      showToast(`“${removePhrase(settings.presetId)}”`)
      undoLastPoint()
    }
  }

  const voice = useVoiceCommands({
    presetId: settings.presetId,
    sensitivityId: settings.sensitivityId,
    onCommand: handleVoiceCommand
  })

  useWakeLock(voice.isListening)

  const toggleListening = () => (voice.isListening ? voice.stop() : voice.start())

  const handleSwapEnds = () => {
    swapEnds()
    showToast('Ends swapped')
  }

  const handleResetMatch = () => {
    resetMatch()
    setSettingsOpen(false)
    showToast('New match')
  }

  return (
    <div className={styles.app}>
      <Scoreboard game={game} presetId={settings.presetId} feedback={feedback} onTapSide={scorePoint} />

      {gameWinner !== null && <Confetti />}

      {gameWinner !== null && (
        <GameOverBanner
          winnerWord={playerWord(settings.presetId, gameWinner)}
          winnerScore={game.scores[gameWinner]}
          loserScore={game.scores[opposite(gameWinner)]}
          players={([0, 1] as const).map(side => {
            const player = playerOnSide(game, side)
            return { player, word: playerWord(settings.presetId, player), score: game.scores[player] }
          })}
          names={playerNames}
          onNameChange={setPlayerName}
          onSave={() => submitGameResult({
            names: [playerNames[0].trim(), playerNames[1].trim()],
            scores: game.scores
          })}
          onNextGame={nextGame}
        />
      )}

      <ControlBar
        voice={voice}
        message={toast}
        onToggleListening={toggleListening}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsDialog
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={() => setSettingsOpen(false)}
        onSwapEnds={handleSwapEnds}
        onResetMatch={handleResetMatch}
      />

    </div>
  )
}
