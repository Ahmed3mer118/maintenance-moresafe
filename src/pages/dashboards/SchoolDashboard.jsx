import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ticket, CheckCircle, Star, Plus, Calendar } from 'lucide-react';
import Card, { StatCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { formatDate } from '../../lib/utils';
import { pickKpis, formatStatValue } from '../../lib/dashboardData';
import { usePermissions } from '../../hooks/usePermissions';

export default function SchoolDashboard({ data }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { canCreateTicket } = usePermissions();
  const kpis = pickKpis(data || {});
  const { recentTickets = [], pendingConfirmation = [] } = data || {};

  const activeTickets = recentTickets.filter((ticket) => !['closed', 'cancelled'].includes(ticket.status));
  const scheduledTickets = recentTickets.filter((ticket) => ticket.scheduledVisit);

  return (
    <div className="page-container space-y-6 pb-8">
      <div>
        <h1 className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">{t('nav.dashboardSchool')}</h1>
        <p className="text-sm text-muted">{t('school.subtitle')}</p>
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <StatCard label={t('school.openTickets')} value={kpis.openTickets} icon={Ticket} color="orange" />
        <StatCard label={t('school.closedTickets')} value={kpis.closedTickets} icon={CheckCircle} color="green" />
        <StatCard label={t('school.averageRating')} value={formatStatValue(kpis.averageRating, { decimals: 1 })} icon={Star} color="brand" />
      </div>

      {canCreateTicket && (
        <Card title={t('school.submitReport')}>
          <p className="mb-4 text-sm text-muted">{t('school.trackMaintenance')}</p>
          <Button className="w-full sm:w-auto" onClick={() => navigate('/tickets/new')}>
            <Plus className="h-4 w-4" /> {t('tickets.new')}
          </Button>
        </Card>
      )}

      <Card title={t('school.trackMaintenance')}>
        {activeTickets.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">{t('tickets.noTickets')}</p>
        ) : (
          <div className="space-y-2">
            {activeTickets.map((ticket) => (
              <button
                key={ticket._id}
                type="button"
                onClick={() => navigate(`/tickets/${ticket._id}`)}
                className="flex w-full items-center justify-between rounded-lg border border-[#e3e9f2] p-3 text-start transition-colors hover:bg-brand-50/40 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <div>
                  <span className="font-mono text-xs text-brand-600">{ticket.ticketNumber}</span>
                  <p className="font-medium">{ticket.title}</p>
                  <p className="text-xs text-muted">
                    {ticket.category?.name} • {formatDate(ticket.createdAt)}
                    {ticket.scheduledVisit && ` • ${t('school.visitLabel')}: ${formatDate(ticket.scheduledVisit)}`}
                  </p>
                </div>
                <StatusBadge status={ticket.status} />
              </button>
            ))}
          </div>
        )}
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/tickets')}>
          {t('nav.tickets')}
        </Button>
      </Card>

      <Card title={t('school.appointments')}>
        <div className="space-y-2">
          {scheduledTickets.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">{t('school.noVisits')}</p>
          ) : (
            scheduledTickets.map((ticket) => (
              <div key={ticket._id} className="flex items-center gap-3 rounded-lg bg-[#fafbfd] p-3 dark:bg-gray-800">
                <Calendar className="h-5 w-5 text-brand-500" />
                <div>
                  <p className="font-medium">{ticket.title}</p>
                  <p className="text-xs text-muted">{formatDate(ticket.scheduledVisit)}</p>
                </div>
                <StatusBadge status={ticket.status} className="ms-auto" />
              </div>
            ))
          )}
        </div>
      </Card>

      {pendingConfirmation.length > 0 && (
        <Card title={t('school.awaitingConfirmation')}>
          <div className="space-y-2">
            {pendingConfirmation.map((ticket) => (
              <div key={ticket._id} className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3 dark:border-green-900 dark:bg-green-900/20">
                <div>
                  <p className="font-mono text-xs text-brand-600">{ticket.ticketNumber}</p>
                  <p className="font-medium">{ticket.title}</p>
                </div>
                <Button size="sm" onClick={() => navigate(`/tickets/${ticket._id}`)}>
                  {t('common.confirm')}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
