import { useParams, useNavigate } from 'react-router-dom';

import { useTranslation } from 'react-i18next';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { ArrowLeft, Mail, Phone, MapPin, FileText, ExternalLink } from 'lucide-react';

import api from '../lib/api';

import Card from '../components/ui/Card';

import StatusBadge from '../components/ui/StatusBadge';

import Button from '../components/ui/Button';

import { formatDate, resolveImageUrl } from '../lib/utils';

import { useToast } from '../components/ui/Toast';

import { schools } from '../hooks/useApi';



export default function SchoolDetailPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { t } = useTranslation();

  const { addToast } = useToast();

  const qc = useQueryClient();

  const updateSchool = schools.useUpdate();



  const { data, isLoading, refetch } = useQuery({

    queryKey: ['school', id],

    queryFn: async () => {

      const { data: res } = await api.get(`/schools/${id}`);

      return res.data;

    },

  });



  const toggleActive = async () => {

    try {

      await updateSchool.mutateAsync({ id, isActive: !school.isActive });

      addToast(t('common.success'), 'success');

      refetch();

      qc.invalidateQueries({ queryKey: ['schools'] });

    } catch (err) {

      addToast(err.response?.data?.message || 'Update failed', 'error');

    }

  };



  if (isLoading) return <div className="page-container"><div className="skeleton h-64" /></div>;

  if (!data?.school) return <div className="page-container">School not found</div>;



  const { school, tickets = [] } = data;

  const admin = school.adminUsers?.[0];



  return (

    <div className="page-container space-y-4">

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

        <div className="flex items-start gap-3">

          <button type="button" onClick={() => navigate('/schools')} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">

            <ArrowLeft className="h-5 w-5" />

          </button>

          <div>

            <div className="flex flex-wrap items-center gap-2">

              <h1 className="text-2xl font-bold">{school.name}</h1>

              <button

                type="button"

                onClick={toggleActive}

                className={`badge cursor-pointer ${school.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}

              >

                {school.isActive ? t('common.active') : t('common.inactive')}

              </button>

            </div>

            <p className="text-sm text-gray-500">{school.code} • {school.region?.name}</p>

          </div>

        </div>

        <Button size="sm" variant="secondary" onClick={toggleActive}>

          {school.isActive ? 'إيقاف النشاط / Deactivate' : 'تفعيل / Activate'}

        </Button>

      </div>



      <div className="grid gap-4 md:grid-cols-2">

        <Card title="School Info / بيانات المدرسة">

          <dl className="space-y-2 text-sm">

            <div className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-gray-400" /><dd>{school.address || '—'}</dd></div>

            <div className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-gray-400" /><dd>{school.phone || '—'}</dd></div>

            <div><dt className="text-gray-500">Maintenance Team</dt><dd className="font-medium">{school.maintenanceTeam?.name || '—'}</dd></div>

          </dl>

        </Card>



        {admin && (

          <Card title="School Admin / مدير المدرسة">

            <p className="font-medium">{admin.firstName} {admin.lastName}</p>

            <p className="mt-1 flex items-center gap-2 text-sm text-gray-600"><Mail className="h-4 w-4" />{admin.email}</p>

            {admin.phone && <p className="mt-1 flex items-center gap-2 text-sm text-gray-600"><Phone className="h-4 w-4" />{admin.phone}</p>}

          </Card>

        )}

      </div>



      <Card title={`Tickets / البلاغات (${tickets.length})`}>

        {tickets.length === 0 ? (

          <p className="py-6 text-center text-sm text-gray-500">No tickets linked to this school</p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              <thead className="bg-gray-50 dark:bg-gray-800">

                <tr>

                  <th className="px-3 py-2 text-start">Ticket</th>

                  <th className="px-3 py-2 text-start">Title</th>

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

                    <td className="px-3 py-2">{ticket.title}</td>

                    <td className="px-3 py-2"><StatusBadge status={ticket.status} /></td>

                    <td className="px-3 py-2 text-gray-500">{formatDate(ticket.createdAt)}</td>

                    <td className="px-3 py-2 text-end">

                      {ticket.report?.pdfUrl ? (

                        <a href={resolveImageUrl(ticket.report.pdfUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">

                          <FileText className="h-4 w-4" /> PDF

                        </a>

                      ) : (

                        <span className="text-xs text-gray-400">—</span>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </Card>

    </div>

  );

}


