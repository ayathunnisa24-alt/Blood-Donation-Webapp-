import React, { useState } from 'react';
import { Calendar, PlusCircle, Users, MapPin, CheckSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STATES_DISTRICTS } from '../data/bloodCompatibility';
import DashboardLayout from '../components/DashboardLayout';
import { StatCard, StatusBadge } from '../components/SharedBadges';

export default function CampOrganizerDashboard() {
  const { currentUser, camps, dashboardTab, setDashboardTab, createBloodCamp } = useApp();
  const [form, setForm] = useState({
    title: '',
    organizer: currentUser?.name || 'Community Red Cross Chapter',
    date: '2027-01-18',
    startTime: '09:00 AM',
    endTime: '04:00 PM',
    state: 'Maharashtra',
    district: 'Pune',
    city: '',
    venue: '',
    category: 'Community Drive',
    targetUnits: 100,
    description: '',
  });

  const myCamps = camps.filter(
    (c) => c.organizerEmail === currentUser?.email || c.organizer.includes('Red Cross')
  );

  const navItems = [
    { id: 'overview', label: 'My Organized Camps', icon: Calendar, badge: myCamps.length },
    { id: 'create-camp', label: 'Create New Camp', icon: PlusCircle },
    { id: 'checklist', label: 'Camp Logistics Checklist', icon: CheckSquare },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  const handleSubmit = (e) => {
    e.preventDefault();
    createBloodCamp(form);
    setForm((p) => ({ ...p, title: '', city: '', venue: '', description: '' }));
    setDashboardTab('overview');
  };

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={Calendar}
            label="Organized Camps"
            value={myCamps.length}
            accent="navy"
          />
          <StatCard
            icon={Users}
            label="Total Donor Signups"
            value={myCamps.reduce((s, c) => s + c.registeredCount, 0)}
            accent="red"
          />
          <StatCard
            icon={CheckSquare}
            label="Approved Drives"
            value={myCamps.filter((c) => c.status === 'Approved').length}
            accent="emerald"
          />
        </div>

        {currentTab === 'overview' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                My Blood Donation Camps
              </h2>
              <button
                type="button"
                onClick={() => setDashboardTab('create-camp')}
                className="btn-primary px-4 py-2 text-xs"
              >
                <PlusCircle className="h-4 w-4" />
                Propose New Camp
              </button>
            </div>

            {myCamps.map((camp) => (
              <div key={camp.id} className="card-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#172B4D]">
                        {camp.title}
                      </h3>
                      <StatusBadge status={camp.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                      {camp.venue}, {camp.city}, {camp.district} ({camp.state})
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#C62828]">{camp.date}</span>
                </div>
                <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-400">Timing:</span>{' '}
                    <strong className="text-[#172B4D]">
                      {camp.startTime} – {camp.endTime}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Registered Donors:</span>{' '}
                    <strong className="text-[#172B4D]">
                      {camp.registeredCount} / {camp.targetUnits}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Volunteers:</span>{' '}
                    <strong className="text-[#172B4D]">{camp.volunteersAssigned} assigned</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {currentTab === 'create-camp' && (
          <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Publish a New Blood Donation Camp
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Camp Title *</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Taluk Youth & Gram Sabha Blood Drive"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Organizer / Institution *
                </label>
                <input
                  required
                  type="text"
                  value={form.organizer}
                  onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Camp Date *</label>
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">State</label>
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">District</label>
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
                <label className="mb-1 block text-xs font-semibold text-slate-700">City / Town *</label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Target Units</label>
                <input
                  type="number"
                  min={20}
                  max={500}
                  value={form.targetUnits}
                  onChange={(e) => setForm({ ...form, targetUnits: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">Venue Address *</label>
                <input
                  required
                  type="text"
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  placeholder="Hall name, PHC courtyard, or campus landmark"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Camp Description &amp; Notes
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary text-xs">
              Submit Camp for Super Admin Approval
            </button>
          </form>
        )}

        {currentTab === 'checklist' && (
          <div className="card-surface p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Standard Blood Camp Readiness Checklist
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
              {[
                'Partner with a licensed Government or Red Cross Blood Bank medical team & mobile collection van.',
                'Ensure ventilated registration area, hemoglobin screening table, and 4–6 donor cots.',
                'Arrange clean drinking water, oral rehydration juice, and post-donation biscuits/fruits.',
                'Assign at least 4 field volunteers for rural & first-time donor guidance.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
