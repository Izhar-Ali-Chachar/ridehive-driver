const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000"

type Handler = (data: any) => void

export class DriverWS {
  private ws: WebSocket | null = null
  private handlers = new Map<string, Handler>()
  private timer: ReturnType<typeof setTimeout> | null = null
  private driverId: number

  constructor(driverId: number) { this.driverId = driverId }

  connect() {
    // ✅ small delay before connecting
    setTimeout(() => {
        try {
            this.ws = new WebSocket(`${WS_URL}/ws/driver/${this.driverId}`)
            this.ws.onmessage = (e) => {
                const data = JSON.parse(e.data)
                this.handlers.get(data.type)?.(data)
            }
            this.ws.onclose = () => {
                this.timer = setTimeout(() => this.connect(), 3000)
            }
            this.ws.onerror = () => this.ws?.close()
        } catch {
            this.timer = setTimeout(() => this.connect(), 3000)
        }
    }, 1000) // ✅ wait 1 second
  }

  on(type: string, fn: Handler) { this.handlers.set(type, fn) }

  disconnect() {
    if (this.timer) clearTimeout(this.timer)
    this.ws?.close()
  }
}
