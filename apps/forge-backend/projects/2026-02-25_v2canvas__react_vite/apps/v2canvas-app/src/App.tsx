import { Routes, Route } from 'react-router-dom';
import { useMemo } from 'react';
import { CanvasProvider } from '@/gateway/providers/CanvasProvider';
import { NotificationProvider } from '@/gateway/providers/NotificationProvider';
import HomePage from '@/enduser/pages/HomePage';
import AdminPage from '@/enduser/pages/AdminPage';
import CanvasViewPage from '@/enduser/pages/CanvasViewPage';
import Layout from '@/enduser/components/Layout';

function App() {
  const routes = useMemo(() => [
    { path: '/', element: <HomePage /> },
    { path: '/admin', element: <AdminPage /> },
    { path: '/canvas/:id', element: <CanvasViewPage /> },
  ], []);

  return (
    <CanvasProvider>
      <NotificationProvider>
        <Layout>
          <Routes>
            {routes.map((route) => (
              <Route key={route.path} {...route} />
            ))}
          </Routes>
        </Layout>
      </NotificationProvider>
    </CanvasProvider>
  );
}

export default App;