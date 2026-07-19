import { Routes, Route } from 'react-router-dom'
import { CanvasPage } from '@enduser/pages/CanvasPage'
import { AdminPage } from '@enduser/pages/AdminPage'
import { NotFoundPage } from '@enduser/pages/NotFoundPage'
import { Layout } from '@enduser/components/Layout'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<CanvasPage />} />
        <Route path="admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}