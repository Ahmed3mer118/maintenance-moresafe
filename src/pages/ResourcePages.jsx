import ResourceListPage from '../components/ResourceListPage';
import {
  regions,
  schools,
  teams,
  workers,
  useSpecialties,
  useSchoolsListForRole,
  useTeamsListForRole,
  useWorkersListForRole,
} from '../hooks/useApi';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '../hooks/usePermissions';

const regionFields = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'code', label: 'Code', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
];

export function RegionsPage() {
  const { t } = useTranslation();
  return (
    <ResourceListPage
      title={t('nav.regions')}
      useListHook={regions.useList}
      useCreateHook={regions.useCreate}
      useUpdateHook={regions.useUpdate}
      statusField="isActive"
      fields={regionFields}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'code', label: 'Code' },
        { key: 'description', label: 'Description', render: (r) => r.description || '-' },
        { key: 'isActive', label: 'Status' },
      ]}
    />
  );
}

export function SchoolsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { canManageSchools, isTeamLeader } = usePermissions();

  const { data: regionsData } = regions.useList({ limit: 100 });
  const { data: teamsData } = teams.useList({ limit: 100 });

  const regionOptions = (regionsData?.data || []).map((r) => ({ value: r._id, label: r.name }));
  const teamOptions = (teamsData?.data || []).map((team) => ({ value: team._id, label: team.name }));

  const schoolBaseFields = [
    { name: 'name', label: 'School Name / اسم المدرسة', type: 'text', required: true },
    { name: 'code', label: 'Code', type: 'text', required: true },
    { name: 'region', label: 'Region', type: 'select', required: true, options: [{ value: '', label: 'Select region' }, ...regionOptions] },
    { name: 'address', label: 'Address', type: 'text' },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'maintenanceTeam', label: 'Maintenance Team', type: 'select', options: [{ value: '', label: 'Select team' }, ...teamOptions] },
  ];

  const adminFields = [
    { name: 'adminFirstName', label: 'Admin First Name / الاسم الأول', type: 'text', required: true },
    { name: 'adminLastName', label: 'Admin Last Name / اسم العائلة', type: 'text', required: true },
    { name: 'adminEmail', label: 'Admin Email / البريد', type: 'email', required: true },
    { name: 'adminPassword', label: 'Password / كلمة المرور', type: 'password', required: true },
  ];

  const editAdminFields = [
    { name: 'adminFirstName', label: 'Admin First Name', type: 'text' },
    { name: 'adminLastName', label: 'Admin Last Name', type: 'text' },
    { name: 'adminEmail', label: 'Admin Email', type: 'email' },
    { name: 'adminPassword', label: 'New Password (optional)', type: 'password' },
  ];

  const mapSchoolEditData = (item) => {
    const admin = item.adminUsers?.[0];
    if (!admin || typeof admin !== 'object') return item;
    return {
      ...item,
      adminFirstName: admin.firstName || '',
      adminLastName: admin.lastName || '',
      adminEmail: admin.email || '',
      adminPassword: '',
    };
  };

  return (
    <ResourceListPage
      title={isTeamLeader && !canManageSchools ? `${t('nav.schools')} — ${t('common.myTeams') || 'My Teams'}` : t('nav.schools')}
      useListHook={useSchoolsListForRole}
      useCreateHook={canManageSchools ? schools.useCreate : undefined}
      useUpdateHook={canManageSchools ? schools.useUpdate : undefined}
      canCreate={canManageSchools}
      canEdit={canManageSchools}
      canToggleStatus={canManageSchools}
      statusField="isActive"
      mapEditData={mapSchoolEditData}
      onViewItem={(item) => navigate(`/schools/${item._id}`)}
      createFields={[...schoolBaseFields, ...adminFields]}
      editFields={[...schoolBaseFields, ...editAdminFields]}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'code', label: 'Code' },
        { key: 'region', label: 'Region', render: (s) => s.region?.name || '-' },
        { key: 'maintenanceTeam', label: 'Team', render: (s) => s.maintenanceTeam?.name || '-' },
        { key: 'phone', label: 'Phone' },
        { key: 'isActive', label: 'Status' },
      ]}
    />
  );
}

export function TeamsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { canManageTeams, isTeamLeader } = usePermissions();
  const { data: regionsData } = regions.useList({ limit: 100 });
  const regionOptions = (regionsData?.data || []).map((r) => ({ value: r._id, label: r.name }));

  const teamFields = [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'code', label: 'Code', type: 'text', required: true },
    { name: 'region', label: 'Region', type: 'select', required: true, options: [{ value: '', label: 'Select region' }, ...regionOptions] },
  ];

  return (
    <ResourceListPage
      title={isTeamLeader && !canManageTeams ? `${t('nav.teams')} — ${t('common.myTeams') || 'My Teams'}` : t('nav.teams')}
      useListHook={useTeamsListForRole}
      useCreateHook={canManageTeams ? teams.useCreate : undefined}
      useUpdateHook={canManageTeams ? teams.useUpdate : undefined}
      canCreate={canManageTeams}
      canEdit={canManageTeams}
      canToggleStatus={canManageTeams}
      statusField="isActive"
      fields={teamFields}
      onViewItem={(item) => navigate(`/teams/${item._id}`)}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'code', label: 'Code' },
        { key: 'region', label: 'Region', render: (team) => team.region?.name || '-' },
        { key: 'members', label: 'Members', render: (team) => team.members?.length || 0 },
        { key: 'isActive', label: 'Status' },
      ]}
    />
  );
}

export function WorkersPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { canManageWorkers, isTeamLeader } = usePermissions();
  const { data: teamsData } = teams.useList({ limit: 100 });
  const { data: specialties = [] } = useSpecialties();
  const teamOptions = (teamsData?.data || []).map((team) => ({ value: team._id, label: team.name }));
  const specialtyOptions = specialties.map((s) => ({ value: s._id, label: s.name }));

  const workerCreateFields = [
    { name: 'firstName', label: 'First Name / الاسم', type: 'text', required: true },
    { name: 'lastName', label: 'Last Name / العائلة', type: 'text', required: true },
    { name: 'email', label: 'Email / البريد', type: 'email', required: true },
    { name: 'password', label: 'Password / كلمة المرور', type: 'password', required: true },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'specialty', label: 'Specialty / التخصص', type: 'select', required: true, options: [{ value: '', label: 'Select' }, ...specialtyOptions] },
    { name: 'team', label: 'Team / الفريق', type: 'select', options: [{ value: '', label: 'Select team' }, ...teamOptions] },
  ];

  const workerEditFields = [
    { name: 'employeeId', label: 'Employee ID (auto)', type: 'text', readOnlyOnEdit: true },
    { name: 'specialty', label: 'Specialty', type: 'select', options: [{ value: '', label: 'Select' }, ...specialtyOptions] },
    { name: 'team', label: 'Team', type: 'select', options: [{ value: '', label: 'Select team' }, ...teamOptions] },
    { name: 'isActive', label: 'Status', type: 'select', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
    { name: 'isAvailable', label: 'Available', type: 'select', options: [{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }] },
  ];

  return (
    <ResourceListPage
      title={isTeamLeader && !canManageWorkers ? `${t('nav.workers')} — ${t('common.myTeams') || 'My Teams'}` : t('nav.workers')}
      useListHook={useWorkersListForRole}
      useCreateHook={canManageWorkers ? workers.useCreate : undefined}
      useUpdateHook={canManageWorkers ? workers.useUpdate : undefined}
      canCreate={canManageWorkers}
      canEdit={canManageWorkers}
      createFields={workerCreateFields}
      editFields={workerEditFields}
      onViewItem={(item) => navigate(`/workers/${item._id}`)}
      columns={[
        { key: 'employeeId', label: 'Employee ID' },
        { key: 'user', label: 'Name', render: (w) => (w.user ? `${w.user.firstName} ${w.user.lastName}` : '-') },
        { key: 'specialty', label: 'Specialty', render: (w) => w.specialty?.name || '-' },
        { key: 'team', label: 'Team', render: (w) => w.team?.name || '-' },
        { key: 'isActive', label: 'Status', render: (w) => (w.isActive ? t('common.active') : t('common.inactive')) },
      ]}
    />
  );
}

export function NotificationsPage() {
  return (
    <div className="page-container">
      <h1 className="text-2xl font-bold">Notifications</h1>
    </div>
  );
}

export function AuditPage() {
  return (
    <div className="page-container">
      <h1 className="text-2xl font-bold">Audit Logs</h1>
    </div>
  );
}

export function SLAPage() {
  return (
    <div className="page-container">
      <h1 className="text-2xl font-bold">SLA Management</h1>
    </div>
  );
}

export function PreventivePage() {
  return (
    <div className="page-container">
      <h1 className="text-2xl font-bold">Preventive Maintenance</h1>
      <p className="mt-2 text-gray-500">Schedule recurring maintenance tasks for assets and schools.</p>
    </div>
  );
}
