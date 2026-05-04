// =============================================================================
// VerdaMap — SearchBar Component
// =============================================================================
// Lets users type a place name and fly the map to that location.
//
// Props:
//   onLocationFound(lat, lon, name) — called when a place is found
// =============================================================================

import { useState } from 'react'
import { geocodePlace } from '../api/analysis.js'

export default function SearchBar({ onLocationFound }) {
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [notFound, setNotFound] = useState(false)

  // Called every time the user types in the input
  function handleChange(e) {
    setQuery(e.target.value)
    setNotFound(false) // clear "not found" when user starts typing again
  }

  // Called when user presses Enter or clicks "Go"
  async function handleSearch() {
    const trimmed = query.trim()
    if (!trimmed) return

    setIsSearching(true)
    setNotFound(false)

    const result = await geocodePlace(trimmed)

    setIsSearching(false)

    if (result) {
      onLocationFound(result.lat, result.lon, result.display_name)
      setQuery('') // clear input after successful search
    } else {
      setNotFound(true)
    }
  }

  // Called when user presses a key — we listen for Enter
  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-[#161b22] border border-[#30363d]
                      rounded-lg px-3 py-2 focus-within:border-verdant-500
                      transition-colors duration-150">
        {/* Search icon */}
        <svg viewBox="0 0 24 24" fill="none" stroke="#8b949e" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round"
             className="w-4 h-4 flex-shrink-0" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>

        <input
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Search a place (e.g. Amazon Rainforest)..."
          className="flex-1 bg-transparent text-sm text-[#c9d1d9] placeholder-[#484f58]
                     outline-none min-w-0"
          aria-label="Search for a location"
          disabled={isSearching}
        />

        {/* Show spinner while searching, or "Go" button when there's text */}
        {isSearching ? (
          <div className="w-4 h-4 border-2 border-verdant-500 border-t-transparent
                         rounded-full animate-spin flex-shrink-0"
               role="status" aria-label="Searching..." />
        ) : (
          query.trim() && (
            <button
              onClick={handleSearch}
              className="text-xs text-verdant-400 hover:text-verdant-300
                         transition-colors duration-150 flex-shrink-0"
            >
              Go
            </button>
          )
        )}
      </div>

      {/* "Not found" error message */}
      {notFound && (
        <p className="absolute top-full left-0 mt-1 text-xs text-red-400 bg-[#161b22]
                      border border-[#30363d] rounded px-2 py-1 z-10">
          Location not found. Try a different name.
        </p>
      )}
    </div>
  )
}
