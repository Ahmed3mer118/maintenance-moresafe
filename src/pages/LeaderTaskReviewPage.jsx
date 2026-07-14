import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { useTask, useTaskAction } from '../hooks/useApi';
import { useToast } from '../components/ui/Toast';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { Textarea } from '../components/ui/Input';
import { ImageViewer } from '../components/ui/CameraUpload';
import { formatDate, resolveImageUrl } from '../lib/utils';
import { useState } from 'react';

const PHASES = [
  { key: 'before', label: 'Before / قبل', field: 'beforeImages' },
  { key: 'during', label: 'During / أثناء', field: 'duringImages' },
  { key: 'after', label: 'After / بعد', field: 'afterImages' },
];

function ImageGrid({ images = [], onView }) {
  if (!images.length) return <p className="text-xs text-gray-400">No photos</p>;
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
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

export default function LeaderTaskReviewPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: task, isLoading, refetch } = useTask(taskId);
  const taskAction = useTaskAction();
  const { addToast } = useToast();
  const [viewerImages, setViewerImages] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  const submitReview = async (action) => {
    if ((action === 'reject' || action === 'rework') && !reviewNote.trim()) {
      addToast(t('leader.noteRequired') || 'Please write a reason', 'error');
      return;
    }
    try {
      await taskAction.mutateAsync({ taskId, action: 'review', body: { action, note: reviewNote.trim() } });
      addToast(t('common.success'), 'success');
      setReviewNote('');
      setPendingAction(null);
      refetch();
      navigate('/dashboard/leader');
    } catch (err) {
      addToast(err.response?.data?.message || 'Review failed', 'error');
    }
  };

  if (isLoading) return <div className="page-container"><div className="skeleton h-64 rounded-xl" /></div>;
  if (!task) return <div className="page-container">Task not found</div>;

  const ticket = task.ticket;
  const worker = task.worker;

  return (
    <div className="page-container space-y-4 pb-8">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(-1)} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-brand-600">{ticket?.ticketNumber}</span>
            <StatusBadge status={task.status} />
          </div>
          <h1 className="text-xl font-bold">{ticket?.title}</h1>
        </div>
      </div>

      <Card title="Worker / العامل">
        <p className="font-medium">{worker?.user?.firstName} {worker?.user?.lastName}</p>
        <p className="text-sm text-gray-500">{task.specialty?.name} • {worker?.employeeId}</p>
      </Card>

      <Card title="Timeline / التوقيت">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-gray-500">Assigned / تسليم</dt>
            <dd className="font-medium">{formatDate(task.acceptedAt || task.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Started / بدء العمل</dt>
            <dd className="font-medium">{formatDate(task.startedAt)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Completed / انتهى</dt>
            <dd className="font-medium">{formatDate(task.completedAt)}</dd>
          </div>
          <div>
            <dt className="text-gray-500">Working Hours / ساعات</dt>
            <dd className="font-medium">{task.workingHours || 0}</dd>
          </div>
        </dl>
      </Card>

      {task.notes && (
        <Card title="Work Notes / ملاحظات">
          <p className="text-sm">{task.notes}</p>
        </Card>
      )}

      {PHASES.map(({ key, label, field }) =>
        task[field]?.length > 0 ? (
          <Card key={key} title={`${label} (${task[field].length})`}>
            <ImageGrid images={task[field]} onView={setViewerImages} />
          </Card>
        ) : null
      )}

      <Card title={t('leader.pendingReviews')}>
        {(pendingAction === 'reject' || pendingAction === 'rework') && (
          <Textarea
            label={pendingAction === 'reject' ? 'Rejection reason *' : 'Rework notes *'}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            rows={3}
            className="mb-3"
          />
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => submitReview('approve')}>
            <CheckCircle className="h-4 w-4" /> {t('leader.approve')}
          </Button>
          {pendingAction === 'rework' ? (
            <>
              <Button variant="secondary" onClick={() => submitReview('rework')}>Confirm Rework</Button>
              <Button variant="secondary" onClick={() => { setPendingAction(null); setReviewNote(''); }}>Cancel</Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setPendingAction('rework')}>
              <RotateCcw className="h-4 w-4" /> {t('leader.rework')}
            </Button>
          )}
          {pendingAction === 'reject' ? (
            <>
              <Button variant="danger" onClick={() => submitReview('reject')}>Confirm Reject</Button>
              <Button variant="secondary" onClick={() => { setPendingAction(null); setReviewNote(''); }}>Cancel</Button>
            </>
          ) : (
            <Button variant="danger" onClick={() => setPendingAction('reject')}>
              <XCircle className="h-4 w-4" /> {t('leader.reject')}
            </Button>
          )}
        </div>
      </Card>

      {viewerImages && <ImageViewer images={viewerImages} onClose={() => setViewerImages(null)} />}
    </div>
  );
}
