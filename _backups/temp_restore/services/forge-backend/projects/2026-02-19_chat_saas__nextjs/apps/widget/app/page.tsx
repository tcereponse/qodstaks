import { WidgetProvider } from '@chat-saas/ui'
import ChatWidget from './components/ChatWidget'

export default function Home() {
  return (
    <WidgetProvider>
      <main className="min-h-screen p-8">
        <h1 className="text-3xl font-bold mb-8">Chat Widget Demo</h1>
        <ChatWidget />
      </main>
    </WidgetProvider>
  )
}