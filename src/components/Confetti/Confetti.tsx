import { useEffect, useRef } from 'react'
import styles from './Confetti.module.css'

const PIECE_COUNT = 160
const DURATION_MS = 4500
// Pixels per second squared, scaled by screen height so phones and tablets look alike.
const GRAVITY = 0.9
const DRAG = 0.985
// Colour tokens the pieces pick from (see tokens.css).
const COLOUR_TOKENS = ['--color-ball', '--color-line', '--color-warning', '--color-live', '--color-danger']

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  spin: number
  width: number
  height: number
  wobble: number
  colour: string
}

function readColours (): string[] {
  const style = getComputedStyle(document.documentElement)
  return COLOUR_TOKENS.map((token) => style.getPropertyValue(token).trim()).filter(Boolean)
}

/** Two bursts from the bottom corners, aimed up and towards the middle. */
function launch (width: number, height: number, colours: string[]): Piece[] {
  const speed = height * 1.6
  return Array.from({ length: PIECE_COUNT }, (_, i) => {
    const fromLeft = i % 2 === 0
    // Degrees from straight up, tilted towards the centre of the screen.
    const tilt = (10 + Math.random() * 30) * (fromLeft ? 1 : -1)
    const radians = (tilt * Math.PI) / 180
    const power = speed * (0.6 + Math.random() * 0.5)
    const size = 6 + Math.random() * 6
    return {
      x: fromLeft ? 0 : width,
      y: height,
      vx: Math.sin(radians) * power,
      vy: -Math.cos(radians) * power,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 12,
      width: size,
      height: size * (0.4 + Math.random() * 0.4),
      wobble: Math.random() * Math.PI * 2,
      colour: colours[i % colours.length] ?? '#ffffff'
    }
  })
}

/** A short burst of confetti, played once when mounted. Skipped for reduced motion. */
export function Confetti () {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ratio = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    context.scale(ratio, ratio)

    const pieces = launch(width, height, readColours())
    const gravity = height * GRAVITY
    let start: number | null = null
    let previous = 0
    let frame = 0

    const draw = (now: number) => {
      start ??= now
      const elapsed = now - start
      const seconds = Math.min(0.05, (now - (previous || now)) / 1000)
      previous = now
      // Fade everything out over the last second.
      const alpha = Math.min(1, (DURATION_MS - elapsed) / 1000)

      context.clearRect(0, 0, width, height)
      context.globalAlpha = Math.max(0, alpha)
      for (const piece of pieces) {
        piece.vx *= DRAG
        piece.vy = piece.vy * DRAG + gravity * seconds
        piece.x += piece.vx * seconds
        piece.y += piece.vy * seconds
        piece.angle += piece.spin * seconds
        piece.wobble += 6 * seconds

        context.save()
        context.translate(piece.x, piece.y)
        context.rotate(piece.angle)
        // Squash vertically so pieces look like they flutter.
        context.scale(1, Math.cos(piece.wobble))
        context.fillStyle = piece.colour
        context.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height)
        context.restore()
      }

      if (elapsed < DURATION_MS) {
        frame = requestAnimationFrame(draw)
      } else {
        context.clearRect(0, 0, width, height)
      }
    }

    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={canvasRef} className={styles.confetti} aria-hidden="true" />
}
