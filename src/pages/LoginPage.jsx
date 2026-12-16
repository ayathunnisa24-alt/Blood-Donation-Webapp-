import React, { useState } from 'react';
import {
  LogIn,
  ShieldCheck,
  UserPlus,
  AlertCircle,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_META, STATES_DISTRICTS, USER_ROLES } from '../data/bloodCompatibility';

export default function LoginPage() {
  const { loginWithCredentials, registerAccount, hasAdmin, navigate } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [regForm, setRegForm] = useState({
    role: USER_ROLES.PATIENT,
    name: '',
    email: '',
    mobile: '',
    location: '',
    password: '',
    confirmPassword: '',
    // Blood bank fields
    bankName: '',
    licenseNo: '',
    address: '',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginWithCredentials(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (regForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const res = await registerAccount(regForm);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
    }
  };

  const availableRegistrationRoles = [
    USER_ROLES.PATIENT,
    USER_ROLES.BLOOD_BANK,
    USER_ROLES.ORGANIZER,
    USER_ROLES.VOLUNTEER,
    ...(!hasAdmin ? [USER_ROLES.ADMIN] : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Sign In / Create Account */}
        <div className="lg:col-span-7">
          <div className="card-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C62828] text-white">
                  {mode === 'login' ? <LogIn className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
                </div>
                <div>
                  <h1 className="font-display text-xl font-extrabold text-[#172B4D]">
                    {mode === 'login' ? 'Sign In to Your Account' : 'Create Stakeholder Account'}
                  </h1>
                  <p className="text-xs text-slate-500">
                    Real database authentication across all platform roles
                  </p>
                </div>
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    mode === 'login' ? 'bg-white text-[#172B4D] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    mode === 'register' ? 'bg-white text-[#172B4D] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#C62828]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <LogIn className="h-4 w-4" />
                  {submitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Select Account Role *
                  </label>
                  <select
                    value={regForm.role}
                    onChange={(e) => setRegForm({ ...regForm, role: e.target.value })}
                    className="input-field font-semibold"
                  >
                    {availableRegistrationRoles.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_META[r].label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {ROLE_META[regForm.role]?.description}
                  </p>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={regForm.name}
                      onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                      placeholder="Your full name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Mobile Number (10 digits){regForm.role === USER_ROLES.BLOOD_BANK ? ' *' : ''}
                    </label>
                    <input
                      required={regForm.role === USER_ROLES.BLOOD_BANK}
                      type="tel"
                      value={regForm.mobile}
                      onChange={(e) =>
                        setRegForm({
                          ...regForm,
                          mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                        })
                      }
                      placeholder="10-digit mobile"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      City / District Location
                    </label>
                    <input
                      type="text"
                      value={regForm.location}
                      onChange={(e) => setRegForm({ ...regForm, location: e.target.value })}
                      placeholder="e.g. Mandya, Karnataka"
                      className="input-field"
                    />
                  </div>
                </div>

                {regForm.role === USER_ROLES.BLOOD_BANK && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#172B4D]">
                      <Building2 className="h-4 w-4 text-[#C62828]" />
                      Blood Bank / Hospital Facility Details
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Blood Bank / Hospital Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={regForm.bankName}
                          onChange={(e) => setRegForm({ ...regForm, bankName: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          License Number *
                        </label>
                        <input
                          required
                          type="text"
                          value={regForm.licenseNo}
                          onChange={(e) => setRegForm({ ...regForm, licenseNo: e.target.value })}
                          placeholder="e.g. KA-BLB-2026-001"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">State *</label>
                        <select
                          value={regForm.state}
                          onChange={(e) =>
                            setRegForm({
                              ...regForm,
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
                        <label className="mb-1 block text-xs font-semibold text-slate-700">District *</label>
                        <select
                          value={regForm.district}
                          onChange={(e) => setRegForm({ ...regForm, district: e.target.value })}
                          className="input-field"
                        >
                          {(STATES_DISTRICTS[regForm.state] || []).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
                        <input
                          required
                          type="text"
                          value={regForm.city}
                          onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">Address *</label>
                        <input
                          required
                          type="text"
                          value={regForm.address}
                          onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Password (min 6 chars) *
                    </label>
                    <input
                      required
                      type="password"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Confirm Password *
                    </label>
                    <input
                      required
                      type="password"
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#C62828]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  <UserPlus className="h-4 w-4" />
                  {submitting ? 'Creating Account...' : 'Create Account & Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Voluntary Blood Donor Registration Callout & Role Guide */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card-surface bg-gradient-to-br from-[#172B4D] to-[#253858] p-6 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-red-200">
              <UserPlus className="h-3.5 w-3.5" />
              Voluntary Blood Donors
            </span>
            <h2 className="mt-3 font-display text-xl font-extrabold">
              Register as a Blood Donor
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Donors use the dedicated Blood Donor Registration Form with blood group, address,
              first-time vs. previous donation status, consent, and OTP verification.
            </p>
            <button
              type="button"
              onClick={() => navigate('become-donor')}
              className="btn-primary mt-5 w-full text-xs sm:text-sm"
            >
              Open Donor Registration Form →
            </button>
          </div>

          <div className="card-surface p-6">
            <h3 className="font-display text-base font-bold text-[#172B4D]">
              Platform Access Policy
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  No default accounts or pre-populated demo passwords exist on this system.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  {hasAdmin
                    ? 'A Super Administrator account is already initialized.'
                    : 'No Super Administrator is registered yet — select "Super Administrator" in the Register tab to initialize the first admin account.'}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
