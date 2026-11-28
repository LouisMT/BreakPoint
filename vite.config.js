import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages serves the app from https://louismt.github.io/BreakPoint/
  base: '/BreakPoint/',
  plugins: [react()],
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
