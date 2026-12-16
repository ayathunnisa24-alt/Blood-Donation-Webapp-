import React, { useState } from 'react';
import {
  Droplet,
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  Shield,
  HelpCircle,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/faqData';

export default function Footer() {
  const { navigate } = useApp();
  const [modalType, setModalType] = useState(null);

  return (
    <footer className="mt-16 border-t border-slate-200 bg-[#172B4D] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Mission */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C62828] text-white">
                <Droplet className="h-5 w-5 fill-white" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Blood Donors Registry
                </h3>
                <p className="text-[11px] text-red-300">Emergency Blood Request System</p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-300">
              A societal healthcare coordination platform connecting voluntary blood donors,
              patients, hospitals, blood banks, camp organizers, and rural volunteers using verified
              registry records.
            </p>
          </div>

          {/* Quick Platform Links */}
          <div>
            <h4 className="font-display text-sm font-bold text-white">Platform Navigation</h4>
            <ul className="mt-4 space-y-2 text-xs">
              {[
                ['home', 'Home'],
                ['find-blood', 'Find Blood & Donors'],
                ['become-donor', 'Become a Voluntary Donor'],
                ['emergency-request', 'Submit Emergency Request'],
                ['blood-camps', 'Upcoming Blood Camps'],
                ['awareness', 'Blood Donation Awareness'],
                ['login', 'Login / Register'],
              ].map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => navigate(id)}
                    className="transition hover:text-white hover:underline"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h4 className="font-display text-sm font-bold text-white">Support &amp; Governance</h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('faq')}
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-red-300" />
                  Frequently Asked Questions (FAQs)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('privacy')}
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <Shield className="h-3.5 w-3.5 text-emerald-300" />
                  Privacy Policy &amp; Donor Consent
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModalType('disclaimer')}
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
                  Emergency Medical Disclaimer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('about')}
                  className="transition hover:text-white hover:underline"
                >
                  System Architecture
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="font-display text-sm font-bold text-white">Emergency &amp; Contact</h4>
            <ul className="mt-4 space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <div>
                  <p className="font-semibold text-white">Emergency Ambulance: 108 / 112</p>
                  <p className="text-slate-400">24×7 National Emergency Services</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>Use the Contact Us page to message administrators</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>Urban Hospitals &amp; Rural Primary Health Centres Network</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Emergency Disclaimer Banner */}
        <div className="mt-10 rounded-2xl border border-slate-700 bg-slate-900/50 p-4 text-xs leading-relaxed text-slate-300">
          <strong className="text-amber-300">Emergency Disclaimer:</strong> In any life-threatening
          medical emergency, immediately contact your nearest licensed hospital, blood bank, or
          official emergency ambulance service (108 / 112). All transfusions require certified
          hospital cross-matching and screening.
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-700/80 pt-6 text-[11px] text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Blood Donors Registry &amp; Emergency Blood Request System.</p>
          <p>Backed by real relational database persistence (no sample or dummy data).</p>
        </div>
      </div>

      {/* Modal for FAQs, Privacy Policy, and Disclaimer */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 text-[#172B4D] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold">
                {modalType === 'faq' && 'Frequently Asked Questions (FAQs)'}
                {modalType === 'privacy' && 'Privacy Policy & Consent Framework'}
                {modalType === 'disclaimer' && 'Emergency & Clinical Safety Disclaimer'}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-600">
              {modalType === 'faq' &&
                FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="font-semibold text-[#172B4D]">{item.q}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.a}</p>
                  </div>
                ))}

              {modalType === 'privacy' && (
                <>
                  <p>
                    <strong>1. Consent-First Contact:</strong> Donors explicitly opt in to be
                    contacted via their preferred channel and can pause availability anytime from
                    their dashboard.
                  </p>
                  <p>
                    <strong>2. Data Validation &amp; Uniqueness:</strong> Duplicate email and mobile
                    registrations are prevented at the database level. Passwords are stored using
                    salted cryptographic hashes.
                  </p>
                </>
              )}

              {modalType === 'disclaimer' && (
                <>
                  <p>
                    This platform coordinates voluntary donor discovery and emergency blood request
                    broadcasting. It does <strong>not</strong> replace licensed blood banks, medical
                    screening, or emergency hospital care.
                  </p>
                  <p>
                    Every unit of blood must undergo mandatory ABO/Rh typing, cross-matching, and
                    transfusion-transmitted infection screening at an authorized blood center.
                  </p>
                  <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#C62828]">
                    Never exchange money for voluntary blood donation.
                  </p>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button type="button" onClick={() => setModalType(null)} className="btn-navy px-4 py-2 text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
