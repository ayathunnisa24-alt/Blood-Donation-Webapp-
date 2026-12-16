import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle2, HelpCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/faqData';

export default function ContactPage() {
  const { submitContactMessage } = useApp();
  const [form, setForm] = useState({ name: '', email: '', role: 'Donor / Citizen', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    const res = await submitContactMessage(form);
    if (res.ok) {
      setSent(true);
      setForm({ name: '', email: '', role: 'Donor / Citizen', message: '' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
          Helpline &amp; Support
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
          Contact Coordination Desk
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Reach out for camp partnerships, hospital onboarding, volunteer coordination, or feedback.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">Emergency &amp; Support</h2>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#C62828]">
                <Phone className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#172B4D]">Emergency Ambulance / National Helpline</p>
                <p className="text-slate-600">
                  Dial <strong>108 / 112</strong> for immediate medical emergencies
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#172B4D]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#172B4D]">Platform Inquiry Form</p>
                <p className="text-slate-600">Submitted messages are saved directly to the registry database</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#172B4D]">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#172B4D]">Regional Coverage</p>
                <p className="text-slate-600">Urban Blood Centers &amp; Rural Primary Health Centres (PHCs)</p>
              </div>
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#172B4D]">
              <HelpCircle className="h-4 w-4 text-[#C62828]" />
              Quick FAQs
            </h3>
            <div className="mt-3 space-y-3">
              {FAQ_ITEMS.slice(0, 3).map((item) => (
                <div key={item.q} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <p className="font-bold text-[#172B4D]">{item.q}</p>
                  <p className="mt-1 text-slate-600">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-[#172B4D]">Send Us a Message</h2>
            {sent && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Thank you! Your inquiry has been saved to the database.
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Your Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Inquiry Category</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              >
                <option>Donor / Citizen</option>
                <option>Hospital / Blood Bank Partnership</option>
                <option>College / Corporate Blood Camp</option>
                <option>Rural Volunteer Onboarding</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Message *</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can our blood coordination desk assist you?"
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary">
              <Send className="h-4 w-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
