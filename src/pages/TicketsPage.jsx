import { useState } from 'react';

import { useTranslation } from 'react-i18next';

import { useNavigate } from 'react-router-dom';

import { Plus, Search } from 'lucide-react';

import { useTickets } from '../hooks/useApi';

import { usePermissions } from '../hooks/usePermissions';

import Button from '../components/ui/Button';

import StatusBadge from '../components/ui/StatusBadge';

import { SkeletonCard } from '../components/ui/Card';

import { formatDate } from '../lib/utils';



const STATUS_OPTIONS = ['new', 'assigned', 'accepted', 'in_progress', 'waiting_materials', 'under_review', 'approved', 'closed'];



export default function TicketsPage() {

  const { t } = useTranslation();

  const navigate = useNavigate();

  const { canCreateTicket } = usePermissions();

  const [filters, setFilters] = useState({ page: 1, limit: 20, search: '', status: '' });

  const { data, isLoading } = useTickets(filters);

  const tickets = data?.data || [];

  const pagination = data?.pagination;



  return (

    <div className="page-container space-y-4">

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <h1 className="text-2xl font-bold">{t('tickets.title')}</h1>

        {canCreateTicket && (
        <Button onClick={() => navigate('/tickets/new')}>

          <Plus className="h-4 w-4" /> {t('tickets.new')}

        </Button>
        )}

      </div>



      <div className="flex flex-col gap-2 sm:flex-row">

        <div className="relative flex-1">

          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input

            className="input ps-10"

            placeholder={t('tickets.searchPlaceholder')}

            value={filters.search}

            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}

          />

        </div>

        <select

          className="input sm:w-48"

          value={filters.status}

          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}

        >

          <option value="">{t('tickets.allStatuses')}</option>

          {STATUS_OPTIONS.map((s) => (

            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>

          ))}

        </select>

      </div>



      {isLoading ? (

        <div className="space-y-3">{[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}</div>

      ) : (

        <div className="space-y-3">

          {tickets.map((ticket) => (

            <button

              key={ticket._id}

              type="button"

              onClick={() => navigate(`/tickets/${ticket._id}`)}

              className="card flex w-full flex-col gap-2 text-start transition-shadow hover:shadow-elevated sm:flex-row sm:items-center sm:justify-between"

            >

              <div className="flex-1 p-4">

                <div className="flex flex-wrap items-center gap-2">

                  <span className="font-mono text-sm text-brand-600">{ticket.ticketNumber}</span>

                  <StatusBadge status={ticket.status} />

                </div>

                <h3 className="mt-1 font-semibold">{ticket.title}</h3>

                <p className="text-sm text-gray-500">{ticket.school?.name} • {formatDate(ticket.createdAt)}</p>

              </div>

            </button>

          ))}

          {tickets.length === 0 && <p className="py-12 text-center text-gray-500">{t('tickets.noTickets')}</p>}

        </div>

      )}



      {pagination && pagination.pages > 1 && (

        <div className="flex justify-center gap-2">

          <Button variant="secondary" size="sm" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>

            {t('common.previous')}

          </Button>

          <span className="flex items-center text-sm text-gray-500">

            {t('common.page')} {pagination.page} {t('common.of')} {pagination.pages}

          </span>

          <Button variant="secondary" size="sm" disabled={filters.page >= pagination.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>

            {t('common.next')}

          </Button>

        </div>

      )}

    </div>

  );

}


