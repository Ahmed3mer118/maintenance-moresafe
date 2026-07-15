import { useState } from 'react';
import { Plus, Eye, Pencil, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from './ui/Button';
import IconButton from './ui/IconButton';
import { SkeletonCard } from './ui/Card';
import ResourceModal from './ResourceModal';
import { useToast } from './ui/Toast';
import { getErrorMessage } from '../hooks/useApi';

export default function ResourceListPage({
  title,
  useListHook,
  useCreateHook,
  useUpdateHook,
  columns,
  fields = [],
  createFields,
  editFields,
  getViewTitle = (item) => item?.name || 'Details',
  mapEditData,
  onViewItem,
  statusField,
  searchPlaceholder,
  canCreate = true,
  canEdit = true,
  canToggleStatus = true,
}) {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({ page: 1, limit: 20, search: '' });
  const [modal, setModal] = useState({ open: false, mode: 'view', item: null });
  const { data, isLoading, refetch } = useListHook(filters);
  const createMutation = canCreate ? useCreateHook?.() : undefined;
  const updateMutation = canEdit || canToggleStatus ? useUpdateHook?.() : undefined;
  const { addToast } = useToast();
  const items = data?.data || [];
  const pagination = data?.pagination;

  const openModal = (mode, item = null) => setModal({ open: true, mode, item });
  const closeModal = () => setModal({ open: false, mode: 'view', item: null });

  const handleSubmit = async (formData) => {
    try {
      const payload = { ...formData };
      if (payload.isActive !== undefined) payload.isActive = payload.isActive === true || payload.isActive === 'true';
      if (payload.isAvailable !== undefined) payload.isAvailable = payload.isAvailable === true || payload.isAvailable === 'true';
      if (modal.mode === 'add') {
        if (!createMutation) {
          addToast('Create not available', 'error');
          return;
        }
        await createMutation.mutateAsync(payload);
        addToast(t('common.success'), 'success');
      } else if (modal.mode === 'edit') {
        if (!updateMutation) {
          addToast('Update not available', 'error');
          return;
        }
        await updateMutation.mutateAsync({ id: modal.item._id, ...payload });
        addToast(t('common.success'), 'success');
      }
      closeModal();
      refetch();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const toggleStatus = async (item) => {
    if (!updateMutation || !statusField) return;
    try {
      await updateMutation.mutateAsync({
        id: item._id,
        [statusField]: !item[statusField],
      });
      addToast(t('common.success'), 'success');
      refetch();
    } catch (err) {
      addToast(getErrorMessage(err), 'error');
    }
  };

  const modalFields =
    modal.mode === 'add'
      ? createFields || fields
      : modal.mode === 'edit'
        ? editFields || fields
        : fields;

  const modalTitle =
    modal.mode === 'add'
      ? `${t('common.add')} ${title.replace(/s$/, '')}`
      : modal.mode === 'edit'
        ? `${t('common.edit')} ${getViewTitle(modal.item)}`
        : getViewTitle(modal.item);

  return (
    <div className="page-container space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        {createMutation && canCreate && (
          <Button onClick={() => openModal('add')}>
            <Plus className="h-4 w-4" />
            {t('common.add')}
          </Button>
        )}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="input ps-10"
          placeholder={searchPlaceholder || t('common.search')}
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border dark:border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-3 text-start font-medium text-gray-500">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-end font-medium text-gray-500">{t('common.view')}</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-gray-800">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3">
                      {col.key === statusField && statusField ? (
                        canToggleStatus && updateMutation ? (
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          className={`badge cursor-pointer ${item[statusField] ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                        >
                          {item[statusField] ? t('common.active') : t('common.inactive')}
                        </button>
                        ) : (
                        <span className={`badge ${item[statusField] ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80' : 'bg-gray-50 text-gray-600 border-gray-200/90'}`}>
                          {item[statusField] ? t('common.active') : t('common.inactive')}
                        </span>
                        )
                      ) : col.render ? (
                        col.render(item)
                      ) : (
                        item[col.key]
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <IconButton icon={Eye} label={t('common.view')} variant="primary" onClick={() => (onViewItem ? onViewItem(item) : openModal('view', item))} />
                      {updateMutation && canEdit && (
                        <IconButton icon={Pencil} label={t('common.edit')} onClick={() => openModal('edit', item)} />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <p className="py-12 text-center text-gray-500">{t('common.noData')}</p>
          )}
        </div>
      )}

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="secondary" size="sm" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>
            {t('common.previous')}
          </Button>
          <span className="flex items-center text-sm text-gray-500">
            {t('common.page')} {pagination.page} {t('common.of')} {pagination.pages}
          </span>
          <Button variant="secondary" size="sm" disabled={filters.page >= pagination.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>
            {t('common.next')}
          </Button>
        </div>
      )}

      <ResourceModal
        open={modal.open}
        mode={modal.mode}
        title={modalTitle}
        fields={modalFields}
        initialData={
          modal.mode === 'edit' && modal.item && mapEditData
            ? mapEditData(modal.item)
            : modal.item || {}
        }
        onClose={closeModal}
        onSubmit={handleSubmit}
        loading={createMutation?.isPending || updateMutation?.isPending}
      />
    </div>
  );
}
