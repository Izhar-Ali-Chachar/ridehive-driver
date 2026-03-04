"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { setToken, setUser } from "@/lib/auth"

type Step = 1 | 2

export default function DriverRegisterPage() {
  const router  = useRouter()
  const [step,    setStep]    = useState<Step>(1)
  const [loading, setLoading] = useState(false)
  const [driverId, setDriverId] = useState<number | null>(null)

  // step 1 — account
  const [phone,     setPhone]     = useState("")
  const [password,  setPassword]  = useState("")
  const [insurance, setInsurance] = useState("")

  // step 2 — vehicle
  const [vehicle, setVehicle] = useState({
    make: "", model: "", year: new Date().getFullYear(), license_plate: ""
  })

  const registerAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
        const res = await api.post("/auth/driver/register", {
            phone, password, insurance_policy_number: insurance,
        })

        // ✅ add this debug
        console.log("Register response:", res.data)
        console.log("Driver ID:", res.data.user_id)

        setToken(res.data.access_token)
        setUser({ id: res.data.user_id, role: "driver" })
        setDriverId(res.data.user_id)

        // ✅ add this debug
        console.log("driverId state set to:", res.data.user_id)

        toast.success("Account created! Now add your vehicle.")
        setStep(2)
    } catch (err: any) {
        toast.error(err.response?.data?.detail || "Registration failed")
    } finally {
        setLoading(false)
    }
  }

  const addVehicle = async (e: React.FormEvent) => {
    e.preventDefault()

    // ✅ add this debug
    console.log("Adding vehicle for driverId:", driverId)
    console.log("Vehicle data:", vehicle)

    setLoading(true)
    try {
        const res = await api.post("/driver/vehicle/add", {
            driver_id: driverId,
            ...vehicle
        })
        console.log("Vehicle response:", res.data)
        toast.success("Vehicle added! You are ready to drive 🚗")
        router.push("/home")
    } catch (err: any) {
        console.log("Vehicle error:", err.response?.data)
        toast.error(err.response?.data?.detail || "Failed to add vehicle")
    } finally {
        setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">

        <div className="flex items-center gap-3 mb-8">
          <h1 className="font-[family-name:var(--font-bebas)] text-4xl text-white tracking-wide">RIDEHIVE</h1>
          <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-400 px-2 py-1 rounded-full">Driver</span>
        </div>

        {/* step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step >= s ? "bg-green-500 text-black" : "bg-[#161616] border border-[#222] text-[#444]"
              }`}>
                {step > s ? "✓" : s}
              </div>
              <span className={`text-xs ${step >= s ? "text-white" : "text-[#444]"}`}>
                {s === 1 ? "Account" : "Vehicle"}
              </span>
              {s < 2 && <div className={`flex-1 h-px w-8 ${step > s ? "bg-green-500" : "bg-[#222]"}`} />}
            </div>
          ))}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={registerAccount} className="space-y-4 fade-up">
            <h2 className="text-2xl font-bold text-white mb-6">Create account</h2>

            {[
              { label: "Phone Number", value: phone, setter: setPhone, placeholder: "03001234567", type: "text" },
              { label: "Password",     value: password, setter: setPassword, placeholder: "Min 6 characters", type: "password" },
              { label: "Insurance Policy Number", value: insurance, setter: setInsurance, placeholder: "INS-2024-001", type: "text" },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-xs uppercase tracking-widest text-[#444] mb-2">{field.label}</label>
                <input type={field.type} value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.placeholder} required
                  className="w-full bg-[#111] border border-[#1e1e1e] text-white px-4 py-3.5 rounded-xl
                             focus:outline-none focus:border-green-500 transition-colors placeholder:text-[#2a2a2a]"
                />
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full bg-green-500 text-black font-bold py-4 rounded-xl mt-2
                         hover:bg-green-400 active:scale-[0.98] transition-all disabled:opacity-40
                         font-[family-name:var(--font-bebas)] tracking-widest text-lg">
              {loading ? "CREATING..." : "CONTINUE →"}
            </button>
            <p className="text-center text-[#444] text-sm">
              Already registered?{" "}
              <Link href="/" className="text-green-400 hover:underline">Sign in</Link>
            </p>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={addVehicle} className="space-y-4 fade-up">
            <h2 className="text-2xl font-bold text-white mb-6">Add your vehicle</h2>

            {[
              { label: "Make",          key: "make",          placeholder: "Toyota" },
              { label: "Model",         key: "model",         placeholder: "Corolla" },
              { label: "License Plate", key: "license_plate", placeholder: "ABC-123" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs uppercase tracking-widest text-[#444] mb-2">{f.label}</label>
                <input type="text" value={(vehicle as any)[f.key]}
                  onChange={(e) => setVehicle({ ...vehicle, [f.key]: e.target.value })}
                  placeholder={f.placeholder} required
                  className="w-full bg-[#111] border border-[#1e1e1e] text-white px-4 py-3.5 rounded-xl
                             focus:outline-none focus:border-green-500 transition-colors placeholder:text-[#2a2a2a]"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs uppercase tracking-widest text-[#444] mb-2">Year</label>
              <input type="number" value={vehicle.year}
                onChange={(e) => setVehicle({ ...vehicle, year: parseInt(e.target.value) })}
                min={2000} max={2026} required
                className="w-full bg-[#111] border border-[#1e1e1e] text-white px-4 py-3.5 rounded-xl
                           focus:outline-none focus:border-green-500 transition-colors"
              />
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-green-500 text-black font-bold py-4 rounded-xl mt-2
                         hover:bg-green-400 active:scale-[0.98] transition-all disabled:opacity-40
                         font-[family-name:var(--font-bebas)] tracking-widest text-lg">
              {loading ? "SAVING..." : "START DRIVING →"}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
