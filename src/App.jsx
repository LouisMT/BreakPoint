import { useState } from 'react'
import styles from './App.module.css'
import { ControlBar } from './components/ControlBar/ControlBar.jsx'
import { GameOverBanner } from './components/GameOverBanner/GameOverBanner.jsx'
import { Scoreboard } from './components/Scoreboard/Scoreboard.jsx'
import { SettingsDialog } from './components/SettingsDialog/SettingsDialog.jsx'
import { canCancel, playerOnSide, winner } from './game/scoring.js'
import { useGame } from './game/useGame.js'
import { useTimedMessage } from './hooks/useTimedMessage.js'
import { useAppHeight } from './hooks/useAppHeight.js'
import { useWakeLock } from './hooks/useWakeLock.js'
import { useSettings } from './settings/useSettings.js'
import { COMMAND, sideWord, spokenPhrase } from './speech/commands.js'
import { useVoiceCommands } from './speech/useVoiceCommands.js'
import { enterFullscreen } from './utils/fullscreen.js'

const TOAST_DURATION_MS = 2000

export function App () {
  const [settings, updateSettings] = useSettings()
  const { game, addPoint, cancelPoint, swapEnds, nextGame, resetMatch } = useGame()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, showToast] = useTimedMessage(TOAST_DURATION_MS)

  // What just happened, and on which side, so that half can flash.
  const [feedback, setFeedback] = useState(null)
  const flash = (side, kind) => setFeedback({ id: crypto.randomUUID(), side, kind })

  const gameWinner = winner(game)
  const wordFor = side => sideWord(settings.presetId, side)

  const scorePoint = side => {
    if (gameWinner !== null) {
      flash(side, 'refused')
      showToast('Game over. Tap “Next game” to continue.')
      return
    }
    addPoint(side)
    flash(side, 'point')
  }

  const cancelLastPoint = side => {
    if (!canCancel(game, side)) {
      flash(side, 'refused')
      showToast(`Nothing to cancel for ${wordFor(side)}`)
      return
    }
    cancelPoint(side)
    flash(side, 'cancel')
  }

  const handleVoiceCommand = ({ side, command }) => {
    showToast(`“${spokenPhrase(settings.presetId, side, command)}”`)
    if (command === COMMAND.POINT) scorePoint(side)
    else cancelLastPoint(side)
  }

  const voice = useVoiceCommands({
    presetId: settings.presetId,
    sensitivityId: settings.sensitivityId,
    onCommand: handleVoiceCommand
  })

  useWakeLock(voice.isListening)
  useAppHeight()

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
          winnerWord={wordFor(gameWinner === playerOnSide(game, 0) ? 0 : 1)}
          winnerScore={game.scores[gameWinner]}
          loserScore={game.scores[1 - gameWinner]}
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
