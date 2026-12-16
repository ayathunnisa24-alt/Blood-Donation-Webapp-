import React from 'react';
import { ShieldCheck, Users, Database, Server, HeartHandshake, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AboutPage() {
  const { navigate, dbError } = useApp();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="card-surface p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#C62828]">
          <HeartHandshake className="h-4 w-4" />
          About the Societal Platform
        </span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-[#172B4D] sm:text-4xl">
          Bridging Urban Hospitals, Rural Communities &amp; Voluntary Donors
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          The <strong>Blood Donors Registry and Emergency Blood Request System</strong> connects
          Voluntary Blood Donors, Patients/Requesters, Blood Bank Staff, Camp Organizers, Field
          Volunteers, and System Administrators through one verified database-backed platform.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: MapPin,
              title: 'Rural & Urban Accessibility',
              desc: 'Supports district, taluk, gram panchayat, and PIN-code level discovery with high-contrast, mobile-friendly controls.',
            },
            {
              icon: Users,
              title: '6 Role-Based Dashboards',
              desc: 'Every stakeholder receives dedicated tools—from donor availability toggles to blood bank unit management and admin analytics.',
            },
            {
              icon: ShieldCheck,
              title: 'Ethical & Consent-Driven',
              desc: 'Built strictly around voluntary non-remunerated donation, explicit contact consent, and clinical cross-match reminders.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
              <card.icon className="h-6 w-6 text-[#C62828]" />
              <h2 className="mt-3 font-display text-base font-bold text-[#172B4D]">{card.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Real Database Architecture */}
      <div className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#172B4D]">
              Database &amp; Security Architecture
            </h2>
            <p className="text-xs text-slate-500">
              Connection status:{' '}
              <strong className={dbError ? 'text-[#C62828]' : 'text-emerald-700'}>
                {dbError ? 'Disconnected' : 'Connected to Persistent SQLite Database'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('login')}
            className="btn-navy px-4 py-2 text-xs"
          >
            Login / Create Account →
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-900">
              <Database className="h-4 w-4" />
              Zero Sample Data Policy
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              <li>• Starts completely empty with zero seeded donors, requests, camps, or fake stats.</li>
              <li>• Enforces unique email, mobile number, and blood bank license constraints in SQLite.</li>
              <li>• Persists all real user registrations, emergency requests, and approvals across restarts.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#172B4D]">
              <Server className="h-4 w-4 text-[#C62828]" />
              Node.js + Express REST Backend
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              <li>• Express API server in <code>server/server.js</code> backed by <code>node:sqlite</code>.</li>
              <li>• Salted <code>scrypt</code> password hashing and HMAC-signed session tokens.</li>
              <li>• Role-based authorization checks on administrative, blood bank, and donor endpoints.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
