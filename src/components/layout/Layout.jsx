import { memo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  MapPin,
  Wrench,
  FolderTree,
  Package,
  FileText,
  Bell,
  ScrollText,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Shield,
  Calendar,
  ClipboardList,
  Settings,
  UserCog,
} from 'lucide-react';
import { logout, toggleDarkMode, setSidebarOpen, selectDarkMode, selectUnreadCount } from '../../store/authSlice';
import { cn } from '../../lib/utils';
import { getDashboardPath, getDashboardNavKey } from '../../lib/roleRoutes';
import LanguageSwitcher from './LanguageSwitcher';

function Layout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const darkMode = useSelector(selectDarkMode);
  const unreadCount = useSelector(selectUnreadCount);
  const user = useSelector((s) => s.auth.user);
  const sidebarOpen = useSelector((s) => s.auth.sidebarOpen);

  const userRoles = user?.roles || [];
  const dashboardPath = getDashboardPath(userRoles);

  const navItems = [
    { to: dashboardPath, icon: LayoutDashboard, labelKey: getDashboardNavKey(userRoles), roles: ['all'], end: true },
    { to: '/tickets', icon: Ticket, labelKey: 'nav.tickets', roles: ['super_admin', 'maintenance_manager', 'team_leader', 'school_admin', 'warehouse_keeper'] },
    { to: '/my-tasks', icon: ClipboardList, labelKey: 'nav.myTasks', roles: ['worker'] },
    { to: '/settings', icon: Settings, labelKey: 'nav.settings', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/regions', icon: MapPin, labelKey: 'nav.regions', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/schools', icon: Building2, labelKey: 'nav.schools', roles: ['super_admin', 'maintenance_manager', 'team_leader'] },
    { to: '/teams', icon: Users, labelKey: 'nav.teams', roles: ['super_admin', 'maintenance_manager', 'team_leader'] },
    { to: '/team-leaders', icon: UserCog, labelKey: 'nav.teamLeaders', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/workers', icon: Wrench, labelKey: 'nav.workers', roles: ['super_admin', 'maintenance_manager', 'team_leader'] },
    { to: '/categories', icon: FolderTree, labelKey: 'nav.categories', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/inventory', icon: Package, labelKey: 'nav.inventory', roles: ['super_admin', 'maintenance_manager', 'warehouse_keeper'] },
    { to: '/material-requests', icon: Package, labelKey: 'nav.materialRequests', roles: ['worker', 'team_leader', 'warehouse_keeper'] },
    { to: '/reports', icon: FileText, labelKey: 'nav.reports', roles: ['super_admin', 'maintenance_manager', 'team_leader', 'school_admin'] },
    { to: '/sla', icon: Shield, labelKey: 'nav.sla', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/preventive', icon: Calendar, labelKey: 'nav.preventive', roles: ['super_admin', 'maintenance_manager'] },
    { to: '/audit', icon: ScrollText, labelKey: 'nav.audit', roles: ['super_admin', 'maintenance_manager'] },
  ];

  const filteredNav = navItems.filter(
    (item) =>
      item.roles.includes('all') ||
      item.roles.some((r) => userRoles.includes(r))
  );

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen w-full bg-[#f4f7fb] dark:bg-gray-950">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[rgba(15,36,64,0.5)] backdrop-blur-sm lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 z-50 flex w-[264px] flex-shrink-0 flex-col bg-gradient-to-b from-navy to-[#28456e] shadow-elevated transition-transform duration-300 ease-in-out',
          isRtl ? 'start-0' : 'start-0',
          'lg:static lg:translate-x-0',
          sidebarOpen
            ? 'translate-x-0'
            : isRtl
              ? 'translate-x-full lg:translate-x-0'
              : '-translate-x-full lg:translate-x-0'
        )}
        aria-label={t('app.name')}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 shadow-nav-active">
              <Wrench className="h-5 w-5 shrink-0 text-white" />
            </div>
            <span className="truncate text-sm font-extrabold text-white">{t('app.name')}</span>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-xl p-1.5 text-[#cdd9ea] hover:bg-white/10 lg:hidden"
            onClick={() => dispatch(setSidebarOpen(false))}
            aria-label={t('layout.closeMenu')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3">
          {filteredNav.map(({ to, icon: Icon, labelKey, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => dispatch(setSidebarOpen(false))}
              className={({ isActive }) =>
                cn(
                  'mb-1 flex items-center gap-3 rounded-[11px] px-3 py-2.5 text-[13px] font-semibold transition-all',
                  isActive
                    ? 'bg-brand-500 text-white shadow-nav-active'
                    : 'text-[#cdd9ea] hover:bg-white/10'
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 bg-[#1a3354] p-3">
          <div className="mb-2 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-600 text-xs font-bold text-white">
              {user?.firstName?.[0]}
              {user?.lastName?.[0]}
            </div>
            <div className="min-w-0 truncate text-xs text-[#cdd9ea]">
              {user?.firstName} {user?.lastName}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-[11px] px-3 py-2.5 text-[13px] font-semibold text-red-300 transition-colors hover:bg-white/10"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t('app.logout')}</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-[#e8edf4] bg-white/95 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/95">
          <button
            type="button"
            className="shrink-0 rounded-xl p-2 text-navy hover:bg-[#f9fbfe] dark:text-gray-200 dark:hover:bg-gray-800 lg:hidden"
            onClick={() => dispatch(setSidebarOpen(true))}
            aria-label={t('layout.openMenu')}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1" />
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => dispatch(toggleDarkMode())}
              className="rounded-xl border border-[#e3e9f2] p-2 text-navy hover:bg-[#f9fbfe] dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              aria-label={darkMode ? t('theme.light') : t('theme.dark')}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <NavLink
              to="/notifications"
              className="relative rounded-xl border border-[#e3e9f2] p-2 text-navy hover:bg-[#f9fbfe] dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
              aria-label={
                unreadCount > 0
                  ? t('layout.notificationsUnread', { count: unreadCount > 9 ? '9+' : unreadCount })
                  : t('layout.notifications')
              }
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-black text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </NavLink>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default memo(Layout);
