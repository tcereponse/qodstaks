import { Sidebar } from "@/components/Sidebar"

async function getAgents() {
  try {
    const res = await fetch("http://localhost:3002/tiger/agents", { cache: "no-store" })
    return res.json()
  } catch { return { data: [], count: 0 } }
}

export default async function AgentsPage() {
  const { data: agents = [], count = 0 } = await getAgents()

  const statusColors: Record<string, string> = {
    idle: "text-green-400 bg-green-500/20",
    busy: "text-yellow-400 bg-yellow-500/20",
    offline: "text-gray-400 bg-gray-500/20",
    error: "text-red-400 bg-red-500/20",
  }

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">Agents ({count})</h1>
        {agents.length === 0 ? (
          <div className="bg-qod-card border border-gray-800 rounded-xl p-12 text-center">
            <p className="text-gray-400">Aucun agent connecte</p>
            <p className="text-gray-500 text-sm mt-2">Les agents s enregistrent automatiquement via le Tiger Server</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((agent: any) => (
              <div key={agent.id} className="bg-qod-card border border-gray-800 rounded-lg p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold">{agent.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded ${statusColors[agent.status] || statusColors.offline}`}>{agent.status}</span>
                </div>
                <p className="text-gray-400 text-sm">{agent.type}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
