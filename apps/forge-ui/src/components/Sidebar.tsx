"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/projects", label: "Projets", icon: "📁" },
  { href: "/skills", label: "Skills", icon: "⚡" },
  { href: "/sops", label: "SOPs", icon: "📋" },
  { href: "/agents", label: "Agents", icon: "🤖" },
];

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-qod-card border-r border-gray-800 min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-qod-accent">⚡ Qodstaks</h1>
        <p className="text-xs text-gray-500 mt-1">Forge v0.1.0</p>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              pathname === item.href
                ? "bg-qod-accent/20 text-qod-accent"
                : "text-gray-400 hover:text-white hover:bg-gray-800"
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
        <div className="mt-6">
          <Link
            href="/uiux"
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              pathname === "/uiux"
                ? "bg-blue-700/20 text-blue-500"
                : "text-blue-400 hover:text-white hover:bg-blue-800"
            }`}
          >
            <span>🎨</span>
            <span>Espace UI/UX</span>
          </Link>
        </div>
      </nav>
    </aside>
  )
}
