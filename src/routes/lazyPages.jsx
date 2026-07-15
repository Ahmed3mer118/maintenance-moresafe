import { lazy } from 'react';

export const LoginPage = lazy(() => import('../pages/LoginPage'));
export const DashboardPage = lazy(() => import('../pages/DashboardPage'));
export const DashboardRedirect = lazy(() =>
  import('../pages/DashboardPage').then((m) => ({ default: m.DashboardRedirect }))
);
export const MyTasksPage = lazy(() => import('../pages/MyTasksPage'));
export const WorkerTaskDetailPage = lazy(() => import('../pages/WorkerTaskDetailPage'));
export const TicketsPage = lazy(() => import('../pages/TicketsPage'));
export const TicketDetailPage = lazy(() => import('../pages/TicketDetailPage'));
export const CreateTicketPage = lazy(() => import('../pages/CreateTicketPage'));
export const LeaderTaskReviewPage = lazy(() => import('../pages/LeaderTaskReviewPage'));
export const SettingsPage = lazy(() => import('../pages/SettingsPage'));
export const TeamDetailPage = lazy(() => import('../pages/TeamDetailPage'));
export const SchoolDetailPage = lazy(() => import('../pages/SchoolDetailPage'));
export const WorkerDetailPage = lazy(() => import('../pages/WorkerDetailPage'));
export const ReportsPage = lazy(() => import('../pages/ReportsPage'));
export const TeamLeadersPage = lazy(() => import('../pages/TeamLeadersPage'));
export const CategoriesPage = lazy(() => import('../pages/CategoriesPage'));
export const InventoryPage = lazy(() => import('../pages/InventoryPage'));
export const MaterialRequestsPage = lazy(() => import('../pages/MaterialRequestsPage'));

export const RegionsPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.RegionsPage }))
);
export const SchoolsPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.SchoolsPage }))
);
export const TeamsPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.TeamsPage }))
);
export const WorkersPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.WorkersPage }))
);
export const NotificationsPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.NotificationsPage }))
);
export const AuditPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.AuditPage }))
);
export const SLAPage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.SLAPage }))
);
export const PreventivePage = lazy(() =>
  import('../pages/ResourcePages').then((m) => ({ default: m.PreventivePage }))
);
