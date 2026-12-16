import React, { useState } from 'react';
import {
  AlertTriangle,
  ClipboardList,
  PlusCircle,
  Search,
  CheckCircle2,
  MapPin,
  Phone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_GROUPS, STATES_DISTRICTS } from '../data/bloodCompatibility';
import DashboardLayout from '../components/DashboardLayout';
import { BloodGroupBadge, StatCard, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function PatientDashboard() {
  const {
    currentUser,
    requests,
    donors,
    dashboardTab,
    setDashboardTab,
    createEmergencyRequest,
    updateRequestStatus,
    navigate,
  } = useApp();

  const [form, setForm] = useState({
    patientName: '',
    bloodGroup: 'O+',
    unitsNeeded: 1,
    urgency: 'Critical',
    hospitalName: '',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: '',
    contactName: currentUser?.name || '',
    contactPhone: currentUser?.mobile || '',
    notes: '',
  });

  const myRequests = requests.filter(
    (r) => r.requesterUserId === currentUser?.id || r.requesterEmail === currentUser?.email
  );
  const availableDonors = donors.filter((d) => d.available);

  const navItems = [
    { id: 'overview', label: 'My Requests Overview', icon: ClipboardList, badge: myRequests.length },
    { id: 'new-request', label: 'New Blood Request', icon: PlusCircle },
    { id: 'all-donors', label: 'Available Donors', icon: Search },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await createEmergencyRequest(form);
    if (res.ok) {
      setForm((p) => ({ ...p, patientName: '', hospitalName: '', city: '', notes: '' }));
      setDashboardTab('overview');
    }
  };

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={ClipboardList}
            label="My Active Requests"
            value={myRequests.filter((r) => r.status !== 'Fulfilled').length}
            accent="red"
          />
          <StatCard
            icon={CheckCircle2}
            label="Fulfilled Requests"
            value={myRequests.filter((r) => r.status === 'Fulfilled').length}
            accent="emerald"
          />
          <StatCard
            icon={Search}
            label="Available Registry Donors"
            value={availableDonors.length}
            accent="navy"
          />
        </div>

        {currentTab === 'overview' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                My Submitted Blood Requests
              </h2>
              <button
                type="button"
                onClick={() => setDashboardTab('new-request')}
                className="btn-primary px-4 py-2 text-xs"
              >
                <PlusCircle className="h-4 w-4" />
                Submit Urgent Request
              </button>
            </div>

            {myRequests.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  No emergency blood requests available.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Submit a blood request when needed to connect with matching donors and blood banks.
                </p>
              </div>
            ) : (
              myRequests.map((req) => (
                <div key={req.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <BloodGroupBadge group={req.bloodGroup} />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#172B4D]">
                            {req.patientName} • {req.unitsNeeded} Unit(s)
                          </h3>
                          <UrgencyBadge urgency={req.urgency} />
                          <StatusBadge status={req.status} />
                        </div>
                        <p className="mt-1 text-xs font-medium text-slate-600">{req.hospitalName}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                          {req.city}, {req.district}, {req.state}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">{req.id}</span>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs">
                    <p className="font-bold text-[#172B4D]">
                      Donor Responses (
                      {(req.respondedDonors || []).filter((r) => r.action === 'accepted').length}{' '}
                      accepted)
                    </p>
                    {(req.respondedDonors || []).length === 0 ? (
                      <p className="mt-1 text-slate-500">
                        Waiting for compatible donors or blood bank response.
                      </p>
                    ) : (
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {req.respondedDonors.map((resp) => (
                          <span
                            key={resp.donorId}
                            className={`rounded-lg px-2.5 py-1 font-semibold ${
                              resp.action === 'accepted'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {resp.donorName}: {resp.action}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {req.status !== 'Fulfilled' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateRequestStatus(req.id, 'Fulfilled', {
                            unitsFulfilled: req.unitsNeeded,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Blood Received / Fulfilled
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {currentTab === 'new-request' && (
          <form onSubmit={handleCreate} className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Create Emergency Blood Request
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Patient Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Blood Group *
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="input-field"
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
                  max={8}
                  value={form.unitsNeeded}
                  onChange={(e) => setForm({ ...form, unitsNeeded: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Urgency *</label>
                <select
                  value={form.urgency}
                  onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                  className="input-field"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Standard">Standard</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Hospital Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.hospitalName}
                  onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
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
                  {(STATES_DISTRICTS[form.state] || []).map((d) => (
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
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Contact Phone (10 digits) *
                </label>
                <input
                  required
                  type="tel"
                  pattern="\d{10}"
                  value={form.contactPhone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      contactPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Notes</label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Ward / component needed"
                  className="input-field"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary text-xs">
              <AlertTriangle className="h-4 w-4" />
              Submit Blood Request
            </button>
          </form>
        )}

        {currentTab === 'all-donors' && (
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                Available Registered Donors ({availableDonors.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate('find-blood')}
                className="text-xs font-bold text-[#C62828] hover:underline"
              >
                Open Full Directory Filters →
              </button>
            </div>
            {availableDonors.length === 0 ? (
              <p className="mt-4 text-center text-xs text-slate-500">No donors registered yet.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {availableDonors.slice(0, 6).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172B4D]">{d.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {d.city}, {d.district}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                        <Phone className="h-3 w-3 text-[#C62828]" />
                        {d.preferredContact} • {d.mobile}
                      </p>
                    </div>
                    <BloodGroupBadge group={d.bloodGroup} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
