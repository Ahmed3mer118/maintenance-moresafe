import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { useTicket, useUpdateTicket, useAssignWorkers } from '../hooks/useApi';
import { useToast } from '../components/ui/Toast';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CameraUpload, { ImageViewer } from '../components/ui/CameraUpload';
import { formatDate, resolveImageUrl } from '../lib/utils';
import { useState } from 'react';
import api from '../lib/api';
import Input, { Textarea, Select } from '../components/ui/Input';
import { selectUser } from '../store/authSlice';
import TaskReviewModal from '../components/TaskReviewModal';
import { ChevronRight, FileText, ExternalLink } from 'lucide-react';

function Timeline({ history = [] }) {
  return (
    <div className="space-y-4">
      {history.map((entry, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="h-3 w-3 rounded-full bg-brand-500" />
            {i < history.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700" />}
          </div>
          <div className="pb-4">
            <StatusBadge status={entry.status} />
            <p className="mt-1 text-xs text-gray-500">{formatDate(entry.changedAt)}</p>
            {entry.note && <p className="text-sm">{entry.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ImageGrid({ images = [], onView }) {
  if (!images.length) return <p className="text-xs text-gray-400">No photos yet</p>;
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

const ATTACHMENT_PHASES = [
  { key: 'before', label: 'Before (Issue Photos)' },
  { key: 'during', label: 'During Work' },
  { key: 'after', label: 'After Completion' },
];

export default function TicketDetailPage() {
  const { id } = useParams();
  const user = useSelector(selectUser);
  const { data, isLoading, refetch } = useTicket(id);
  const { addToast } = useToast();
  const updateTicket = useUpdateTicket();
  const assignWorkersMutation = useAssignWorkers();
  const [viewerImages, setViewerImages] = useState(null);
  const [uploadPhase, setUploadPhase] = useState('before');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', priority: 'medium' });
  const [reviewTask, setReviewTask] = useState(null);
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [generatingLang, setGeneratingLang] = useState(null);

  const isAdmin = user?.roles?.some((r) => ['super_admin', 'maintenance_manager'].includes(r));
  const isLeader = user?.roles?.includes('team_leader');
  const isSchoolAdmin = user?.roles?.includes('school_admin');
  const isWorker = user?.roles?.includes('worker');
  const canViewReport = isSchoolAdmin || isLeader || isAdmin;

  const ticketStatus = data?.ticket?.status;
  const teamId = data?.ticket?.team?._id || data?.ticket?.team;
  const { data: teamWorkersData } = useQuery({
    queryKey: ['teamWorkers', teamId],
    queryFn: async () => {
      const { data: res } = await api.get('/workers', { params: { team: teamId, limit: 100, isActive: true } });
      return res;
    },
    enabled: isLeader && !!teamId,
  });
  const teamWorkers = teamWorkersData?.data || [];
  const { data: report, refetch: refetchReport } = useQuery({
    queryKey: ['ticketReport', id],
    queryFn: async () => {
      try {
        const { data: res } = await api.get(`/tickets/${id}/report`);
        return res.data;
      } catch (err) {
        if (err.response?.status === 404) return null;
        throw err;
      }
    },
    enabled: !!id && canViewReport && ['approved', 'closed'].includes(ticketStatus),
  });

  if (isLoading) return <div className="page-container"><div className="skeleton h-64" /></div>;

  const { ticket, tasks = [] } = data || {};
  if (!ticket) return <div className="page-container">Ticket not found</div>;

  const canUpload = isSchoolAdmin || isWorker;
  const canAssignWorkers = isLeader && ['new', 'assigned', 'accepted', 'in_progress'].includes(ticket.status);

  const leaderStatusHint = {
    new: 'Assign workers to start — عيّن العمال للبدء',
    assigned: 'Workers assigned — waiting for them to start work',
    accepted: 'Workers accepted — they should start work on site',
    in_progress: 'Work in progress — workers are on site',
    waiting_materials: 'Waiting for warehouse to approve materials',
    under_review: 'Review completed tasks and approve or request rework',
    approved: 'All work approved — school can confirm closure',
  };

  const handleGenerateReport = async (lang) => {
    try {
      setGeneratingLang(lang);
      await api.post(`/tickets/${id}/report?lang=${lang}`);
      addToast(lang === 'ar' ? 'تم توليد التقرير' : 'Report generated', 'success');
      refetchReport();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed', 'error');
    } finally {
      setGeneratingLang(null);
    }
  };

  const reportPdfAr = report?.pdfUrlAr;
  const reportPdfEn = report?.pdfUrlEn;
  const legacyReportPdf = report?.pdfUrl && !reportPdfAr && !reportPdfEn ? report.pdfUrl : null;
  const hasReportPdf = !!(reportPdfAr || reportPdfEn || legacyReportPdf);

  const toggleWorker = (workerId) => {
    setSelectedWorkers((prev) =>
      prev.includes(workerId) ? prev.filter((w) => w !== workerId) : [...prev, workerId]
    );
  };

  const handleAssignWorkers = async () => {
    if (!selectedWorkers.length) {
      addToast('Select at least one worker', 'error');
      return;
    }
    try {
      await assignWorkersMutation.mutateAsync({ id, workerIds: selectedWorkers });
      addToast('Workers assigned', 'success');
      setSelectedWorkers([]);
      refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Assign failed', 'error');
    }
  };

  const openEdit = () => {
    setEditForm({ title: ticket.title, description: ticket.description, priority: ticket.priority });
    setEditing(true);
  };

  const saveEdit = async () => {
    try {
      await updateTicket.mutateAsync({ id, ...editForm });
      addToast('Ticket updated', 'success');
      setEditing(false);
      refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const attachments = ticket.attachments || { before: [], during: [], after: [] };
  const totalPhotos =
    (attachments.before?.length || 0) +
    (attachments.during?.length || 0) +
    (attachments.after?.length || 0);

  const handleUpload = async (files, phase = 'before') => {
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    formData.append('phase', phase);
    try {
      await api.post(`/tickets/${id}/images`, formData);
      addToast('Images uploaded', 'success');
      refetch();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed', 'error');
    }
  };

  return (
    <div className="page-container space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-brand-600">{ticket.ticketNumber}</span>
            <StatusBadge status={ticket.status} />
          </div>
          <h1 className="mt-1 text-2xl font-bold">{ticket.title}</h1>
          <p className="text-sm text-gray-500">{ticket.school?.name} • {formatDate(ticket.createdAt)}</p>
        </div>
        {isAdmin && (
          <Button size="sm" variant="secondary" onClick={openEdit}>Edit Ticket</Button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card title="Description">
            <p className="whitespace-pre-wrap text-sm">{ticket.description}</p>
          </Card>

          {isLeader && leaderStatusHint[ticket.status] && (
            <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-800 dark:border-brand-800 dark:bg-brand-900/20 dark:text-brand-200">
              <p className="font-medium">Next step / الخطوة التالية</p>
              <p className="mt-1">{leaderStatusHint[ticket.status]}</p>
            </div>
          )}

          {canAssignWorkers && teamWorkers.length > 0 && (
            <Card title="Assign Workers / تعيين العمال">
              <p className="mb-3 text-sm text-gray-500">
                Select workers for this ticket. Status will update when they start work.
              </p>
              <div className="space-y-2">
                {teamWorkers.map((w) => {
                  const alreadyAssigned = tasks.some((t) => t.worker?._id === w._id);
                  return (
                    <label
                      key={w._id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 dark:border-gray-700 ${
                        alreadyAssigned ? 'opacity-60' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedWorkers.includes(w._id) || alreadyAssigned}
                        disabled={alreadyAssigned}
                        onChange={() => toggleWorker(w._id)}
                      />
                      <div>
                        <p className="font-medium">
                          {w.user?.firstName} {w.user?.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {w.specialty?.name} • {w.employeeId}
                          {alreadyAssigned && ' • Already assigned'}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
              <Button className="mt-4" size="sm" onClick={handleAssignWorkers} disabled={assignWorkersMutation.isPending}>
                Assign Selected
              </Button>
            </Card>
          )}

          <Card title={`Photos (${totalPhotos})`}>
            <div className="space-y-4 ">
              {ATTACHMENT_PHASES.map(({ key, label }) => {
                const phaseImages = attachments[key] || [];
                if (!phaseImages.length && isSchoolAdmin && key !== 'before') return null;
                return (
                  <div key={key}>
                    <p className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-300">{label}</p>
                    <ImageGrid images={phaseImages} onView={setViewerImages} />
                  </div>
                );
              })}
              {totalPhotos === 0 && (
                <p className="text-sm text-gray-500">No photos uploaded yet for this ticket.</p>
              )}
            </div>
          </Card>

          {canViewReport && ['approved', 'closed'].includes(ticket.status) && (
            <Card title="Maintenance Report / التقرير">
              {hasReportPdf ? (
                <div className="space-y-3">
                  {reportPdfAr && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-brand-600" />
                        <div>
                          <p className="font-medium">تقرير PDF — عربي</p>
                          <p className="text-xs text-gray-500">Generated {formatDate(report.generatedAt)}</p>
                        </div>
                      </div>
                      <a
                        href={resolveImageUrl(reportPdfAr)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                      >
                        <ExternalLink className="h-4 w-4" /> فتح PDF
                      </a>
                    </div>
                  )}
                  {reportPdfEn && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-brand-600" />
                        <div>
                          <p className="font-medium">PDF Report — English</p>
                          <p className="text-xs text-gray-500">Generated {formatDate(report.generatedAt)}</p>
                        </div>
                      </div>
                      <a
                        href={resolveImageUrl(reportPdfEn)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                      >
                        <ExternalLink className="h-4 w-4" /> Open PDF
                      </a>
                    </div>
                  )}
                  {legacyReportPdf && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-brand-600" />
                        <div>
                          <p className="font-medium">PDF Report</p>
                          <p className="text-xs text-gray-500">Generated {formatDate(report.generatedAt)}</p>
                        </div>
                      </div>
                      <a
                        href={resolveImageUrl(legacyReportPdf)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                      >
                        <ExternalLink className="h-4 w-4" /> Open PDF
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">Report not generated yet / لم يُولّد التقرير بعد</p>
              )}
              {(isLeader || isAdmin) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={!!generatingLang}
                    onClick={() => handleGenerateReport('ar')}
                  >
                    {generatingLang === 'ar' ? 'جاري التوليد...' : reportPdfAr ? 'إعادة توليد — عربي' : 'تقرير PDF — عربي'}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={!!generatingLang}
                    onClick={() => handleGenerateReport('en')}
                  >
                    {generatingLang === 'en' ? 'Generating...' : reportPdfEn ? 'Regenerate — English' : 'PDF Report — English'}
                  </Button>
                </div>
              )}
            </Card>
          )}

          {!isSchoolAdmin && !isWorker && tasks.length > 0 && (
            <Card title="Tasks">
              <div className="space-y-2">
                {tasks.map((task) => {
                  const workerName = task.worker?.user
                    ? `${task.worker.user.firstName} ${task.worker.user.lastName}`
                    : task.specialty?.name;
                  const clickable = isLeader;

                  return (
                    <div
                      key={task._id}
                      role={clickable ? 'button' : undefined}
                      tabIndex={clickable ? 0 : undefined}
                      onClick={clickable ? () => setReviewTask(task) : undefined}
                      onKeyDown={clickable ? (e) => e.key === 'Enter' && setReviewTask(task) : undefined}
                      className={`rounded-lg border p-3 dark:border-gray-700 ${
                        clickable ? 'cursor-pointer transition-colors hover:border-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-900/10' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-medium">{task.specialty?.name}</span>
                          {workerName && (
                            <span className="ms-2 text-sm text-gray-500">— {workerName}</span>
                          )}
                          <StatusBadge status={task.status} className="ms-2" />
                        </div>
                        {clickable && (
                          <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" />
                        )}
                      </div>
                      {task.notes && <p className="mt-2 text-sm text-gray-500">{task.notes}</p>}
                      {isLeader && ['completed', 'under_review', 'needs_rework'].includes(task.status) && (
                        <p className="mt-1 text-xs text-brand-600">Tap to review work</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {canUpload && !report?.pdfUrl && (
            <Card title={isSchoolAdmin ? 'Add Issue Photos' : 'Upload Photos'}>
              {!isSchoolAdmin && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {ATTACHMENT_PHASES.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setUploadPhase(key)}
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        uploadPhase === key
                          ? 'bg-brand-600 text-white'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              )}
              <CameraUpload onUpload={(files) => handleUpload(files, isSchoolAdmin ? 'before' : uploadPhase)} />
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card title="Details">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Priority</dt><dd className="capitalize font-medium">{ticket.priority}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Category</dt><dd>{ticket.category?.name}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Subcategory</dt><dd>{ticket.subcategory?.name}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Team</dt><dd>{ticket.team?.name || '-'}</dd></div>
              {ticket.slaDeadline && (
                <div className="flex justify-between"><dt className="text-gray-500">SLA Deadline</dt><dd>{formatDate(ticket.slaDeadline)}</dd></div>
              )}
            </dl>
          </Card>

          <Card title="Timeline">
            <Timeline history={ticket.statusHistory} />
          </Card>
        </div>
      </div>

      {viewerImages && <ImageViewer images={viewerImages} onClose={() => setViewerImages(null)} />}

      <TaskReviewModal
        task={reviewTask}
        open={!!reviewTask}
        onClose={() => setReviewTask(null)}
        onDone={() => { refetch(); refetchReport(); }}
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-4 dark:bg-gray-900">
            <h2 className="mb-4 text-lg font-bold">Edit Ticket</h2>
            <div className="space-y-3">
              <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
              <Textarea label="Description" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={4} />
              <Select
                label="Priority"
                value={editForm.priority}
                onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'critical', label: 'Critical' },
                ]}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={saveEdit}>Save</Button>
              <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
