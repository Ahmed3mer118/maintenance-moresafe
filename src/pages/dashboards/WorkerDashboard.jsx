import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Clock, CheckCircle, AlertTriangle, Package, Play, Camera,
  ChevronRight, MapPin, Wrench, Star,
} from 'lucide-react';
import Card, { StatCard, SkeletonCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { useTaskAction } from '../../hooks/useApi';
import { useToast } from '../../components/ui/Toast';
import { formatDate, cn } from '../../lib/utils';
import { pickKpis } from '../../lib/dashboardData';

const PRIORITY_STYLE = {
  critical: 'border-s-red-500 bg-red-50/50 dark:bg-red-900/10',
  high: 'border-s-orange-500 bg-orange-50/30 dark:bg-orange-900/10',
  medium: 'border-s-yellow-400',
  low: 'border-s-gray-300',
};

const STATUS_SECTION = {
  assigned: { label: 'Assigned / مُسند', color: 'text-blue-600' },
  accepted: { label: 'Ready / جاهز', color: 'text-indigo-600' },
  in_progress: { label: 'In Progress / جاري', color: 'text-amber-600' },
  waiting_materials: { label: 'Materials / مواد', color: 'text-orange-600' },
  under_review: { label: 'Under Review / مراجعة', color: 'text-purple-600' },
  approved: { label: 'Approved / موافق', color: 'text-green-600' },
};

function TaskCard({ task }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const taskAction = useTaskAction();
  const { addToast } = useToast();
  const ticket = task.ticket;
  const priority = ticket?.priority || 'medium';

  const handleStart = async (e) => {
    e.stopPropagation();
    try {
      await taskAction.mutateAsync({ taskId: task._id, action: 'start' });
      addToast(t('common.success'), 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <div
      className={cn(
        'w-full rounded-xl border border-s-4 bg-white text-start shadow-card transition-all hover:shadow-elevated dark:border-gray-800 dark:bg-gray-900',
        PRIORITY_STYLE[priority] || PRIORITY_STYLE.medium
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/my-tasks/${task._id}`)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate(`/my-tasks/${task._id}`);
          }
        }}
        className="cursor-pointer p-4 pb-0"
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-brand-100 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
                {ticket?.ticketNumber}
              </span>
              <StatusBadge status={task.status} />
              {ticket?.priority && (
                <span className="badge capitalize bg-gray-100 text-gray-600 dark:bg-gray-800">{ticket.priority}</span>
              )}
            </div>
            <h3 className="mt-2 text-base font-bold leading-snug">{ticket?.title}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              {task.specialty?.name}
            </p>
            {ticket?.school && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {ticket.school.name}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-400">{formatDate(task.updatedAt)}</p>
          </div>
          <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-gray-300" />
        </div>

        {task.status === 'approved' && (
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
            <Star className="h-4 w-4" /> {t('worker.approved')}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 p-4 pt-3">
        {['assigned', 'accepted'].includes(task.status) && (
          <Button size="sm" className="flex-1" onClick={handleStart}>
            <Play className="h-4 w-4" /> {t('worker.startWork')}
          </Button>
        )}
        {['in_progress', 'needs_rework'].includes(task.status) && (
          <Button size="sm" className="flex-1" onClick={() => navigate(`/my-tasks/${task._id}`)}>
            <Camera className="h-4 w-4" /> {t('worker.workPhotos')}
          </Button>
        )}
        {!['assigned', 'accepted'].includes(task.status) && (
          <Button size="sm" variant="secondary" className="flex-1" onClick={() => navigate(`/my-tasks/${task._id}`)}>
            {t('common.view')}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function WorkerDashboard({ data, isLoading }) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="page-container space-y-3">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const { tasks = {}, materialRequests = [] } = data || {};
  const kpis = pickKpis(data || {});
  const activeTasks = [
    ...(tasks.assigned || []),
    ...(tasks.accepted || []),
    ...(tasks.inProgress || []),
    ...(tasks.waitingMaterials || []),
  ];
  const reviewTasks = [...(tasks.underReview || []), ...(tasks.completed || [])];
  const approvedTasks = tasks.approved || [];

  return (
    <div className="page-container space-y-5 pb-24">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.dashboardWorker')}</h1>
        <p className="text-sm text-gray-500">{activeTasks.length} {t('worker.activeTasks').toLowerCase()} • {approvedTasks.length} {t('worker.approvedSection').toLowerCase()}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label={t('worker.today')} value={kpis.todayTasks} icon={Clock} />
        <StatCard label={t('worker.pending')} value={kpis.pendingTasks} icon={AlertTriangle} color="orange" />
        <StatCard label={t('worker.completed')} value={kpis.completedTasks} icon={CheckCircle} color="green" />
        <StatCard label={t('worker.materialsKpi')} value={kpis.materialRequests} icon={Package} color="purple" />
      </div>

      <Button className="w-full" variant="secondary" onClick={() => navigate('/my-tasks')}>
        {t('nav.myTasks')} — {t('worker.viewAll')}
      </Button>

      {activeTasks.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-600">{t('worker.activeTasks')}</h2>
          {activeTasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </section>
      )}

      {reviewTasks.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-purple-600">{t('worker.underReviewSection')}</h2>
          {reviewTasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </section>
      )}

      {approvedTasks.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-green-600">{t('worker.approvedSection')}</h2>
          {approvedTasks.map((task) => <TaskCard key={task._id} task={task} />)}
        </section>
      )}

      {activeTasks.length === 0 && reviewTasks.length === 0 && approvedTasks.length === 0 && (
        <Card>
          <div className="py-8 text-center">
            <CheckCircle className="mx-auto mb-3 h-12 w-12 text-green-500" />
            <p className="font-medium">{t('worker.allCaughtUp')}</p>
          </div>
        </Card>
      )}

      {materialRequests.length > 0 && (
        <Card title={t('worker.materialRequests')}>
          <div className="space-y-2">
            {materialRequests.map((req) => (
              <div key={req._id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                <div>
                  <p className="text-sm font-medium">{req.ticket?.ticketNumber}</p>
                  <p className="text-xs text-gray-500">{formatDate(req.createdAt)}</p>
                </div>
                <StatusBadge status={req.status} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

