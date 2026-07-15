import { Navigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useApi';
import { resolveDashboardPayload } from '../lib/dashboardData';
import AdminDashboard from './dashboards/AdminDashboard';
import LeaderDashboard from './dashboards/LeaderDashboard';
import WorkerDashboard from './dashboards/WorkerDashboard';
import SchoolDashboard from './dashboards/SchoolDashboard';
import WarehouseDashboard from './dashboards/WarehouseDashboard';
import { SkeletonCard } from '../components/ui/Card';

export default function DashboardPage({ forcedType }) {
  const { data, isLoading, refetch } = useDashboard();
  const type = forcedType || data?.type;

  if (isLoading) {
    return (
      <div className="page-container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const dashData = resolveDashboardPayload(data);

  if (type === 'admin') return <AdminDashboard data={dashData} isLoading={isLoading} />;
  if (type === 'leader') return <LeaderDashboard data={dashData} isLoading={isLoading} refetch={refetch} />;
  if (type === 'worker') return <WorkerDashboard data={dashData} isLoading={isLoading} refetch={refetch} />;
  if (type === 'school') return <SchoolDashboard data={dashData} />;
  if (type === 'warehouse') return <WarehouseDashboard data={dashData} />;

  return (
    <div className="page-container">
      <p className="text-gray-500">No dashboard configured for your role.</p>
    </div>
  );
}

export function DashboardRedirect() {
  const { data, isLoading } = useDashboard();
  if (isLoading) return null;

  const map = {
    admin: '/dashboard/admin',
    leader: '/dashboard/leader',
    worker: '/dashboard/worker',
    school: '/dashboard/school',
    warehouse: '/dashboard/warehouse',
  };
  return <Navigate to={map[data?.type] || '/dashboard/admin'} replace />;
}
