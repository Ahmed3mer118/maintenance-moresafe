import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Users, X } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input, { Select } from '../ui/Input';
import api from '../../lib/api';
import { useToast } from '../ui/Toast';
import { getErrorMessage } from '../../hooks/useApi';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  region: '',
  teamIds: [],
  isActive: true,
};

function TeamLeaderModal({ open, mode, leader, regions, teams, onClose, onSaved }) {
  const { addToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && leader) {
      setForm({
        firstName: leader.firstName || '',
        lastName: leader.lastName || '',
        email: leader.email || '',
        password: '',
        phone: leader.phone || '',
        region: leader.region?._id || leader.region || '',
        teamIds: (leader.teams || []).map((t) => t._id),
        isActive: leader.isActive !== false,
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, mode, leader]);

  if (!open) return null;

  const toggleTeam = (teamId) => {
    setForm((prev) => ({
      ...prev,
      teamIds: prev.teamIds.includes(teamId)
        ? prev.teamIds.filter((id) => id !== teamId)
        : [...prev.teamIds, teamId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.region) {
      addToast('Please fill required fields / املأ الحقول المطلوبة', 'error');
      return;
    }
    if (mode === 'add' && !form.password) {
      addToast('Password is required / كلمة المرور مطلوبة', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        region: form.region,
        teamIds: form.teamIds,
        isActive: form.isActive,
      };
      if (form.password) payload.password = form.password;

      if (mode === 'add') {
        await api.post('/team-leaders', payload);
        addToast('Team leader created / تم إنشاء القائد', 'success');
      } else {
        await api.put(`/team-leaders/${leader._id}`, payload);
        addToast('Team leader updated / تم التحديث', 'success');
      }
      onSaved();
      onClose();
      setForm(emptyForm);
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredTeams = form.region
    ? teams.filter((t) => (t.region?._id || t.region)?.toString() === form.region.toString())
    : teams;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-elevated dark:bg-gray-900">
        <div className="flex items-center justify-between border-b px-4 py-3 dark:border-gray-800">
          <h2 className="text-lg font-semibold">
            {mode === 'add' ? 'New Team Leader / قائد جديد' : 'Edit Team Leader / تعديل القائد'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="First Name / الاسم الأول *"
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              required
            />
            <Input
              label="Last Name / اسم العائلة *"
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              required
            />
          </div>
          <Input
            label="Email / البريد *"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            label={mode === 'add' ? 'Password / كلمة المرور *' : 'New Password (optional)'}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={mode === 'add'}
          />
          <Input
            label="Phone / الهاتف"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Select
            label="Region / المنطقة *"
            value={form.region}
            onChange={(e) => setForm({ ...form, region: e.target.value, teamIds: [] })}
            options={[
              { value: '', label: 'Select region / اختر المنطقة' },
              ...regions.map((r) => ({ value: r._id, label: r.name })),
            ]}
          />

          <div>
            <p className="label">Teams / الفرق (يمكن اختيار أكثر من فريق)</p>
            {!form.region ? (
              <p className="text-sm text-gray-500">Select a region first / اختر المنطقة أولاً</p>
            ) : filteredTeams.length === 0 ? (
              <p className="text-sm text-gray-500">No teams in this region</p>
            ) : (
              <div className="mt-2 max-h-40 space-y-2 overflow-y-auto rounded-lg border p-3 dark:border-gray-700">
                {filteredTeams.map((team) => (
                  <label key={team._id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.teamIds.includes(team._id)}
                      onChange={() => toggleTeam(team._id)}
                      className="rounded border-gray-300"
                    />
                    <span>
                      {team.name} ({team.code})
                      {team.leader &&
                        String(team.leader._id || team.leader) !== String(leader?._id) && (
                          <span className="ms-1 text-xs text-amber-600"> — will replace current leader</span>
                        )}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t pt-4 dark:border-gray-800">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {mode === 'add' ? 'Create / إنشاء' : 'Save / حفظ'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function TeamLeadersPanel({ initialLeaders = [] }) {
  const qc = useQueryClient();
  const [modal, setModal] = useState({ open: false, mode: 'add', leader: null });

  const toList = (payload) => (Array.isArray(payload) ? payload : payload?.data || []);

  const {
    data: leaders = initialLeaders,
    refetch,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['teamLeaders'],
    queryFn: async () => {
      const { data: res } = await api.get('/team-leaders');
      return toList(res.data);
    },
    placeholderData: initialLeaders,
    retry: 1,
  });

  const { data: regionsData } = useQuery({
    queryKey: ['regions', { limit: 100 }],
    queryFn: async () => {
      const { data: res } = await api.get('/regions', { params: { limit: 100 } });
      return toList(res.data);
    },
  });

  const { data: teamsData } = useQuery({
    queryKey: ['teams', { limit: 100 }],
    queryFn: async () => {
      const { data: res } = await api.get('/teams', { params: { limit: 100 } });
      return toList(res.data);
    },
  });

  const regions = regionsData || [];
  const teams = teamsData || [];

  const handleSaved = () => {
    refetch();
    qc.invalidateQueries({ queryKey: ['dashboard'] });
    qc.invalidateQueries({ queryKey: ['teams'] });
  };

  const openAdd = () => {
    setModal({ open: true, mode: 'add', leader: null });
  };

  const openEdit = (leader) => {
    setModal({ open: true, mode: 'edit', leader });
  };

  const closeModal = () => {
    setModal({ open: false, mode: 'add', leader: null });
  };

  return (
    <Card
      title="Team Leaders / قادة الفرق"
      action={
        <Button size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Leader / إضافة قائد
        </Button>
      }
    >
      {isLoading ? (
        <p className="py-8 text-center text-sm text-gray-500">Loading team leaders...</p>
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
          <p className="font-medium">Could not load team leaders / تعذّر تحميل القادة</p>
          <p className="mt-1">{getErrorMessage(error)}</p>
          <p className="mt-2 text-xs">Make sure the backend is restarted after the latest update.</p>
        </div>
      ) : leaders.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No team leaders yet — create one and assign teams
          <br />
          لا يوجد قادة — أنشئ قائداً واربطه بالفرق
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-start">Leader / القائد</th>
                <th className="px-3 py-2 text-start">Email</th>
                <th className="px-3 py-2 text-start">Region</th>
                <th className="px-3 py-2 text-start">Teams / الفرق</th>
                <th className="px-3 py-2 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {leaders.map((leader) => (
                <tr key={leader._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-3 py-2 font-medium">
                    {leader.firstName} {leader.lastName}
                  </td>
                  <td className="px-3 py-2 text-gray-600">{leader.email}</td>
                  <td className="px-3 py-2">{leader.region?.name || '—'}</td>
                  <td className="px-3 py-2">
                    {leader.teams?.length ? (
                      <div className="flex flex-wrap gap-1">
                        {leader.teams.map((team) => (
                          <span
                            key={team._id}
                            className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700 dark:bg-brand-900/30"
                          >
                            <Users className="h-3 w-3" />
                            {team.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-amber-600">No teams assigned</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-end">
                    <Button type="button" size="sm" variant="secondary" onClick={() => openEdit(leader)}>
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <TeamLeaderModal
        open={modal.open}
        mode={modal.mode}
        leader={modal.leader}
        regions={regions}
        teams={teams}
        onClose={closeModal}
        onSaved={handleSaved}
      />
    </Card>
  );
}
