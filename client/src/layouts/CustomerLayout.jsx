import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  PackageCheck,
  Search,
  Sparkles,
  FolderKanban,
  ShieldCheck,
  MessageSquare,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Compass,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import ThemeToggle from '../components/ThemeToggle';

const CustomerLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const { unreadNotifications, unreadMessages } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/report-lost', label: 'Report Lost Item', icon: FilePlus2 },
    { to: '/report-found', label: 'Report Found Item', icon: PackageCheck },
    { to: '/explore', label: 'Explore Found Items', icon: Search },
    { to: '/matches', label: 'Potential Matches', icon: Sparkles },
    { to: '/my-reports', label: 'My Reports', icon: FolderKanban },
    { to: '/claims', label: 'Claims & Recovery', icon: ShieldCheck },
    { to: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-deep-indigo text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <span className="font-headline font-bold text-lg">LifeLink</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {user?.city ? `${user.area ? `${user.area}, ` : ''}${user.city}` : user?.email}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </span>
            {badge > 0 && (
              <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-deep-indigo text-white">
                {badge}
              </span>
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold text-soft-teal dark:text-dark-secondary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container mt-3"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Switch to Admin Console</span>
          </NavLink>
        )}
      </nav>

      <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Theme
          </span>
          <ThemeToggle compact />
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-DEFAULT text-sm font-semibold text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col lg:flex-row overflow-hidden bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Mobile Sticky Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-headline font-bold text-lg">LifeLink</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/notifications" className="relative p-2">
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-accent" />
            )}
          </Link>
          <ThemeToggle compact />
        </div>
      </header>

      {/* Desktop Fixed/Sticky Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest h-full z-10 shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Independently Scrollable Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CustomerLayout;
