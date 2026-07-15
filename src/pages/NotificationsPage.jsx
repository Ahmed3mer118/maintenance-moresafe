import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from '../hooks/useApi';
import { selectUser, setUnreadCount } from '../store/authSlice';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { SkeletonCard } from '../components/ui/Card';
import { formatDate } from '../lib/utils';
import { resolveNotificationPath, notificationTypeStyle } from '../lib/notificationRoutes';
import { useEffect } from 'react';

export default function NotificationsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const { data, isLoading, refetch } = useNotifications({ limit: 50 });
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = data?.items || [];

  useEffect(() => {
    if (typeof data?.unread === 'number') {
      dispatch(setUnreadCount(data.unread));
    }
  }, [data?.unread, dispatch]);

  const handleOpen = async (notification) => {
    const path = resolveNotificationPath(notification, user);
    if (!notification.isRead && notification._id) {
      try {
        await markRead.mutateAsync(notification._id);
      } catch {
        /* keep navigation even if mark-read fails */
      }
    }
    if (path) navigate(path);
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead.mutateAsync();
      refetch();
    } catch {
      /* noop */
    }
  };

  const labelFor = (notification) => {
    const isEn = i18n.language === 'en';
    return {
      title: (isEn && notification.titleEn) || notification.title || t('notifications.genericTitle'),
      message: (isEn && notification.messageEn) || notification.message || '',
    };
  };

  return (
    <div className="page-container space-y-4 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-navy dark:text-gray-100">
            {t('nav.notifications')}
          </h1>
          <p className="text-sm text-muted">{t('notifications.subtitle')}</p>
        </div>
        {items.some((n) => !n.isRead) && (
          <Button variant="secondary" size="sm" onClick={handleMarkAll} loading={markAllRead.isPending}>
            <CheckCheck className="h-4 w-4" />
            {t('notifications.markAllRead')}
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : items.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center py-12 text-center">
            <Bell className="mb-3 h-10 w-10 text-muted" />
            <p className="font-medium text-muted">{t('notifications.empty')}</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((notification) => {
            const { title, message } = labelFor(notification);
            return (
              <div
                key={notification._id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(notification)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpen(notification);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-4 text-sm transition-shadow hover:shadow-card ${notificationTypeStyle(notification.type)} ${
                  !notification.isRead ? 'ring-2 ring-brand-200/80 dark:ring-brand-700/50' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{title}</p>
                    {message && <p className="mt-1 text-[13px] leading-relaxed opacity-90">{message}</p>}
                    <p className="mt-2 text-[10px] text-muted">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>
                  {!notification.isRead && (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
