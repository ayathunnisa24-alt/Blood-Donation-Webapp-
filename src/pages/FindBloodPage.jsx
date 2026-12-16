import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Phone,
  CheckCircle2,
  Building2,
  Users,
  Filter,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_COMPATIBILITY, BLOOD_GROUPS, STATES_DISTRICTS } from '../data/bloodCompatibility';
import { BloodGroupBadge } from '../components/SharedBadges';

export default function FindBloodPage() {
  const { donors, bloodBanks, findBloodFilter, setFindBloodFilter, navigate, addToast } = useApp();
  const [selectedState, setSelectedState] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [viewMode, setViewMode] = useState('all');

  const filteredDonors = useMemo(() => {
    return donors.filter((d) => {
      if (findBloodFilter && d.bloodGroup !== findBloodFilter) return false;
      if (selectedState && d.state !== selectedState) return false;
      if (onlyAvailable && !d.available) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hay = `${d.fullName} ${d.city} ${d.district} ${d.locality} ${d.pinCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [donors, findBloodFilter, selectedState, onlyAvailable, searchTerm]);

  const filteredBanks = useMemo(() => {
    return bloodBanks.filter((b) => {
      if (selectedState && b.state !== selectedState) return false;
      if (findBloodFilter && (b.inventory[findBloodFilter] || 0) <= 0) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hay = `${b.name} ${b.city} ${b.district} ${b.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bloodBanks, findBloodFilter, selectedState, searchTerm]);

  const compatibleDonorsForSelected = findBloodFilter
    ? BLOOD_COMPATIBILITY[findBloodFilter]?.canReceiveFrom || []
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
            Unified Donor &amp; Blood Bank Directory
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
            Find Blood Donors &amp; Hospital Stock
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Search registered voluntary donors and blood banks by blood group, state, district, city, or PIN code.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('emergency-request')}
          className="btn-primary shrink-0"
        >
          <AlertTriangle className="h-4 w-4" />
          Broadcast Emergency Request
        </button>
      </div>

      {/* Filter Panel */}
      <div className="card-surface p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Blood Group</label>
            <select
              value={findBloodFilter}
              onChange={(e) => setFindBloodFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">State</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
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

          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              District, City, Locality or PIN Code
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by city, district, locality, or PIN..."
                className="input-field pl-9"
              />
            </div>
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="button"
              onClick={() => {
                setFindBloodFilter('');
                setSelectedState('');
                setSearchTerm('');
                setOnlyAvailable(true);
              }}
              className="btn-secondary w-full py-2.5 text-xs"
            >
              <Filter className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              ['all', 'Show Both Donors & Banks'],
              ['donors', `Donors (${filteredDonors.length})`],
              ['banks', `Blood Banks (${filteredBanks.length})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewMode(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === key
                    ? 'bg-[#172B4D] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#C62828] focus:ring-[#C62828]"
            />
            Show only currently available donors
          </label>
        </div>

        {findBloodFilter && (
          <div className="mt-3 rounded-xl bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
            <strong>Compatibility Tip for {findBloodFilter} Recipients:</strong> Compatible donor red-cell
            types include{' '}
            <span className="font-bold">{compatibleDonorsForSelected.join(', ')}</span> (subject to
            hospital cross-match).
          </div>
        )}
      </div>

      {/* Voluntary Donors Section */}
      {(viewMode === 'all' || viewMode === 'donors') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#C62828]" />
            <h2 className="font-display text-xl font-bold text-[#172B4D]">
              Voluntary Registered Donors ({filteredDonors.length})
            </h2>
          </div>

          {donors.length === 0 ? (
            <div className="card-surface p-8 text-center">
              <p className="font-semibold text-[#172B4D]">No donors registered yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Be the first voluntary blood donor in the registry or submit an Emergency Blood Request.
              </p>
            </div>
          ) : filteredDonors.length === 0 ? (
            <div className="card-surface p-8 text-center">
              <p className="font-semibold text-[#172B4D]">No matching donors found for these filters.</p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing filters or submit an Emergency Blood Request.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDonors.map((donor) => (
                <div key={donor.id} className="card-surface flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#172B4D]">
                          {donor.fullName}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                          {donor.locality}, {donor.city} ({donor.pinCode})
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {donor.district}, {donor.state}
                        </p>
                      </div>
                      <BloodGroupBadge group={donor.bloodGroup} />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          donor.available
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        {donor.available ? 'Available' : 'Temporarily Unavailable'}
                      </span>
                      {donor.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {donor.donationHistoryStatus}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-medium text-slate-500">
                      Prefers: <strong className="text-[#172B4D]">{donor.preferredContact}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToast(
                          `Contact ${donor.fullName} via ${donor.preferredContact}: ${donor.mobile}`,
                          'info'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#172B4D] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#C62828]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      View Contact
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Blood Banks Inventory Section */}
      {(viewMode === 'all' || viewMode === 'banks') && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#172B4D]" />
            <h2 className="font-display text-xl font-bold text-[#172B4D]">
              Registered Blood Banks ({filteredBanks.length})
            </h2>
          </div>

          {bloodBanks.length === 0 ? (
            <div className="card-surface p-8 text-center">
              <p className="font-semibold text-[#172B4D]">No blood banks registered yet.</p>
              <p className="mt-1 text-xs text-slate-500">
                Hospital &amp; Blood Bank Staff can register their blood center from the Login / Register page.
              </p>
            </div>
          ) : filteredBanks.length === 0 ? (
            <div className="card-surface p-8 text-center">
              <p className="font-semibold text-[#172B4D]">No matching blood banks found for these filters.</p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {filteredBanks.map((bank) => (
                <div key={bank.id} className="card-surface p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#172B4D]">{bank.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">{bank.address}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      {bank.hours}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {BLOOD_GROUPS.map((bg) => {
                      const units = bank.inventory[bg] ?? 0;
                      const highlight = findBloodFilter === bg;
                      return (
                        <div
                          key={bg}
                          className={`rounded-xl border p-2 text-center ${
                            highlight
                              ? 'border-[#C62828] bg-red-50'
                              : units === 0
                              ? 'border-slate-200 bg-slate-50'
                              : units <= 3
                              ? 'border-amber-200 bg-amber-50/50'
                              : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <span className="block text-xs font-extrabold text-[#172B4D]">{bg}</span>
                          <span
                            className={`block text-[11px] font-semibold ${
                              units === 0
                                ? 'text-slate-400'
                                : units <= 3
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {units} u
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="font-medium text-slate-500">Tel: {bank.phone}</span>
                    <span className="text-[11px] text-slate-400">Lic: {bank.licenseNo}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
