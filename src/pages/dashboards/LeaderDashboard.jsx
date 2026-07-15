import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Ticket,
  Clock,
  AlertTriangle,
  Eye,
  CheckCircle,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import Card, { StatCard, SkeletonCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import { useTaskAction } from '../../hooks/useApi';
import { useToast } from '../../components/ui/Toast';
import { formatDate, resolveImageUrl } from '../../lib/utils';
import { pickKpis } from '../../lib/dashboardData';

function ReviewTaskCard({ task, onDone }) {
  const { t } = useTranslation();
  const taskAction = useTaskAction();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const review = async (action) => {
    try {
      await taskAction.mutateAsync({ taskId: task._id, action: 'review', body: { action, note: '' } });
      addToast(t('common.success'), 'success');
      onDone?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Review failed', 'error');
    }
  };

  const allImages = [
    ...(task.beforeImages || []),
    ...(task.duringImages || []),
    ...(task.afterImages || []),
  ];

  return (
    <div className="rounded-lg border p-3 dark:border-gray-700">
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-medium">{task.ticket?.ticketNumber} — {task.ticket?.title}</p>
            <p className="text-sm text-gray-500">
              <button
                type="button"
                className="font-medium text-brand-600 hover:underline"
                onClick={() => navigate(`/leader/tasks/${task._id}`)}
              >
                {task.worker?.user?.firstName} {task.worker?.user?.lastName}
              </button>
              {' '}• {task.specialty?.name}
            </p>
            {(task.startedAt || task.completedAt) && (
              <p className="text-xs text-gray-400">
                {task.startedAt && <>Start: {formatDate(task.startedAt)}</>}
                {task.startedAt && task.completedAt && ' • '}
                {task.completedAt && <>End: {formatDate(task.completedAt)}</>}
              </p>
            )}
            {task.notes && <p className="mt-1 text-sm">{task.notes}</p>}
            {task.workingHours > 0 && <p className="text-xs text-gray-400">Hours: {task.workingHours}</p>}
          </div>
          <div className="flex flex-wrap gap-1">
            <IconButton icon={Eye} label={t('leader.viewWorker')} variant="primary" onClick={() => navigate(`/leader/tasks/${task._id}`)} />
            <IconButton icon={CheckCircle} label={t('leader.approve')} variant="primary" onClick={() => review('approve')} />
            <IconButton icon={RotateCcw} label={t('leader.rework')} onClick={() => review('rework')} />
            <IconButton icon={XCircle} label={t('leader.reject')} variant="danger" onClick={() => review('reject')} />
          </div>
        </div>
        {allImages.length > 0 && (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {allImages.slice(0, 6).map((img, i) => (
              <img key={img._id || i} src={resolveImageUrl(img.url)} alt="" className="aspect-square rounded-lg object-cover" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LeaderDashboard({ data, isLoading, refetch }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  if (isLoading) {
    return (
      <div className="page-container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const {
    teams = [],
    team,
    activeTickets = [],
    pendingReviewTasks = [],
    teamWorkers = [],
    slaAlertTickets = [],
  } = data || {};
  const kpis = pickKpis(data || {});

  const teamLabels = teams.length
    ? teams.map((t) => `${t.name} (${t.code})`).join(' • ')
    : team
      ? `${team.name} (${team.code})`
      : null;

  return (
    <div className="page-container space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.dashboardLeader')}</h1>
        {teamLabels && (
          <p className="text-sm text-gray-500">
            {teams.length > 1 ? `${t('leader.teamsLabel')}: ` : ''}{teamLabels}
          </p>
        )}
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('leader.activeTickets')} value={kpis.assignedTickets} icon={Ticket} color="brand" />
        <StatCard label={t('leader.pendingReviews')} value={kpis.pendingReviews} icon={Clock} color="purple" />
        <StatCard label={t('leader.waitingMaterials')} value={kpis.waitingMaterials} icon={AlertTriangle} color="orange" />
        <StatCard label={t('leader.slaAlerts')} value={kpis.slaAlerts} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Active Tickets */}
        <div className="lg:col-span-2 space-y-4">
          <Card
            title={t('leader.activeTickets')}
            action={
              <Button variant="secondary" size="sm" onClick={() => navigate('/tickets')}>
                {t('leader.viewAll')}
              </Button>
            }
          >
            {activeTickets.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">{t('leader.noActiveTickets')}</p>
            ) : (
              <div className="space-y-2">
                {activeTickets.map((ticket) => (
                  <div
                    key={ticket._id}
                    className="flex items-center justify-between gap-2 rounded-lg border p-3 dark:border-gray-700"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-brand-600">{ticket.ticketNumber}</span>
                        <StatusBadge status={ticket.status} />
                        <span className="badge bg-gray-100 capitalize dark:bg-gray-800">{ticket.priority}</span>
                      </div>
                      <p className="mt-1 truncate font-medium">{ticket.title}</p>
                      <p className="text-xs text-gray-500">
                        {ticket.school?.name} • {formatDate(ticket.createdAt)}
                      </p>
                    </div>
                    <IconButton
                      icon={Eye}
                      label={t('leader.viewTicket')}
                      variant="primary"
                      onClick={() => navigate(`/tickets/${ticket._id}`)}
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Pending Reviews */}
          <Card title={t('leader.pendingReviews')}>
            {pendingReviewTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">{t('leader.noReviews')}</p>
            ) : (
              <div className="space-y-3">
                {pendingReviewTasks.map((task) => (
                  <ReviewTaskCard key={task._id} task={task} onDone={refetch} />
                ))}
              </div>
            )}
          </Card>        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* SLA Alerts */}
          <Card title={t('leader.slaAlerts')}>
            {slaAlertTickets.length === 0 ? (
              <p className="py-4 text-center text-sm text-green-600">{t('leader.slaOk')}</p>
            ) : (
              <div className="space-y-2">
                {slaAlertTickets.map((tkt) => (
                  <div
                    key={tkt._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/tickets/${tkt._id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/tickets/${tkt._id}`);
                      }
                    }}
                    className="w-full cursor-pointer rounded-lg border border-red-200 bg-red-50 p-3 text-start dark:border-red-900 dark:bg-red-900/20"
                  >
                    <p className="font-mono text-xs text-red-600">{tkt.ticketNumber}</p>
                    <p className="text-sm font-medium">{tkt.title}</p>
                    <p className="text-xs text-red-500">{formatDate(tkt.slaDeadline)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title={t('leader.teamWorkers')}>
            {teamWorkers.length === 0 ? (
              <p className="py-4 text-center text-sm text-gray-500">{t('leader.noWorkers')}</p>
            ) : (
              <div className="space-y-2">
                {teamWorkers.map((w) => (
                  <div
                    key={w._id}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {w.user?.firstName} {w.user?.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{w.specialty?.name}</p>
                    </div>
                    <span
                      className={`badge ${w.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                    >
                      {w.isAvailable ? t('leader.available') : t('leader.busy')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
