import ConversationsList from './components/ConversationsList'
import StatsOverview from './components/StatsOverview'

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Monitor and manage customer conversations</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ConversationsList />
        </div>
        <div>
          <StatsOverview />
        </div>
      </div>
    </div>
  )
}