import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { store } from './store';
import { queryClient } from './lib/queryClient';
import { ToastProvider } from './components/ui/Toast';
import RouteSuspense from './components/ui/RouteSuspense';
import Layout from './components/layout/Layout';
import RoleRoute from './components/RoleRoute';
import { useSocket, requestNotificationPermission } from './hooks/useSocket';
import {
  LoginPage,
  DashboardPage,
  DashboardRedirect,
  MyTasksPage,
  WorkerTaskDetailPage,
  TicketsPage,
  TicketDetailPage,
  CreateTicketPage,
  LeaderTaskReviewPage,
  SettingsPage,
  TeamDetailPage,
  SchoolDetailPage,
  WorkerDetailPage,
  ReportsPage,
  TeamLeadersPage,
  RegionsPage,
  SchoolsPage,
  TeamsPage,
  WorkersPage,
  NotificationsPage,
  AuditPage,
  SLAPage,
  PreventivePage,
  CategoriesPage,
  InventoryPage,
  MaterialRequestsPage,
} from './routes/lazyPages';
import { selectIsAuthenticated, setUnreadCount } from './store/authSlice';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNotifications } from './hooks/useApi';
import './i18n';

function useNotificationBadge() {
  const dispatch = useDispatch();
  const isAuth = useSelector(selectIsAuthenticated);
  const { data } = useNotifications({}, { enabled: isAuth });

  useEffect(() => {
    if (typeof data?.unread === 'number') {
      dispatch(setUnreadCount(data.unread));
    }
  }, [data?.unread, dispatch]);
}

function ProtectedRoute({ children }) {
  const isAuth = useSelector(selectIsAuthenticated);
  if (!isAuth) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  useSocket();
  useNotificationBadge();

  useEffect(() => {
    requestNotificationPermission();
    const darkMode = localStorage.getItem('darkMode') === 'true';
    document.documentElement.classList.toggle('dark', darkMode);
  }, []);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <RouteSuspense label="Loading…">
            <LoginPage />
          </RouteSuspense>
        }
      />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route
                  path="/"
                  element={
                    <RouteSuspense>
                      <DashboardRedirect />
                    </RouteSuspense>
                  }
                />
                <Route
                  path="/dashboard/admin"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <DashboardPage forcedType="admin" />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/dashboard/school"
                  element={
                    <RoleRoute roles={['school_admin']}>
                      <RouteSuspense>
                        <DashboardPage forcedType="school" />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/dashboard/leader"
                  element={
                    <RoleRoute roles={['team_leader']}>
                      <RouteSuspense>
                        <DashboardPage forcedType="leader" />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/dashboard/worker"
                  element={
                    <RoleRoute roles={['worker']}>
                      <RouteSuspense>
                        <DashboardPage forcedType="worker" />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/dashboard/warehouse"
                  element={
                    <RoleRoute roles={['warehouse_keeper']}>
                      <RouteSuspense>
                        <DashboardPage forcedType="warehouse" />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/my-tasks"
                  element={
                    <RoleRoute roles={['worker']}>
                      <RouteSuspense>
                        <MyTasksPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/my-tasks/:taskId"
                  element={
                    <RoleRoute roles={['worker']}>
                      <RouteSuspense>
                        <WorkerTaskDetailPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/tickets"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader', 'school_admin', 'warehouse_keeper']}>
                      <RouteSuspense>
                        <TicketsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/tickets/new"
                  element={
                    <RoleRoute roles={['school_admin']}>
                      <RouteSuspense>
                        <CreateTicketPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/tickets/:id"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader', 'school_admin', 'warehouse_keeper']}>
                      <RouteSuspense>
                        <TicketDetailPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/leader/tasks/:taskId"
                  element={
                    <RoleRoute roles={['team_leader', 'super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <LeaderTaskReviewPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <SettingsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/regions"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <RegionsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/schools"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <SchoolsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/teams"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <TeamsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/team-leaders"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <TeamLeadersPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/schools/:id"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <SchoolDetailPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/teams/:id"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <TeamDetailPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/workers"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <WorkersPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/workers/:id"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader']}>
                      <RouteSuspense>
                        <WorkerDetailPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/categories"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <CategoriesPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'warehouse_keeper']}>
                      <RouteSuspense>
                        <InventoryPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/material-requests"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'warehouse_keeper', 'worker', 'team_leader']}>
                      <RouteSuspense>
                        <MaterialRequestsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager', 'team_leader', 'school_admin']}>
                      <RouteSuspense>
                        <ReportsPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <RouteSuspense>
                      <NotificationsPage />
                    </RouteSuspense>
                  }
                />
                <Route
                  path="/audit"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <AuditPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/sla"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <SLAPage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
                <Route
                  path="/preventive"
                  element={
                    <RoleRoute roles={['super_admin', 'maintenance_manager']}>
                      <RouteSuspense>
                        <PreventivePage />
                      </RouteSuspense>
                    </RoleRoute>
                  }
                />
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
