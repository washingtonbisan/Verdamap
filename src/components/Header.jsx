// =============================================================================
// VerdaMap — Header Component
// =============================================================================
// The top navigation bar. Shows the logo, brand name, session count,
// a history button, and an about link.
//
// Props received from App.jsx:
//   onHistoryClick — function to call when History button is clicked
//   analysisCount  — number of analyses run this session
// =============================================================================

export default function Header({ onHistoryClick, analysisCount }) {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-[#0d1117] border-b border-[#21262d] z-50 relative">

      {/* Left side: Logo + Brand name */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-verdant-600 flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
               strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
          </svg>
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-none">VerdaMap</h1>
          <p className="text-[#8b949e] text-xs leading-none mt-0.5">Vegetation Health Analyzer</p>
        </div>
      </div>

      {/* Right side: session counter + buttons */}
      <div className="flex items-center gap-4">

        {/* Only show the counter if at least one analysis has been run */}
        {analysisCount > 0 && (
          <div className="hidden sm:flex items-center gap-2 text-sm text-[#8b949e]">
            <span className="w-2 h-2 rounded-full bg-verdant-500 inline-block" />
            {analysisCount} {analysisCount === 1 ? 'analysis' : 'analyses'} this session
          </div>
        )}

        {/* History button */}
        <button
          onClick={onHistoryClick}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm
                     text-[#c9d1d9] bg-[#21262d] hover:bg-[#30363d]
                     border border-[#30363d] hover:border-[#8b949e]
                     transition-colors duration-150"
          aria-label="View analysis history"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
               strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <path d="M3 3h6l3 9 3-6h6" />
            <path d="M3 21h18" />
          </svg>
          History
        </button>

        {/* About link */}
        <a
          href="https://sentinel.esa.int/web/sentinel/home"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex items-center gap-1.5 text-sm text-[#8b949e]
                     hover:text-[#c9d1d9] transition-colors duration-150"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
               strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>
          About
        </a>
      </div>
    </header>
  )
}
