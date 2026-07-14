import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Shield, Check } from 'lucide-react';
import Button from '../components/ui/Button';
import api from '../lib/api';

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  maintenance_manager: 'Maint. Manager',
  team_leader: 'Team Leader',
  worker: 'Worker',
  school_admin: 'School Admin',
  warehouse_keeper: 'Warehouse',
};

const PERM_GROUPS = {
  regions: 'Regions', schools: 'Schools', teams: 'Teams', workers: 'Workers',
  categories: 'Categories', tickets: 'Tickets', tasks: 'Tasks', inventory: 'Inventory',
  reports: 'Reports', dashboard: 'Dashboard', audit: 'Audit', sla: 'SLA',
  users: 'Users', assets: 'Assets', preventive: 'Preventive',
};

function permLabel(perm) {
  const [group, action] = perm.split(':');
  return `${PERM_GROUPS[group] || group}: ${action}`;
}

export default function SettingsPage() {
  const { t } = useTranslation();
  const [view, setView] = useState('matrix');

  const { data, isLoading } = useQuery({
    queryKey: ['settings', 'roles'],
    queryFn: async () => {
      const { data: res } = await api.get('/settings/roles');
      return res.data;
    },
  });

  const { roles = {}, rolePermissions = {}, allPermissions = [] } = data || {};
  const roleKeys = Object.values(roles);
  const permissions = allPermissions.length
    ? allPermissions
    : [...new Set(roleKeys.flatMap((r) => rolePermissions[r] || []))].sort();

  return (
    <div className="page-container space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('settings.title')}</h1>
          <p className="text-sm text-gray-500">{t('settings.rolesDesc')}</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={view === 'matrix' ? 'primary' : 'secondary'} onClick={() => setView('matrix')}>
            Matrix / جدول
          </Button>
          <Button size="sm" variant={view === 'list' ? 'primary' : 'secondary'} onClick={() => setView('list')}>
            By Role
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="skeleton h-64 rounded-xl" />
      ) : view === 'matrix' ? (
        <div className="overflow-x-auto rounded-xl border dark:border-gray-800">
          <table className="w-full min-w-[800px] text-xs">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="sticky start-0 z-10 bg-gray-50 px-3 py-3 text-start font-semibold dark:bg-gray-800">
                  Permission / الصلاحية
                </th>
                {roleKeys.map((roleKey) => (
                  <th key={roleKey} className="px-2 py-3 text-center font-semibold text-gray-600 dark:text-gray-300">
                    <div className="flex flex-col items-center gap-0.5">
                      <Shield className="h-3.5 w-3.5 text-brand-600" />
                      <span>{ROLE_LABELS[roleKey] || roleKey}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {permissions.map((perm) => (
                <tr key={perm} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="sticky start-0 z-10 bg-white px-3 py-2 font-mono text-[11px] dark:bg-gray-900">
                    {perm}
                    <span className="mt-0.5 block text-[10px] text-gray-400">{permLabel(perm)}</span>
                  </td>
                  {roleKeys.map((roleKey) => {
                    const has = (rolePermissions[roleKey] || []).includes(perm);
                    return (
                      <td key={roleKey} className="px-2 py-2 text-center">
                        {has ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/30">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="text-gray-300 dark:text-gray-600">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border dark:border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Role / الدور</th>
                <th className="px-4 py-3 text-start font-semibold">Permissions</th>
                <th className="w-20 px-4 py-3 text-center font-semibold">Count</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {roleKeys.map((roleKey) => {
                const perms = rolePermissions[roleKey] || [];
                return (
                  <tr key={roleKey}>
                    <td className="px-4 py-3 align-top font-semibold text-brand-700">{ROLE_LABELS[roleKey] || roleKey}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">{perms.map((p) => <span key={p} className="badge bg-brand-50 text-brand-700">{p}</span>)}</div>
                    </td>
                    <td className="px-4 py-3 text-center">{perms.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
