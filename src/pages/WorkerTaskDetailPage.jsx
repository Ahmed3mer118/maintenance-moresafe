import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { ArrowLeft, MapPin, Phone, Package, CheckCircle, Loader2, Clock } from 'lucide-react';
import MaterialRequestModal from '../components/MaterialRequestModal';
import { useMyTask, useTaskAction, useUpdateTaskNotes } from '../hooks/useApi';
import { useQuery } from '@tanstack/react-query';
import { useToast } from '../components/ui/Toast';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CameraUpload, { ImageViewer } from '../components/ui/CameraUpload';
import { Textarea } from '../components/ui/Input';
import { formatDate, resolveImageUrl } from '../lib/utils';
import api from '../lib/api';

const PHASES = [
  { key: 'before', label: 'Before', field: 'beforeImages' },
  { key: 'during', label: 'During', field: 'duringImages' },
  { key: 'after', label: 'After', field: 'afterImages' },
];

function ImageGrid({ images = [], onView }) {
  if (!images.length) return <p className="text-xs text-gray-400">No photos yet</p>;
  return (
    <div className="grid grid-cols-3 gap-2">
      {images.map((img, i) => (
        <button
          key={img._id || i}
          type="button"
          onClick={() => onView(images.map((x) => resolveImageUrl(x.url)))}
          className="aspect-square overflow-hidden rounded-lg border dark:border-gray-700"
        >
          <img src={resolveImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
        </button>
      ))}
    </div>
  );
}

function formatElapsed(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function WorkerTaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = useSelector((s) => s.auth.user);
  const workerId = user?.workerProfile?._id || user?.workerProfile;
  const { data: task, isLoading, refetch } = useMyTask(taskId);
  const { data: materialReqData, refetch: refetchMaterialReqs } = useQuery({
    queryKey: ['materialRequests', { ticket: task?.ticket?._id }],
    queryFn: async () => {
      const { data } = await api.get('/material-requests', {
        params: { ticket: task.ticket._id, limit: 20 },
      });
      return data;
    },
    enabled: !!task?.ticket?._id,
  });
  const materialRequests = materialReqData?.data || [];
  const taskAction = useTaskAction();
  const updateNotes = useUpdateTaskNotes();
  const { addToast } = useToast();
  const [phase, setPhase] = useState('before');
  const [notes, setNotes] = useState('');
  const [viewerImages, setViewerImages] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showMaterialRequest, setShowMaterialRequest] = useState(false);
  const [now, setNow] = useState(Date.now());

  const isActiveWork = task && ['in_progress', 'waiting_materials', 'needs_rework'].includes(task.status);

  useEffect(() => {
    if (!isActiveWork || !task?.startedAt) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isActiveWork, task?.startedAt]);

  const elapsedMs = useMemo(() => {
    if (!task?.startedAt) return 0;
    return Math.max(0, now - new Date(task.startedAt).getTime());
  }, [task?.startedAt, now]);

  const estimatedHours = useMemo(() => Math.round((elapsedMs / 3600000) * 10) / 10, [elapsedMs]);

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="skeleton h-64 rounded-xl" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="page-container">
        <p className="text-gray-500">Task not found</p>
        <Button className="mt-4" variant="secondary" onClick={() => navigate('/my-tasks')}>
          Back to tasks
        </Button>
      </div>
    );
  }

  const ticket = task.ticket;
  const ticketAttachments = ticket?.attachments || { before: [], during: [], after: [] };
  const issuePhotos = ticketAttachments.before || [];
  const currentPhase = PHASES.find((p) => p.key === phase);
  const canWork = ['assigned', 'accepted', 'in_progress', 'needs_rework', 'rejected', 'waiting_materials'].includes(task.status);

  const handleAction = async (action, body) => {
    try {
      await taskAction.mutateAsync({ taskId, action, body });
      addToast(t('common.success'), 'success');
      refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleUpload = async (files) => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    formData.append('phase', phase);
    setUploading(true);
    try {
      await api.post(`/tasks/${taskId}/images`, formData);
      addToast(t('worker.photosUploaded'), 'success');
      refetch();
    } catch (err) {
      addToast(err.response?.data?.message || t('worker.uploadFailed'), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleComplete = async () => {
    try {
      await taskAction.mutateAsync({
        taskId,
        action: 'complete',
        body: {
          notes: notes || task.notes,
        },
      });
      addToast(t('common.success'), 'success');
      navigate('/my-tasks');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to complete', 'error');
    }
  };

  return (
    <div className="page-container space-y-4 pb-28">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/my-tasks')} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-brand-600">{ticket?.ticketNumber}</span>
            <StatusBadge status={task.status} />
          </div>
          <h1 className="truncate text-lg font-bold">{ticket?.title}</h1>
        </div>
      </div>

      {ticket?.school && (
        <Card>
          <div className="space-y-1 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <MapPin className="h-4 w-4 text-brand-500" />
              {ticket.school.name}
            </p>
            {ticket.school.phone && (
              <a href={`tel:${ticket.school.phone}`} className="flex items-center gap-2 pl-6 text-brand-600">
                <Phone className="h-4 w-4" />
                {ticket.school.phone}
              </a>
            )}
          </div>
        </Card>
      )}

      {ticket?.description && (
        <Card title="Problem Description">
          <p className="text-sm text-gray-600 dark:text-gray-400">{ticket.description}</p>
        </Card>
      )}

      {issuePhotos.length > 0 && (
        <Card title={t('worker.issuePhotos')}>
          <ImageGrid images={issuePhotos} onView={setViewerImages} />
        </Card>
      )}

      {canWork && (
        <Card title="Actions">
          {isActiveWork && task.startedAt && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-900/20">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                Work time / وقت العمل: <strong>{formatElapsed(elapsedMs)}</strong>
                {' '}({estimatedHours} h)
              </span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {['assigned', 'accepted', 'needs_rework', 'rejected'].includes(task.status) && (
              <Button size="sm" className="w-full sm:w-auto" onClick={() => handleAction('start')}>
                {task.status === 'needs_rework' || task.status === 'rejected'
                  ? 'Resume Work / استئناف العمل'
                  : t('worker.startWork')}
              </Button>
            )}
            {['in_progress', 'needs_rework', 'waiting_materials'].includes(task.status) && (
              <Button size="sm" variant="secondary" onClick={() => setShowMaterialRequest(true)}>
                <Package className="h-4 w-4" /> Request Materials
              </Button>
            )}
          </div>
        </Card>
      )}

      {canWork && materialRequests.length > 0 && (
        <Card title="My Material Requests / طلبات المواد">
          <div className="space-y-2">
            {materialRequests.map((req) => (
              <div key={req._id} className="rounded-lg border p-3 dark:border-gray-700">
                <StatusBadge status={req.status} />
                <p className="mt-1 text-xs text-gray-500">{formatDate(req.createdAt)}</p>
                <ul className="mt-1 text-sm text-gray-600">
                  {(req.items || []).map((line, i) => (
                    <li key={i}>
                      {line.item?.name || 'Item'} × {line.quantityRequested}
                    </li>
                  ))}
                </ul>
                {req.rejectionReason && (
                  <p className="mt-1 text-xs text-red-600">Rejected: {req.rejectionReason}</p>
                )}
              </div>
            ))}
          </div>
          <Button size="sm" variant="secondary" className="mt-3" onClick={() => setShowMaterialRequest(true)}>
            <Package className="h-4 w-4" /> Request Again / طلب جديد
          </Button>
        </Card>
      )}

      {canWork && (
        <Card title={t('worker.workPhotos')}>
          {uploading && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-brand-50 p-3 text-sm text-brand-700 dark:bg-brand-900/20">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('common.uploading')}
            </div>
          )}
          <div className="mb-4 flex gap-2">
            {PHASES.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => setPhase(p.key)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                  phase === p.key ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-800'
                }`}
              >
                {p.label}
                {(task[p.field]?.length || 0) > 0 && (
                  <span className="ml-1 text-xs opacity-80">({task[p.field].length})</span>
                )}
              </button>
            ))}
          </div>
          <ImageGrid images={task[currentPhase?.field] || []} onView={setViewerImages} />
          <div className="mt-4">
            <CameraUpload onUpload={handleUpload} disabled={uploading} autoUpload maxFiles={5} />
          </div>
        </Card>
      )}

      {canWork && (
        <Card title="Work Notes">
          <Textarea
            label="Notes"
            placeholder="Describe work done..."
            defaultValue={task.notes || ''}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
          />
          {task.startedAt && (
            <p className="mt-3 text-sm text-gray-500">
              Hours will be recorded automatically on complete: ~{estimatedHours} h
            </p>
          )}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" onClick={() => updateNotes.mutateAsync({ taskId, notes: notes || task.notes })}>
              {t('worker.saveNotes')}
            </Button>
            <Button onClick={handleComplete}>
              <CheckCircle className="h-4 w-4" /> {t('worker.completeTask')}
            </Button>
          </div>
        </Card>
      )}

      {task.status === 'rejected' && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="font-semibold text-red-700 dark:text-red-400">Work Rejected — تم الرفض</p>
          {task.reviewNote && (
            <p className="mt-2 text-sm text-red-600 dark:text-red-300">
              <span className="font-medium">Reason: </span>{task.reviewNote}
            </p>
          )}
          <p className="mt-2 text-sm text-red-600">Upload new photos and complete the task again.</p>
        </div>
      )}

      {task.status === 'needs_rework' && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-800 dark:bg-orange-900/20">
          <p className="font-semibold text-orange-700 dark:text-orange-400">Rework Required — إعادة عمل</p>
          {task.reviewNote && (
            <p className="mt-2 text-sm text-orange-600 dark:text-orange-300">
              <span className="font-medium">Leader notes: </span>{task.reviewNote}
            </p>
          )}
        </div>
      )}

      {task.status === 'approved' && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <p className="flex items-center gap-2 font-semibold text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
            {t('worker.approved') || 'Work Approved — تمت الموافقة على عملك'}
          </p>
          <p className="mt-1 text-sm text-green-600 dark:text-green-500">
            Your work has been approved by the team leader.
          </p>
        </div>
      )}

      {task.status === 'under_review' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
          <p className="font-medium text-amber-700 dark:text-amber-400">
            {t('worker.underReview') || 'Under Review — قيد المراجعة'}
          </p>
          <p className="mt-1 text-sm text-amber-600">Waiting for team leader approval.</p>
        </div>
      )}

      {['completed', 'under_review', 'approved'].includes(task.status) && (
        <Card title="Submitted Work">
          {task.notes && <p className="mb-3 text-sm">{task.notes}</p>}
          {PHASES.map((p) =>
            task[p.field]?.length > 0 ? (
              <div key={p.key} className="mb-4">
                <p className="mb-2 text-sm font-medium">{p.label} Photos</p>
                <ImageGrid images={task[p.field]} onView={setViewerImages} />
              </div>
            ) : null
          )}
        </Card>
      )}

      {viewerImages && <ImageViewer images={viewerImages} onClose={() => setViewerImages(null)} />}

      <MaterialRequestModal
        open={showMaterialRequest}
        onClose={() => {
          setShowMaterialRequest(false);
          refetchMaterialReqs();
        }}
        ticketId={ticket?._id}
        ticketTaskId={task._id}
        workerId={workerId}
      />
    </div>
  );
}
