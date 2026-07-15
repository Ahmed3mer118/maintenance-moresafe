import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, MapPin, Filter } from 'lucide-react';
import { useMyTasks } from '../hooks/useApi';
import StatusBadge from '../components/ui/StatusBadge';
import { SkeletonCard } from '../components/ui/Card';
import { formatDate } from '../lib/utils';
import { cn } from '../lib/utils';

const STATUS_TABS = [
  { key: '', labelKey: 'myTasks.tabs.all' },
  { key: 'assigned', labelKey: 'myTasks.tabs.assigned' },
  { key: 'accepted', labelKey: 'myTasks.tabs.accepted' },
  { key: 'in_progress', labelKey: 'myTasks.tabs.in_progress' },
  { key: 'waiting_materials', labelKey: 'myTasks.tabs.waiting_materials' },
  { key: 'completed', labelKey: 'myTasks.tabs.completed' },
  { key: 'approved', labelKey: 'myTasks.tabs.approved' },
];

export default function MyTasksPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [status, setStatus] = useState('');
  const { data: tasks = [], isLoading } = useMyTasks(status ? { status } : {});

  return (
    <div className="page-container space-y-4 pb-24">
      <div>
        <h1 className="text-2xl font-bold">{t('myTasks.title')}</h1>
        <p className="text-sm text-gray-500">{t('myTasks.subtitle')}</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatus(tab.key)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors',
              status === tab.key
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            )}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed p-12 text-center dark:border-gray-700">
          <Filter className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="font-medium text-gray-500">{t('myTasks.empty')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task._id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/my-tasks/${task._id}`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/my-tasks/${task._id}`);
                }
              }}
              className="w-full cursor-pointer rounded-xl border bg-white p-4 text-start shadow-card transition-shadow hover:shadow-elevated dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-brand-600">
                      {task.ticket?.ticketNumber}
                    </span>
                    <StatusBadge status={task.status} />
                  </div>
                  <h3 className="mt-1 font-semibold leading-snug">{task.ticket?.title}</h3>
                  <p className="mt-0.5 text-xs text-gray-500">{task.specialty?.name}</p>
                  {task.ticket?.school && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3" />
                      {task.ticket.school.name}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-gray-400">{formatDate(task.updatedAt)}</p>
                </div>
                <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
