import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wrench } from 'lucide-react';
import api from '../lib/api';
import { setCredentials } from '../store/authSlice';
import { useToast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password required'),
});

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      const res = await api.post('/auth/login', data);
      dispatch(setCredentials(res.data.data));
      addToast(t('login.welcome'), 'success');
      navigate('/');
    } catch (err) {
      addToast(err.response?.data?.message || t('common.error'), 'error');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-[#28456e] to-[#1a3354] p-4">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e3e9f2]/80 bg-white shadow-card dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-[#e8edf4] bg-gradient-to-b from-[#fafbfd] to-white px-8 py-8 text-center dark:border-gray-800 dark:from-gray-900 dark:to-gray-900">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[13px] bg-brand-500 shadow-btn-primary">
            <Wrench className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">
            {t('app.name')}
          </h1>
          <p className="mt-1 text-sm text-muted">{t('login.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-8">
          <Input
            label={t('login.email')}
            type="email"
            placeholder="admin@erp.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label={t('login.password')}
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            {t('login.submit')}
          </Button>
        </form>

        {/* <p className="border-t border-[#e8edf4] px-8 py-4 text-center text-[11px] text-muted dark:border-gray-800">
          {t('login.demo')}
        </p> */}
      </div>
    </div>
  );
}
