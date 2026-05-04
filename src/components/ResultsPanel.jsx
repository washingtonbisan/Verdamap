// =============================================================================
// VerdaMap — ResultsPanel Component
// =============================================================================
// Shows the NDVI analysis results: health badge, stats, chart, interpretation.
//
// Props:
//   result        — the analysis result object from the backend
//   onClose       — called when user closes the panel
//   onNewAnalysis — called when user clicks "New Analysis"
// =============================================================================

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import {
  formatNDVI,
  formatArea,
  getHealthStatusColor,
  getHealthStatusBg,
  getNDVIInterpretation,
  NDVI_COLOR_SCALE,
} from '../utils/ndvi.js'

export default function ResultsPanel({ result, onClose, onNewAnalysis }) {
  // Build the chart data array from the health_percentage breakdown
  // recharts needs: [{ name: 'Healthy', value: 45, color: '#1b4332' }, ...]
  const chartData = [
    { name: 'Healthy',  value: parseFloat(result.health_percentage.healthy.toFixed(1)),      color: '#1b4332' },
    { name: 'Moderate', value: parseFloat(result.health_percentage.moderate.toFixed(1)),     color: '#52b788' },
    { name: 'Stressed', value: parseFloat(result.health_percentage.stressed.toFixed(1)),     color: '#f4a261' },
    { name: 'Sparse',   value: parseFloat(result.health_percentage.sparse.toFixed(1)),       color: '#e76f51' },
    { name: 'No Veg.',  value: parseFloat(result.health_percentage.no_vegetation.toFixed(1)),color: '#6c757d' },
  ]

  const statusColor    = getHealthStatusColor(result.health_status)
  const statusBg       = getHealthStatusBg(result.health_status)
  const interpretation = getNDVIInterpretation(result.ndvi_mean)

  return (
    <div className="absolute bottom-4 right-4 w-80 bg-[#0d1117] border border-[#21262d]
                    rounded-xl shadow-2xl z-[1000] animate-fade-in-up overflow-hidden"
         role="region" aria-label="Analysis Results">

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#21262d]">
        <h2 className="text-[#c9d1d9] font-semibold text-sm">Analysis Results</h2>
        <button onClick={onClose} className="text-[#8b949e] hover:text-[#c9d1d9] transition-colors"
                aria-label="Close results">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
               className="w-4 h-4" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="px-4 py-4 space-y-4 max-h-[70vh] overflow-y-auto">

        {/* Health status badge + date */}
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-sm font-semibold"
                style={{ color: statusColor, backgroundColor: statusBg }}>
            {result.health_status}
          </span>
          <span className="text-[#8b949e] text-xs">
            {new Date(result.date_acquired).toLocaleDateString('en-US', {
              year: 'numeric', month: 'short', day: 'numeric'
            })}
          </span>
        </div>

        {/* Average NDVI — the headline number */}
        <div className="bg-[#161b22] rounded-lg p-3 text-center">
          <p className="text-[#8b949e] text-xs mb-1">Average NDVI</p>
          <p className="text-3xl font-bold" style={{ color: statusColor }}>
            {formatNDVI(result.ndvi_mean)}
          </p>
          <p className="text-[#484f58] text-xs mt-1">
            Range: {formatNDVI(result.ndvi_min)} – {formatNDVI(result.ndvi_max)}
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Area"        value={formatArea(result.area_km2)} />
          <StatCard label="Cloud Cover" value={`${result.cloud_cover.toFixed(0)}%`} />
          <StatCard label="Variability" value={formatNDVI(result.ndvi_std)} subtitle="std deviation" />
          <StatCard label="Image Date"  value={new Date(result.date_acquired).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
        </div>

        {/* Bar chart */}
        <div>
          <h3 className="text-[#8b949e] text-xs font-medium mb-2 uppercase tracking-wide">
            Vegetation Breakdown
          </h3>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#8b949e', fontSize: 10 }}
                       axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b949e', fontSize: 10 }}
                       axisLine={false} tickLine={false}
                       tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#161b22', border: '1px solid #30363d',
                                  borderRadius: '6px', color: '#c9d1d9', fontSize: '12px' }}
                  formatter={(value) => [`${value}%`, 'Coverage']}
                />
                <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* NDVI color legend */}
        <div>
          <h3 className="text-[#8b949e] text-xs font-medium mb-2 uppercase tracking-wide">
            NDVI Scale
          </h3>
          <div className="space-y-1">
            {NDVI_COLOR_SCALE.map((entry) => (
              <div key={entry.label} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm flex-shrink-0"
                     style={{ backgroundColor: entry.color }} />
                <span className="text-[#8b949e] text-xs flex-1">{entry.label}</span>
                <span className="text-[#484f58] text-xs">
                  {entry.min.toFixed(1)} – {entry.max.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Interpretation text */}
        <div className="bg-[#161b22] rounded-lg p-3">
          <h3 className="text-[#8b949e] text-xs font-medium mb-1.5 uppercase tracking-wide">
            Interpretation
          </h3>
          <p className="text-[#c9d1d9] text-xs leading-relaxed">{interpretation}</p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pt-1">
          <button onClick={onNewAnalysis}
                  className="flex-1 py-2 px-3 bg-verdant-600 hover:bg-verdant-500
                             text-white text-xs font-semibold rounded-lg transition-colors">
            New Analysis
          </button>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `verdamap-${result.id}.json`
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="py-2 px-3 bg-[#21262d] hover:bg-[#30363d] text-[#c9d1d9]
                       text-xs font-semibold rounded-lg border border-[#30363d] transition-colors"
            aria-label="Export results as JSON"
          >
            Export
          </button>
        </div>
      </div>
    </div>
  )
}

// Small reusable stat card used in the grid above
function StatCard({ label, value, subtitle }) {
  return (
    <div className="bg-[#161b22] rounded-lg p-2.5">
      <p className="text-[#484f58] text-xs">{label}</p>
      <p className="text-[#c9d1d9] text-sm font-semibold mt-0.5">{value}</p>
      {subtitle && <p className="text-[#484f58] text-xs">{subtitle}</p>}
    </div>
  )
}
