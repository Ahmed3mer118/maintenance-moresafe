import { inventory, regions } from '../hooks/useApi';
import ResourceListPage from '../components/ResourceListPage';
import { useTranslation } from 'react-i18next';

const TOOL_CATEGORIES = [
  { value: 'electrical', labelKey: 'inventory.categories.electrical' },
  { value: 'plumbing', labelKey: 'inventory.categories.plumbing' },
  { value: 'ac', labelKey: 'inventory.categories.ac' },
  { value: 'general', labelKey: 'inventory.categories.general' },
  { value: 'consumables', labelKey: 'inventory.categories.consumables' },
];

export default function InventoryPage() {
  const { t } = useTranslation();
  const { data: regionsData } = regions.useList({ limit: 100 });
  const regionOptions = (regionsData?.data || []).map((r) => ({ value: r._id, label: r.name }));
  const categoryOptions = TOOL_CATEGORIES.map((c) => ({ value: c.value, label: t(c.labelKey) }));

  const inventoryFields = [
    { name: 'sku', label: 'SKU', type: 'text', required: true },
    { name: 'name', label: 'Name / الاسم', type: 'text', required: true },
    { name: 'category', label: 'Category / التصنيف', type: 'select', options: [{ value: '', label: 'Select' }, ...categoryOptions] },
    { name: 'unit', label: 'Unit', type: 'text', defaultValue: 'pcs' },
    { name: 'quantity', label: 'Quantity / الكمية', type: 'number' },
    { name: 'minStock', label: 'Min Stock', type: 'number' },
    { name: 'unitCost', label: 'Unit Cost', type: 'number' },
    { name: 'region', label: 'Region', type: 'select', required: true, options: [{ value: '', label: 'Select region' }, ...regionOptions] },
  ];

  return (
    <ResourceListPage
      title={t('nav.inventory')}
      useListHook={inventory.useList}
      useCreateHook={inventory.useCreate}
      useUpdateHook={inventory.useUpdate}
      fields={inventoryFields}
      columns={[
        { key: 'sku', label: 'SKU' },
        { key: 'name', label: 'Name' },
        { key: 'category', label: 'Category', render: (i) => i.category || '-' },
        { key: 'quantity', label: 'Qty' },
        { key: 'minStock', label: 'Min Stock' },
      ]}
    />
  );
}
