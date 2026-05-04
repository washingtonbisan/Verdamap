// =============================================================================
// VerdaMap — HistoryPanel Component
// =============================================================================
// A slide-in panel showing past analyses from the database.
//
// Props:
//   isOpen           — boolean, whether the panel is visible
//   onClose          — called when user closes the panel
//   onSelectAnalysis — called with an analysis id when user clicks one
// =============================================================================

import { useEffect, useState } from 'react'
import { getAnalysisHistory } from '../api/analysis.js'
import { formatNDVI, formatArea, getHealthStatusColor, getHealthStatusBg } from '../utils/ndvi.js'

export default function HistoryPanel({ isOpen, onClose, onSelectAnalysis }) {
  const [history, setHistory] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch history from the backend every time the panel opens
  useEffect(() => {
    if (!isOpen) return

    async function fetchHistory() {
      setIsLoading(true)
      setError(null)
      try {
        const data = await getAnalysisHistory()
        setHistory(data)
      } catch {
        setError('Could not load history. Is the backend running?')
      } finally {
        setIsLoading(false)
      }
    }

    fetchHistory()
  }, [isOpen])

  return (
    <>
      {/* Dark backdrop — clicking it closes the panel */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-[1100]"
             onClick={onClose} aria-hidden="true" />
      )}

      {/* The panel itself — slides in from the right */}
      <aside
        className={`fixed top-0 right-0 h-full w-80 bg-[#0d1117] border-l border-[#21262d]
                    z-[1200] transform transition-transform duration-300 ease-in-out flex flex-col
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        aria-label="Analysis History"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#21262d]">
          <h2 className="text-[#c9d1d9] font-semibold text-sm">Analysis History</h2>
          <button onClick={onClose}
                  className="text-[#8b949e] hover:text-[#c9d1d9] transition-colors"
                  aria-label="Close history">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                 className="w-4 h-4" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-verdant-500 border-t-transparent
                              rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="px-4 py-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {!isLoading && !error && history.length === 0 && (
            <div className="px-4 py-12 text-center">
              <p className="text-[#484f58] text-sm">No analyses yet.</p>
              <p className="text-[#484f58] text-xs mt-1">Run your first analysis to see it here.</p>
            </div>
          )}

          {!isLoading && !error && history.length > 0 && (
            <ul className="divide-y divide-[#21262d]">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onSelectAnalysis(item.id)}
                    className="w-full px-4 py-3 text-left hover:bg-[#161b22] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{
                              color: getHealthStatusColor(item.health_status),
                              backgroundColor: getHealthStatusBg(item.health_status),
                            }}>
                        {item.health_status}
                      </span>
                      <span className="text-[#484f58] text-xs">
                        {new Date(item.created_at).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#8b949e] text-xs">
                        NDVI <span className="text-[#c9d1d9] font-medium">{formatNDVI(item.ndvi_mean)}</span>
                      </span>
                      <span className="text-[#484f58] text-xs">·</span>
                      <span className="text-[#8b949e] text-xs">{formatArea(item.area_km2)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {history.length > 0 && (
          <div className="px-4 py-3 border-t border-[#21262d]">
            <p className="text-[#484f58] text-xs text-center">
              {history.length} {history.length === 1 ? 'analysis' : 'analyses'} stored
            </p>
          </div>
        )}
      </aside>
    </>
  )
}
