"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { setToken, setUser } from "@/lib/auth"

export default function DriverLoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append("username", phone)
      params.append("password", password)
      const res = await api.post("/auth/driver/login", params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })
      setToken(res.data.access_token)
      setUser({ id: res.data.user_id, role: "driver" })
      toast.success("Welcome back, driver!")
      router.push("/home")
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Login failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-[#111] flex-col justify-between p-16 relative overflow-hidden border-r border-[#1a1a1a]">
        <div className="fade-up">
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-1.5 mb-6">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-400 text-sm font-medium">Driver Portal</span>
          </div>
          <h1 className="font-[family-name:var(--font-bebas)] text-8xl text-white leading-none tracking-wide">
            RIDE<br />HIVE
          </h1>
          <p className="mt-4 text-[#444] text-xl font-light">Drive. Earn. Repeat.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 fade-up delay-2">
          {[
            { label: "Active Drivers", value: "2,400+" },
            { label: "Rides Today",    value: "18,000+" },
            { label: "Avg. Earning",   value: "PKR 2,800" },
            { label: "Cities",         value: "12" },
          ].map((s) => (
            <div key={s.label} className="bg-[#161616] border border-[#1e1e1e] rounded-xl p-4">
              <p className="font-[family-name:var(--font-bebas)] text-2xl text-white tracking-wide">{s.value}</p>
              <p className="text-[#444] text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="text-[#333] text-sm">© 2026 RideHive Inc.</p>
      </div>
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0a0a0a]">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <h1 className="font-[family-name:var(--font-bebas)] text-4xl text-white tracking-wide">RIDEHIVE</h1>
            <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-1 rounded-full">Driver</span>
          </div>
          <div className="fade-up">
            <h2 className="text-3xl font-bold text-white">Driver sign in</h2>
            <p className="text-[#444] mt-1 mb-8">Access your driver dashboard</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="fade-up delay-1">
              <label className="block text-xs uppercase tracking-widest text-[#444] mb-2">Phone Number</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)}
                placeholder="03001234567" required
                className="w-full bg-[#111] border border-[#1e1e1e] text-white px-4 py-3.5 rounded-xl
                           focus:outline-none focus:border-green-500 transition-colors placeholder:text-[#2a2a2a]"
              />
            </div>
            <div className="fade-up delay-2">
              <label className="block text-xs uppercase tracking-widest text-[#444] mb-2">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" required
                className="w-full bg-[#111] border border-[#1e1e1e] text-white px-4 py-3.5 rounded-xl
                           focus:outline-none focus:border-green-500 transition-colors placeholder:text-[#2a2a2a]"
              />
            </div>
            <div className="fade-up delay-3 pt-2">
              <button type="submit" disabled={loading}
                className="w-full bg-green-500 text-black font-bold py-4 rounded-xl text-base
                           hover:bg-green-400 active:scale-[0.98] transition-all disabled:opacity-40
                           font-[family-name:var(--font-bebas)] tracking-widest text-lg">
                {loading ? "SIGNING IN..." : "SIGN IN"}
              </button>
              <p className="text-center text-[#444] mt-5 text-sm">
                New driver?{" "}
                <Link href="/register" className="text-green-400 hover:underline">Register here</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
