// =============================================================================
// VerdaMap — useAnalysis Custom Hook
// =============================================================================
// A custom hook that manages all state and logic for running an analysis.
//
// WHY A CUSTOM HOOK?
// Instead of putting all this logic inside App.jsx, we extract it here.
// App.jsx stays clean and just calls: const { result, status, error, runAnalysis } = useAnalysis()
// The hook handles everything else.
// =============================================================================

import { useState, useCallback } from 'react'
import { analyzeVegetation } from '../api/analysis.js'

export function useAnalysis() {
  // result: the analysis data returned from the backend (or null if none yet)
  const [result, setResult] = useState(null)

  // status: tracks what's happening right now
  // 'idle'    = nothing happening, waiting for user
  // 'loading' = request sent, waiting for response
  // 'success' = got a result back
  // 'error'   = something went wrong
  const [status, setStatus] = useState('idle')

  // error: the error message string if something went wrong (or null)
  const [error, setError] = useState(null)

  // runAnalysis: the main function — sends polygon to backend, gets NDVI result
  // useCallback means this function is only recreated if its dependencies change
  // The empty [] means it never needs to be recreated
  const runAnalysis = useCallback(async (polygon, dateFrom, dateTo) => {
    setStatus('loading')
    setError(null)
    setResult(null)

    try {
      const analysisResult = await analyzeVegetation({
        polygon,
        date_from: dateFrom,
        date_to: dateTo,
      })

      setResult(analysisResult)
      setStatus('success')
    } catch (err) {
      setStatus('error')

      // Try to get a useful error message from the response
      // err.response is set by axios when the server responds with an error
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Analysis failed. Please try again.'

      setError(message)
    }
  }, [])

  // clearResult: resets everything back to the initial idle state
  const clearResult = useCallback(() => {
    setResult(null)
    setStatus('idle')
    setError(null)
  }, [])

  // Return everything the component needs
  return { result, status, error, runAnalysis, clearResult }
}
