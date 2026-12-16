import React, { useState } from 'react';
import {
  AlertTriangle,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  Building2,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_GROUPS, STATES_DISTRICTS } from '../data/bloodCompatibility';
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function EmergencyRequestPage() {
  const { requests, createEmergencyRequest, currentUser, navigate } = useApp();
  const [form, setForm] = useState({
    patientName: '',
    bloodGroup: 'O+',
    unitsNeeded: 1,
    urgency: 'Critical',
    hospitalName: '',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: '',
    locality: '',
    contactName: currentUser?.name || '',
    contactPhone: currentUser?.mobile || '',
    notes: '',
  });
  const [submittedId, setSubmittedId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filterGroup, setFilterGroup] = useState('');

  const districts = STATES_DISTRICTS[form.state] || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !form.patientName.trim() ||
      !form.hospitalName.trim() ||
      !form.city.trim() ||
      !/^\d{10}$/.test(form.contactPhone.trim())
    ) {
      return;
    }
    setSubmitting(true);
    const res = await createEmergencyRequest(form);
    setSubmitting(false);
    if (res.ok) {
      setSubmittedId(res.request.id);
      setForm((prev) => ({
        ...prev,
        patientName: '',
        hospitalName: '',
        city: '',
        locality: '',
        notes: '',
      }));
    }
  };

  const visibleRequests = requests.filter((r) =>
    filterGroup ? r.bloodGroup === filterGroup : true
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-red-200 bg-gradient-to-r from-[#C62828] to-[#991B1B] p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
              <AlertTriangle className="h-3.5 w-3.5" />
              Emergency Blood Request Portal
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Request Blood in Emergency
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-red-100">
              Submit verified hospital &amp; patient requirements to save to the registry and alert
              registered donors and blood banks.
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5 text-xs backdrop-blur-sm">
            <p className="font-bold">Medical Emergency Tip</p>
            <p className="mt-0.5 text-red-100">
              Keep hospital requisition slip ready. For life-threatening emergencies, call{' '}
              <strong>108 / 112</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Emergency Request Form */}
        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Submit New Blood Requirement
            </h2>

            {submittedId && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Request {submittedId} Saved &amp; Published!
                </p>
                <p className="mt-1">
                  Matching donors, blood banks, and administrators can now view and respond to this request.
                </p>
              </div>
            )}

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Patient Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  placeholder="Patient name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Required Blood Group *
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="input-field font-bold"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Units Needed *
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={form.unitsNeeded}
                  onChange={(e) => setForm({ ...form, unitsNeeded: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Urgency Level *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['Critical', 'High', 'Standard'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setForm({ ...form, urgency: level })}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        form.urgency === level
                          ? level === 'Critical'
                            ? 'border-[#C62828] bg-[#C62828] text-white'
                            : 'border-[#172B4D] bg-[#172B4D] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Hospital / Health Centre Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.hospitalName}
                  onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                  placeholder="Hospital name and ward"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">State *</label>
                <select
                  value={form.state}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      state: e.target.value,
                      district: (STATES_DISTRICTS[e.target.value] || [])[0] || '',
                    })
                  }
                  className="input-field"
                >
                  {Object.keys(STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">District *</label>
                <select
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="input-field"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  City / Town *
                </label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City or taluk"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Locality</label>
                <input
                  type="text"
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  placeholder="Area / landmark"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Attendant / Contact Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  placeholder="Contact person"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Contact Mobile (10 digits) *
                </label>
                <input
                  required
                  type="tel"
                  pattern="\d{10}"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({ ...form, contactPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  placeholder="10-digit number"
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Clinical / Requisition Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Component needed (whole blood / PRBC / platelets) and timing..."
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Emergency Request'}
            </button>
          </form>
        </div>

        {/* Live Emergency Requests Feed */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#172B4D]">
              Active &amp; Submitted Requests ({visibleRequests.length})
            </h2>
            <select
              value={filterGroup}
              onChange={(e) => setFilterGroup(e.target.value)}
              className="input-field w-44 py-2 text-xs"
            >
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  Filter: {bg}
                </option>
              ))}
            </select>
          </div>

          {visibleRequests.length === 0 ? (
            <div className="card-surface p-10 text-center">
              <p className="font-display text-base font-bold text-[#172B4D]">
                No emergency blood requests available.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Any real emergency blood request submitted through the form will appear here immediately.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleRequests.map((req) => (
                <div key={req.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <BloodGroupBadge group={req.bloodGroup} size="lg" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#172B4D]">
                            {req.patientName} — {req.unitsNeeded} Unit{req.unitsNeeded > 1 ? 's' : ''}
                          </h3>
                          <UrgencyBadge urgency={req.urgency} />
                          <StatusBadge status={req.status} />
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <Building2 className="h-3.5 w-3.5 text-[#172B4D]" />
                          {req.hospitalName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                          {req.locality ? `${req.locality}, ` : ''}
                          {req.city}, {req.district}, {req.state}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">{req.id}</span>
                  </div>

                  {req.notes && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                      {req.notes}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4 text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-[#C62828]" />
                        {req.contactName}:{' '}
                        <strong className="text-[#172B4D]">{req.contactPhone}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {req.status !== 'Fulfilled' && (
                      <button
                        type="button"
                        onClick={() => navigate(currentUser ? 'dashboard' : 'login')}
                        className="rounded-xl bg-[#172B4D] px-3.5 py-1.5 font-bold text-white transition hover:bg-[#C62828]"
                      >
                        {currentUser ? 'Respond in Dashboard' : 'Login as Donor to Respond'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
