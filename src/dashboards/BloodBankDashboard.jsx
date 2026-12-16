import React, { useState } from 'react';
import {
  Building2,
  Droplets,
  AlertTriangle,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  ClipboardPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_GROUPS } from '../data/bloodCompatibility';
import DashboardLayout from '../components/DashboardLayout';
import { BloodGroupBadge, StatCard, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function BloodBankDashboard() {
  const {
    currentUser,
    bloodBanks,
    requests,
    donors,
    dashboardTab,
    setDashboardTab,
    updateBloodBankUnit,
    updateRequestStatus,
    toggleDonorVerified,
    addDonationRecord,
  } = useApp();

  const myBank = bloodBanks.find((b) => b.id === currentUser?.bankId || b.userId === currentUser?.id);
  const [donationForm, setDonationForm] = useState({
    donorId: '',
    date: new Date().toISOString().slice(0, 10),
    component: 'Whole Blood (350 ml)',
    units: 1,
  });

  const openRequests = requests.filter((r) => r.status !== 'Fulfilled');

  const navItems = [
    { id: 'overview', label: 'Blood Inventory', icon: Droplets },
    { id: 'requests', label: 'Incoming Requests', icon: AlertTriangle, badge: openRequests.length },
    { id: 'verify', label: 'Verify & Record Donations', icon: ShieldCheck },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  if (!myBank) {
    return (
      <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
        <div className="card-surface p-8 text-center">
          <p className="font-semibold text-[#172B4D]">No blood bank facility linked to this account yet.</p>
        </div>
      </DashboardLayout>
    );
  }

  const totalUnits = Object.values(myBank.inventory).reduce((a, b) => a + b, 0);
  const lowStockGroups = BLOOD_GROUPS.filter((bg) => (myBank.inventory[bg] || 0) <= 3);

  const handleRecordDonation = async (e) => {
    e.preventDefault();
    if (!donationForm.donorId) return;
    await addDonationRecord(donationForm.donorId, {
      date: donationForm.date,
      center: `${myBank.name}, ${myBank.city}`,
      component: donationForm.component,
      units: donationForm.units,
    });
  };

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={Building2}
            label="Total Units in Stock"
            value={totalUnits}
            subtext={myBank.name}
            accent="navy"
          />
          <StatCard
            icon={AlertTriangle}
            label="Low Stock Groups (≤3 u)"
            value={lowStockGroups.length}
            subtext={lowStockGroups.join(', ') || 'All groups stocked'}
            accent="red"
          />
          <StatCard
            icon={CheckCircle2}
            label="Open Emergency Requests"
            value={openRequests.length}
            accent="amber"
          />
        </div>

        {/* Inventory Manager */}
        {currentTab === 'overview' && (
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#172B4D]">
                  Blood Bank Unit Inventory — {myBank.name}
                </h2>
                <p className="text-xs text-slate-500">
                  License: {myBank.licenseNo} •{' '}
                  {myBank.verified ? 'Verified by Admin' : 'Pending Admin Verification'}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BLOOD_GROUPS.map((bg) => {
                const count = myBank.inventory[bg] || 0;
                const isLow = count <= 3;
                return (
                  <div
                    key={bg}
                    className={`rounded-2xl border p-4 ${
                      isLow ? 'border-red-200 bg-red-50/50' : 'border-slate-200 bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <BloodGroupBadge group={bg} />
                      <span
                        className={`text-[11px] font-bold ${
                          count === 0 ? 'text-slate-500' : isLow ? 'text-[#C62828]' : 'text-emerald-700'
                        }`}
                      >
                        {count === 0 ? '0 Units' : isLow ? 'Low Reserve' : 'Available'}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => updateBloodBankUnit(myBank.id, bg, -1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#172B4D] hover:bg-slate-100"
                        aria-label={`Decrease ${bg} units`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-display text-2xl font-extrabold text-[#172B4D]">
                        {count} <span className="text-xs font-medium text-slate-500">u</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBloodBankUnit(myBank.id, bg, 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#172B4D] text-white hover:bg-[#C62828]"
                        aria-label={`Increase ${bg} units`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Incoming Emergency Requests */}
        {currentTab === 'requests' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Hospital &amp; Patient Blood Requests
            </h2>
            {requests.length === 0 ? (
              <div className="card-surface p-8 text-center">
                <p className="font-semibold text-[#172B4D]">
                  No emergency blood requests available.
                </p>
              </div>
            ) : (
              requests.map((req) => (
                <div key={req.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <BloodGroupBadge group={req.bloodGroup} />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-base font-bold text-[#172B4D]">
                            {req.patientName} — {req.unitsNeeded} Unit(s)
                          </h3>
                          <UrgencyBadge urgency={req.urgency} />
                          <StatusBadge status={req.status} />
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {req.hospitalName} • {req.city}, {req.district}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Your Stock for {req.bloodGroup}:{' '}
                          <strong className="text-[#172B4D]">
                            {myBank.inventory[req.bloodGroup] || 0} units
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {req.status === 'Open' && (
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'Donor Matched')}
                          className="btn-navy px-3 py-1.5 text-xs"
                        >
                          Mark Cross-Matching
                        </button>
                      )}
                      {req.status !== 'Fulfilled' && (
                        <button
                          type="button"
                          onClick={async () => {
                            if ((myBank.inventory[req.bloodGroup] || 0) >= req.unitsNeeded) {
                              await updateBloodBankUnit(myBank.id, req.bloodGroup, -req.unitsNeeded);
                            }
                            await updateRequestStatus(req.id, 'Fulfilled', {
                              unitsFulfilled: req.unitsNeeded,
                            });
                          }}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          Dispatch &amp; Fulfill
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Donor Verification & Verified Donation Recording */}
        {currentTab === 'verify' && (
          <div className="space-y-6">
            <form onSubmit={handleRecordDonation} className="card-surface space-y-4 p-6">
              <div className="flex items-center gap-2">
                <ClipboardPlus className="h-5 w-5 text-[#C62828]" />
                <h2 className="font-display text-lg font-bold text-[#172B4D]">
                  Record Verified Completed Donation
                </h2>
              </div>
              {donors.length === 0 ? (
                <p className="text-xs text-slate-500">No donors registered yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-4">
                  <select
                    required
                    value={donationForm.donorId}
                    onChange={(e) => setDonationForm({ ...donationForm, donorId: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select Registered Donor</option>
                    {donors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.fullName} ({d.bloodGroup})
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    required
                    value={donationForm.date}
                    onChange={(e) => setDonationForm({ ...donationForm, date: e.target.value })}
                    className="input-field"
                  />
                  <select
                    value={donationForm.component}
                    onChange={(e) => setDonationForm({ ...donationForm, component: e.target.value })}
                    className="input-field"
                  >
                    <option value="Whole Blood (350 ml)">Whole Blood (350 ml)</option>
                    <option value="Packed Red Cells">Packed Red Cells</option>
                    <option value="Platelets">Platelets</option>
                  </select>
                  <button type="submit" className="btn-primary text-xs">
                    Record Verified Donation
                  </button>
                </div>
              )}
            </form>

            <div className="card-surface overflow-hidden p-6">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                Registered Donors Verification Queue ({donors.length})
              </h2>
              {donors.length === 0 ? (
                <p className="mt-4 text-center text-xs text-slate-500">No donors registered yet.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                        <th className="px-4 py-3 font-bold">Donor</th>
                        <th className="px-4 py-3 font-bold">Group</th>
                        <th className="px-4 py-3 font-bold">District</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {donors.map((d) => (
                        <tr key={d.id}>
                          <td className="px-4 py-3 font-bold text-[#172B4D]">{d.fullName}</td>
                          <td className="px-4 py-3">
                            <BloodGroupBadge group={d.bloodGroup} size="sm" />
                          </td>
                          <td className="px-4 py-3 text-slate-600">{d.district}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                d.verified
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {d.verified ? 'Verified' : 'Pending Review'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleDonorVerified(d.id)}
                              className="rounded-lg border border-slate-200 px-3 py-1 font-bold text-[#172B4D] hover:bg-slate-100"
                            >
                              {d.verified ? 'Revoke' : 'Verify Donor'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
