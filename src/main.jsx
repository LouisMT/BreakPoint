import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource/barlow/400.css'
import '@fontsource/barlow/600.css'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/800.css'

// Global styles: design tokens and page defaults. Everything else is a CSS module.
import './styles/tokens.css'
import './styles/base.css'

import { App } from './App.jsx'
import { reloadIfLaunchedWithViewportBug } from './utils/viewportBug.js'

reloadIfLaunchedWithViewportBug()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
