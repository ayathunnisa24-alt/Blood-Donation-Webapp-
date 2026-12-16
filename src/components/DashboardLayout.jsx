import React, { useState } from 'react';
import { Menu, X, LogOut, ArrowLeft, ShieldCheck, Bell, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_META } from '../data/bloodCompatibility';

export default function DashboardLayout({ navItems, activeTab, onTabChange, children }) {
  const { currentUser, logout, navigate, notifications, markNotificationRead } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const meta = ROLE_META[currentUser?.role] || {};
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Top Role Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#172B4D] lg:hidden"
            aria-label="Toggle dashboard sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.color}`}>
                {meta.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Authenticated Session
              </span>
            </div>
            <h1 className="mt-1 font-display text-lg font-extrabold text-[#172B4D] sm:text-xl">
              Welcome, {currentUser?.name}
            </h1>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          {/* Real Notifications Toggle */}
          <button
            type="button"
            onClick={() => setNotifOpen((p) => !p)}
            className="btn-secondary relative px-3 py-2 text-xs"
          >
            <Bell className="h-3.5 w-3.5 text-[#C62828]" />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#C62828] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 z-30 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-display text-xs font-bold text-[#172B4D]">
                  Notifications ({notifications.length})
                </span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {notifications.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  No notifications available.
                </p>
              ) : (
                <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`rounded-xl border p-2.5 text-xs ${
                        n.isRead
                          ? 'border-slate-100 bg-slate-50 text-slate-500'
                          : 'border-red-100 bg-red-50/40 text-[#172B4D]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold">{n.title}</p>
                        {!n.isRead && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(n.id)}
                            className="text-emerald-700 hover:text-emerald-900"
                            title="Mark as read"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px]">{n.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => navigate('home')}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Site
          </button>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-[#C62828] transition hover:bg-[#C62828] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Grid: Sidebar + Content */}
      <div className="grid gap-6 lg:grid-cols-12">
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          <div className="card-surface sticky top-28 p-3">
            <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dashboard Menu
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTabChange(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-[#C62828] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#172B4D]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {Icon && <Icon className="h-4 w-4 shrink-0" />}
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white text-[#C62828]' : 'bg-red-100 text-[#C62828]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
