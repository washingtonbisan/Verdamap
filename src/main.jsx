// =============================================================================
// VerdaMap — main.jsx (Entry Point)
// =============================================================================
// This is the very first file that runs when the app starts.
// It finds the <div id="root"> in index.html and mounts the React app into it.
// =============================================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import 'leaflet-draw/dist/leaflet.draw.css'
import './index.css'
import App from './App.jsx'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found. Make sure index.html has <div id="root"></div>')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)
