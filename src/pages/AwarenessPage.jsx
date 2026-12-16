import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  HeartPulse,
  HelpCircle,
} from 'lucide-react';
import { BLOOD_COMPATIBILITY, BLOOD_GROUPS } from '../data/bloodCompatibility';
import { BloodGroupBadge } from '../components/SharedBadges';

export default function AwarenessPage() {
  const [age, setAge] = useState(24);
  const [weight, setWeight] = useState(60);
  const [daysSinceLast, setDaysSinceLast] = useState(120);
  const [feelingWell, setFeelingWell] = useState(true);

  const isEligible = age >= 18 && age <= 65 && weight >= 50 && daysSinceLast >= 90 && feelingWell;

  const myths = [
    {
      myth: 'Donating blood makes me permanently weak.',
      fact: 'Your body replaces the donated fluid (plasma) within 24–48 hours and red blood cells within 4–6 weeks. Healthy adults recover quickly after rest and hydration.',
    },
    {
      myth: 'I can catch infections while donating blood.',
      fact: 'Licensed blood banks use a brand-new, sterile, single-use needle and collection bag for every donor, then safely dispose of it.',
    },
    {
      myth: 'Only people with rare blood groups need to donate.',
      fact: 'Common blood groups like O+ and B+ are needed in the highest volume every single day across surgeries, childbirth, and trauma wards.',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#C62828]">
          <BookOpen className="h-3.5 w-3.5" />
          Public Health Education
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
          Blood Donation Awareness &amp; Eligibility Guide
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Accessible information for first-time donors in colleges, towns, and rural communities.
        </p>
      </div>

      {/* Interactive Eligibility Checker */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-[#C62828]" />
            <h2 className="font-display text-lg font-bold text-[#172B4D]">
              Quick Eligibility Self-Check
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Check general voluntary blood donation readiness (final screening is always performed by
            a medical officer).
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Your Age (Years)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Body Weight (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Days Since Last Donation (use 999 if never)
              </label>
              <input
                type="number"
                value={daysSinceLast}
                onChange={(e) => setDaysSinceLast(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div className="flex items-end">
              <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-[#172B4D]">
                <input
                  type="checkbox"
                  checked={feelingWell}
                  onChange={(e) => setFeelingWell(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#C62828]"
                />
                Healthy &amp; fever-free today
              </label>
            </div>
          </div>

          <div
            className={`mt-5 rounded-2xl border p-4 ${
              isEligible
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isEligible ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              )}
              <div>
                <p className="font-display text-sm font-bold">
                  {isEligible
                    ? 'Likely Eligible to Donate Blood!'
                    : 'May Need to Wait Before Donating'}
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  {isEligible
                    ? 'You meet basic age (18–65), weight (≥ 50 kg), 90-day recovery, and wellness criteria.'
                    : 'Standard guidelines require age 18–65, weight ≥ 50 kg, ≥ 90 days since last whole-blood donation, and good general health.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Myths vs Facts */}
        <div className="card-surface p-6 lg:col-span-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#172B4D]" />
            <h2 className="font-display text-lg font-bold text-[#172B4D]">Myths vs. Facts</h2>
          </div>
          <div className="mt-4 space-y-3.5">
            {myths.map((item) => (
              <div key={item.myth} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold text-[#C62828]">Myth: &ldquo;{item.myth}&rdquo;</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  <strong className="text-emerald-700">Fact:</strong> {item.fact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full Compatibility Matrix */}
      <div className="card-surface overflow-hidden p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#C62828]" />
          <h2 className="font-display text-lg font-bold text-[#172B4D]">
            Red Blood Cell Compatibility Chart
          </h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-bold">Blood Group</th>
                <th className="px-4 py-3 font-bold">Can Donate To</th>
                <th className="px-4 py-3 font-bold">Can Receive From</th>
                <th className="px-4 py-3 font-bold">Clinical Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BLOOD_GROUPS.map((bg) => (
                <tr key={bg} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <BloodGroupBadge group={bg} size="sm" />
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">
                    {BLOOD_COMPATIBILITY[bg].canDonateTo.join(', ')}
                  </td>
                  <td className="px-4 py-3 font-semibold text-blue-700">
                    {BLOOD_COMPATIBILITY[bg].canReceiveFrom.join(', ')}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{BLOOD_COMPATIBILITY[bg].summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
