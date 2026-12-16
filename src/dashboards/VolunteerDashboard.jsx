import React from 'react';
import { ClipboardList, Calendar, Award, CheckCircle2, MapPin, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../components/DashboardLayout';
import { StatCard, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function VolunteerDashboard() {
  const {
    currentUser,
    volunteerTasks,
    camps,
    dashboardTab,
    setDashboardTab,
    updateVolunteerTaskStatus,
    registerForCamp,
  } = useApp();

  const totalHours = volunteerTasks.reduce((sum, t) => sum + t.hoursLogged, 0);
  const completedCount = volunteerTasks.filter((t) => t.status === 'Completed').length;

  const navItems = [
    {
      id: 'overview',
      label: 'Assigned Field Missions',
      icon: ClipboardList,
      badge: volunteerTasks.filter((t) => t.status !== 'Completed').length,
    },
    { id: 'camps', label: 'Camp Support Shifts', icon: Calendar },
  ];

  const validTabs = navItems.map((n) => n.id);
  const currentTab = validTabs.includes(dashboardTab) ? dashboardTab : 'overview';

  return (
    <DashboardLayout navItems={navItems} activeTab={currentTab} onTabChange={setDashboardTab}>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={ClipboardList}
            label="Active Volunteer Tasks"
            value={volunteerTasks.filter((t) => t.status !== 'Completed').length}
            accent="red"
          />
          <StatCard
            icon={CheckCircle2}
            label="Completed Missions"
            value={completedCount}
            accent="emerald"
          />
          <StatCard
            icon={Award}
            label="Service Hours Logged"
            value={`${totalHours} hrs`}
            accent="navy"
          />
        </div>

        {currentTab === 'overview' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Rural Outreach &amp; Emergency Coordination Tasks
            </h2>
            {volunteerTasks.map((task) => (
              <div key={task.id} className="card-surface p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#172B4D]">
                        {task.title}
                      </h3>
                      <UrgencyBadge urgency={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                      {task.location}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">{task.notes}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    Due: {task.dueDate}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-500">
                    Logged: <strong className="text-[#172B4D]">{task.hoursLogged} hrs</strong>
                  </span>
                  <div className="flex gap-2">
                    {task.status === 'Assigned' && (
                      <button
                        type="button"
                        onClick={() => updateVolunteerTaskStatus(task.id, 'In Progress', 0.5)}
                        className="btn-navy px-3 py-1.5 text-xs"
                      >
                        Start Mission (+0.5 hr)
                      </button>
                    )}
                    {task.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => updateVolunteerTaskStatus(task.id, 'Completed', 1.5)}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        Mark Completed (+1.5 hrs)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {currentTab === 'camps' && (
          <div className="grid gap-4 md:grid-cols-2">
            {camps
              .filter((c) => c.status === 'Approved')
              .map((camp) => {
                const key = currentUser?.email || 'vol-1';
                const joined = (camp.registeredUserIds || []).includes(key);
                return (
                  <div key={camp.id} className="card-surface p-5">
                    <h3 className="font-display text-base font-bold text-[#172B4D]">{camp.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {camp.date} • {camp.venue}, {camp.city}
                    </p>
                    <button
                      type="button"
                      onClick={() => registerForCamp(camp.id, key)}
                      className={`mt-4 w-full rounded-xl py-2 text-xs font-bold ${
                        joined ? 'bg-emerald-50 text-emerald-700' : 'btn-navy'
                      }`}
                    >
                      {joined ? 'Signed Up for Camp Duty ✓' : 'Sign Up for Volunteer Shift'}
                    </button>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
