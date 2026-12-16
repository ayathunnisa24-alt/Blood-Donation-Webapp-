import React, { useState } from 'react';
import {
  Droplet,
  Menu,
  X,
  LogIn,
  LogOut,
  LayoutDashboard,
  AlertTriangle,
  Database,
  Bell,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_META } from '../data/bloodCompatibility';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'find-blood', label: 'Find Blood' },
  { id: 'become-donor', label: 'Become a Donor' },
  { id: 'emergency-request', label: 'Emergency Request', highlight: true },
  { id: 'blood-camps', label: 'Blood Camps' },
  { id: 'awareness', label: 'Awareness' },
  { id: 'contact', label: 'Contact Us' },
];

export default function Navbar() {
  const { activePage, navigate, currentUser, logout, requests, notifications, dbError } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const criticalOpenCount = requests.filter(
    (r) => r.status === 'Open' && r.urgency === 'Critical'
  ).length;
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const handleNav = (id) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      {/* Emergency & System Status Strip */}
      <div className="bg-[#172B4D] px-4 py-1.5 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C62828] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              <AlertTriangle className="h-3 w-3" />
              {criticalOpenCount} Critical Alert{criticalOpenCount === 1 ? '' : 's'}
            </span>
            <span className="hidden sm:inline">
              National Medical Emergency Helpline: <strong className="text-white">108 / 112</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <Database className={`h-3.5 w-3.5 ${dbError ? 'text-red-400' : 'text-emerald-400'}`} />
            <span>{dbError ? 'Database Disconnected' : 'Connected to Live Registry Database'}</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C62828] text-white shadow-sm">
            <Droplet className="h-5 w-5 fill-white" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-sm font-extrabold tracking-tight text-[#172B4D] sm:text-base">
              Blood Donors Registry
            </span>
            <span className="block text-[11px] font-semibold text-[#C62828]">
              &amp; Emergency Blood Request System
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            if (item.highlight) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`ml-1 rounded-xl px-3 py-2 text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#A31D1D] text-white shadow-sm'
                      : 'bg-red-50 text-[#C62828] hover:bg-[#C62828] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-[#172B4D] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#172B4D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Auth / Dashboard CTA */}
        <div className="hidden items-center gap-2 xl:flex">
          {currentUser ? (
            <>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activePage === 'dashboard'
                    ? 'bg-[#C62828] text-white'
                    : 'bg-[#172B4D] text-white hover:bg-[#0F1E36]'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{ROLE_META[currentUser.role]?.shortLabel || 'Dashboard'}</span>
                {unreadNotifs > 0 && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">
                    <Bell className="h-2.5 w-2.5" />
                    {unreadNotifs}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#C62828]"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('login')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F1E36]"
            >
              <LogIn className="h-4 w-4" />
              <span>Login / Register</span>
            </button>
          )}
        </div>

        {/* Mobile / Tablet Menu Button */}
        <div className="flex items-center gap-2 xl:hidden">
          {currentUser && (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#172B4D] px-3 py-2 text-xs font-bold text-white"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#172B4D] hover:bg-slate-50"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 xl:hidden">
          <div className="grid gap-1.5 sm:grid-cols-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#172B4D] text-white'
                      : item.highlight
                      ? 'bg-red-50 text-[#C62828]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.highlight && (
                    <span className="rounded-full bg-[#C62828] px-2 py-0.5 text-[10px] font-bold text-white">
                      Urgent
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {currentUser ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs">
                  <p className="font-bold text-[#172B4D]">{currentUser.name}</p>
                  <p className="text-slate-500">{ROLE_META[currentUser.role]?.label}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('dashboard')}
                    className="btn-navy px-3.5 py-2 text-xs"
                  >
                    Open Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="btn-secondary px-3.5 py-2 text-xs"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="btn-navy w-full py-2.5 text-sm"
              >
                <LogIn className="h-4 w-4" />
                Login / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
