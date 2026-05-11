// =============================================================================
// VerdaMap — ControlPanel Component
// =============================================================================
// The left sidebar. Users draw a polygon, pick a date range, then click Analyze.
//
// Props:
//   polygon    — the drawn polygon coordinates (or null)
//   onAnalyze  — function called with (dateFrom, dateTo) when user clicks Analyze
//   onClear    — function called when user clears the polygon
//   isLoading  — boolean, true while analysis is running
//   error      — error message string (or null)
// =============================================================================

import { useState } from 'react'
import { formatArea, validatePolygon } from '../utils/ndvi.js'

// =============================================================================
// Calculate polygon area using the Shoelace formula
// This is pure math — no external library needed.
// The formula computes the area of any polygon from its coordinates.
// =============================================================================
function calcPolygonAreaKm2(coords) {
  const R = 6371 // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180

  let area = 0
  const n = coords.length
  for (let i = 0; i < n - 1; i++) {
    const [lon1, lat1] = coords[i]
    const [lon2, lat2] = coords[i + 1]
    area += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)))
  }
  return Math.abs((area * R * R) / 2)
}

export default function ControlPanel({ polygon, onAnalyze, onClear, isLoading, error }) {
  // Default date range: last 30 days
  const today = new Date()
  const thirtyDaysAgo = new Date(today)
  thirtyDaysAgo.setDate(today.getDate() - 30)

  // Format a Date object as YYYY-MM-DD (required by HTML date inputs)
  function toDateString(date) {
    return date.toISOString().split('T')[0]
  }

  const [dateFrom, setDateFrom] = useState(toDateString(thirtyDaysAgo))
  const [dateTo, setDateTo] = useState(toDateString(today))

  // Calculate and format the area of the drawn polygon
  function getPolygonArea() {
    if (!polygon || polygon.length < 4) return null
    try {
      const areaKm2 = calcPolygonAreaKm2(polygon)
      return formatArea(areaKm2)
    } catch {
      return null
    }
  }

  const polygonArea = getPolygonArea()
  const validation = polygon ? validatePolygon(polygon) : null
  const canAnalyze = polygon !== null && validation?.isValid === true && !isLoading

  function handleAnalyze() {
    if (!canAnalyze) return
    onAnalyze(dateFrom, dateTo)
  }

  return (
    <div className="flex flex-col h-full bg-[#0d1117] border-r border-[#21262d] w-72 flex-shrink-0">

      {/* Panel header */}
      <div className="px-4 py-4 border-b border-[#21262d]">
        <h2 className="text-[#c9d1d9] font-semibold text-sm">Analysis Controls</h2>
        <p className="text-[#8b949e] text-xs mt-1">Draw a polygon on the map to begin</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">

        {/* ── Step 1: Select Area ── */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-verdant-600 text-white text-xs
                             flex items-center justify-center font-bold flex-shrink-0">1</span>
            <h3 className="text-[#c9d1d9] text-sm font-medium">Select Area</h3>
          </div>

          {polygon ? (
            // Polygon is drawn — show confirmation
            <div className="bg-[#0f2a1a] border border-verdant-800 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"
                     className="w-4 h-4 flex-shrink-0" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span className="text-verdant-400 text-xs font-medium">Area selected</span>
              </div>
              {polygonArea && (
                <p className="text-[#8b949e] text-xs">
                  Approximate area: <span className="text-[#c9d1d9]">{polygonArea}</span>
                </p>
              )}
              <p className="text-[#8b949e] text-xs mt-1">{polygon.length - 1} vertices</p>
              <button
                onClick={onClear}
                disabled={isLoading}
                className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-50"
              >
                Clear polygon
              </button>
            </div>
          ) : (
            // No polygon yet — show instructions
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
              <div className="flex items-start gap-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="#8b949e" strokeWidth="2"
                     className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true">
                  <polygon points="3 11 22 2 13 21 11 13 3 11" />
                </svg>
                <p className="text-[#8b949e] text-xs leading-relaxed">
                  Click the <strong className="text-[#c9d1d9]">polygon tool</strong> on
                  the top-left of the map, then click to place as many points as you need.
                  Click the <strong className="text-[#c9d1d9]">first point</strong> again or
                  double-click to finish.
                </p>
              </div>
            </div>
          )}

          {validation && !validation.isValid && (
            <p className="mt-2 text-xs text-red-400">{validation.error}</p>
          )}
        </section>

        {/* ── Step 2: Date Range ── */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-5 h-5 rounded-full bg-verdant-600 text-white text-xs
                             flex items-center justify-center font-bold flex-shrink-0">2</span>
            <h3 className="text-[#c9d1d9] text-sm font-medium">Date Range</h3>
          </div>

          <div className="space-y-2">
            <div>
              <label htmlFor="date-from" className="block text-xs text-[#8b949e] mb-1">From</label>
              <input
                id="date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                max={dateTo}
                disabled={isLoading}
                className="w-full bg-[#161b22] border border-[#30363d] rounded-md
                           px-3 py-1.5 text-sm text-[#c9d1d9]
                           focus:outline-none focus:border-verdant-500
                           disabled:opacity-50 transition-colors"
              />
            </div>
            <div>
              <label htmlFor="date-to" className="block text-xs text-[#8b949e] mb-1">To</label>
              <input
                id="date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                min={dateFrom}
                max={toDateString(today)}
                disabled={isLoading}
                className="w-full bg-[#161b22] border border-[#30363d] rounded-md
                           px-3 py-1.5 text-sm text-[#c9d1d9]
                           focus:outline-none focus:border-verdant-500
                           disabled:opacity-50 transition-colors"
              />
            </div>
          </div>
          <p className="mt-1.5 text-xs text-[#484f58]">
            The least cloudy image in this range will be used.
          </p>
        </section>

        {/* ── Step 3: Analyze ── */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-5 h-5 rounded-full text-white text-xs flex items-center
                             justify-center font-bold flex-shrink-0
                             ${canAnalyze ? 'bg-verdant-600' : 'bg-[#30363d]'}`}>3</span>
            <h3 className="text-[#c9d1d9] text-sm font-medium">Run Analysis</h3>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!canAnalyze}
            className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold
                        transition-all duration-200 flex items-center justify-center gap-2
                        ${canAnalyze
                          ? 'bg-verdant-600 hover:bg-verdant-500 text-white cursor-pointer'
                          : 'bg-[#21262d] text-[#484f58] cursor-not-allowed'}`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                     className="w-4 h-4" aria-hidden="true">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
                Analyze Vegetation
              </>
            )}
          </button>

          {!polygon && (
            <p className="mt-2 text-xs text-[#484f58] text-center">Draw an area on the map first</p>
          )}
        </section>

        {/* Error message */}
        {error && (
          <div className="bg-[#2d1515] border border-red-900 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2"
                   className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <p className="text-red-400 text-xs leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        {/* Loading steps */}
        {isLoading && (
          <div className="bg-[#0f2a1a] border border-verdant-900 rounded-lg p-3">
            <p className="text-verdant-400 text-xs font-medium mb-2 animate-pulse-green">
              Fetching satellite data...
            </p>
            <div className="space-y-1.5">
              {[
                'Connecting to Sentinel-2 satellite',
                'Retrieving Red + NIR bands',
                'Calculating NDVI values',
                'Generating color overlay',
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-verdant-600 flex-shrink-0" />
                  <span className="text-[#8b949e] text-xs">{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-[#21262d]">
        <p className="text-[#484f58] text-xs text-center">
          Powered by{' '}
          <a href="https://sentinel.esa.int" target="_blank" rel="noopener noreferrer"
             className="text-verdant-600 hover:text-verdant-500 transition-colors">
            Sentinel-2
          </a>
          {' '}satellite imagery
        </p>
      </div>
    </div>
  )
}
