import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, Clock, Users, Search, CheckCircle2, PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STATES_DISTRICTS, USER_ROLES } from '../data/bloodCompatibility';
import { StatusBadge } from '../components/SharedBadges';

export default function BloodCampsPage() {
  const { camps, registerForCamp, currentUser, navigate } = useApp();
  const [stateFilter, setStateFilter] = useState('');
  const [query, setQuery] = useState('');

  const userKey = currentUser?.id || currentUser?.email || '';

  const visibleCamps = useMemo(() => {
    return camps.filter((c) => {
      if (stateFilter && c.state !== stateFilter) return false;
      if (query.trim()) {
        const hay = `${c.title} ${c.city} ${c.district} ${c.venue} ${c.organizer}`.toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });
  }, [camps, stateFilter, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
            Scheduled Community &amp; Rural Drives
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
            Blood Donation Camps
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Browse verified campus, corporate, and rural Primary Health Centre (PHC) donation camps.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            currentUser?.role === USER_ROLES.ORGANIZER || currentUser?.role === USER_ROLES.ADMIN
              ? navigate('dashboard')
              : navigate('login')
          }
          className="btn-navy shrink-0 text-xs sm:text-sm"
        >
          <PlusCircle className="h-4 w-4" />
          Organize a Blood Camp
        </button>
      </div>

      {/* Filters */}
      <div className="card-surface grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">Filter by State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All States</option>
            {Object.keys(STATES_DISTRICTS).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Search Camp, City, District, or Venue
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by city, district, venue, or organizer..."
              className="input-field pl-9"
            />
          </div>
        </div>
      </div>

      {/* Camp Cards or Empty State */}
      {camps.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="font-display text-base font-bold text-[#172B4D]">
            No upcoming blood donation camps.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Camps submitted by registered Blood Camp Organizers and approved by an Administrator
            will appear here.
          </p>
        </div>
      ) : visibleCamps.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="font-semibold text-[#172B4D]">No camps match your search filters.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleCamps.map((camp) => {
            const isRegistered = userKey && (camp.registeredUserIds || []).includes(userKey);
            const progressPct = Math.min(
              100,
              Math.round((camp.registeredCount / camp.targetUnits) * 100)
            );
            return (
              <div key={camp.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-[#C62828]">
                      {camp.category}
                    </span>
                    <StatusBadge status={camp.status} />
                  </div>

                  <h2 className="mt-3 font-display text-lg font-bold text-[#172B4D]">
                    {camp.title}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    Organized by {camp.organizer}
                  </p>

                  {camp.description && (
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">{camp.description}</p>
                  )}

                  <div className="mt-4 space-y-2 text-xs text-slate-600">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#C62828]" />
                      <strong className="text-[#172B4D]">{camp.date}</strong>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      {camp.startTime} – {camp.endTime}
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C62828]" />
                      <span>
                        {camp.venue}, {camp.city}, {camp.district}, {camp.state}
                      </span>
                    </p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {camp.registeredCount} / {camp.targetUnits} Target Units
                      </span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#C62828] transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  {camp.status !== 'Approved' ? (
                    <p className="text-center text-xs font-semibold text-amber-700">
                      Pending Super Admin Approval before public RSVP opens
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => registerForCamp(camp.id)}
                      className={`w-full rounded-xl py-2.5 text-xs font-bold transition ${
                        isRegistered
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'btn-primary'
                      }`}
                    >
                      {isRegistered ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          Registered for This Camp
                        </span>
                      ) : (
                        'Register as Donor / Participant'
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
