// =============================================================================
// VerdaMap — App.jsx (Root Component)
// =============================================================================
// The top-level component. It:
//   1. Holds the main application state
//   2. Renders all child components
//   3. Passes data DOWN to children via props
//   4. Receives events UP from children via callback functions
// =============================================================================

import { useRef, useState, useCallback } from 'react'
import Header from './components/Header.jsx'
import MapView from './components/MapView.jsx'
import ControlPanel from './components/ControlPanel.jsx'
import ResultsPanel from './components/ResultsPanel.jsx'
import HistoryPanel from './components/HistoryPanel.jsx'
import LoadingOverlay from './components/LoadingOverlay.jsx'
import SearchBar from './components/SearchBar.jsx'
import { useAnalysis } from './hooks/useAnalysis.js'
import { getAnalysisById } from './api/analysis.js'

export default function App() {
  // mapRef lets us call methods on MapView directly (flyTo, clearDrawing)
  const mapRef = useRef(null)

  // drawnPolygon: the coordinates the user drew on the map (or null)
  const [drawnPolygon, setDrawnPolygon] = useState(null)

  // isHistoryOpen: controls whether the history slide-in panel is visible
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  // sessionCount: how many analyses have been run since the page loaded
  const [sessionCount, setSessionCount] = useState(0)

  // useAnalysis hook gives us: result, status, error, runAnalysis, clearResult
  const { result, status, error, runAnalysis, clearResult } = useAnalysis()

  // ── HANDLERS ──────────────────────────────────────────────────────────────
  // These functions are passed as props to child components.
  // useCallback prevents them from being recreated on every render.

  // Called by MapView when user finishes drawing a polygon
  const handlePolygonDrawn = useCallback((polygon) => {
    setDrawnPolygon(polygon)
    clearResult() // clear any old result when a new area is drawn
  }, [clearResult])

  // Called by MapView when user deletes their drawing
  const handlePolygonCleared = useCallback(() => {
    setDrawnPolygon(null)
    clearResult()
  }, [clearResult])

  // Called by ControlPanel when user clicks "Analyze Vegetation"
  const handleAnalyze = useCallback(async (dateFrom, dateTo) => {
    if (!drawnPolygon) return
    await runAnalysis(drawnPolygon, dateFrom, dateTo)
    setSessionCount(prev => prev + 1)
  }, [drawnPolygon, runAnalysis])

  // Called by SearchBar when a place name is found
  const handleLocationFound = useCallback((lat, lon) => {
    mapRef.current?.flyTo(lat, lon)
  }, [])

  // Called by HistoryPanel when user clicks a past analysis
  const handleSelectHistoryItem = useCallback(async (id) => {
    setIsHistoryOpen(false)
    try {
      const historicResult = await getAnalysisById(id)
      if (historicResult.bbox && mapRef.current) {
        const [west, south, east, north] = historicResult.bbox
        const centerLat = (south + north) / 2
        const centerLon = (west + east) / 2
        mapRef.current.flyTo(centerLat, centerLon)
      }
    } catch {
      // silently fail — history item may no longer exist
    }
  }, [])

  // Called by ResultsPanel "New Analysis" button
  const handleNewAnalysis = useCallback(() => {
    clearResult()
    setDrawnPolygon(null)
    mapRef.current?.clearDrawing()
  }, [clearResult])

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen overflow-hidden">

      {/* Top bar */}
      <Header
        onHistoryClick={() => setIsHistoryOpen(true)}
        analysisCount={sessionCount}
      />

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden relative">

        {/* Left sidebar */}
        <ControlPanel
          polygon={drawnPolygon}
          onAnalyze={handleAnalyze}
          onClear={handleNewAnalysis}
          isLoading={status === 'loading'}
          error={error}
        />

        {/* Map area */}
        <div className="flex-1 relative">

          {/* Search bar floats above the map */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[500] w-full max-w-md px-4">
            <SearchBar onLocationFound={handleLocationFound} />
          </div>

          {/* The map */}
          <MapView
            ref={mapRef}
            onPolygonDrawn={handlePolygonDrawn}
            onPolygonCleared={handlePolygonCleared}
            result={result}
          />

          {/* Loading overlay sits on top of the map */}
          <LoadingOverlay isVisible={status === 'loading'} />

          {/* Results panel floats over bottom-right of map */}
          {status === 'success' && result && (
            <ResultsPanel
              result={result}
              onClose={clearResult}
              onNewAnalysis={handleNewAnalysis}
            />
          )}
        </div>
      </div>

      {/* History slide-in panel */}
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectAnalysis={handleSelectHistoryItem}
      />
    </div>
  )
}
