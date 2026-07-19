"use client"
import { useEffect, useState } from "react"

interface ServiceStatus { name: string; url: string; status: string; latency: number }

export default function SUPDashboard() {
  const [services, setServices] = useState<ServiceStatus[]>([])
  const [lastCheck, setLastCheck] = useState("")

  const checkServices = async () => {
    const endpoints = [
      { name: "Forge Backend", url: "http://localhost:3001/api/v1/health" },
      { name: "Tiger Server", url: "http://localhost:3002/tiger/health" },
      { name: "Gateway", url: "http://localhost:4000/health" },
    ]

    const results = await Promise.all(
      endpoints.map(async (ep) => {
        const start = Date.now()
        try {
          const res = await fetch(ep.url, { signal: AbortSignal.timeout(5000) })
          return { name: ep.name, url: ep.url, status: res.ok ? "ok" : "error", latency: Date.now() - start }
        } catch {
          return { name: ep.name, url: ep.url, status: "offline", latency: Date.now() - start }
        }
      })
    )
    setServices(results)
    setLastCheck(new Date().toLocaleTimeString())
  }

  useEffect(() => {
    checkServices()
    const interval = setInterval(checkServices, 15000)
    return () => clearInterval(interval)
  }, [])

  const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
    ok: { color: "text-green-400", bg: "bg-green-500", label: "Online" },
    error: { color: "text-red-400", bg: "bg-red-500", label: "Error" },
    offline: { color: "text-gray-400", bg: "bg-gray-500", label: "Offline" },
  }

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">🔍 SUP Dashboard</h1>
        <div className="text-sm text-gray-500">Derniere verification: {lastCheck}</div>
      </div>
      <div className="space-y-4">
        {services.map((svc) => {
          const cfg = statusConfig[svc.status] || statusConfig.offline
          return (
            <div key={svc.name} className="bg-gray-900 border border-gray-800 rounded-xl p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${cfg.bg}`} />
                <div>
                  <h3 className="font-bold">{svc.name}</h3>
                  <p className="text-gray-500 text-sm">{svc.url}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`font-bold ${cfg.color}`}>{cfg.label}</span>
                <p className="text-gray-500 text-sm">{svc.latency}ms</p>
              </div>
            </div>
          )
        })}
      </div>
      <button onClick={checkServices} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
        Rafraichir
      </button>
    </main>
  )
}
