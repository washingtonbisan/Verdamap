// =============================================================================
// VerdaMap — API Functions
// =============================================================================
// All functions that communicate with our backend and external APIs.
// We use axios to make HTTP requests (sending/receiving data over the internet).
//
// WHAT IS AN API CALL?
// When the frontend needs data from the backend, it sends an HTTP request.
// Think of it like ordering food: you (frontend) send an order (request)
// to the kitchen (backend), and the kitchen sends back your food (response).
// =============================================================================

import axios from 'axios'

// The base URL of our backend API
// import.meta.env.VITE_API_URL reads from a .env file if it exists
// If not set, it defaults to localhost:8000 (our local Python server)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// Create an axios instance with default settings
// Every request made with apiClient will automatically use these settings
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 seconds — satellite data can take a while
  headers: {
    'Content-Type': 'application/json',
  },
})

// =============================================================================
// ANALYZE VEGETATION
// Sends a polygon to the backend and gets back NDVI analysis results
// =============================================================================
export async function analyzeVegetation(request) {
  const response = await apiClient.post('/api/analyze', request)
  return response.data
}

// =============================================================================
// GET ANALYSIS HISTORY
// Fetches the list of past analyses from the database
// =============================================================================
export async function getAnalysisHistory() {
  const response = await apiClient.get('/api/history')
  return response.data
}

// =============================================================================
// GET SINGLE ANALYSIS BY ID
// =============================================================================
export async function getAnalysisById(id) {
  const response = await apiClient.get(`/api/analysis/${id}`)
  return response.data
}

// =============================================================================
// GEOCODE A PLACE NAME
// Converts "Amazon Rainforest" into lat/lon coordinates
// Uses OpenStreetMap's free Nominatim API — no API key needed
// =============================================================================
export async function geocodePlace(query) {
  try {
    const response = await axios.get(
      'https://nominatim.openstreetmap.org/search',
      {
        params: {
          q: query,
          format: 'json',
          limit: 1,
        },
        headers: {
          'User-Agent': 'VerdaMap/1.0',
        },
      }
    )

    if (response.data.length === 0) return null

    const result = response.data[0]
    return {
      lat: parseFloat(result.lat),
      lon: parseFloat(result.lon),
      display_name: result.display_name,
    }
  } catch {
    return null
  }
}

// =============================================================================
// CHECK BACKEND HEALTH
// Simple ping to check if the backend is running
// =============================================================================
export async function checkBackendHealth() {
  try {
    await apiClient.get('/health')
    return true
  } catch {
    return false
  }
}
