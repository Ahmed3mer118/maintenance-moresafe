import { Ticket, CheckCircle, Package, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card, { StatCard } from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import { formatDate } from '../../lib/utils';
import { pickKpis } from '../../lib/dashboardData';

export default function WarehouseDashboard({ data }) {
  const { pendingRequests = [], lowStockItems = [] } = data || {};
  const kpis = pickKpis(data || {});

  return (
    <div className="page-container space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-bold">Warehouse Dashboard</h1>
        <p className="text-sm text-gray-500">Material requests & inventory alerts</p>
      </div>

      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending Requests" value={kpis.pendingRequests} icon={Package} color="orange" />
        <StatCard label="Approved Today" value={kpis.approvedToday} icon={CheckCircle} color="green" />
        <StatCard label="Low Stock Items" value={kpis.lowStockCount} icon={AlertTriangle} color="red" />
        <StatCard label="Total SKUs" value={kpis.totalItems} icon={Package} color="brand" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Pending Material Requests"
          action={
            <Link to="/material-requests">
              <Button variant="secondary" size="sm">Material Requests</Button>
            </Link>
          }
        >
          {pendingRequests.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">No pending requests</p>
          ) : (
            <div className="space-y-2">
              {pendingRequests.map((req) => (
                <div key={req._id} className="rounded-lg border p-3 dark:border-gray-700">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-brand-600">{req.ticket?.ticketNumber}</p>
                      <p className="text-sm font-medium">{req.ticket?.title}</p>
                      <p className="text-xs text-gray-500">
                        {req.worker?.user?.firstName} {req.worker?.user?.lastName} • {formatDate(req.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                  <ul className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    {req.items?.map((line, i) => (
                      <li key={i}>
                        {line.item?.name || 'Item'} × {line.quantityRequested}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Low Stock Alert">
          {lowStockItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-green-600">Stock levels OK ✓</p>
          ) : (
            <div className="space-y-2">
              {lowStockItems.map((item) => (
                <div key={item._id} className="flex items-center justify-between rounded-lg bg-red-50 p-3 dark:bg-red-900/20">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.sku}</p>
                  </div>
                  <span className="text-sm font-bold text-red-600">
                    {item.quantity} / min {item.minStock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
