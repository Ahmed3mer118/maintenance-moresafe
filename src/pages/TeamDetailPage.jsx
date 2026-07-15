import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText } from 'lucide-react';
import api from '../lib/api';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDate, resolveImageUrl } from '../lib/utils';
import { useLeaderTeams } from '../hooks/useApi';
import { usePermissions } from '../hooks/usePermissions';
import { teamBelongsToLeader } from '../lib/permissions';

export default function TeamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, isTeamLeader } = usePermissions();
  const { teamIds, leaderOnly } = useLeaderTeams();
  const { data: team, isLoading } = useQuery({
    queryKey: ['team', id],
    queryFn: async () => {
      const { data } = await api.get(`/teams/${id}`);
      return data.data;
    },
  });

  if (isLoading) return <div className="page-container"><div className="skeleton h-64" /></div>;
  if (!team) return <div className="page-container">Team not found</div>;

  if (leaderOnly && isTeamLeader && !teamBelongsToLeader(team, user?._id || user?.id, teamIds)) {
    return <Navigate to="/teams" replace />;
  }

  const tickets = team.tickets || [];
  return (
    <div className="page-container space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/teams')} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{team.name}</h1>
            <span className={`badge ${team.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
              {team.isActive !== false ? t('common.active') : t('common.inactive')}
            </span>
          </div>
          <p className="text-sm text-gray-500">{team.code} • {team.region?.name}</p>
        </div>
      </div>

      {team.leader && (
        <Card title="Team Leader">
          <p className="font-medium">{team.leader.firstName} {team.leader.lastName}</p>
          <p className="text-sm text-gray-500">{team.leader.email}</p>
        </Card>
      )}

      <Card title={`Projects / البلاغات (${tickets.length})`}>
        {tickets.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">No tickets assigned to this team yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-3 py-2 text-start">Ticket</th>
                  <th className="px-3 py-2 text-start">Title</th>
                  <th className="px-3 py-2 text-start">School</th>
                  <th className="px-3 py-2 text-start">Status</th>
                  <th className="px-3 py-2 text-start">Date</th>
                  <th className="px-3 py-2 text-end">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-gray-800">
                {tickets.map((ticket) => (
                  <tr key={ticket._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-3 py-2">
                      <button type="button" className="font-mono text-brand-600 hover:underline" onClick={() => navigate(`/tickets/${ticket._id}`)}>
                        {ticket.ticketNumber}
                      </button>
                    </td>
                    <td className="px-3 py-2 max-w-xs truncate">{ticket.title}</td>
                    <td className="px-3 py-2">{ticket.school?.name || '—'}</td>
                    <td className="px-3 py-2"><StatusBadge status={ticket.status} /></td>
                    <td className="px-3 py-2 text-gray-500">{formatDate(ticket.createdAt)}</td>
                    <td className="px-3 py-2 text-end">
                      {ticket.report?.pdfUrl ? (
                        <a href={resolveImageUrl(ticket.report.pdfUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                          <FileText className="h-4 w-4" /> PDF
                        </a>
                      ) : ticket.status === 'closed' || ticket.status === 'approved' ? (
                        <Button size="sm" variant="secondary" onClick={() => navigate(`/tickets/${ticket._id}`)}>
                          View
                        </Button>
                      ) : (
                        <span className="text-xs text-gray-400">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card title={`${t('nav.workers')} (${team.members?.length || 0})`}>
        <div className="space-y-2">
          {(team.members || []).map((member) => (
            <button
              key={member._id}
              type="button"
              onClick={() => navigate(`/workers/${member._id}`)}
              className="flex w-full items-center justify-between rounded-lg border p-3 text-left hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-900/30">
                  <User className="h-5 w-5 text-brand-600" />
                </div>
                <div>
                  <p className="font-medium">{member.user?.firstName} {member.user?.lastName}</p>
                  <p className="text-xs text-gray-500">{member.specialty?.name} • {member.employeeId}</p>
                </div>
              </div>
              <span className={`badge ${member.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                {member.isActive ? t('common.active') : t('common.inactive')}
              </span>
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

