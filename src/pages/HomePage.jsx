import React, { useState } from 'react';
import {
  HeartPulse,
  Users,
  Droplets,
  Calendar,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Stethoscope,
  UserPlus,
  Search,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_COMPATIBILITY, BLOOD_GROUPS } from '../data/bloodCompatibility';
import {
  AwarenessIllustration,
  HeroHealthcareIllustration,
} from '../components/HealthcareIllustrations';
import { BloodGroupBadge, StatCard, StatusBadge, UrgencyBadge } from '../components/SharedBadges';

export default function HomePage() {
  const { stats, donors, bloodBanks, camps, requests, navigate, registerForCamp, currentUser } =
    useApp();
  const [selectedGroup, setSelectedGroup] = useState('O+');

  const approvedCamps = camps.filter((c) => c.status === 'Approved').slice(0, 3);
  const urgentRequests = requests.filter((r) => r.status !== 'Fulfilled').slice(0, 3);

  const getGroupCounts = (group) => {
    const donorCount = donors.filter((d) => d.bloodGroup === group && d.available).length;
    const bankUnits = bloodBanks.reduce((sum, b) => sum + (b.inventory[group] || 0), 0);
    return { donorCount, bankUnits };
  };

  return (
    <div className="space-y-16 pb-8">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-white via-[#F8FAFC] to-red-50/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-[#C62828]">
              <HeartPulse className="h-4 w-4" />
              <span>Centralized Urban &amp; Rural Blood Coordination Platform</span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#172B4D] sm:text-4xl lg:text-5xl">
              Your One Donation Can Make a Difference.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Connecting voluntary blood donors with people who need blood. Together, we can make
              life-saving blood easier to find.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('become-donor')}
                className="btn-primary px-6 py-3.5 text-sm sm:text-base"
              >
                <UserPlus className="h-5 w-5" />
                Register as Blood Donor
              </button>
              <button
                type="button"
                onClick={() => navigate('emergency-request')}
                className="btn-navy px-6 py-3.5 text-sm sm:text-base"
              >
                <AlertTriangle className="h-5 w-5 text-red-400" />
                Request Blood in Emergency
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                6 Role-Based Dashboards
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Rural PHC &amp; City Hospital Reach
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Real-Time Database Registry
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6">
            <HeroHealthcareIllustration />
          </div>
        </div>
      </section>

      {/* 2. LIVE DATABASE PLATFORM STATISTICS (Real Counts Starting at 0) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[#172B4D] sm:text-2xl">
              Live Registry Statistics
            </h2>
            <p className="text-sm text-slate-500">
              Real-time counts calculated directly from verified database registrations and requests.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            icon={Users}
            label="Registered Donors"
            value={stats.registeredDonors}
            subtext={`${stats.availableDonors} currently available`}
            accent="red"
          />
          <StatCard
            icon={AlertTriangle}
            label="Blood Requests"
            value={stats.bloodRequests}
            subtext={`${requests.filter((r) => r.status === 'Open').length} currently open`}
            accent="navy"
          />
          <StatCard
            icon={Calendar}
            label="Approved Blood Camps"
            value={stats.bloodCamps}
            subtext="Active community drives"
            accent="amber"
          />
          <StatCard
            icon={Building2}
            label="Registered Blood Banks"
            value={stats.registeredBloodBanks}
            subtext="Verified & pending centers"
            accent="navy"
          />
          <StatCard
            icon={CheckCircle2}
            label="Registered Volunteers"
            value={stats.registeredVolunteers}
            subtext={`${stats.successfulConnections} fulfilled requests`}
            accent="emerald"
          />
        </div>
      </section>

      {/* 3. BLOOD GROUP CARDS (A+, A-, B+, B-, AB+, AB-, O+, O-) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
              Live Availability &amp; Compatibility
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#172B4D] sm:text-3xl">
              Explore by Blood Group
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('find-blood', { bloodGroup: selectedGroup })}
            className="btn-secondary px-4 py-2 text-xs"
          >
            <Search className="h-4 w-4 text-[#C62828]" />
            Search {selectedGroup} Donors &amp; Banks
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-8">
          {BLOOD_GROUPS.map((group) => {
            const { donorCount, bankUnits } = getGroupCounts(group);
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`group rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[#C62828] bg-[#C62828] text-white shadow-soft'
                    : 'border-slate-200 bg-white text-[#172B4D] shadow-card hover:-translate-y-0.5 hover:border-red-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-extrabold">{group}</span>
                  <Droplets
                    className={`h-5 w-5 ${active ? 'text-red-100' : 'text-[#C62828]'}`}
                  />
                </div>
                <div
                  className={`mt-3 space-y-0.5 text-[11px] font-medium ${
                    active ? 'text-red-50' : 'text-slate-500'
                  }`}
                >
                  <p>
                    {donorCount} donor{donorCount === 1 ? '' : 's'}
                  </p>
                  <p>
                    {bankUnits} bank unit{bankUnits === 1 ? '' : 's'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <BloodGroupBadge group={selectedGroup} />
                <h3 className="font-display text-base font-bold text-[#172B4D]">
                  Blood Group {selectedGroup} Compatibility Guide
                </h3>
              </div>
              <p className="text-sm text-slate-600">
                {BLOOD_COMPATIBILITY[selectedGroup].summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5">
                <span className="block font-bold text-emerald-800">Can Donate Red Cells To:</span>
                <span className="mt-0.5 block font-semibold text-emerald-700">
                  {BLOOD_COMPATIBILITY[selectedGroup].canDonateTo.join(', ')}
                </span>
              </div>
              <div className="rounded-xl bg-blue-50 px-3.5 py-2.5">
                <span className="block font-bold text-blue-900">Can Receive Red Cells From:</span>
                <span className="mt-0.5 block font-semibold text-blue-700">
                  {BLOOD_COMPATIBILITY[selectedGroup].canReceiveFrom.join(', ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="border-y border-slate-200/70 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
              Simple &amp; Accessible Workflow
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#172B4D] sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Designed to be intuitive for both urban hospital staff and rural families during critical hours.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: UserPlus,
                title: 'Register & Verify',
                desc: 'Voluntary donors enroll with blood group, district/village PIN code, donation history, and verification.',
              },
              {
                step: '02',
                icon: AlertTriangle,
                title: 'Raise Emergency Alert',
                desc: 'Patients, caregivers, or hospitals post blood requests with urgency level and hospital ward details.',
              },
              {
                step: '03',
                icon: Stethoscope,
                title: 'Match & Respond',
                desc: 'Eligible donors and registered blood banks view matching requests and respond immediately.',
              },
              {
                step: '04',
                icon: CheckCircle2,
                title: 'Verified Record & Recovery',
                desc: 'Verified donations at licensed blood centers update donor history and calculate next eligible dates.',
              },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
                <span className="font-display text-3xl font-extrabold text-[#C62828]/20">
                  {item.step}
                </span>
                <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#172B4D] text-white">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#172B4D]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. ACTIVE EMERGENCY REQUESTS (Real Records Only) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
              Live Emergency Board
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#172B4D] sm:text-3xl">
              Current Urgent Blood Requests
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('emergency-request')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C62828] hover:underline"
          >
            View All / Submit Request <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {urgentRequests.length === 0 ? (
          <div className="card-surface mt-6 p-8 text-center">
            <p className="font-display text-base font-bold text-[#172B4D]">
              No emergency blood requests available.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submitted emergency requests from patients or hospitals will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {urgentRequests.map((req) => (
              <div key={req.id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <BloodGroupBadge group={req.bloodGroup} />
                    <div className="flex items-center gap-1.5">
                      <UrgencyBadge urgency={req.urgency} />
                      <StatusBadge status={req.status} />
                    </div>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#172B4D]">
                    {req.unitsNeeded} Unit{req.unitsNeeded > 1 ? 's' : ''} Needed • {req.hospitalName}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                    {req.city}, {req.district}, {req.state}
                  </p>
                  {req.notes && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {req.notes}
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-semibold text-slate-500">{req.id}</span>
                  <button
                    type="button"
                    onClick={() => navigate(currentUser ? 'dashboard' : 'login')}
                    className="font-bold text-[#C62828] hover:underline"
                  >
                    Respond as Donor →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 6. UPCOMING BLOOD DONATION CAMPS (Real Approved Camps Only) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
              Community &amp; Rural Drives
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#172B4D] sm:text-3xl">
              Upcoming Blood Donation Camps
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('blood-camps')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C62828] hover:underline"
          >
            Explore All Camps <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {approvedCamps.length === 0 ? (
          <div className="card-surface mt-6 p-8 text-center">
            <p className="font-display text-base font-bold text-[#172B4D]">
              No upcoming blood donation camps.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Approved blood donation camps created by registered organizers will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {approvedCamps.map((camp) => {
              const userKey = currentUser?.id || currentUser?.email || '';
              const isRegistered = userKey && (camp.registeredUserIds || []).includes(userKey);
              return (
                <div key={camp.id} className="card-surface flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#172B4D]">
                        {camp.category}
                      </span>
                      <span className="text-xs font-bold text-[#C62828]">{camp.date}</span>
                    </div>
                    <h3 className="mt-3 font-display text-base font-bold text-[#172B4D]">
                      {camp.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-slate-500">By {camp.organizer}</p>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C62828]" />
                        {camp.venue}, {camp.city}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {camp.startTime} – {camp.endTime}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {camp.registeredCount}/{camp.targetUnits} registered
                    </span>
                    <button
                      type="button"
                      onClick={() => registerForCamp(camp.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        isRegistered
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#172B4D] text-white hover:bg-[#C62828]'
                      }`}
                    >
                      {isRegistered ? 'Registered ✓' : 'Join Camp'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 7. BLOOD DONATION AWARENESS SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="card-surface overflow-hidden bg-gradient-to-br from-white to-slate-50 p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#C62828]">
                <ShieldCheck className="h-4 w-4" />
                Blood Donation Awareness
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#172B4D] sm:text-3xl">
                Safe, Simple &amp; Scientifically Guided Donation
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Voluntary non-remunerated donation is the safest foundation of public healthcare.
                One 350 ml donation takes about 10–15 minutes of collection time, replenishes
                plasma within 24–48 hours, and can be separated into red cells, platelets, and
                plasma to help up to three patients.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  'Age 18–65 years & weight ≥ 50 kg',
                  'Minimum 90-day gap between whole blood donations',
                  'Sterile, single-use disposable needle kit always',
                  'Eat a light meal & hydrate well before donating',
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-start gap-2 rounded-xl border border-slate-200/70 bg-white p-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-xs font-medium text-[#172B4D]">{point}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => navigate('awareness')}
                  className="btn-navy text-xs sm:text-sm"
                >
                  Open Awareness Hub &amp; Eligibility Checker
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <AwarenessIllustration />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
