import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store } from './store';
import { queryClient } from './lib/queryClient';
import { ToastProvider } from './components/ui/Toast';
import Layout from './components/layout/Layout';
import RoleRoute from './components/RoleRoute';
import { useSocket, requestNotificationPermission } from './hooks/useSocket';
import LoginPage from './pages/LoginPage';
import DashboardPage, { DashboardRedirect } from './pages/DashboardPage';
import MyTasksPage from './pages/MyTasksPage';
import WorkerTaskDetailPage from './pages/WorkerTaskDetailPage';
import TicketsPage from './pages/TicketsPage';
import TicketDetailPage from './pages/TicketDetailPage';
import CreateTicketPage from './pages/CreateTicketPage';
import LeaderTaskReviewPage from './pages/LeaderTaskReviewPage';
import SettingsPage from './pages/SettingsPage';
import TeamDetailPage from './pages/TeamDetailPage';
import SchoolDetailPage from './pages/SchoolDetailPage';
import WorkerDetailPage from './pages/WorkerDetailPage';
import ReportsPage from './pages/ReportsPage';
import TeamLeadersPage from './pages/TeamLeadersPage';
import {
  RegionsPage,
  SchoolsPage,
  TeamsPage,
  WorkersPage,
  NotificationsPage,
  AuditPage,
  SLAPage,
  PreventivePage,
} from './pages/ResourcePages';
import CategoriesPage from './pages/CategoriesPage';
import InventoryPage from './pages/InventoryPage';
import MaterialRequestsPage from './pages/MaterialRequestsPage';
import { selectIsAuthenticated } from './store/authSlice';
import { useEffect } from 'react';
import './i18n';

function ProtectedRoute({ children }) {
  const isAuth = useSelector(selectIsAuthenticated);
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  useSocket();

  useEffect(() => {
    requestNotificationPermission();
    const darkMode = localStorage.getItem('darkMode') === 'true';
    document.documentElement.classList.toggle('dark', darkMode);
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<DashboardRedirect />} />
                <Route path="/dashboard/admin" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><DashboardPage forcedType="admin" /></RoleRoute>} />
                <Route path="/dashboard/school" element={<RoleRoute roles={['school_admin']}><DashboardPage forcedType="school" /></RoleRoute>} />
                <Route path="/dashboard/leader" element={<RoleRoute roles={['team_leader']}><DashboardPage forcedType="leader" /></RoleRoute>} />
                <Route path="/dashboard/worker" element={<RoleRoute roles={['worker']}><DashboardPage forcedType="worker" /></RoleRoute>} />
                <Route path="/dashboard/warehouse" element={<RoleRoute roles={['warehouse_keeper']}><DashboardPage forcedType="warehouse" /></RoleRoute>} />
                <Route path="/my-tasks" element={<RoleRoute roles={['worker']}><MyTasksPage /></RoleRoute>} />
                <Route path="/my-tasks/:taskId" element={<RoleRoute roles={['worker']}><WorkerTaskDetailPage /></RoleRoute>} />
                <Route path="/tickets" element={<TicketsPage />} />
                <Route path="/tickets/new" element={<RoleRoute roles={['school_admin']}><CreateTicketPage /></RoleRoute>} />
                <Route path="/tickets/:id" element={<TicketDetailPage />} />
                <Route path="/leader/tasks/:taskId" element={<RoleRoute roles={['team_leader', 'super_admin', 'maintenance_manager']}><LeaderTaskReviewPage /></RoleRoute>} />
                <Route path="/settings" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><SettingsPage /></RoleRoute>} />
                <Route path="/regions" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><RegionsPage /></RoleRoute>} />
                <Route path="/schools" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><SchoolsPage /></RoleRoute>} />
                <Route path="/teams" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><TeamsPage /></RoleRoute>} />
                <Route path="/team-leaders" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><TeamLeadersPage /></RoleRoute>} />
                <Route path="/schools/:id" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><SchoolDetailPage /></RoleRoute>} />
                <Route path="/teams/:id" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><TeamDetailPage /></RoleRoute>} />
                <Route path="/workers" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><WorkersPage /></RoleRoute>} />
                <Route path="/workers/:id" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}><WorkerDetailPage /></RoleRoute>} />
                <Route path="/categories" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><CategoriesPage /></RoleRoute>} />
                <Route path="/inventory" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'warehouse_keeper']}><InventoryPage /></RoleRoute>} />
                <Route path="/material-requests" element={<RoleRoute roles={['super_admin', 'maintenance_manager', 'warehouse_keeper', 'worker', 'team_leader']}><MaterialRequestsPage /></RoleRoute>} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/audit" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><AuditPage /></RoleRoute>} />
                <Route path="/sla" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><SLAPage /></RoleRoute>} />
                <Route path="/preventive" element={<RoleRoute roles={['super_admin', 'maintenance_manager']}><PreventivePage /></RoleRoute>} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </QueryClientProvider>
    </Provider>
  );
}
