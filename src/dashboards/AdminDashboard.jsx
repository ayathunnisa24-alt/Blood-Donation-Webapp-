import React from 'react';
import {
  BarChart3,
  Users,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_GROUPS } from '../data/bloodCompatibility';
import DashboardLayout from '../components/DashboardLayout';
import { BloodGroupBadge, StatCard, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function AdminDashboard() {
  const {
    donors,
    requests,
    camps,
    bloodBanks,
    dashboardTab,
    setDashboardTab,
    approveBloodCamp,
    toggleDonorVerified,
    updateRequestStatus,
    resetPrototypeData,
  } = useApp();

  const pendingCamps = camps.filter((c) => c.status === 'Pending Approval');
  const openRequests = requests.filter((r) => r.status !== 'Fulfilled');

  const navItems = [
    { id: 'overview', label: 'Platform Overview', icon: BarChart3 },
    { id: 'camps', label: 'Camp Approvals', icon: Calendar, badge: pendingCamps.length },
    { id: 'users', label: 'Donor Directory Control', icon: Users },
    { id: 'requests', label: 'Emergency Oversight', icon: AlertTriangle, badge: openRequests.length },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  const totalInventoryByGroup = BLOOD_GROUPS.map((bg) => ({
    group: bg,
    units: bloodBanks.reduce((sum, b) => sum + (b.inventory[bg] || 0), 0),
    donors: donors.filter((d) => d.bloodGroup === bg).length,
  }));

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Registered Donors" value={donors.length} accent="red" />
          <StatCard
            icon={AlertTriangle}
            label="Open Requests"
            value={openRequests.length}
            accent="amber"
          />
          <StatCard
            icon={Calendar}
            label="Pending Camps"
            value={pendingCamps.length}
            accent="navy"
          />
          <StatCard
            icon={CheckCircle2}
            label="Fulfilled Cases"
            value={requests.filter((r) => r.status === 'Fulfilled').length}
            accent="emerald"
          />
        </div>

        {/* Overview Analytics */}
        {currentTab === 'overview' && (
          <div className="space-y-6">
            <div className="card-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#172B4D]">
                    Blood Supply vs. Donor Distribution (Live Prototype State)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Aggregated across {bloodBanks.length} regional blood banks and {donors.length}{' '}
                    donors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetPrototypeData}
                  className="btn-secondary px-3.5 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {totalInventoryByGroup.map((row) => (
                  <div
                    key={row.group}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-center"
                  >
                    <BloodGroupBadge group={row.group} size="sm" />
                    <p className="mt-2 font-display text-lg font-extrabold text-[#172B4D]">
                      {row.units} u
                    </p>
                    <p className="text-[11px] text-slate-500">{row.donors} donor(s)</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Camp Approvals */}
        {currentTab === 'camps' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Blood Donation Camps Governance
            </h2>
            {camps.map((camp) => (
              <div key={camp.id} className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#172B4D]">{camp.title}</h3>
                    <StatusBadge status={camp.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {camp.organizer} • {camp.date} • {camp.city}, {camp.state}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  {camp.status !== 'Approved' && (
                    <button
                      type="button"
                      onClick={() => approveBloodCamp(camp.id, 'Approved')}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve Camp
                    </button>
                  )}
                  {camp.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => approveBloodCamp(camp.id, 'Pending Approval')}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Hold Listing
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Users Verification */}
        {currentTab === 'users' && (
          <div className="card-surface overflow-hidden p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Registered Donors Directory Control
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                    <th className="px-4 py-3 font-bold">Name</th>
                    <th className="px-4 py-3 font-bold">Blood Group</th>
                    <th className="px-4 py-3 font-bold">Location</th>
                    <th className="px-4 py-3 font-bold">Availability</th>
                    <th className="px-4 py-3 font-bold">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {donors.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3 font-bold text-[#172B4D]">{d.fullName}</td>
                      <td className="px-4 py-3">
                        <BloodGroupBadge group={d.bloodGroup} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {d.city}, {d.state}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            d.available
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {d.available ? 'Available' : 'Paused'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => toggleDonorVerified(d.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold ${
                            d.verified
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {d.verified ? 'Verified' : 'Verify Now'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Requests Oversight */}
        {currentTab === 'requests' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              All Emergency Requests Audit
            </h2>
            {requests.map((req) => (
              <div key={req.id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-3">
                  <BloodGroupBadge group={req.bloodGroup} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#172B4D]">
                        {req.id} • {req.patientName}
                      </span>
                      <UrgencyBadge urgency={req.urgency} />
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-slate-500">
                      {req.hospitalName}, {req.city} ({req.unitsNeeded} units)
                    </p>
                  </div>
                </div>

                {req.status !== 'Fulfilled' && (
                  <button
                    type="button"
                    onClick={() => updateRequestStatus(req.id, 'Fulfilled')}
                    className="btn-navy px-3.5 py-2 text-xs"
                  >
                    Force Close / Mark Fulfilled
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
