import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, X } from 'lucide-react';
import api from '../lib/api';
import Button from './ui/Button';
import Input, { Textarea } from './ui/Input';
import { useToast } from './ui/Toast';

export default function MaterialRequestModal({ open, onClose, ticketId, ticketTaskId, workerId }) {
  const { addToast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [lines, setLines] = useState([{ itemId: '', quantity: 1 }]);
  const [notes, setNotes] = useState('');

  const { data: itemsData, isLoading } = useQuery({
    queryKey: ['inventoryOptions', search],
    queryFn: async () => {
      const { data } = await api.get('/inventory/options', { params: { search, limit: 50 } });
      return data.data || [];
    },
    enabled: open,
  });

  const items = itemsData || [];

  const createRequest = useMutation({
    mutationFn: (payload) => api.post('/material-requests', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['materialRequests'] });
      addToast('Material request submitted', 'success');
      onClose?.();
      setLines([{ itemId: '', quantity: 1 }]);
      setNotes('');
    },
    onError: (err) => addToast(err.response?.data?.message || 'Request failed', 'error'),
  });

  if (!open) return null;

  const updateLine = (index, field, value) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
  };

  const addLine = () => setLines((prev) => [...prev, { itemId: '', quantity: 1 }]);
  const removeLine = (index) => setLines((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = () => {
    const validLines = lines.filter((l) => l.itemId && l.quantity > 0);
    if (!validLines.length) {
      addToast('Add at least one item', 'error');
      return;
    }
    createRequest.mutate({
      ticket: ticketId,
      ticketTask: ticketTaskId,
      worker: workerId,
      notes,
      items: validLines.map((l) => ({ item: l.itemId, quantityRequested: Number(l.quantity) })),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel max-w-lg p-0">
        <div className="modal-header">
          <h2 className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">Request Materials / طلب مواد</h2>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e3e9f2] text-muted hover:bg-[#f9fbfe] dark:border-gray-700 dark:hover:bg-gray-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
        <Input
          label="Search items / بحث"
          placeholder="SKU or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-4"
        />

        <div className="space-y-3">
          {lines.map((line, index) => (
            <div key={index} className="flex gap-2">
              <select
                className="input flex-1"
                value={line.itemId}
                onChange={(e) => updateLine(index, 'itemId', e.target.value)}
              >
                <option value="">{isLoading ? 'Loading...' : 'Select item'}</option>
                {items.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.sku} — {item.name} (stock: {item.quantity} {item.unit})
                  </option>
                ))}
              </select>
              <Input
                type="number"
                min="1"
                className="w-20"
                value={line.quantity}
                onChange={(e) => updateLine(index, 'quantity', e.target.value)}
              />
              {lines.length > 1 && (
                <button type="button" onClick={() => removeLine(index)} className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <Button variant="secondary" size="sm" className="mt-2" onClick={addLine}>
          <Plus className="h-4 w-4" /> Add item
        </Button>

        <Textarea
          label="Notes / ملاحظات"
          className="mt-4"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="modal-footer -mx-0 mt-0">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={createRequest.isPending}>
            Submit Request
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}
