// =============================================================================
// VerdaMap — NDVI Utility Functions
// =============================================================================
// Pure helper functions for working with NDVI values.
// "Pure" means: take an input, return an output. No side effects.
// =============================================================================

// The NDVI color scale — maps value ranges to display colors
// This array drives the color overlay on the map and the legend in the UI
export const NDVI_COLOR_SCALE = [
  { label: 'Water / Non-Vegetated', color: '#1a237e', min: -1.0, max: 0.0 },
  { label: 'Bare Soil / Rock',      color: '#d4a373', min: 0.0,  max: 0.1 },
  { label: 'Sparse Vegetation',     color: '#ffd166', min: 0.1,  max: 0.3 },
  { label: 'Moderate Vegetation',   color: '#90be6d', min: 0.3,  max: 0.6 },
  { label: 'Healthy Vegetation',    color: '#1b4332', min: 0.6,  max: 1.0 },
]

// Returns a hex color string for a given NDVI value (-1 to 1)
export function getNDVIColor(value) {
  const entry = NDVI_COLOR_SCALE.find(e => value >= e.min && value < e.max)
  return entry ? entry.color : NDVI_COLOR_SCALE[NDVI_COLOR_SCALE.length - 1].color
}

// Returns a health label string for a given NDVI value
export function getHealthStatus(ndvi) {
  if (ndvi >= 0.6) return 'Healthy'
  if (ndvi >= 0.3) return 'Moderate'
  if (ndvi >= 0.1) return 'Stressed'
  if (ndvi >= 0.0) return 'Sparse'
  return 'No Vegetation'
}

// Returns the text color for a health status badge
export function getHealthStatusColor(status) {
  const colors = {
    'Healthy':        '#1b4332',
    'Moderate':       '#52b788',
    'Stressed':       '#f4a261',
    'Sparse':         '#e76f51',
    'No Vegetation':  '#6c757d',
  }
  return colors[status] || '#6c757d'
}

// Returns the background color for a health status badge
export function getHealthStatusBg(status) {
  const colors = {
    'Healthy':        '#d8f3dc',
    'Moderate':       '#b7e4c7',
    'Stressed':       '#fde8d8',
    'Sparse':         '#fcd5ce',
    'No Vegetation':  '#e9ecef',
  }
  return colors[status] || '#e9ecef'
}

// Formats an NDVI number to 3 decimal places for display
export function formatNDVI(value) {
  return value.toFixed(3)
}

// Formats an area in km² for display
// Small areas shown in hectares, large areas in km²
export function formatArea(km2) {
  if (km2 < 1) {
    return `${(km2 * 100).toFixed(1)} ha`
  }
  return `${km2.toFixed(2)} km²`
}

// Returns a human-readable interpretation of an NDVI value
export function getNDVIInterpretation(ndvi) {
  if (ndvi >= 0.6) {
    return 'Dense, healthy vegetation. The area has strong photosynthetic activity and good plant health.'
  }
  if (ndvi >= 0.3) {
    return 'Moderate vegetation cover. Plants are present but may be experiencing some stress or seasonal changes.'
  }
  if (ndvi >= 0.1) {
    return 'Sparse or stressed vegetation. Limited plant cover — could indicate drought, overgrazing, or degradation.'
  }
  if (ndvi >= 0.0) {
    return 'Very sparse vegetation. Mostly bare soil or rock with minimal plant life.'
  }
  return 'No vegetation detected. This area likely contains water, urban surfaces, or bare rock.'
}

// Validates a polygon coordinate array
// Returns { isValid: true } or { isValid: false, error: "message" }
export function validatePolygon(coordinates) {
  if (coordinates.length < 3) {
    return { isValid: false, error: 'A polygon needs at least 3 points.' }
  }
  if (coordinates.length > 500) {
    return { isValid: false, error: 'Polygon is too complex. Please simplify.' }
  }
  return { isValid: true }
}
