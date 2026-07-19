import { Sidebar } from "@/components/Sidebar"

async function getStats() {
  try {
    const [projects, skills, sops, agents] = await Promise.all([
      fetch("/api/v1/projects", { cache: "no-store" }).then(r => r.json()).catch(() => ({ count: 0 })),
      fetch("/api/v1/skills", { cache: "no-store" }).then(r => r.json()).catch(() => ({ count: 0 })),
      fetch("/api/v1/sops", { cache: "no-store" }).then(r => r.json()).catch(() => ({ count: 0 })),
      fetch("http://localhost:3002/tiger/agents", { cache: "no-store" }).then(r => r.json()).catch(() => ({ count: 0 })),
    ])
    return { projects: projects.count || 0, skills: skills.count || 0, sops: sops.count || 0, agents: agents.count || 0 }
  } catch {
    return { projects: 0, skills: 0, sops: 0, agents: 0 }
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const cards = [
    { label: "Projets", value: stats.projects, icon: "📁", color: "text-blue-400" },
    { label: "Skills", value: stats.skills, icon: "⚡", color: "text-yellow-400" },
    { label: "SOPs", value: stats.sops, icon: "📋", color: "text-green-400" },
    { label: "Agents", value: stats.agents, icon: "🤖", color: "text-purple-400" },
  ]

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {cards.map((card) => (
            <div key={card.label} className="bg-qod-card border border-gray-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl">{card.icon}</span>
                <span className={`text-3xl font-bold ${card.color}`}>{card.value}</span>
              </div>
              <p className="text-gray-400">{card.label}</p>
            </div>
          ))}
        </div>
        <div className="bg-qod-card border border-gray-800 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">Bienvenue sur Qodstaks Forge</h2>
          <p className="text-gray-400">Plateforme IA de developpement logiciel. Gerez vos projets, skills, SOPs et agents depuis cette interface.</p>
        </div>
      </main>
    </div>
  )
}
