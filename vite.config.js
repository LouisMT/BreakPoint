import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** Short commit hash of the code being built, or "dev" outside a Git checkout. */
function gitCommit () {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    return 'dev'
  }
}

const { version } = JSON.parse(readFileSync('./package.json', 'utf8'))

export default defineConfig({
  // GitHub Pages serves the app from https://louismt.github.io/BreakPoint/
  base: '/BreakPoint/',
  plugins: [react()],
  // Shown in Settings, so players can check they have the latest build.
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __APP_COMMIT__: JSON.stringify(gitCommit()),
    __APP_BUILT_AT__: JSON.stringify(new Date().toISOString())
  },
  worker: { format: 'es' },
  build: {
    // The microphone worklet must stay a real file: Safari will not load an
    // AudioWorklet from an inlined data: URL.
    assetsInlineLimit: filePath => (filePath.endsWith('.js') ? false : undefined),
    rollupOptions: {
      // The speech package has a Node-only code path that browsers never run.
      external: [/^node:/]
    }
  }
})
