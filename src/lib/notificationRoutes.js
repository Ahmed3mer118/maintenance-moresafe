import { getDashboardPath } from './roleRoutes';

function pickId(value) {
  if (!value) return null;
  if (typeof value === 'object') return value._id || value.id || null;
  return String(value);
}

export function resolveNotificationPath(notification, user) {
  if (!notification) return null;

  const direct = notification.link || notification.url || notification.actionUrl || notification.href;
  if (direct && typeof direct === 'string' && direct.startsWith('/')) return direct;

  const roles = user?.roles || [];
  const type = String(notification.type || notification.event || notification.category || '').toLowerCase();
  const meta = notification.metadata || notification.data || notification.payload || {};

  const ticketId = pickId(notification.ticket) || pickId(meta.ticket) || pickId(meta.ticketId);
  const taskId = pickId(notification.task) || pickId(meta.task) || pickId(meta.taskId);
  const materialRequestId =
    pickId(notification.materialRequest) ||
    pickId(notification.request) ||
    pickId(meta.materialRequest) ||
    pickId(meta.materialRequestId) ||
    pickId(meta.requestId);

  if (materialRequestId || type.includes('material')) {
    return '/material-requests';
  }

  if (taskId || type.includes('task') || type.includes('review') || type.includes('rework')) {
    if (roles.includes('worker')) return taskId ? `/my-tasks/${taskId}` : '/my-tasks';
    if (roles.includes('team_leader')) return taskId ? `/leader/tasks/${taskId}` : '/dashboard/leader';
    if (ticketId) return `/tickets/${ticketId}`;
    return getDashboardPath(roles);
  }

  if (ticketId || type.includes('ticket') || type.includes('sla')) {
    return ticketId ? `/tickets/${ticketId}` : '/tickets';
  }

  if (type.includes('inventory') || type.includes('stock')) {
    if (roles.includes('warehouse_keeper') || roles.includes('super_admin') || roles.includes('maintenance_manager')) {
      return '/inventory';
    }
  }

  if (roles.includes('school_admin')) return '/dashboard/school';
  if (roles.includes('team_leader')) return '/dashboard/leader';
  if (roles.includes('worker')) return '/dashboard/worker';
  if (roles.includes('warehouse_keeper')) return '/dashboard/warehouse';

  return getDashboardPath(roles);
}

export function notificationTypeStyle(type = '') {
  const t = String(type).toLowerCase();
  if (t.includes('error') || t.includes('reject') || t.includes('sla')) {
    return 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-900/20 dark:text-red-200';
  }
  if (t.includes('success') || t.includes('approve') || t.includes('closed')) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-200';
  }
  if (t.includes('material') || t.includes('warning') || t.includes('waiting')) {
    return 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-200';
  }
  return 'border-[#e3e9f2] bg-white text-navy dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100';
}
