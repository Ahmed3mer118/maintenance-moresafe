import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Search, Trash2 } from 'lucide-react';
import { categories as categoryHooks } from '../hooks/useApi';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ResourceModal from '../components/ResourceModal';
import Input from '../components/ui/Input';
import { SkeletonCard } from '../components/ui/Card';
import { useToast } from '../components/ui/Toast';
import { getErrorMessage } from '../hooks/useApi';

const categoryFields = [
  { name: 'name', label: 'Name / الاسم', type: 'text', required: true },
  { name: 'key', label: 'Key', type: 'text', required: true },
  { name: 'description', label: 'Description / الوصف', type: 'textarea' },
];

function SubcategoryEditor({ subcategories, onChange }) {
  const { t } = useTranslation();
  const [newName, setNewName] = useState('');
  const [newKey, setNewKey] = useState('');
  const [editingIdx, setEditingIdx] = useState(null);
  const [editName, setEditName] = useState('');
  const [editKey, setEditKey] = useState('');

  const addSub = () => {
    if (!newName.trim() || !newKey.trim()) return;
    onChange([...subcategories, { name: newName.trim(), key: newKey.trim() }]);
    setNewName('');
    setNewKey('');
  };

  const startEdit = (idx) => {
    setEditingIdx(idx);
    setEditName(subcategories[idx].name);
    setEditKey(subcategories[idx].key);
  };

  const saveEdit = () => {
    if (editingIdx === null) return;
    const updated = [...subcategories];
    updated[editingIdx] = {
      ...updated[editingIdx],
      name: editName.trim(),
      key: editKey.trim(),
    };
    onChange(updated);
    setEditingIdx(null);
  };

  const removeSub = (idx) => {
    onChange(subcategories.filter((_, i) => i !== idx));
  };

  const preventFormSubmit = (e) => {
    if (e.key === 'Enter') e.preventDefault();
  };

  return (
    <div className="space-y-3 rounded-lg border p-3 dark:border-gray-700">
      <p className="text-sm font-medium">Subcategories / الأصناف الفرعية</p>

      {subcategories.length === 0 && (
        <p className="text-xs text-gray-400">No subcategories yet</p>
      )}

      <div className="space-y-2">
        {subcategories.map((sub, idx) => (
          <div key={sub._id || idx} className="flex flex-wrap items-center gap-2 rounded-md bg-gray-50 p-2 dark:bg-gray-800">
            {editingIdx === idx ? (
              <>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} onKeyDown={preventFormSubmit} placeholder="Name" className="flex-1" />
                <Input value={editKey} onChange={(e) => setEditKey(e.target.value)} onKeyDown={preventFormSubmit} placeholder="Key" className="w-28" />
                <Button type="button" size="sm" onClick={saveEdit}>{t('common.save')}</Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => setEditingIdx(null)}>{t('common.cancel')}</Button>
              </>
            ) : (
              <>
                <span className="flex-1 text-sm font-medium">{sub.name}</span>
                <span className="font-mono text-xs text-gray-400">{sub.key}</span>
                <Button type="button" size="sm" variant="secondary" onClick={() => startEdit(idx)}>
                  <Pencil className="h-3 w-3" />
                </Button>
                <Button type="button" size="sm" variant="danger" onClick={() => removeSub(idx)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3 dark:border-gray-700">
        <Input value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={preventFormSubmit} placeholder="Subcategory name" className="flex-1" />
        <Input value={newKey} onChange={(e) => setNewKey(e.target.value)} onKeyDown={preventFormSubmit} placeholder="Key" className="w-28" />
        <Button type="button" size="sm" onClick={addSub}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
    </div>
  );
}

export default function CategoriesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const { data, isLoading, refetch } = categoryHooks.useList({ limit: 100, search });
  const categories = data?.data || [];
  const createMutation = categoryHooks.useCreate();
  const updateMutation = categoryHooks.useUpdate();
  const { addToast } = useToast();
  const [modal, setModal] = useState({ open: false, mode: 'add', item: null });
  const [subcategories, setSubcategories] = useState([]);

  const openEdit = (cat) => {
    setSubcategories(cat.subcategories || []);
    setModal({ open: true, mode: 'edit', item: cat });
  };

  const openAdd = () => {
    setSubcategories([]);
    setModal({ open: true, mode: 'add', item: null });
  };

  const handleSubmit = async (formData) => {
    try {
      const payload = { ...formData, subcategories };
      if (modal.mode === 'add') {
        await createMutation.mutateAsync(payload);
      } else {
        await updateMutation.mutateAsync({ id: modal.item._id, ...payload });
      }
      addToast(t('common.success'), 'success');
      setModal({ open: false, mode: 'add', item: null });
      refetch();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="page-container space-y-3">
        {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className="page-container space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">{t('nav.categories')}</h1>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4" /> {t('common.add')}
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="input ps-10"
          placeholder={t('common.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat._id} title={cat.name}>
            <p className="mb-1 font-mono text-xs text-gray-400">{cat.key}</p>
            <p className="mb-3 text-sm text-gray-500">{cat.subcategories?.length || 0} subcategories</p>
            <div className="mb-3 flex flex-wrap gap-1">
              {cat.subcategories?.map((sub) => (
                <span key={sub._id} className="badge bg-gray-100 text-gray-700 dark:bg-gray-800">
                  {sub.name}
                </span>
              ))}
            </div>
            <Button size="sm" variant="secondary" onClick={() => openEdit(cat)}>
              <Pencil className="h-4 w-4" /> {t('common.edit')}
            </Button>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <p className="py-12 text-center text-gray-500">{t('common.noData')}</p>
      )}

      <ResourceModal
        open={modal.open}
        mode={modal.mode}
        title={modal.mode === 'add' ? t('common.add') : t('common.edit')}
        fields={categoryFields}
        initialData={modal.item || {}}
        onClose={() => setModal({ open: false, mode: 'add', item: null })}
        onSubmit={handleSubmit}
        loading={createMutation.isPending || updateMutation.isPending}
        extraContent={<SubcategoryEditor subcategories={subcategories} onChange={setSubcategories} />}
      />
    </div>
  );
}

