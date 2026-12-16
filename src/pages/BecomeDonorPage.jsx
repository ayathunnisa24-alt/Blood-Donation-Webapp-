import React, { useState } from 'react';
import {
  UserPlus,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BLOOD_GROUPS, STATES_DISTRICTS } from '../data/bloodCompatibility';

const INITIAL_FORM = {
  fullName: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  mobile: '',
  email: '',
  state: 'Karnataka',
  district: 'Bengaluru Urban',
  city: '',
  locality: '',
  pinCode: '',
  donatedBeforeChoice: '', // 'yes' | 'no'
  lastDonationDate: '',
  preferredContact: 'WhatsApp',
  consentToContact: false,
  password: '',
  confirmPassword: '',
};

export default function BecomeDonorPage() {
  const { sendDonorOtp, registerDonor, addToast, navigate } = useApp();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Server-issued OTP challenge state
  const [otpStage, setOtpStage] = useState('form'); // 'form' | 'otp'
  const [challengeId, setChallengeId] = useState('');
  const [verificationCodeHint, setVerificationCodeHint] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const districtsForState = STATES_DISTRICTS[form.state] || [];

  const handleStateChange = (newState) => {
    const list = STATES_DISTRICTS[newState] || [];
    setForm((prev) => ({
      ...prev,
      state: newState,
      district: list[0] || '',
    }));
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleDonatedBeforeChange = (choice) => {
    setForm((prev) => ({
      ...prev,
      donatedBeforeChoice: choice,
      lastDonationDate: choice === 'no' ? '' : prev.lastDonationDate,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.donatedBeforeChoice;
      delete copy.lastDonationDate;
      return copy;
    });
  };

  const validateForm = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    if (!form.dob) {
      errs.dob = 'Date of birth is required.';
    } else {
      const birth = new Date(form.dob);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
      if (age < 18 || age > 65) {
        errs.dob = 'Voluntary donors must be between 18 and 65 years old.';
      }
    }
    if (!form.bloodGroup) errs.bloodGroup = 'Please select your blood group.';

    if (!form.donatedBeforeChoice) {
      errs.donatedBeforeChoice = 'Please indicate whether you have donated blood before.';
    } else if (form.donatedBeforeChoice === 'yes') {
      if (!form.lastDonationDate) {
        errs.lastDonationDate = 'Last Blood Donation Date is mandatory when Yes is selected.';
      } else if (new Date(form.lastDonationDate) > new Date()) {
        errs.lastDonationDate = 'Last Blood Donation Date cannot be in the future.';
      }
    }

    if (!/^\d{10}$/.test(form.mobile.trim())) {
      errs.mobile = 'Enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.state) errs.state = 'State is required.';
    if (!form.district.trim()) errs.district = 'District is required.';
    if (!form.city.trim()) errs.city = 'City / Town / Village is required.';
    if (!form.locality.trim()) errs.locality = 'Locality / Ward / Gram Panchayat is required.';
    if (!/^\d{6}$/.test(form.pinCode.trim())) {
      errs.pinCode = 'Enter a valid 6-digit PIN code.';
    }
    if (!form.consentToContact) {
      errs.consentToContact = 'Consent to be contacted is required to join the registry.';
    }
    if (form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProceedToOtp = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast('Please fix the highlighted fields before continuing.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const otpRes = await sendDonorOtp(form.mobile.trim(), form.email.trim());
      setChallengeId(otpRes.challengeId);
      setVerificationCodeHint(otpRes.verificationCode);
      setEnteredOtp('');
      setOtpError('');
      setOtpStage('otp');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtpAndRegister = async (e) => {
    e.preventDefault();
    if (!enteredOtp.trim()) {
      setOtpError('Please enter the 6-digit verification OTP.');
      return;
    }
    setSubmitting(true);
    setOtpError('');
    const donatedBefore = form.donatedBeforeChoice === 'yes';
    const res = await registerDonor({
      ...form,
      donatedBefore,
      lastDonationDate: donatedBefore ? form.lastDonationDate : '',
      challengeId,
      otpCode: enteredOtp.trim(),
    });
    setSubmitting(false);
    if (!res.ok) {
      setOtpError(res.error);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#C62828]">
          <UserPlus className="h-3.5 w-3.5" />
          Voluntary Blood Donor Enrollment
        </span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-[#172B4D] sm:text-3xl">
          Become a Registered Blood Donor
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
          Your registration is validated and saved directly to the database. Registering as a
          first-time donor does not record a completed donation until a verified donation takes place.
        </p>
      </div>

      {otpStage === 'form' ? (
        <form onSubmit={handleProceedToOtp} className="card-surface space-y-8 p-6 sm:p-8" noValidate>
          {/* Section 1: Personal, Blood Group & Prior Donation Status */}
          <div>
            <h2 className="border-b border-slate-100 pb-2 font-display text-base font-bold text-[#172B4D]">
              1. Personal, Blood Group &amp; Donation History
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Enter your full legal name"
                  className="input-field"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#C62828]">{errors.fullName}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Date of Birth (18–65 yrs) <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  className="input-field"
                />
                {errors.dob && <p className="mt-1 text-xs text-[#C62828]">{errors.dob}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Gender <span className="text-slate-400">(Optional)</span>
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className="input-field"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary / Other</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Blood Group <span className="text-[#C62828]">*</span>
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                  className="input-field font-semibold"
                >
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
                {errors.bloodGroup && (
                  <p className="mt-1 text-xs text-[#C62828]">{errors.bloodGroup}</p>
                )}
              </div>

              {/* Required Field: Have you donated blood before? */}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Have you donated blood before? <span className="text-[#C62828]">*</span>
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs font-semibold transition ${
                      form.donatedBeforeChoice === 'yes'
                        ? 'border-[#C62828] bg-red-50 text-[#172B4D]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="donatedBefore"
                      checked={form.donatedBeforeChoice === 'yes'}
                      onChange={() => handleDonatedBeforeChange('yes')}
                      className="h-4 w-4 text-[#C62828] focus:ring-[#C62828]"
                    />
                    <span>Yes</span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-xs font-semibold transition ${
                      form.donatedBeforeChoice === 'no'
                        ? 'border-[#C62828] bg-red-50 text-[#172B4D]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="donatedBefore"
                      checked={form.donatedBeforeChoice === 'no'}
                      onChange={() => handleDonatedBeforeChange('no')}
                      className="h-4 w-4 text-[#C62828] focus:ring-[#C62828]"
                    />
                    <span>No – This will be my first blood donation.</span>
                  </label>
                </div>
                {errors.donatedBeforeChoice && (
                  <p className="mt-1 text-xs text-[#C62828]">{errors.donatedBeforeChoice}</p>
                )}
              </div>

              {/* Dynamic Field: Last Blood Donation Date (shown & mandatory ONLY when YES) */}
              {form.donatedBeforeChoice === 'yes' && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Last Blood Donation Date <span className="text-[#C62828]">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={form.lastDonationDate}
                    onChange={(e) => updateField('lastDonationDate', e.target.value)}
                    className="input-field max-w-xs"
                  />
                  {errors.lastDonationDate && (
                    <p className="mt-1 text-xs text-[#C62828]">{errors.lastDonationDate}</p>
                  )}
                </div>
              )}

              {form.donatedBeforeChoice === 'no' && (
                <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900">
                  Your donation history status will be saved as{' '}
                  <strong>&ldquo;Never Donated&rdquo;</strong>. Thank you for stepping forward as a
                  first-time blood donor!
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Contact & Location */}
          <div>
            <h2 className="border-b border-slate-100 pb-2 font-display text-base font-bold text-[#172B4D]">
              2. Contact &amp; Urban / Rural Location
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Mobile Number (10 digits) <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) =>
                    updateField('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  placeholder="10-digit mobile number"
                  className="input-field"
                />
                {errors.mobile && <p className="mt-1 text-xs text-[#C62828]">{errors.mobile}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@example.com"
                  className="input-field"
                />
                {errors.email && <p className="mt-1 text-xs text-[#C62828]">{errors.email}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  State <span className="text-[#C62828]">*</span>
                </label>
                <select
                  value={form.state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="input-field"
                >
                  {Object.keys(STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="mt-1 text-xs text-[#C62828]">{errors.state}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  District <span className="text-[#C62828]">*</span>
                </label>
                <select
                  value={form.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  className="input-field"
                >
                  {districtsForState.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
                {errors.district && <p className="mt-1 text-xs text-[#C62828]">{errors.district}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  City / Town / Village <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="City, town, or village"
                  className="input-field"
                />
                {errors.city && <p className="mt-1 text-xs text-[#C62828]">{errors.city}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Locality / Ward / Gram Panchayat <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="text"
                  value={form.locality}
                  onChange={(e) => updateField('locality', e.target.value)}
                  placeholder="Ward, area, or panchayat"
                  className="input-field"
                />
                {errors.locality && <p className="mt-1 text-xs text-[#C62828]">{errors.locality}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  PIN Code (6 digits) <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type="text"
                  value={form.pinCode}
                  onChange={(e) =>
                    updateField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="6-digit PIN code"
                  className="input-field"
                />
                {errors.pinCode && <p className="mt-1 text-xs text-[#C62828]">{errors.pinCode}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Preferred Contact Method <span className="text-[#C62828]">*</span>
                </label>
                <select
                  value={form.preferredContact}
                  onChange={(e) => updateField('preferredContact', e.target.value)}
                  className="input-field"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Phone Call">Phone Call</option>
                  <option value="SMS">SMS</option>
                  <option value="Email">Email</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Account Security & Consent */}
          <div>
            <h2 className="border-b border-slate-100 pb-2 font-display text-base font-bold text-[#172B4D]">
              3. Account Password &amp; Contact Consent
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password (min 6 chars) <span className="text-[#C62828]">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Create a password"
                    className="input-field pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-[#C62828]">{errors.password}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Confirm Password <span className="text-[#C62828]">*</span>
                </label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  className="input-field"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#C62828]">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.consentToContact}
                  onChange={(e) => updateField('consentToContact', e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#C62828] focus:ring-[#C62828]"
                />
                <span className="text-xs leading-relaxed text-slate-700">
                  <strong>Consent to be Contacted:</strong> I voluntarily consent to be contacted via
                  my preferred method when a verified patient or hospital urgently needs my blood
                  group. I confirm I am registering voluntarily without expectation of payment and can
                  pause my availability anytime from my dashboard.
                </span>
              </label>
              {errors.consentToContact && (
                <p className="mt-2 text-xs font-medium text-[#C62828]">{errors.consentToContact}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse items-center justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-xs font-semibold text-slate-500 hover:text-[#172B4D]"
            >
              Already registered? Sign in →
            </button>
            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Checking Registry...' : 'Verify & Continue'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtpAndRegister} className="card-surface mx-auto max-w-lg p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#C62828]">
              <KeyRound className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#172B4D]">
                Mobile Verification Code
              </h2>
              <p className="text-xs text-slate-500">
                Verifying {form.mobile} &amp; {form.email}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <p className="font-bold text-[#172B4D]">
              Server Verification Code (No external SMS gateway configured)
            </p>
            <div className="mt-2 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
              <span className="font-mono text-lg font-extrabold tracking-widest text-[#172B4D]">
                {verificationCodeHint}
              </span>
              <button
                type="button"
                onClick={() => setEnteredOtp(verificationCodeHint)}
                className="rounded-lg bg-[#172B4D] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#C62828]"
              >
                Use Code
              </button>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Enter 6-Digit Verification OTP
            </label>
            <input
              type="text"
              maxLength={6}
              value={enteredOtp}
              onChange={(e) => {
                setEnteredOtp(e.target.value.replace(/\D/g, ''));
                setOtpError('');
              }}
              placeholder="Enter 6-digit code"
              className="input-field text-center font-mono text-lg tracking-widest"
            />
            {otpError && (
              <p className="mt-2 flex items-center gap-1 text-xs text-[#C62828]">
                <AlertCircle className="h-3.5 w-3.5" />
                {otpError}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => setOtpStage('form')}
              className="btn-secondary text-xs"
            >
              ← Back to Edit Details
            </button>
            <button type="submit" disabled={submitting} className="btn-primary text-xs sm:text-sm">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Saving Registration...' : 'Verify & Complete Registration'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
