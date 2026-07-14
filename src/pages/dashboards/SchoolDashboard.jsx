import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ticket, CheckCircle, Star, Plus, Calendar, Wrench } from 'lucide-react';
import Card, { StatCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { formatDate } from '../../lib/utils';

export default function SchoolDashboard({ data }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { openTickets, closedTickets, averageRating, recentTickets = [], pendingConfirmation = [] } = data || {};

  const activeTickets = recentTickets.filter((t) => !['closed', 'cancelled'].includes(t.status));

  return (
    <div className="page-container space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.dashboardSchool')}</h1>
        <p className="text-sm text-gray-500">Track maintenance for your school</p>
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <StatCard label="Open Tickets" value={openTickets} icon={Ticket} color="orange" />
        <StatCard label="Closed Tickets" value={closedTickets} icon={CheckCircle} color="green" />
        <StatCard label="Average Rating" value={Number(averageRating || 0).toFixed(1)} icon={Star} color="brand" />
      </div>

      {/* Submit Reports Section */}
      <Card title={t('school.submitReport')}>
        <p className="mb-4 text-sm text-gray-500">Report a maintenance issue at your school with photos and details.</p>
        <Link to="/tickets/new">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4" /> {t('tickets.new')}
          </Button>
        </Link>
      </Card>

      {/* Track Maintenance Section */}
      <Card title={t('school.trackMaintenance')}>
        {activeTickets.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">{t('tickets.noTickets')}</p>
        ) : (
          <div className="space-y-2">
            {activeTickets.map((ticket) => (
              <button
                key={ticket._id}
                type="button"
                onClick={() => navigate(`/tickets/${ticket._id}`)}
                className="flex w-full items-center justify-between rounded-lg border p-3 text-start transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <div>
                  <span className="font-mono text-xs text-brand-600">{ticket.ticketNumber}</span>
                  <p className="font-medium">{ticket.title}</p>
                  <p className="text-xs text-gray-500">
                    {ticket.category?.name} • {formatDate(ticket.createdAt)}
                    {ticket.scheduledVisit && ` • Visit: ${formatDate(ticket.scheduledVisit)}`}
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

      {/* Appointments */}
      <Card title={t('school.appointments')}>
        <div className="space-y-2">
          {recentTickets.filter((t) => t.scheduledVisit).length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-500">No scheduled visits</p>
          ) : (
            recentTickets
              .filter((t) => t.scheduledVisit)
              .map((t) => (
                <div key={t._id} className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <Calendar className="h-5 w-5 text-brand-500" />
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-gray-500">{formatDate(t.scheduledVisit)}</p>
                  </div>
                  <StatusBadge status={t.status} className="ml-auto" />
                </div>
              ))
          )}
        </div>
      </Card>

      {pendingConfirmation.length > 0 && (
        <Card title="Awaiting Confirmation">
          <div className="space-y-2">
            {pendingConfirmation.map((t) => (
              <div key={t._id} className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-900 dark:bg-green-900/20">
                <div>
                  <p className="font-mono text-xs text-brand-600">{t.ticketNumber}</p>
                  <p className="font-medium">{t.title}</p>
                </div>
                <Button size="sm" onClick={() => navigate(`/tickets/${t._id}`)}>
                  <Wrench className="h-4 w-4" /> Confirm
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
