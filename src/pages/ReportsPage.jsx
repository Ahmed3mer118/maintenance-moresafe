import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Search, FileText, ExternalLink } from 'lucide-react';
import api from '../lib/api';
import { formatDate, resolveImageUrl } from '../lib/utils';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';

export default function ReportsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['reports', page, search],
    queryFn: async () => {
      const { data: res } = await api.get('/reports', { params: { page, limit: 20, search } });
      return res;
    },
  });

  const reports = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="page-container space-y-4">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.reports') || 'Reports / التقارير'}</h1>
        <p className="text-sm text-gray-500">PDF reports for completed maintenance tickets</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="input ps-10"
          placeholder={t('common.search')}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {isLoading ? (
        <div className="skeleton h-48 rounded-xl" />
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-dashed py-16 text-center dark:border-gray-700">
          <FileText className="mx-auto mb-3 h-10 w-10 text-gray-300" />
          <p className="font-medium text-gray-500">No reports yet / لا توجد تقارير</p>
          <p className="mt-1 text-sm text-gray-400">Generate from ticket detail when work is approved or closed</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border dark:border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-start">Ticket</th>
                <th className="px-4 py-3 text-start">Title</th>
                <th className="px-4 py-3 text-start">School</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-start">Generated</th>
                <th className="px-4 py-3 text-end">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {reports.map((report) => (
                <tr key={report._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-mono text-brand-600">{report.ticket?.ticketNumber || report.metadata?.ticketNumber}</td>
                  <td className="px-4 py-3">{report.ticket?.title || '—'}</td>
                  <td className="px-4 py-3">{report.ticket?.school?.name || '—'}</td>
                  <td className="px-4 py-3">{report.ticket?.status ? <StatusBadge status={report.ticket.status} /> : '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(report.generatedAt)}</td>
                  <td className="px-4 py-3 text-end">
                    {report.pdfUrl && (
                      <a href={resolveImageUrl(report.pdfUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                        <ExternalLink className="h-4 w-4" /> Open
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="flex items-center text-sm text-gray-500">Page {pagination.page} of {pagination.pages}</span>
          <Button size="sm" variant="secondary" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
