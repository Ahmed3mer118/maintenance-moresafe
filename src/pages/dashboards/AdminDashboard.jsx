import { useTranslation } from 'react-i18next';
import { Ticket, CheckCircle, Clock, AlertTriangle, DollarSign } from 'lucide-react';
import Card, { StatCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import { pickKpis, formatStatValue } from '../../lib/dashboardData';

export default function AdminDashboard({ data }) {
  const { t } = useTranslation();
  const { statusBreakdown, topProblems } = data || {};
  const kpis = pickKpis(data || {});

  return (
    <div className="page-container space-y-6">
      <h1 className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">{t('admin.title')}</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label={t('admin.openTickets')} value={kpis.openTickets} icon={Ticket} color="orange" />
        <StatCard label={t('admin.closedTickets')} value={kpis.closedTickets} icon={CheckCircle} color="green" />
        <StatCard label={t('admin.avgResolution')} value={formatStatValue(kpis.averageResolutionHours, { decimals: 1 })} icon={Clock} color="brand" />
        <StatCard label={t('admin.slaCompliance')} value={formatStatValue(kpis.slaComplianceRate, { suffix: '%' })} icon={AlertTriangle} color="purple" />
        <StatCard label={t('admin.inventoryCost')} value={formatStatValue(kpis.inventoryCost, { prefix: '$', decimals: 0 })} icon={DollarSign} color="red" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('admin.statusBreakdown')}>
          <div className="space-y-2">
            {statusBreakdown?.map((s) => (
              <div key={s._id} className="flex items-center justify-between">
                <StatusBadge status={s._id} />
                <span className="font-semibold">{s.count ?? 0}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title={t('admin.topProblems')}>
          <div className="space-y-2">
            {topProblems?.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>{p.name || p._id}</span>
                <span className="font-semibold text-brand-600">{p.count ?? 0}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
