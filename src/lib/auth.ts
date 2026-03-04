export const setToken  = (t: string) => { if (typeof window !== "undefined") localStorage.setItem("rh_token", t) }
export const getToken  = () => typeof window !== "undefined" ? localStorage.getItem("rh_token") : null
export const setUser   = (u: object) => { if (typeof window !== "undefined") localStorage.setItem("rh_user", JSON.stringify(u)) }
export const getUser   = () => { if (typeof window === "undefined") return null; const u = localStorage.getItem("rh_user"); return u ? JSON.parse(u) : null }
export const clearAuth = () => { if (typeof window !== "undefined") { localStorage.removeItem("rh_token"); localStorage.removeItem("rh_user") } }
export const isAuth    = () => !!getToken()
