import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import api from '../lib/api';
import Card, { StatCard } from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDate } from '../lib/utils';
import { CheckCircle, Clock, Star } from 'lucide-react';
import { useLeaderTeams } from '../hooks/useApi';
import { usePermissions } from '../hooks/usePermissions';
import { workerBelongsToLeaderTeams } from '../lib/permissions';

export default function WorkerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isTeamLeader } = usePermissions();
  const { teamIds, leaderOnly } = useLeaderTeams();

  const { data, isLoading } = useQuery({
    queryKey: ['workerProfile', id],
    queryFn: async () => {
      const { data: res } = await api.get(`/workers/${id}`);
      return res.data;
    },
  });

  if (isLoading) return <div className="page-container"><div className="skeleton h-64" /></div>;
  if (!data?.worker) return <div className="page-container">Worker not found</div>;

  const { worker, recentTasks = [], stats = [] } = data;

  if (leaderOnly && isTeamLeader && !workerBelongsToLeaderTeams(worker, teamIds)) {
    return <Navigate to="/workers" replace />;
  }

  const approved = stats.find((s) => s._id === 'approved')?.count || 0;
  const completed = stats.find((s) => s._id === 'completed')?.count || 0;
  const totalHours = stats.reduce((sum, s) => sum + (s.totalHours || 0), 0);

  return (
    <div className="page-container space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">{worker.user?.firstName} {worker.user?.lastName}</h1>
          <p className="text-sm text-gray-500">{worker.employeeId} • {worker.specialty?.name} • {worker.team?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Rating" value={Number(worker.rating || 0).toFixed(1)} icon={Star} color="brand" />
        <StatCard label="Approved" value={approved} icon={CheckCircle} color="green" />
        <StatCard label="Completed" value={completed} icon={CheckCircle} color="purple" />
        <StatCard label="Total Hours" value={totalHours.toFixed(1)} icon={Clock} />
      </div>

      <Card title="Worker Info">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-gray-500">Email</dt><dd>{worker.user?.email}</dd></div>
          <div><dt className="text-gray-500">Phone</dt><dd>{worker.user?.phone || '-'}</dd></div>
          <div><dt className="text-gray-500">Status</dt><dd>{worker.isActive ? t('common.active') : t('common.inactive')}</dd></div>
          <div><dt className="text-gray-500">Available</dt><dd>{worker.isAvailable ? 'Yes' : 'No'}</dd></div>
          <div><dt className="text-gray-500">Tasks Done</dt><dd>{worker.totalTasksCompleted || 0}</dd></div>
        </dl>
      </Card>

      <Card title="Recent Tasks">
        <div className="space-y-2">
          {recentTasks.map((task) => (
            <div key={task._id} className="flex items-center justify-between rounded-lg border p-3 dark:border-gray-700">
              <div>
                <p className="font-mono text-xs text-brand-600">{task.ticket?.ticketNumber}</p>
                <p className="font-medium">{task.ticket?.title}</p>
                <p className="text-xs text-gray-500">{task.ticket?.school?.name} • {formatDate(task.updatedAt)}</p>
              </div>
              <StatusBadge status={task.status} />
            </div>
          ))}
          {recentTasks.length === 0 && <p className="py-4 text-center text-sm text-gray-500">{t('common.noData')}</p>}
        </div>
      </Card>
    </div>
  );
}
