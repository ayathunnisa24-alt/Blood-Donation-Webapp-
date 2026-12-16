import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Droplet } from 'lucide-react';

export function BloodGroupBadge({ group, size = 'md' }) {
  const sizes = {
    sm: 'h-7 min-w-[2.25rem] px-2 text-xs',
    md: 'h-9 min-w-[2.75rem] px-2.5 text-sm',
    lg: 'h-12 min-w-[3.5rem] px-3 text-lg',
  };
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 rounded-xl border border-red-200 bg-red-50 font-display font-bold text-[#C62828] ${
        sizes[size] || sizes.md
      }`}
    >
      <Droplet className="h-3.5 w-3.5 fill-[#C62828] text-[#C62828]" />
      {group}
    </span>
  );
}

export function UrgencyBadge({ urgency }) {
  const styles = {
    Critical: 'bg-[#C62828] text-white border-[#C62828]',
    High: 'bg-amber-50 text-amber-800 border-amber-200',
    Standard: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[urgency] || styles.Standard
      }`}
    >
      {urgency === 'Critical' && <AlertTriangle className="h-3 w-3" />}
      {urgency}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    Open: 'bg-red-50 text-[#C62828] border-red-200',
    'Donor Matched': 'bg-blue-50 text-blue-700 border-blue-200',
    'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
    Fulfilled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Pending Approval': 'bg-amber-50 text-amber-800 border-amber-200',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Assigned: 'bg-slate-100 text-slate-700 border-slate-200',
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  const cls = map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status === 'Fulfilled' || status === 'Approved' || status === 'Completed' || status === 'Verified' ? (
        <CheckCircle2 className="h-3 w-3" />
      ) : (
        <Clock className="h-3 w-3" />
      )}
      {status}
    </span>
  );
}

export function StatCard({ icon: Icon, label, value, subtext, accent = 'red' }) {
  const accentMap = {
    red: 'bg-red-50 text-[#C62828]',
    navy: 'bg-[#172B4D]/10 text-[#172B4D]',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
  };
  return (
    <div className="card-surface p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
            {value}
          </p>
          {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentMap[accent]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
