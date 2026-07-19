import { Sidebar } from "@/components/Sidebar"

async function getProjects() {
  try {
    const res = await fetch("/api/v1/projects", { cache: "no-store" })
    return res.json()
  } catch { return { data: [], count: 0 } }
}

export default async function ProjectsPage() {
  const { data: projects = [], count = 0 } = await getProjects()

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Projets ({count})</h1>
          <button className="bg-qod-accent text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">+ Nouveau Projet</button>
        </div>
        {projects.length === 0 ? (
          <div className="bg-qod-card border border-gray-800 rounded-xl p-12 text-center">
            <p className="text-gray-400 text-lg">Aucun projet pour le moment</p>
            <p className="text-gray-500 mt-2">Creez votre premier projet ou connectez Supabase</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project: any) => (
              <div key={project.id} className="bg-qod-card border border-gray-800 rounded-xl p-6 hover:border-qod-accent transition">
                <h3 className="text-lg font-bold mb-2">{project.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{project.description || "Pas de description"}</p>
                <div className="flex items-center gap-2">
                  <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">{project.type}</span>
                  <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">{project.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
