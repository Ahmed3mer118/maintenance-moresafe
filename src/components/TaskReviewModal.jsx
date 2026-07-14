import { useState } from 'react';
import { CheckCircle, XCircle, RotateCcw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTaskAction } from '../hooks/useApi';
import { useToast } from './ui/Toast';
import StatusBadge from './ui/StatusBadge';
import Button from './ui/Button';
import { Textarea } from './ui/Input';
import { ImageViewer } from './ui/CameraUpload';
import { formatDate, resolveImageUrl } from '../lib/utils';

const PHASES = [
  { key: 'before', label: 'Before', field: 'beforeImages' },
  { key: 'during', label: 'During', field: 'duringImages' },
  { key: 'after', label: 'After', field: 'afterImages' },
];

export default function TaskReviewModal({ task, open, onClose, onDone }) {
  const { t } = useTranslation();
  const taskAction = useTaskAction();
  const { addToast } = useToast();
  const [viewerImages, setViewerImages] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  if (!open || !task) return null;

  const submitReview = async (action) => {
    if ((action === 'reject' || action === 'rework') && !reviewNote.trim()) {
      addToast(t('leader.noteRequired') || 'Please write a reason for the worker', 'error');
      return;
    }
    try {
      await taskAction.mutateAsync({
        taskId: task._id,
        action: 'review',
        body: { action, note: reviewNote.trim() },
      });
      addToast(t('common.success'), 'success');
      setReviewNote('');
      setPendingAction(null);
      onDone?.();
      onClose();
    } catch (err) {
      addToast(err.response?.data?.message || 'Review failed', 'error');
    }
  };

  const handleActionClick = (action) => {
    if (action === 'approve') {
      submitReview('approve');
      return;
    }
    setPendingAction(action);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-elevated dark:bg-gray-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-4 py-3 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold">
              {task.worker?.user?.firstName} {task.worker?.user?.lastName} — {task.specialty?.name}
            </h2>
            <StatusBadge status={task.status} className="mt-1" />
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div><dt className="text-gray-500">Started</dt><dd className="font-medium">{formatDate(task.startedAt)}</dd></div>
            <div><dt className="text-gray-500">Completed</dt><dd className="font-medium">{formatDate(task.completedAt)}</dd></div>
            <div><dt className="text-gray-500">Hours</dt><dd className="font-medium">{task.workingHours || 0}</dd></div>
          </dl>

          {task.notes && (
            <div className="rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">{task.notes}</div>
          )}

          {PHASES.map(({ key, label, field }) =>
            task[field]?.length > 0 ? (
              <div key={key}>
                <p className="mb-2 text-sm font-medium">{label} ({task[field].length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {task[field].map((img, i) => (
                    <button
                      key={img._id || i}
                      type="button"
                      onClick={() => setViewerImages(task[field].map((x) => resolveImageUrl(x.url)))}
                      className="aspect-square overflow-hidden rounded-lg border dark:border-gray-700"
                    >
                      <img src={resolveImageUrl(img.url)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null
          )}

          {['completed', 'under_review'].includes(task.status) && task.status !== 'approved' && (
            <div className="space-y-3 border-t pt-4 dark:border-gray-800">
              {(pendingAction === 'reject' || pendingAction === 'rework') && (
                <Textarea
                  label={pendingAction === 'reject' ? 'Rejection reason / سبب الرفض *' : 'Rework notes / ملاحظات إعادة العمل *'}
                  placeholder="Write the reason so the worker can see it..."
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  rows={3}
                />
              )}

              <div className="flex flex-wrap gap-2">
                <Button onClick={() => handleActionClick('approve')}>
                  <CheckCircle className="h-4 w-4" /> {t('leader.approve')}
                </Button>
                {pendingAction === 'rework' ? (
                  <>
                    <Button variant="secondary" onClick={() => submitReview('rework')}>
                      <RotateCcw className="h-4 w-4" /> Confirm Rework
                    </Button>
                    <Button variant="secondary" onClick={() => { setPendingAction(null); setReviewNote(''); }}>Cancel</Button>
                  </>
                ) : (
                  <Button variant="secondary" onClick={() => handleActionClick('rework')}>
                    <RotateCcw className="h-4 w-4" /> {t('leader.rework')}
                  </Button>
                )}
                {pendingAction === 'reject' ? (
                  <>
                    <Button variant="danger" onClick={() => submitReview('reject')}>
                      <XCircle className="h-4 w-4" /> Confirm Reject
                    </Button>
                    <Button variant="secondary" onClick={() => { setPendingAction(null); setReviewNote(''); }}>Cancel</Button>
                  </>
                ) : (
                  <Button variant="danger" onClick={() => handleActionClick('reject')}>
                    <XCircle className="h-4 w-4" /> {t('leader.reject')}
                  </Button>
                )}
              </div>
            </div>
          )}

          {task.status === 'approved' && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20">
              ✓ Work approved
            </p>
          )}
        </div>

        {viewerImages && <ImageViewer images={viewerImages} onClose={() => setViewerImages(null)} />}
      </div>
    </div>
  );
}
