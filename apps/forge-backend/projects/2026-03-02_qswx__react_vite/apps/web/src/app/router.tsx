import { createBrowserRouter } from 'react-router-dom'
import App from '../App.tsx'
import HomePage from '../pages/HomePage'
import DashboardPage from '../pages/DashboardPage'
import NotFound from '../pages/NotFound'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
])