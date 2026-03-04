"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import api from "@/lib/api"
import { getUser } from "@/lib/auth"
import { useDriverStore } from "@/store/useDriverStore"

interface Payment {
  id: number
  amount: number
  status: string
  payment_method: string
  created_at: string
  ride_id: number
}

export default function EarningsPage() {
  const router = useRouter()
  const store  = useDriverStore()

  const [payments,     setPayments]     = useState<Payment[]>([])
  const [totalEarned,  setTotalEarned]  = useState(0)
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    const u = getUser()
    if (!u) { router.push("/"); return }

    api.get(`/payments/driver/${u.id}`)
      .then((r) => {
        // ✅ response is { payments: [], total_earned: 0, ... }
        setPayments(r.data.payments ?? [])
        setTotalEarned(r.data.total_earned ?? 0)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0a0a]">

      {/* header */}
      <div className="sticky top-0 bg-[#0a0a0a]/95 backdrop-blur border-b border-[#1a1a1a] px-5 py-4 flex items-center gap-4 z-10">
        <button onClick={() => router.push("/home")}
          className="w-9 h-9 bg-[#111] border border-[#1e1e1e] rounded-xl flex items-center justify-center
                     text-white hover:border-[#333] transition-colors text-lg">
          ←
        </button>
        <h1 className="font-[family-name:var(--font-bebas)] text-2xl text-white tracking-wide">EARNINGS</h1>
      </div>

      <div className="p-5 space-y-4 max-w-md mx-auto">

        {/* total earned card */}
        <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 rounded-2xl p-6">
          <p className="text-green-400 text-sm font-medium mb-1">Total Earned</p>
          <p className="font-[family-name:var(--font-bebas)] text-5xl text-white tracking-wide">
            PKR {totalEarned.toLocaleString()}
          </p>
          <p className="text-[#444] text-xs mt-2">{payments.length} completed rides</p>
        </div>

        {/* session earnings */}
        {store.earnings > 0 && (
          <div className="bg-[#FFD93D]/5 border border-[#FFD93D]/20 rounded-2xl p-4">
            <p className="text-[#FFD93D] text-sm font-medium">This Session</p>
            <p className="font-[family-name:var(--font-bebas)] text-3xl text-[#FFD93D] tracking-wide mt-1">
              PKR {store.earnings.toLocaleString()}
            </p>
          </div>
        )}

        <h2 className="text-white font-semibold pt-2">Payment History</h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">💰</p>
            <p className="text-[#444]">No earnings yet</p>
            <p className="text-[#333] text-sm mt-1">Complete rides to see payments here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id}
                className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-4
                           flex items-center justify-between hover:border-[#222] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-500/10 rounded-xl flex items-center justify-center text-base">
                    💰
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">Ride #{p.ride_id}</p>
                    <p className="text-[#444] text-xs">
                      {new Date(p.created_at).toLocaleDateString("en-PK", {
                        day: "numeric", month: "short",
                        hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                  </div>
                </div>
                <p className="text-green-400 font-semibold">PKR {p.amount}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}