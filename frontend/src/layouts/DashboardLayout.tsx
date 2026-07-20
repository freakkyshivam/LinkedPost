import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Hash, FileText, Key, LogOut,
  Linkedin, Menu, X, ChevronRight, CalendarClock, Settings, Home, PenSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

const IS_V2 = true;

const navItems = [
  { to: '/', icon: Home, label: 'Home', end: true },
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  ...(!IS_V2 ? [
    { to: '/dashboard/topics', icon: Hash, label: 'Topics' },
    { to: '/dashboard/scheduler', icon: CalendarClock, label: 'Scheduler' },
  ] : [
    { to: '/dashboard/queue', icon: CalendarClock, label: 'Queue' },
  ]),
  { to: '/dashboard/posts', icon: FileText, label: 'Posts' },
  { to: '/dashboard/compose', icon: PenSquare, label: 'Compose Post' },
  { to: '/dashboard/keys', icon: Key, label: 'API Keys' },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    toast('Signing out...', 'info');
    await logout();
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() ?? '?';

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={cn(
      'flex flex-col h-full',
      mobile ? 'p-0' : ''
    )}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border-subtle">
        <div className="w-8 h-8 bg-accent-blue rounded-lg flex items-center justify-center shrink-0">
          <Linkedin className="w-4 h-4 text-white" />
        </div>
        <span className="font-display text-base font-bold text-text-primary tracking-tight">LinkedPost</span>
        <span className="text-[10px] font-semibold text-accent-blue-bright bg-accent-blue/10 border border-accent-blue/20 px-1.5 py-0.5 rounded-md uppercase tracking-wider">v2</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-[10px] font-semibold text-text-dim uppercase tracking-widest px-3 mb-2">Menu</p>
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group relative',
              isActive
                ? 'bg-accent-blue/10 text-accent-blue-bright border border-accent-blue/20'
                : 'text-text-muted hover:text-text-secondary hover:bg-bg-overlay'
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-accent-blue-bright' : 'text-text-muted group-hover:text-text-secondary')} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight className="w-3 h-3 text-accent-blue/60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-border-subtle space-y-1">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-bg-overlay border border-border-subtle">
          <div className="w-7 h-7 rounded-lg bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-accent-blue-bright">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            {user?.name && (
              <p className="text-xs font-medium text-text-primary truncate">{user.name}</p>
            )}
            <p className="text-[11px] text-text-muted truncate">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-muted hover:text-accent-red hover:bg-accent-red/5 transition-all duration-150 group"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg-base flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-bg-surface border-r border-border-subtle sticky top-0 h-screen">
        <Sidebar />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        'lg:hidden fixed top-0 left-0 z-50 w-64 h-full bg-bg-surface border-r border-border-subtle transition-transform duration-200',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <Sidebar mobile />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-14 bg-bg-base/80 backdrop-blur-md border-b border-border-subtle flex items-center px-4 lg:px-6 gap-4">
          <button
            className="lg:hidden text-text-muted hover:text-text-secondary p-1"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-accent-emerald/10 border border-accent-emerald/20 text-accent-emerald text-[10px] font-bold tracking-wider uppercase">
              API v2
            </div>
            <div className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-3 rounded-lg bg-bg-surface border border-border-subtle">
              <div className="w-6 h-6 rounded-md bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center">
                <span className="text-[10px] font-bold text-accent-blue-bright">{initials}</span>
              </div>
              <span className="text-xs text-text-secondary hidden sm:block">{user?.email}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-3 sm:p-4 lg:p-6 xl:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
