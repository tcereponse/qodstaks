import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Qodstaks Forge",
  description: "Plateforme IA de developpement logiciel",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="dark">
      <body className="bg-qod-dark text-gray-100 min-h-screen">{children}</body>
    </html>
  )
}
