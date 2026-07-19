import { Sidebar } from "@/components/Sidebar"

async function getSkills() {
  try {
    const res = await fetch("/api/v1/skills", { cache: "no-store" })
    return res.json()
  } catch { return { data: [], count: 0 } }
}

export default async function SkillsPage() {
  const { data: skills = [], count = 0 } = await getSkills()

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">Skills ({count})</h1>
        {skills.length === 0 ? (
          <div className="bg-qod-card border border-gray-800 rounded-xl p-12 text-center">
            <p className="text-gray-400">Aucun skill. Executez les seeds pour en ajouter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills.map((skill: any) => (
              <div key={skill.id} className="bg-qod-card border border-gray-800 rounded-lg p-4">
                <h3 className="font-bold">{skill.name}</h3>
                <p className="text-gray-400 text-sm">{skill.category} — {skill.level}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
