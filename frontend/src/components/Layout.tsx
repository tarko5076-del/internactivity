import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Users, Key, LayoutDashboard, LogOut, Menu, X, User } from 'lucide-react';
import { checkPermission } from './PermissionGuard';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const userName = localStorage.getItem('user_name') || 'User';
  const userRolesRaw = localStorage.getItem('user_roles') || '[]';
  
  let rolesList: string[] = [];
  try {
    rolesList = JSON.parse(userRolesRaw);
  } catch {
    rolesList = [];
  }

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      show: true,
    },
    {
      name: 'Users',
      path: '/users',
      icon: Users,
      show: checkPermission('users', 'read'),
    },
    {
      name: 'Roles',
      path: '/roles',
      icon: Shield,
      show: checkPermission('roles', 'read'),
    },
    {
      name: 'Permissions',
      path: '/permissions',
      icon: Key,
      show: checkPermission('permissions', 'read'),
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <header className="md:hidden h-16 bg-primary-container border-b border-outline-variant/30 flex items-center justify-between px-4 z-40">
        <div className="flex items-center space-x-2">
          <Shield className="h-6 w-6 text-on-primary" />
          <span className="font-bold text-lg text-on-primary">SecureGate</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-on-primary/75 hover:text-on-primary"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-primary-container border-r border-outline-variant/20 flex flex-col justify-between p-4 z-30 transition-transform duration-300 md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          {/* Logo */}
          <div className="hidden md:flex items-center space-x-3 px-2 py-4">
            <div className="bg-on-primary/10 p-2 rounded border border-on-primary/20">
              <Shield className="h-6 w-6 text-on-primary" />
            </div>
            <span className="font-bold text-xl tracking-tight text-on-primary">
              SecureGate
            </span>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-on-primary/10 text-on-primary border-l-2 border-on-primary'
                        : 'text-on-primary/65 hover:text-on-primary hover:bg-on-primary/5'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="space-y-4 pt-4 border-t border-on-primary/10">
          <div className="flex items-center space-x-3 px-2">
            <div className="bg-on-primary/5 p-2 rounded border border-on-primary/10">
              <User className="h-5 w-5 text-on-primary/80" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-on-primary truncate">{userName}</p>
              <p className="text-xs text-on-primary/60 truncate">{rolesList[0] || 'No Role'}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded text-sm font-medium text-error hover:bg-error/10 border border-transparent hover:border-error/20 transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="p-4 md:p-8 max-w-[1280px] mx-auto min-h-screen flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
};
