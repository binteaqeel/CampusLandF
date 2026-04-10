import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, PlusCircle, Home, List, MapPin, LayoutDashboard, LogOut, LogIn } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Home', path: '/', icon: Home, show: isAuthenticated },
    { name: 'Lost Items', path: '/lost', icon: List, show: isAuthenticated },
    { name: 'Found Items', path: '/found', icon: Search, show: isAuthenticated },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, show: isAuthenticated },
    { name: 'Post Lost', path: '/post-lost', icon: PlusCircle, show: isAuthenticated },
    { name: 'Post Found', path: '/post-found', icon: PlusCircle, show: isAuthenticated },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-black/5 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black text-white">
            <MapPin className="h-6 w-6" />
          </div>
          <span className="hidden text-xl font-bold tracking-tight sm:block">Campus L&F</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-4">
          {navItems.filter(i => i.show).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-black text-white" 
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-black"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden lg:inline">{item.name}</span>
              </Link>
            );
          })}

          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden lg:inline">Logout</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-bold text-white transition-all hover:bg-zinc-800"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
