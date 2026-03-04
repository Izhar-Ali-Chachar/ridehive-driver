import { create } from "zustand"

export type DriverStatus = "offline" | "online" | "on_trip"

export interface NewRide {
  ride_id: number
  rider_id: number
  pickup_lat: number
  pickup_lng: number
  dropoff_lat: number
  dropoff_lng: number
  estimated_fare: number
}

interface DriverStore {
  status: DriverStatus
  currentRide: NewRide | null
  pendingRide: NewRide | null
  location: { lat: number; lng: number } | null
  earnings: number

  setStatus: (s: DriverStatus) => void
  setCurrentRide: (r: NewRide | null) => void
  setPendingRide: (r: NewRide | null) => void
  setLocation: (l: { lat: number; lng: number }) => void
  addEarnings: (amt: number) => void
  reset: () => void
}

export const useDriverStore = create<DriverStore>((set) => ({
  status: "offline",
  currentRide: null,
  pendingRide: null,
  location: null,
  earnings: 0,

  setStatus:      (s) => set({ status: s }),
  setCurrentRide: (r) => set({ currentRide: r }),
  setPendingRide: (r) => set({ pendingRide: r }),
  setLocation:    (l) => set({ location: l }),
  addEarnings:    (a) => set((state) => ({ earnings: state.earnings + a })),
  reset: () => set({ status: "offline", currentRide: null, pendingRide: null }),
}))
