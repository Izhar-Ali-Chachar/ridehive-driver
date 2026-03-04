"use client"
import { GoogleMap, useLoadScript, Marker, DirectionsRenderer } from "@react-google-maps/api"
import { useMemo, useState, useEffect } from "react"

interface LatLng { lat: number; lng: number }
interface MapProps {
  center: LatLng
  pickup?: LatLng | null
  dropoff?: LatLng | null
  driverLocation?: LatLng | null
  onMapClick?: (lat: number, lng: number) => void
  interactive?: boolean
}

const DARK_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0d0d0d" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0d0d0d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#444" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1c1c1c" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#111" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#242424" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#555" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#060606" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1a1a1a" }] },
]

export default function Map({ center, pickup, dropoff, driverLocation, onMapClick, interactive = true }: MapProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || "",
  })

  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null)

  const options = useMemo(() => ({
    styles: DARK_STYLE,
    disableDefaultUI: true,
    clickableIcons: false,
    gestureHandling: interactive ? "greedy" : "none",
  }), [interactive])

  useEffect(() => {
    if (!pickup || !dropoff || !isLoaded) return
    const svc = new google.maps.DirectionsService()
    svc.route(
      { origin: pickup, destination: dropoff, travelMode: google.maps.TravelMode.DRIVING },
      (result, status) => { if (status === "OK") setDirections(result) }
    )
  }, [pickup, dropoff, isLoaded])

  if (!isLoaded) return (
    <div className="w-full h-full bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#FFD93D] border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <GoogleMap
      mapContainerClassName="w-full h-full"
      center={center}
      zoom={14}
      options={options}
      onClick={(e) => { if (onMapClick && e.latLng) onMapClick(e.latLng.lat(), e.latLng.lng()) }}
    >
      {pickup && (
        <Marker position={pickup} icon={{
          path: google.maps.SymbolPath.CIRCLE,
          scale: 9, fillColor: "#FFD93D", fillOpacity: 1,
          strokeColor: "#0a0a0a", strokeWeight: 3,
        }} />
      )}
      {dropoff && (
        <Marker position={dropoff} icon={{
          path: google.maps.SymbolPath.CIRCLE,
          scale: 9, fillColor: "#ffffff", fillOpacity: 1,
          strokeColor: "#0a0a0a", strokeWeight: 3,
        }} />
      )}
      {driverLocation && (
        <Marker position={driverLocation} icon={{
          path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
          fillColor: "#FFD93D", fillOpacity: 1,
          strokeColor: "#0a0a0a", strokeWeight: 1,
          scale: 1.6,
          anchor: new google.maps.Point(12, 22),
        }} />
      )}
      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            suppressMarkers: true,
            polylineOptions: { strokeColor: "#FFD93D", strokeWeight: 4, strokeOpacity: 0.9 },
          }}
        />
      )}
    </GoogleMap>
  )
}
