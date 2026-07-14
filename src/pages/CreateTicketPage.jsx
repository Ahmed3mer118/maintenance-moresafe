import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { useCreateTicket, useCategories } from '../hooks/useApi';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Input, { Select, Textarea } from '../components/ui/Input';
import Card from '../components/ui/Card';
import { selectUser } from '../store/authSlice';
import { useEffect } from 'react';
import api from '../lib/api';

const schema = z.object({
  school: z.string().min(1, 'School required'),
  category: z.string().min(1, 'Category required'),
  subcategoryId: z.string().min(1, 'Subcategory required'),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  title: z.string().min(3, 'Title required'),
  description: z.string().min(10, 'Description required'),
});

export default function CreateTicketPage() {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const isSchoolAdmin = user?.roles?.includes('school_admin');
  const { addToast } = useToast();
  const createTicket = useCreateTicket();
  const { data: categories = [] } = useCategories();

  const { data: profile } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } = await api.get('/auth/me');
      return data.data;
    },
    enabled: isSchoolAdmin,
  });

  const schoolFromUser = profile?.school || user?.school;
  const schoolId = schoolFromUser?._id || schoolFromUser || '';
  const schoolName = schoolFromUser?.name || 'مدرستك / Your school';

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'medium', school: '' },
  });

  useEffect(() => {
    if (isSchoolAdmin && schoolId) {
      setValue('school', schoolId);
    }
  }, [isSchoolAdmin, schoolId, setValue]);

  const categoryId = watch('category');
  const category = categories.find((c) => c._id === categoryId);

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        school: isSchoolAdmin ? schoolId : data.school,
      };
      if (!payload.school) {
        addToast('School is required — المدرسة غير مرتبطة بحسابك', 'error');
        return;
      }
      const res = await createTicket.mutateAsync(payload);
      addToast('Ticket created successfully', 'success');
      navigate(`/tickets/${res.data.data._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create ticket', 'error');
    }
  };

  if (isSchoolAdmin && !schoolId) {
    return (
      <div className="page-container max-w-2xl">
        <Card>
          <p className="text-center text-gray-500">جاري تحميل بيانات المدرسة...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page-container max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">Create Maintenance Ticket / بلاغ صيانة</h1>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {isSchoolAdmin ? (
            <div className="rounded-lg border border-brand-200 bg-brand-50 p-4 dark:border-brand-800 dark:bg-brand-900/20">
              {/* <p className="text-xs font-medium uppercase tracking-wide text-brand-600">School / المدرسة</p> */}
              <p className="mt-1 text-lg font-semibold">{schoolName}</p>
              {/* <p className="mt-1 text-xs text-gray-500">البلاغ يُسجّل تلقائياً على مدرستك</p> */}
              <input type="hidden" {...register('school')} value={schoolId} />
            </div>
          ) : (
            <p className="text-sm text-gray-500">Only school admins can create tickets from this page.</p>
          )}

          <Select
            label="Category / الفئة"
            error={errors.category?.message}
            options={[
              { value: '', label: 'Select category' },
              ...categories.map((c) => ({ value: c._id, label: c.name })),
            ]}
            {...register('category', {
              onChange: () => setValue('subcategoryId', ''),
            })}
          />

          {category && (
            <Select
              label="Subcategory / النوع"
              error={errors.subcategoryId?.message}
              options={[
                { value: '', label: 'Select subcategory' },
                ...category.subcategories.map((s) => ({ value: s._id, label: s.name })),
              ]}
              {...register('subcategoryId')}
            />
          )}

          <Select
            label="Priority / الأولوية"
            error={errors.priority?.message}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'critical', label: 'Critical' },
            ]}
            {...register('priority')}
          />

          <Input label="Title / العنوان" error={errors.title?.message} {...register('title')} />
          <Textarea label="Description / الوصف" error={errors.description?.message} {...register('description')} rows={5} />

          <div className="flex gap-3">
            <Button type="submit" loading={isSubmitting} disabled={!isSchoolAdmin}>Submit Ticket</Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
