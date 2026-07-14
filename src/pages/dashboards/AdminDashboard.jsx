import { Ticket, CheckCircle, Clock, AlertTriangle, DollarSign } from 'lucide-react';
import Card, { StatCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import TeamLeadersPanel from '../../components/dashboard/TeamLeadersPanel';

export default function AdminDashboard({ data }) {
  const { kpis, statusBreakdown, topProblems, teamLeaders = [] } = data || {};

  return (
    <div className="page-container space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <TeamLeadersPanel initialLeaders={teamLeaders} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Open Tickets" value={kpis?.openTickets} icon={Ticket} color="orange" />
        <StatCard label="Closed Tickets" value={kpis?.closedTickets} icon={CheckCircle} color="green" />
        <StatCard label="Avg Resolution (hrs)" value={kpis?.averageResolutionHours} icon={Clock} color="brand" />
        <StatCard label="SLA Compliance" value={`${kpis?.slaComplianceRate}%`} icon={AlertTriangle} color="purple" />
        <StatCard label="Inventory Cost" value={`$${kpis?.inventoryCost?.toFixed(0)}`} icon={DollarSign} color="red" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Status Breakdown">
          <div className="space-y-2">
            {statusBreakdown?.map((s) => (
              <div key={s._id} className="flex items-center justify-between">
                <StatusBadge status={s._id} />
                <span className="font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Most Repeated Problems">
          <div className="space-y-2">
            {topProblems?.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span>{p.name || p._id}</span>
                <span className="font-semibold text-brand-600">{p.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
