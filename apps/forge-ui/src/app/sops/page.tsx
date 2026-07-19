import { Sidebar } from "@/components/Sidebar"

async function getSOPs() {
  try {
    const res = await fetch("/api/v1/sops", { cache: "no-store" })
    return res.json()
  } catch { return { data: [], count: 0 } }
}

export default async function SOPsPage() {
  const { data: sops = [], count = 0 } = await getSOPs()

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">SOPs ({count})</h1>
        {sops.length === 0 ? (
          <div className="bg-qod-card border border-gray-800 rounded-xl p-12 text-center">
            <p className="text-gray-400">Aucune SOP</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sops.map((sop: any) => (
              <div key={sop.id} className="bg-qod-card border border-gray-800 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{sop.name}</h3>
                    <p className="text-gray-400 text-sm">{sop.description}</p>
                  </div>
                  <span className="text-gray-500 text-sm">v{sop.version}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
