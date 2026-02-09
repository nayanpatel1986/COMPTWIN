import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BarChart3, TrendingUp, History, Settings } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { path: '/trends', label: 'Live Trends', icon: TrendingUp },
    { path: '/historical', label: 'Historical Data', icon: History },
    { path: '/configuration', label: 'Configuration', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <nav className="bg-gradient-to-b from-slate-900 to-slate-800 text-white w-64 shadow-xl hidden md:block">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-cyan-400" />
            Digital Twin
          </h1>
          <p className="text-sm text-slate-400 mt-1">Analytics Platform</p>
        </div>
        
        <div className="p-6">
          <div className="bg-slate-700 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-cyan-400">Waukesha VHP5904 LTD</p>
            <p className="text-xs text-slate-300 mt-1">Ajax DPC-2802 Compressor</p>
          </div>

          <ul className="space-y-2">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <Link
                  to={path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive(path)
                      ? 'bg-cyan-600 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile Menu Toggle */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="bg-slate-900 text-white p-2 rounded-lg"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <nav className="md:hidden fixed top-0 left-0 w-64 h-screen bg-slate-900 text-white z-40 pt-16 shadow-xl">
          <ul className="p-6 space-y-2">
            {navLinks.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <Link
                  to={path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive(path)
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:ml-0">
        <div className="md:p-8 p-6 pt-16 md:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
