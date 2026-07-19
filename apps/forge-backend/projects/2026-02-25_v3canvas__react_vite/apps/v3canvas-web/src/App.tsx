import { BrowserRouter } from 'react-router-dom'
import { CanvasProvider } from '@enduser/contexts/CanvasContext'
import { EventBusProvider } from '@transmission/event-bus/EventBusContext'
import { NotificationProvider } from '@transmission/notification-service/NotificationContext'
import { AppRoutes } from './routes'
import './styles/globals.css'

export default function App() {
  return (
    <BrowserRouter>
      <EventBusProvider>
        <NotificationProvider>
          <CanvasProvider>
            <AppRoutes />
          </CanvasProvider>
        </NotificationProvider>
      </EventBusProvider>
    </BrowserRouter>
  )
}