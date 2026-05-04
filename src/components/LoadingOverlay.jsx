// =============================================================================
// VerdaMap — LoadingOverlay Component
// =============================================================================
// Full-screen overlay shown while the analysis is running.
//
// Props:
//   isVisible — boolean, whether to show the overlay
// =============================================================================

const LOADING_STEPS = [
  { icon: '🛰️', text: 'Connecting to Sentinel-2 satellite archive' },
  { icon: '📡', text: 'Retrieving Red and Near-Infrared bands' },
  { icon: '🧮', text: 'Calculating NDVI for each pixel' },
  { icon: '🎨', text: 'Generating color-coded vegetation map' },
  { icon: '📊', text: 'Computing health statistics' },
]

export default function LoadingOverlay({ isVisible }) {
  // Return nothing if not visible — this is conditional rendering
  if (!isVisible) return null

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-[900]
                    flex items-center justify-center"
         role="status" aria-live="polite" aria-label="Analyzing vegetation, please wait">

      <div className="bg-[#0d1117] border border-[#21262d] rounded-2xl p-8
                      max-w-sm w-full mx-4 shadow-2xl">

        {/* Animated icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-verdant-500/20 animate-ping" />
            <div className="relative w-16 h-16 rounded-full bg-verdant-900/50
                            border border-verdant-700 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5"
                   strokeLinecap="round" strokeLinejoin="round"
                   className="w-8 h-8" aria-hidden="true">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </div>
          </div>
        </div>

        <h2 className="text-[#c9d1d9] font-semibold text-center text-base mb-1">
          Analyzing Vegetation
        </h2>
        <p className="text-[#8b949e] text-xs text-center mb-6">
          Fetching real satellite imagery — this takes a few seconds
        </p>

        {/* Progress steps */}
        <div className="space-y-3">
          {LOADING_STEPS.map((step, index) => (
            <div key={index} className="flex items-center gap-3">
              <span className="text-base flex-shrink-0">{step.icon}</span>
              <div className="flex-1 h-1.5 bg-[#21262d] rounded-full overflow-hidden">
                <div className="h-full bg-verdant-600 rounded-full animate-pulse-green"
                     style={{ width: `${Math.random() * 40 + 60}%` }} />
              </div>
            </div>
          ))}
        </div>

        <p className="text-[#484f58] text-xs text-center mt-6">
          Using ESA Sentinel-2 imagery at 10m resolution
        </p>
      </div>
    </div>
  )
}
