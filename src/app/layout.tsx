import type { Metadata } from "next"
import { Bebas_Neue, DM_Sans } from "next/font/google"
import { Toaster } from "react-hot-toast"
import "./globals.css"

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-bebas" })
const dm    = DM_Sans({ subsets: ["latin"], variable: "--font-dm", weight: ["300","400","500","600"] })

export const metadata: Metadata = { title: "RideHive — Driver", description: "Driver dashboard" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${bebas.variable} ${dm.variable} font-[family-name:var(--font-dm)]`}>
        <Toaster position="top-center" toastOptions={{
          style: { background: "#161616", color: "#fff", border: "1px solid #222", borderRadius: "12px", fontSize: "14px" },
          success: { iconTheme: { primary: "#4ade80", secondary: "#000" } },
        }} />
        {children}
      </body>
    </html>
  )
}
