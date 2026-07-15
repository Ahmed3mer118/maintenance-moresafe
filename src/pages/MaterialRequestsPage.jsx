import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle, XCircle, Plus } from 'lucide-react';
import { useMaterialRequests } from '../hooks/useApi';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import Input, { Textarea } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { formatDate } from '../lib/utils';
import api from '../lib/api';

function ApproveModal({ request, onClose, onDone }) {
  const { addToast } = useToast();
  const [warehouseNotes, setWarehouseNotes] = useState('');
  const [approvals, setApprovals] = useState(
    (request.items || []).map((line) => ({
      itemId: line.item?._id || line.item,
      quantityApproved: line.quantityRequested,
      note: '',
    }))
  );

  const approve = useMutation({
    mutationFn: () =>
      api.post(`/material-requests/${request._id}/approve`, { approvals, warehouseNotes }),
    onSuccess: () => {
      addToast('Request approved', 'success');
      onDone?.();
      onClose();
    },
    onError: (err) => addToast(err.response?.data?.message || 'Approve failed', 'error'),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-bold">Approve Request</h2>
        <p className="mb-3 text-sm text-gray-500">
          {request.ticket?.ticketNumber} — adjust quantities if needed
        </p>
        <div className="space-y-3">
          {request.items?.map((line, i) => {
            const item = line.item;
            return (
              <div key={i} className="rounded-lg border p-3 dark:border-gray-700">
                <p className="font-medium">{item?.name || 'Item'}</p>
                <p className="text-xs text-gray-500">Requested: {line.quantityRequested}</p>
                <Input
                  label="Qty to issue"
                  type="number"
                  min="0"
                  className="mt-2"
                  value={approvals[i]?.quantityApproved ?? line.quantityRequested}
                  onChange={(e) => {
                    const next = [...approvals];
                    next[i] = { ...next[i], quantityApproved: Number(e.target.value) };
                    setApprovals(next);
                  }}
                />
                <Input
                  label="Adjustment note (optional)"
                  className="mt-2"
                  value={approvals[i]?.note || ''}
                  onChange={(e) => {
                    const next = [...approvals];
                    next[i] = { ...next[i], note: e.target.value };
                    setApprovals(next);
                  }}
                />
              </div>
            );
          })}
        </div>
        <Textarea
          label="Warehouse notes"
          className="mt-4"
          rows={2}
          value={warehouseNotes}
          onChange={(e) => setWarehouseNotes(e.target.value)}
        />
        <div className="mt-4 flex gap-2">
          <Button onClick={() => approve.mutate()} disabled={approve.isPending}>
            <CheckCircle className="h-4 w-4" /> Approve
          </Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}

function RejectModal({ request, onClose, onDone }) {
  const { addToast } = useToast();
  const [reason, setReason] = useState('');

  const reject = useMutation({
    mutationFn: () => api.post(`/material-requests/${request._id}/reject`, { reason }),
    onSuccess: () => {
      addToast('Request rejected', 'success');
      onDone?.();
      onClose();
    },
    onError: (err) => addToast(err.response?.data?.message || 'Reject failed', 'error'),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-4 dark:bg-gray-900">
        <h2 className="mb-4 text-lg font-bold">Reject Request</h2>
        <Textarea
          label="Rejection reason / سبب الرفض *"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <div className="mt-4 flex gap-2">
          <Button variant="danger" onClick={() => reject.mutate()} disabled={!reason.trim() || reject.isPending}>
            <XCircle className="h-4 w-4" /> Reject
          </Button>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}

export default function MaterialRequestsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = useSelector((s) => s.auth.user);
  const roles = user?.roles || [];
  const isWarehouse = roles.some((r) => ['super_admin', 'maintenance_manager', 'warehouse_keeper'].includes(r));
  const isWorker = roles.includes('worker');
  const [statusFilter, setStatusFilter] = useState(isWarehouse ? 'pending' : '');
  const [approveReq, setApproveReq] = useState(null);
  const [rejectReq, setRejectReq] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading, refetch } = useMaterialRequests({
    status: statusFilter || undefined,
    limit: 50,
  });
  const requests = data?.data || [];

  const filterTabs = [
    { key: '', labelKey: 'materialRequests.filterAll' },
    { key: 'pending', labelKey: 'materialRequests.filterPending' },
    { key: 'approved', labelKey: 'materialRequests.filterApproved' },
    { key: 'rejected', labelKey: 'materialRequests.filterRejected' },
  ];

  const refetchAll = () => {
    refetch();
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };

  return (
    <div className="page-container space-y-4 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isWarehouse ? t('materialRequests.titleWarehouse') : t('materialRequests.titleWorker')}
          </h1>
          <p className="text-sm text-gray-500">
            {isWarehouse ? t('materialRequests.subtitleWarehouse') : t('materialRequests.subtitleWorker')}
          </p>
        </div>
        {isWorker && (
          <Button onClick={() => navigate('/my-tasks')}>
            <Plus className="h-4 w-4" /> {t('materialRequests.newFromTask')}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key || 'all'}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
              statusFilter === tab.key ? 'bg-brand-600 text-white' : 'bg-gray-100 dark:bg-gray-800'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="skeleton h-40 rounded-xl" />
      ) : requests.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-sm text-gray-500">{t('materialRequests.empty')}</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <Card key={req._id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-brand-600">{req.ticket?.ticketNumber}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="font-medium">{req.ticket?.title}</p>
                  <p className="text-xs text-gray-500">
                    {req.worker?.user?.firstName} {req.worker?.user?.lastName} • {formatDate(req.createdAt)}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm">
                    {req.items?.map((line, i) => (
                      <li key={i} className="text-gray-600 dark:text-gray-400">
                        {line.item?.name || 'Item'} — requested: {line.quantityRequested}
                        {line.quantityApproved > 0 && ` → approved: ${line.quantityApproved}`}
                        {line.warehouseNote && (
                          <span className="ms-1 text-xs text-orange-600">({line.warehouseNote})</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {req.rejectionReason && (
                    <p className="mt-2 text-sm text-red-600">Rejected: {req.rejectionReason}</p>
                  )}
                  {req.warehouseNotes && (
                    <p className="mt-1 text-sm text-gray-500">Warehouse: {req.warehouseNotes}</p>
                  )}
                </div>
                {isWarehouse && req.status === 'pending' && (
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" onClick={() => setApproveReq(req)}>{t('materialRequests.approve')}</Button>
                    <Button size="sm" variant="danger" onClick={() => setRejectReq(req)}>{t('materialRequests.reject')}</Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {approveReq && (
        <ApproveModal request={approveReq} onClose={() => setApproveReq(null)} onDone={refetchAll} />
      )}
      {rejectReq && (
        <RejectModal request={rejectReq} onClose={() => setRejectReq(null)} onDone={refetchAll} />
      )}
    </div>
  );
}
