# BreakPoint

A hands-free table tennis scoreboard for your phone. Put the phone next to the
net, tap the microphone once, and call the score out loud. Speech recognition
runs entirely on the phone: no account, no cloud service, no sound played.

Live: https://louismt.github.io/BreakPoint/

## Voice commands

| Say             | Does                                  |
| --------------- | ------------------------------------- |
| "red goal"      | +1 for red (starts on the left)       |
| "yellow goal"   | +1 for yellow (starts on the right)   |
| "remove goal"   | removes the last point, either side   |

Settings has four trigger word sets, ordered by how reliably they were
recognised when tested with synthetic voices in noise (Blue / Green is new and
not yet measured). The words belong to the players, not the sides: after
swapping ends, red is still red:

| Set                  | Point for each player        | Undo the last point |
| -------------------- | ---------------------------- | ------------------- |
| Red / Yellow · goal  | "red goal", "yellow goal"    | "remove goal"       |
| Red / Yellow · score | "red score", "yellow score"  | "remove score"      |
| Blue / Green · goal  | "blue goal", "green goal"    | "remove goal"       |
| Fire / Ice · point   | "fire point", "ice point"    | "remove point"      |

All sets use two-word commands: single words were missed more often and
triggered on chat like "ready" or "yellow card". Besides the standard
pronunciation, some words also accept Dutch-accented ones (such as "ret" for
red), see `src/speech/commands.ts`. "Remove" replaced "cancel", which the model
rarely recognised in real recordings. Tapping a half of the screen
also adds a point.

## Development

```sh
npm install
npm run dev        # the microphone needs https or localhost
npm run typecheck  # TypeScript check (also run before every deploy)
npm run build      # output in dist/
```

The app is written in TypeScript (strict mode). Every push to `main` type
checks, builds and deploys it to GitHub Pages (`.github/workflows/pages.yml`).

## How the code is organised

```
src/
  App.tsx                     wires game, settings and voice together
  game/
    scoring.ts                pure table tennis rules (points, ball, winner)
    useGame.ts                game state, saved in localStorage
  settings/useSettings.ts     trigger words and sensitivity, saved in localStorage
  speech/
    commands.ts               phonemes, word presets, sensitivity levels
    useVoiceCommands.ts       React hook: microphone + spotter → { side, command }
    MicrophoneCapture.ts      mic capture that recovers from iOS interruptions
    micWorklet.ts             AudioWorklet that chunks the mic audio
    KeywordSpotterClient.ts   talks to the worker
    workerMessages.ts         the messages between the app and the worker
    keywordSpotter.worker.ts  runs sherpa-onnx keyword spotting in WebAssembly
  hooks/                      small reusable hooks (wake lock, storage, timed messages)
  utils/                      class name joining, version line, full screen helpers
  browser.d.ts                types for Safari-only browser features
  vite-env.d.ts               types for values filled in at build time
  components/                 one folder per component, each with its own CSS module
  styles/
    tokens.css                every colour, size and timing (global)
    base.css                  page defaults (global)
    controls.module.css       shared buttons, reused with `composes`
    animations.module.css     shared animations, reused with `composes`
public/model/                 keyword spotting model
```

### Styling

Every component styles itself with a CSS module (`*.module.css`). Only the design
tokens and page defaults are global. Shared buttons and animations live in
`styles/controls.module.css` and `styles/animations.module.css`, and components
pull them in with `composes`. A component never overrides a property that a
composed class sets (the winner would depend on stylesheet order); it adds a
variant to the shared module instead.

### Full screen

A separate button in the control strip enters and leaves full screen on
Android, iPad and desktop.
Safari on iPhone can't put a web page in full screen, so on iPhone add
BreakPoint to the home screen (Share › Add to Home Screen) and open it from
there: it then runs without the browser bars. The icons are drawn by
`scripts/generate-icons.py`.

The home screen app uses an opaque status bar. The translucent one makes iOS 26
end the app one status bar short of the bottom of the screen (WebKit bug 301108)
and blur the top of the page. iOS only reads this setting when the app is added
to the home screen, so after changing it, remove and re-add the app.

### Why no sound?

On iOS, playing any sound from a web page interrupts microphone capture. All
feedback is visual: the side that scored flashes orange and its number pops;
a removed point flashes red and shakes.

## Credits

- Keyword spotting: [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) (Apache-2.0),
  via [@sherpaw/kws](https://www.npmjs.com/package/@sherpaw/kws) (Apache-2.0)
- Model: `sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20` (Apache-2.0), full-precision
  (not int8) encoder and joiner
- Fonts: Barlow and Barlow Condensed (OFL)
