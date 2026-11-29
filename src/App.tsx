import { useState } from 'react'
import styles from './App.module.css'
import { ControlBar } from './components/ControlBar/ControlBar'
import { GameOverBanner } from './components/GameOverBanner/GameOverBanner'
import type { Feedback, FeedbackKind } from './components/PlayerPanel/PlayerPanel'
import { Scoreboard } from './components/Scoreboard/Scoreboard'
import { SettingsDialog } from './components/SettingsDialog/SettingsDialog'
import { ballHolder, opposite, sideOfPlayer, winner, type Side } from './game/scoring'
import { useGame } from './game/useGame'
import { useTimedMessage } from './hooks/useTimedMessage'
import { useWakeLock } from './hooks/useWakeLock'
import { useSettings } from './settings/useSettings'
import { COMMAND, pointPhrase, removePhrase, sideWord, type VoiceCommand } from './speech/commands'
import { useVoiceCommands } from './speech/useVoiceCommands'
import { enterFullscreen } from './utils/fullscreen'

const TOAST_DURATION_MS = 2000

export function App () {
  const [settings, updateSettings] = useSettings()
  const { game, addPoint, removeLastPoint, swapEnds, nextGame, resetMatch } = useGame()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, showToast] = useTimedMessage(TOAST_DURATION_MS)

  // What just happened, and on which side, so that half can flash.
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const flash = (side: Side, kind: FeedbackKind) => setFeedback({ id: crypto.randomUUID(), side, kind })

  const gameWinner = winner(game)
  const wordFor = (side: Side) => sideWord(settings.presetId, side)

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
      showToast(`“${pointPhrase(settings.presetId, voiceCommand.side)}”`)
      scorePoint(voiceCommand.side)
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

  const toggleListening = () => {
    if (voice.isListening) {
      voice.stop()
      return
    }
    // Both need the same tap: browsers only allow full screen and the microphone after a user gesture.
    enterFullscreen()
    voice.start()
  }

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

      {gameWinner !== null && (
        <GameOverBanner
          winnerWord={wordFor(sideOfPlayer(game, gameWinner))}
          winnerScore={game.scores[gameWinner]}
          loserScore={game.scores[opposite(gameWinner)]}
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
