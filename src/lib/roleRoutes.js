export const DASHBOARD_ROUTES = {
  super_admin: '/dashboard/admin',
  maintenance_manager: '/dashboard/admin',
  school_admin: '/dashboard/school',
  team_leader: '/dashboard/leader',
  worker: '/dashboard/worker',
  warehouse_keeper: '/dashboard/warehouse',
};

export function getDashboardPath(roles = []) {
  for (const role of Object.keys(DASHBOARD_ROUTES)) {
    if (roles.includes(role)) return DASHBOARD_ROUTES[role];
  }
  return '/dashboard/admin';
}

export function getDashboardNavKey(roles = []) {
  if (roles.includes('super_admin') || roles.includes('maintenance_manager')) return 'nav.dashboardAdmin';
  if (roles.includes('school_admin')) return 'nav.dashboardSchool';
  if (roles.includes('team_leader')) return 'nav.dashboardLeader';
  if (roles.includes('worker')) return 'nav.dashboardWorker';
  if (roles.includes('warehouse_keeper')) return 'nav.dashboardWarehouse';
  return 'nav.dashboard';
}
