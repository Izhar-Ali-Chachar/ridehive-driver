"use client"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { getUser, clearAuth } from "@/lib/auth"
import { useDriverStore, type NewRide } from "@/store/useDriverStore"
import { DriverWS } from "@/lib/websocket"

const Map = dynamic(() => import("@/components/Map"), { ssr: false })

export default function DriverHomePage() {
  const router = useRouter()
  const user   = getUser()
  const store  = useDriverStore()
  const wsRef  = useRef<DriverWS | null>(null)
  const gpsRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [toggling,   setToggling]   = useState(false)
  const [completing, setCompleting] = useState(false)
  const [distance,   setDistance]   = useState("")
  const [rideStarted, setRideStarted] = useState(false)

  useEffect(() => {
    if (!user) { router.push("/"); return }

    // set fallback location immediately
    store.setLocation({ lat: 24.8607, lng: 67.0011 })

    // then try real GPS
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        store.setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        console.log("✅ GPS:", pos.coords.latitude, pos.coords.longitude)
      },
      (err) => {
        console.log("⚠️ GPS failed, using fallback:", err.message)
      }
    )

    // websocket
    const ws = new DriverWS(user.id)
    ws.connect()
    wsRef.current = ws

    // ✅ set status to on_trip when ride is assigned
    ws.on("new_ride", (d: NewRide & { type: string }) => {
      store.setPendingRide(d)
      store.setStatus("on_trip")
      toast.success("🚗 Ride assigned!", { duration: 8000 })
    })

    ws.on("ride_cancelled", () => {
      store.setPendingRide(null)
      store.setCurrentRide(null)
      store.setStatus("online")
      toast.error("Rider cancelled the ride")
    })

    ws.on("payment_received", (d) => {
      store.addEarnings(d.amount)
      toast.success(`💰 PKR ${d.amount} received!`)
    })

    return () => {
      ws.disconnect()
      if (gpsRef.current) clearInterval(gpsRef.current)
    }
  }, [])

  // send GPS every 4 seconds when on trip
  useEffect(() => {
    if (store.status === "on_trip" && store.currentRide) {
      gpsRef.current = setInterval(() => {
        navigator.geolocation.getCurrentPosition((pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude }
          store.setLocation(loc)
          api.post("/location/update", {
            driver_id: user.id,
            latitude: loc.lat,
            longitude: loc.lng,
          }).catch(() => {})
        })
      }, 4000)
    } else {
      if (gpsRef.current) { clearInterval(gpsRef.current); gpsRef.current = null }
    }
    return () => { if (gpsRef.current) clearInterval(gpsRef.current) }
  }, [store.status])

  const toggleOnline = async () => {
    const location = store.location || { lat: 24.8607, lng: 67.0011 }
    console.log("📍 Going online with location:", location)
    setToggling(true)
    try {
      const newStatus = store.status === "offline" ? "online" : "offline"
      await api.patch(`/driver/${user.id}/status`, {
        status: newStatus,
        latitude: location.lat,
        longitude: location.lng,
      })
      store.setStatus(newStatus as any)
      toast.success(newStatus === "online" ? "You are online! 🟢" : "You are offline 🔴")
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to update status")
    } finally {
      setToggling(false)
    }
  }

  const headToPickup = () => {
    if (!store.pendingRide) return
    store.setCurrentRide(store.pendingRide)
    store.setPendingRide(null)
  }

  const startRide = async () => {
    if (!store.currentRide) return
    try {
      await api.patch(`/driver/rides/${store.currentRide.ride_id}/start?driver_id=${user.id}`)
      setRideStarted(true)   // ✅ unlock complete button
      toast.success("Ride started! 🛣️")
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to start")
    }
  }

  const completeRide = async () => {
    if (!store.currentRide) return
    const dist = parseFloat(distance) || 5.0
    setCompleting(true)
    try {
      await api.patch(
        `/driver/rides/${store.currentRide.ride_id}/complete?driver_id=${user.id}&actual_distance=${dist}&actual_duration=20`
      )
      store.setCurrentRide(null)
      store.setStatus("online")
      setDistance("")
      setRideStarted(false)   // ✅ reset for next ride
      toast.success("Ride completed! ✅")
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Failed to complete")
    } finally {
      setCompleting(false)
    }
  }

  const isOnline = store.status !== "offline"
  const isOnTrip = store.status === "on_trip"
  const mapCenter = store.location || { lat: 24.8607, lng: 67.0011 }

  return (
    <div className="h-screen bg-[#0a0a0a] flex flex-col overflow-hidden">

      {/* NAVBAR */}
      <nav className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <h1 className="font-[family-name:var(--font-bebas)] text-2xl text-white tracking-widest">RIDEHIVE</h1>
          <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-0.5 rounded-full">Driver</span>
        </div>
        <div className="flex items-center gap-2">
          {store.earnings > 0 && (
            <div className="bg-black/60 backdrop-blur border border-[#222] rounded-full px-3 py-1.5 text-xs text-green-400 font-semibold">
              PKR {store.earnings.toLocaleString()}
            </div>
          )}
          <button
            onClick={() => router.push("/earnings")}
            className="w-9 h-9 bg-black/60 backdrop-blur border border-[#222] rounded-full
                       flex items-center justify-center text-white hover:border-[#333] transition-colors text-sm">
            📊
          </button>
          <button
            onClick={() => { clearAuth(); store.reset(); router.push("/") }}
            className="w-9 h-9 bg-black/60 backdrop-blur border border-[#222] rounded-full
                       flex items-center justify-center text-red-400 hover:border-red-500/30 transition-colors text-sm">
            ✕
          </button>
        </div>
      </nav>

      {/* MAP */}
      <div className="flex-1 relative">
        <Map
          center={mapCenter}
          pickup={store.currentRide
            ? { lat: store.currentRide.pickup_lat, lng: store.currentRide.pickup_lng }
            : store.pendingRide
            ? { lat: store.pendingRide.pickup_lat ?? 0, lng: store.pendingRide.pickup_lng ?? 0 }
            : null}
          dropoff={store.currentRide
            ? { lat: store.currentRide.dropoff_lat, lng: store.currentRide.dropoff_lng }
            : store.pendingRide
            ? { lat: store.pendingRide.dropoff_lat ?? 0, lng: store.pendingRide.dropoff_lng ?? 0 }
            : null}
          driverLocation={store.location}
        />

        {/* status badge */}
        <div className="absolute top-16 left-1/2 -translate-x-1/2 mt-2">
          <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md text-xs font-medium ${
            isOnTrip  ? "bg-[#FFD93D]/10 border-[#FFD93D]/30 text-[#FFD93D]"
            : isOnline ? "bg-green-500/10 border-green-500/20 text-green-400"
            : "bg-[#111]/80 border-[#222] text-[#444]"
          }`}>
            <div className={`w-1.5 h-1.5 rounded-full ${
              isOnTrip  ? "bg-[#FFD93D] animate-pulse"
              : isOnline ? "bg-green-500 animate-pulse"
              : "bg-[#333]"
            }`} />
            {isOnTrip ? "On Trip" : isOnline ? "Online — waiting for rides" : "Offline"}
          </div>
        </div>
      </div>

      {/* BOTTOM PANEL */}
      <div className="bg-[#111] border-t border-[#1a1a1a] rounded-t-[28px] px-5 py-5 space-y-3">

        {/* OFFLINE / ONLINE TOGGLE — only show when idle */}
        {!isOnTrip && !store.pendingRide && (
          <>
            <button
              onClick={toggleOnline}
              disabled={toggling}
              className={`w-full py-4 rounded-2xl font-bold transition-all active:scale-[0.98] disabled:opacity-50
                         font-[family-name:var(--font-bebas)] tracking-widest text-xl ${
                isOnline
                  ? "bg-[#161616] border border-red-500/30 text-red-400 hover:bg-red-500/5"
                  : "bg-green-500 text-black hover:bg-green-400"
              }`}>
              {toggling ? "..." : isOnline ? "GO OFFLINE" : "GO ONLINE →"}
            </button>
            {isOnline && (
              <p className="text-center text-[#333] text-xs">
                Waiting for ride requests...
              </p>
            )}
          </>
        )}

        {/* RIDE ASSIGNED — head to pickup */}
        {store.pendingRide && (
          <div className="space-y-3 fade-up">
            <div className="bg-[#FFD93D]/5 border border-[#FFD93D]/20 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[#FFD93D] font-semibold text-sm">Ride Assigned! 🎉</span>
                <span className="font-[family-name:var(--font-bebas)] text-xl text-[#FFD93D] tracking-wide">
                  PKR {Math.round(store.pendingRide.estimated_fare ?? 0)}
                </span>
              </div>
              <div className="space-y-1.5 text-xs text-[#444]">
                <div className="flex items-center gap-2">
                  <span className="text-[#FFD93D]">📍</span>
                  <span>
                    Pickup: {store.pendingRide.pickup_lat?.toFixed(4) ?? "..."},{" "}
                    {store.pendingRide.pickup_lng?.toFixed(4) ?? "..."}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white">🏁</span>
                  <span>
                    Dropoff: {store.pendingRide.dropoff_lat?.toFixed(4) ?? "..."},{" "}
                    {store.pendingRide.dropoff_lng?.toFixed(4) ?? "..."}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={headToPickup}
              className="w-full py-4 bg-green-500 text-black font-bold rounded-2xl
                         hover:bg-green-400 active:scale-[0.98] transition-all
                         font-[family-name:var(--font-bebas)] tracking-widest text-xl">
              HEAD TO PICKUP →
            </button>
          </div>
        )}

      {/* ON TRIP */}
      {isOnTrip && store.currentRide && !store.pendingRide && (
        <div className="space-y-3 fade-up">
          <div className="bg-[#161616] border border-[#1e1e1e] rounded-2xl p-4">
            <p className="text-white font-semibold mb-1">Ride #{store.currentRide.ride_id}</p>
            <p className="text-[#444] text-xs">
              Pickup: {store.currentRide.pickup_lat?.toFixed(4) ?? "..."},{" "}
              {store.currentRide.pickup_lng?.toFixed(4) ?? "..."}
            </p>
          </div>

          {/* ✅ show start only if not started yet */}
          {!rideStarted && (
            <button
              onClick={startRide}
              className="w-full py-3.5 bg-[#FFD93D]/10 border border-[#FFD93D]/20 text-[#FFD93D]
                        rounded-xl text-sm font-semibold hover:bg-[#FFD93D]/15 transition-colors">
              🛣️ Start Ride (rider is in car)
            </button>
          )}

          {/* ✅ show complete only after started */}
          {rideStarted && (
            <div className="flex gap-2">
              <input
                type="number"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                placeholder="Distance (km)"
                className="flex-1 bg-[#111] border border-[#1e1e1e] text-white px-4 py-3 rounded-xl
                          focus:outline-none focus:border-green-500 transition-colors text-sm
                          placeholder:text-[#2a2a2a]"
              />
              <button
                onClick={completeRide}
                disabled={completing}
                className="flex-1 bg-green-500 text-black font-bold py-3 rounded-xl text-sm
                          hover:bg-green-400 active:scale-[0.98] transition-all disabled:opacity-50
                          font-[family-name:var(--font-bebas)] tracking-wider">
                {completing ? "..." : "COMPLETE ✓"}
              </button>
            </div>
          )}

          {/* status indicator */}
          <p className="text-center text-xs text-[#333]">
            {rideStarted ? "🟢 Ride in progress — drop off rider then complete" : "⏳ Head to pickup location"}
          </p>
        </div>
      )}

      </div>
    </div>
  )
}