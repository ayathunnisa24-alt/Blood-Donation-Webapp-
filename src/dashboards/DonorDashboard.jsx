import React, { useEffect, useState } from 'react';
import {
  User,
  Edit3,
  Droplet,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ClipboardList,
  Calendar,
  MapPin,
  Clock,
  ShieldCheck,
  HeartHandshake,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BLOOD_COMPATIBILITY,
  BLOOD_GROUPS,
  STATES_DISTRICTS,
  checkDonationEligibility,
} from '../data/bloodCompatibility';
import DashboardLayout from '../components/DashboardLayout';
import { BloodGroupBadge, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function DonorDashboard() {
  const {
    activeDonorProfile,
    requests,
    camps,
    donationHistory,
    dashboardTab,
    setDashboardTab,
    toggleDonorAvailability,
    updateDonorProfile,
    respondToEmergencyRequest,
    registerForCamp,
  } = useApp();

  const donor = activeDonorProfile;
  const [editForm, setEditForm] = useState(donor || {});

  useEffect(() => {
    if (donor) {
      setEditForm({
        ...donor,
        donatedBefore: donor.donationHistoryStatus === 'Previously Donated',
      });
    }
  }, [donor]);

  if (!donor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-600">
        Loading your donor profile from the database...
      </div>
    );
  }

  const eligibility = checkDonationEligibility(donor.lastDonationDate, donor.donationHistoryStatus);
  const myHistory = donationHistory.filter((h) => h.donorId === donor.id);
  const activeRequests = requests.filter((r) => r.status !== 'Fulfilled');
  const approvedCamps = camps.filter((c) => c.status === 'Approved');
  const isFirstTimeDonor =
    donor.donationHistoryStatus === 'Never Donated' && myHistory.length === 0;

  const navItems = [
    { id: 'overview', label: 'My Profile', icon: User },
    { id: 'edit-profile', label: 'Edit Profile', icon: Edit3 },
    { id: 'blood-group', label: 'My Blood Group', icon: Droplet },
    { id: 'requests', label: 'Emergency Blood Requests', icon: AlertTriangle, badge: activeRequests.length },
    { id: 'history', label: 'Donation History', icon: ClipboardList },
    { id: 'camps', label: 'Upcoming Camps', icon: Calendar },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const res = await updateDonorProfile(donor.id, {
      ...editForm,
      donatedBefore: Boolean(editForm.donatedBefore),
      lastDonationDate: editForm.donatedBefore ? editForm.lastDonationDate : '',
    });
    if (res.ok) {
      setDashboardTab('overview');
    }
  };

  const compat = BLOOD_COMPATIBILITY[donor.bloodGroup] || BLOOD_COMPATIBILITY['O+'];

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        {/* First-Time Donor Welcome Message */}
        {isFirstTimeDonor && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 shadow-card">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-emerald-900">
                  First-Time Voluntary Blood Donor
                </p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-emerald-800 sm:text-sm">
                  Welcome! You are registering as a first-time blood donor. Thank you for taking the
                  first step towards saving lives.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Availability Toggle Banner */}
        <div className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <BloodGroupBadge group={donor.bloodGroup} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-[#172B4D]">
                  Donor Availability Status
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    donor.available
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {donor.available ? 'Available for Emergencies' : 'Temporarily Unavailable'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">{eligibility.reason}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleDonorAvailability(donor.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
              donor.available
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'bg-slate-200 text-[#172B4D] hover:bg-slate-300'
            }`}
          >
            {donor.available ? (
              <>
                <ToggleRight className="h-5 w-5" />
                Available (Click to Pause)
              </>
            ) : (
              <>
                <ToggleLeft className="h-5 w-5" />
                Paused (Click to Activate)
              </>
            )}
          </button>
        </div>

        {/* TAB 1: MY PROFILE & DONATION SUMMARY */}
        {currentTab === 'overview' && (
          <div className="grid gap-6 md:grid-cols-12">
            <div className="card-surface p-6 md:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display text-lg font-bold text-[#172B4D]">My Donor Profile</h3>
                <button
                  type="button"
                  onClick={() => setDashboardTab('edit-profile')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C62828] hover:underline"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
              </div>

              <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                {[
                  ['Full Name', donor.fullName],
                  ['Date of Birth', donor.dob],
                  ['Gender', donor.gender || 'Not specified'],
                  ['Blood Group', donor.bloodGroup],
                  ['Mobile Number', donor.mobile],
                  ['Email Address', donor.email],
                  ['Preferred Contact', donor.preferredContact],
                  ['Donation History Status', donor.donationHistoryStatus],
                  [
                    'Previous Donation Date',
                    donor.lastDonationDate || 'Not applicable (Never Donated)',
                  ],
                  ['Location', `${donor.locality}, ${donor.city}`],
                  ['District / State / PIN', `${donor.district}, ${donor.state} - ${donor.pinCode}`],
                  ['Verification Status', donor.verified ? 'Verified Donor' : 'Registered (Pending Blood Bank Verification)'],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl bg-slate-50 p-3">
                    <dt className="font-semibold text-slate-400">{label}</dt>
                    <dd className="mt-0.5 font-bold text-[#172B4D]">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="space-y-4 md:col-span-5">
              <div className="card-surface bg-gradient-to-br from-[#172B4D] to-[#253858] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Registered Donor Card
                  </span>
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="mt-3 font-display text-xl font-extrabold">{donor.fullName}</p>
                <p className="text-xs text-slate-300">
                  ID: {donor.id.toUpperCase()} • {donor.district}, {donor.state}
                </p>
                <div className="mt-5 flex items-center justify-between rounded-xl bg-white/10 p-3">
                  <div>
                    <span className="block text-[11px] text-slate-300">Blood Group</span>
                    <span className="font-display text-2xl font-extrabold text-red-300">
                      {donor.bloodGroup}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[11px] text-slate-300">
                      Total Recorded Donations
                    </span>
                    <span className="font-display text-2xl font-extrabold">
                      {myHistory.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="card-surface space-y-2 p-5">
                <h4 className="font-display text-sm font-bold text-[#172B4D]">
                  Donation History &amp; Upcoming Eligibility
                </h4>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <p>
                    <strong>Donation History Status:</strong> {donor.donationHistoryStatus}
                  </p>
                  <p>
                    <strong>Previous Donation Date:</strong>{' '}
                    {donor.lastDonationDate || 'None recorded'}
                  </p>
                  <p>
                    <strong>Total Recorded Donations:</strong> {myHistory.length} verified record(s)
                  </p>
                  <p>
                    <strong>Upcoming Donation Info:</strong>{' '}
                    <span className={eligibility.eligible ? 'font-bold text-emerald-700' : 'font-bold text-amber-700'}>
                      {eligibility.nextEligibleDate}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EDIT PROFILE */}
        {currentTab === 'edit-profile' && (
          <form onSubmit={handleSaveProfile} className="card-surface space-y-5 p-6">
            <h3 className="font-display text-lg font-bold text-[#172B4D]">Edit Donor Profile</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName || ''}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
                <select
                  value={editForm.bloodGroup || 'O+'}
                  onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={editForm.mobile || ''}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Preferred Contact Method
                </label>
                <select
                  value={editForm.preferredContact || 'WhatsApp'}
                  onChange={(e) => setEditForm({ ...editForm, preferredContact: e.target.value })}
                  className="input-field"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Phone Call">Phone Call</option>
                  <option value="SMS">SMS</option>
                  <option value="Email">Email</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">State</label>
                <select
                  value={editForm.state || 'Karnataka'}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
                <select
                  value={editForm.district || ''}
                  onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                  className="input-field"
                >
                  {(STATES_DISTRICTS[editForm.state] || [editForm.district]).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
                <input
                  type="text"
                  required
                  value={editForm.city || ''}
                  onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Locality</label>
                <input
                  type="text"
                  required
                  value={editForm.locality || ''}
                  onChange={(e) => setEditForm({ ...editForm, locality: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">PIN Code</label>
                <input
                  type="text"
                  required
                  value={editForm.pinCode || ''}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Have you donated blood before?
                </label>
                <select
                  value={editForm.donatedBefore ? 'yes' : 'no'}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      donatedBefore: e.target.value === 'yes',
                      lastDonationDate:
                        e.target.value === 'yes' ? editForm.lastDonationDate : '',
                    })
                  }
                  className="input-field"
                >
                  <option value="yes">Yes (Previously Donated)</option>
                  <option value="no">No – First blood donation (Never Donated)</option>
                </select>
              </div>
              {editForm.donatedBefore && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Last Blood Donation Date *
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={editForm.lastDonationDate || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, lastDonationDate: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDashboardTab('overview')}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs">
                Save Profile Changes
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: MY BLOOD GROUP */}
        {currentTab === 'blood-group' && (
          <div className="card-surface space-y-5 p-6">
            <div className="flex items-center gap-3">
              <BloodGroupBadge group={donor.bloodGroup} size="lg" />
              <div>
                <h3 className="font-display text-lg font-bold text-[#172B4D]">
                  My Blood Group: {donor.bloodGroup}
                </h3>
                <p className="text-xs text-slate-600">{compat.summary}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <h4 className="font-display text-sm font-bold text-emerald-900">
                  You Can Donate Red Blood Cells To:
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {compat.canDonateTo.map((g) => (
                    <BloodGroupBadge key={g} group={g} size="sm" />
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
                <h4 className="font-display text-sm font-bold text-blue-900">
                  You Can Receive Red Blood Cells From:
                </h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {compat.canReceiveFrom.map((g) => (
                    <BloodGroupBadge key={g} group={g} size="sm" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: EMERGENCY BLOOD REQUESTS */}
        {currentTab === 'requests' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#172B4D]">
                Emergency Blood Requests ({activeRequests.length})
              </h3>
            </div>

            {activeRequests.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  No emergency blood requests available.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  When patients or hospitals submit urgent requests, they will appear here.
                </p>
              </div>
            ) : (
              activeRequests.map((req) => {
                const myResp = (req.respondedDonors || []).find((r) => r.donorId === donor.id);
                const isCompatible = compat.canDonateTo.includes(req.bloodGroup);

                return (
                  <div key={req.id} className="card-surface p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <BloodGroupBadge group={req.bloodGroup} />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-display text-base font-bold text-[#172B4D]">
                              {req.hospitalName} ({req.unitsNeeded} unit
                              {req.unitsNeeded > 1 ? 's' : ''})
                            </h4>
                            <UrgencyBadge urgency={req.urgency} />
                            <StatusBadge status={req.status} />
                            {isCompatible && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                Compatible Match
                              </span>
                            )}
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                            {req.city}, {req.district}, {req.state} • Patient: {req.patientName}
                          </p>
                          {req.notes && <p className="mt-2 text-xs text-slate-600">{req.notes}</p>}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{req.id}</span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div className="text-xs text-slate-500">
                        Attendant: <strong className="text-[#172B4D]">{req.contactName}</strong> (
                        {req.contactPhone})
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {myResp && (
                          <span
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                              myResp.action === 'accepted'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            You {myResp.action === 'accepted' ? 'Accepted ✓' : 'Declined'}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => respondToEmergencyRequest(req.id, 'accepted')}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Request
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToEmergencyRequest(req.id, 'rejected')}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 5: DONATION HISTORY */}
        {currentTab === 'history' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="card-surface p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">
                  Donation History Status
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#172B4D]">
                  {donor.donationHistoryStatus}
                </p>
              </div>
              <div className="card-surface p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">
                  Previous Donation Date
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#172B4D]">
                  {donor.lastDonationDate || 'None'}
                </p>
              </div>
              <div className="card-surface p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">
                  Total Recorded Donations
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#C62828]">
                  {myHistory.length}
                </p>
              </div>
            </div>

            <div className="card-surface overflow-hidden p-6">
              <h3 className="font-display text-lg font-bold text-[#172B4D]">
                Verified Donation Records ({myHistory.length})
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Completed donations are recorded only after verification by authorized Blood Bank
                Staff or Administrators.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                      <th className="px-4 py-3 font-bold">Date</th>
                      <th className="px-4 py-3 font-bold">Blood Center / Camp</th>
                      <th className="px-4 py-3 font-bold">Component</th>
                      <th className="px-4 py-3 font-bold">Certificate ID</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myHistory.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                          No verified donation records recorded yet.
                        </td>
                      </tr>
                    ) : (
                      myHistory.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 font-bold text-[#172B4D]">{item.date}</td>
                          <td className="px-4 py-3 text-slate-700">{item.center}</td>
                          <td className="px-4 py-3 text-slate-600">{item.component}</td>
                          <td className="px-4 py-3 font-mono text-slate-500">{item.certificateNo}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status="Verified" />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: UPCOMING CAMPS */}
        {currentTab === 'camps' && (
          <>
            {approvedCamps.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="font-semibold text-[#172B4D]">No upcoming blood donation camps.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {approvedCamps.map((camp) => {
                  const isRegistered = (camp.registeredUserIds || []).includes(donor.userId);
                  return (
                    <div key={camp.id} className="card-surface flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-[#C62828]">
                            {camp.category}
                          </span>
                          <span className="text-xs font-bold text-[#172B4D]">{camp.date}</span>
                        </div>
                        <h4 className="mt-2 font-display text-base font-bold text-[#172B4D]">
                          {camp.title}
                        </h4>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                          {camp.venue}, {camp.city}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          {camp.startTime} – {camp.endTime}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => registerForCamp(camp.id)}
                        className={`mt-4 w-full rounded-xl py-2 text-xs font-bold transition ${
                          isRegistered
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'btn-primary'
                        }`}
                      >
                        {isRegistered ? 'Registered ✓' : 'RSVP to Donate at Camp'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
