import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Users,
  PackageSearch,
  ShieldCheck,
  RefreshCw,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/admin', label: 'Analytics Overview', icon: BarChart3, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/items', label: 'Item Moderation', icon: PackageSearch },
    { to: '/admin/claims', label: 'Claim Reviews', icon: ShieldCheck },
    { to: '/admin/recoveries', label: 'Recovery Activity', icon: RefreshCw },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-dark-outline-variant/40 shrink-0">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-soft-teal text-white flex items-center justify-center">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <span className="font-headline font-bold text-base block leading-none">LifeLink</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-soft-teal dark:text-dark-secondary">
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-sm"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <p className="text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Signed in as Admin
        </p>
        <p className="text-sm font-semibold truncate mt-0.5">{user?.name}</p>
        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          {user?.email}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        <NavLink
          to="/dashboard"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-deep-indigo dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container mt-4"
        >
          <ArrowLeftRight className="w-4 h-4 shrink-0" />
          <span>Customer View</span>
        </NavLink>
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
      <header className="lg:hidden sticky top-0 z-30 h-16 px-4 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="p-2 rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-headline font-bold">LifeLink Admin</span>
        </div>
        <ThemeToggle compact />
      </header>

      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-r border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest h-screen">
        <SidebarContent />
      </aside>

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

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
