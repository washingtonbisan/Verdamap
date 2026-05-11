// =============================================================================
// VerdaMap — MapView Component
// =============================================================================
// The interactive map. Uses Leaflet directly (not react-leaflet-draw).
//
// Props:
//   onPolygonDrawn(polygon)  — called when user finishes drawing
//   onPolygonCleared()       — called when user deletes their drawing
//   result                   — the analysis result (or null)
//
// The parent (App.jsx) passes a ref so it can call:
//   mapRef.current.flyTo(lat, lon)
//   mapRef.current.clearDrawing()
// =============================================================================

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet-draw'

// =============================================================================
// DrawingLayer
// This component lives INSIDE MapContainer so it can access the map instance
// via the useMap() hook. It sets up the Leaflet.Draw toolbar.
// =============================================================================
function DrawingLayer({ onPolygonDrawn, onPolygonCleared, featureGroupRef }) {
  const map = useMap() // gives us the Leaflet map instance

  useEffect(() => {
    // Create a feature group — this is the layer that holds drawn shapes
    const featureGroup = new L.FeatureGroup()
    featureGroup.addTo(map)
    featureGroupRef.current = featureGroup

    // Create the drawing toolbar
    const drawControl = new L.Control.Draw({
      position: 'topleft',
      draw: {
        polygon: {
          // allowIntersection must be TRUE — setting it to false causes
          // Leaflet.Draw to auto-complete the polygon after 3 points
          // We handle validation on the backend instead
          allowIntersection: true,
          showArea: true,
          metric: true,
          shapeOptions: {
            color: '#22c55e',
            fillColor: '#22c55e',
            fillOpacity: 0.15,
            weight: 2,
          },
        },
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false,
        polyline: false,
      },
      edit: {
        featureGroup,
        edit: false,
        remove: true,
      },
    })

    map.addControl(drawControl)

    // When user finishes drawing a polygon
    function handleCreated(e) {
      featureGroup.clearLayers() // only allow one polygon at a time
      featureGroup.addLayer(e.layer)

      if (e.layer instanceof L.Polygon) {
        // getLatLngs() returns [[LatLng, LatLng, ...]] — we take the first array
        const latLngs = e.layer.getLatLngs()[0]

        // Convert Leaflet LatLng objects to [lon, lat] pairs (GeoJSON format)
        // Note: Leaflet uses [lat, lng] but GeoJSON uses [lng, lat] — opposite order!
        const polygon = latLngs.map(ll => [ll.lng, ll.lat])

        // Close the polygon by repeating the first point at the end
        if (polygon.length > 0) polygon.push(polygon[0])

        onPolygonDrawn(polygon)
      }
    }

    // When user deletes their drawing
    function handleDeleted() {
      onPolygonCleared()
    }

    map.on(L.Draw.Event.CREATED, handleCreated)
    map.on(L.Draw.Event.DELETED, handleDeleted)

    // Cleanup: remove everything when this component unmounts
    return () => {
      map.removeControl(drawControl)
      map.removeLayer(featureGroup)
      map.off(L.Draw.Event.CREATED, handleCreated)
      map.off(L.Draw.Event.DELETED, handleDeleted)
    }
  }, [map, onPolygonDrawn, onPolygonCleared, featureGroupRef])

  return null // this component renders nothing — it just sets up event listeners
}

// =============================================================================
// MapController
// Gives the parent access to the raw Leaflet map instance
// =============================================================================
function MapController({ onReady }) {
  const map = useMap()
  useEffect(() => { onReady(map) }, [map, onReady])
  return null
}

// =============================================================================
// NDVIOverlay
// Renders the colored NDVI image on top of the map when results are available
// =============================================================================
function NDVIOverlay({ result }) {
  const map = useMap()

  useEffect(() => {
    if (!result?.bbox || !result?.image_url) return

    // bbox is [west, south, east, north]
    // Leaflet bounds need [[south, west], [north, east]]
    const [west, south, east, north] = result.bbox
    const bounds = [[south, west], [north, east]]

    const overlay = L.imageOverlay(result.image_url, bounds, { opacity: 0.75 })
    overlay.addTo(map)
    map.fitBounds(bounds, { padding: [40, 40] })

    // Remove overlay when result changes or component unmounts
    return () => { map.removeLayer(overlay) }
  }, [map, result])

  return null
}

// =============================================================================
// MapView (main export)
// forwardRef lets App.jsx call methods on this component via a ref
// =============================================================================
const MapView = forwardRef(function MapView({ onPolygonDrawn, onPolygonCleared, result }, ref) {
  const mapInstanceRef = useRef(null)
  const featureGroupRef = useRef(null)

  // useImperativeHandle defines what App.jsx can call via mapRef.current
  useImperativeHandle(ref, () => ({
    flyTo(lat, lon) {
      mapInstanceRef.current?.flyTo([lat, lon], 12, { duration: 1.5 })
    },
    clearDrawing() {
      featureGroupRef.current?.clearLayers()
      onPolygonCleared()
    },
  }))

  return (
    <MapContainer center={[20, 0]} zoom={3} className="w-full h-full">

      {/* Satellite imagery basemap from Esri */}
      <TileLayer
        url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        attribution="Tiles &copy; Esri"
        maxZoom={19}
      />

      {/* OpenStreetMap labels on top of satellite */}
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        maxZoom={19}
        opacity={0.3}
      />

      {/* Gives us access to the map instance */}
      <MapController onReady={(map) => { mapInstanceRef.current = map }} />

      {/* Sets up the drawing toolbar */}
      <DrawingLayer
        onPolygonDrawn={onPolygonDrawn}
        onPolygonCleared={onPolygonCleared}
        featureGroupRef={featureGroupRef}
      />

      {/* Shows NDVI overlay when results are available */}
      {result && <NDVIOverlay result={result} />}

    </MapContainer>
  )
})

export default MapView
