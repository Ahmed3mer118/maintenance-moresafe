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

export default function Layout({ children }) {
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
    <div className="flex min-h-screen w-full">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 z-50 flex w-64 flex-shrink-0 flex-col bg-white shadow-elevated transition-transform duration-300 ease-in-out dark:bg-gray-900',
          isRtl ? 'right-0' : 'left-0',
          'lg:static lg:translate-x-0',
          sidebarOpen
            ? 'translate-x-0'
            : isRtl
              ? 'translate-x-full lg:translate-x-0'
              : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-4 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <Wrench className="h-7 w-7 shrink-0 text-brand-600" />
            <span className="truncate font-bold text-brand-700 dark:text-brand-400">{t('app.name')}</span>
          </div>
          <button type="button" className="shrink-0 lg:hidden" onClick={() => dispatch(setSidebarOpen(false))}>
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
                  'mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="truncate">{t(labelKey)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t p-3 dark:border-gray-800">
          <div className="mb-2 truncate px-3 text-xs text-gray-500">
            {user?.firstName} {user?.lastName}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className="truncate">{t('app.logout')}</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b bg-white/80 px-4 backdrop-blur dark:border-gray-800 dark:bg-gray-900/80">
          <button type="button" className="shrink-0 lg:hidden" onClick={() => dispatch(setSidebarOpen(true))}>
            <Menu className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1" />
          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={() => dispatch(toggleDarkMode())}
              className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <NavLink to="/notifications" className="relative rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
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
