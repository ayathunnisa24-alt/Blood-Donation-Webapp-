import express from 'express';
import crypto from 'node:crypto';
import { getDb, isDbConnected } from '../db/database.js';
import {
  hashPassword,
  optionalAuth,
  requireAuth,
  signAuthToken,
  verifyPassword,
} from '../utils/auth.js';

const router = express.Router();

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_ROLES = ['donor', 'patient', 'blood_bank', 'organizer', 'volunteer', 'admin'];
const EMPTY_INVENTORY = {
  'A+': 0,
  'A-': 0,
  'B+': 0,
  'B-': 0,
  'AB+': 0,
  'AB-': 0,
  'O+': 0,
  'O-': 0,
};

// Temporary in-memory OTP challenge store for donor registration verification
const otpChallenges = new Map();

function uid(prefix) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function createNotification(db, { userId = null, roleTarget = '', title, message }) {
  db.prepare(
    `INSERT INTO notifications (id, user_id, role_target, title, message, is_read, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(uid('notif'), userId, roleTarget, title, message, new Date().toISOString());
}

function mapDonorRow(db, row) {
  const donationCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM donation_records WHERE donor_id = ? AND verified = 1')
    .get(row.id);
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    dob: row.dob,
    gender: row.gender,
    bloodGroup: row.blood_group,
    mobile: row.mobile,
    email: row.email,
    state: row.state,
    district: row.district,
    city: row.city,
    locality: row.locality,
    pinCode: row.pin_code,
    donatedBefore: Boolean(row.donated_before),
    donationHistoryStatus: row.donation_history_status,
    lastDonationDate: row.last_donation_date || '',
    preferredContact: row.preferred_contact,
    consentToContact: Boolean(row.consent_to_contact),
    available: Boolean(row.available),
    verified: Boolean(row.verified),
    otpVerified: Boolean(row.otp_verified),
    donationsCount: donationCountRow?.cnt || 0,
    joinedAt: row.joined_at,
  };
}

function mapBloodBankRow(row) {
  let inventory = { ...EMPTY_INVENTORY };
  try {
    inventory = { ...EMPTY_INVENTORY, ...JSON.parse(row.inventory_json || '{}') };
  } catch {
    inventory = { ...EMPTY_INVENTORY };
  }
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    city: row.city,
    district: row.district,
    state: row.state,
    phone: row.phone,
    address: row.address,
    licenseNo: row.license_no,
    hours: row.hours,
    verified: Boolean(row.verified),
    inventory,
    createdAt: row.created_at,
  };
}

function mapRequestRow(db, row) {
  const responses = db
    .prepare(
      'SELECT donor_id, donor_name, action, responded_at FROM request_responses WHERE request_id = ? ORDER BY responded_at DESC'
    )
    .all(row.id)
    .map((r) => ({
      donorId: r.donor_id,
      donorName: r.donor_name,
      action: r.action,
      time: r.responded_at,
    }));

  return {
    id: row.id,
    patientName: row.patient_name,
    bloodGroup: row.blood_group,
    unitsNeeded: row.units_needed,
    unitsFulfilled: row.units_fulfilled,
    urgency: row.urgency,
    hospitalName: row.hospital_name,
    state: row.state,
    district: row.district,
    city: row.city,
    locality: row.locality,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    requesterUserId: row.requester_user_id,
    requesterEmail: row.requester_email,
    notes: row.notes,
    status: row.status,
    assignedBank: row.assigned_bank,
    createdAt: row.created_at,
    respondedDonors: responses,
  };
}

function mapCampRow(db, row) {
  const regs = db
    .prepare('SELECT user_id, participant_email FROM camp_registrations WHERE camp_id = ?')
    .all(row.id);

  return {
    id: row.id,
    title: row.title,
    organizer: row.organizer,
    organizerUserId: row.organizer_user_id,
    organizerEmail: row.organizer_email,
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    state: row.state,
    district: row.district,
    city: row.city,
    venue: row.venue,
    category: row.category,
    targetUnits: row.target_units,
    volunteersAssigned: row.volunteers_assigned,
    registeredCount: regs.length,
    registeredUserIds: regs.map((r) => r.user_id || r.participant_email),
    status: row.status,
    description: row.description,
    createdAt: row.created_at,
  };
}

// Middleware to verify DB availability on every API route
router.use((_req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      message: 'Database is currently unavailable. Please verify the backend database service.',
    });
  }
  next();
});

// ------------------------------------------------------------------
// BOOTSTRAP / PUBLIC OVERVIEW (Real Database Records Only)
// ------------------------------------------------------------------
router.get('/bootstrap', optionalAuth, (req, res) => {
  const db = getDb();

  const donorRows = db.prepare('SELECT * FROM donors ORDER BY joined_at DESC').all();
  const donors = donorRows.map((r) => mapDonorRow(db, r));

  const requestRows = db.prepare('SELECT * FROM blood_requests ORDER BY created_at DESC').all();
  const requests = requestRows.map((r) => mapRequestRow(db, r));

  const campRows = db.prepare('SELECT * FROM blood_camps ORDER BY date ASC, created_at DESC').all();
  const camps = campRows.map((c) => mapCampRow(db, c));

  const bankRows = db.prepare('SELECT * FROM blood_banks ORDER BY created_at DESC').all();
  const bloodBanks = bankRows.map(mapBloodBankRow);

  const volunteerCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'volunteer'")
    .get();
  const adminCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'")
    .get();

  let currentUser = null;
  let donationHistory = [];
  let volunteerTasks = [];
  let notifications = [];

  if (req.authUser) {
    const userRow = db
      .prepare('SELECT id, role, name, email, mobile, location, verified, created_at FROM users WHERE id = ?')
      .get(req.authUser.id);
    if (userRow) {
      const donorProfile =
        userRow.role === 'donor'
          ? donors.find((d) => d.userId === userRow.id) || null
          : null;
      const bankProfile =
        userRow.role === 'blood_bank'
          ? bloodBanks.find((b) => b.userId === userRow.id) || null
          : null;
      currentUser = {
        id: userRow.id,
        role: userRow.role,
        name: userRow.name,
        email: userRow.email,
        mobile: userRow.mobile,
        location: userRow.location,
        verified: Boolean(userRow.verified),
        donorId: donorProfile?.id || null,
        bankId: bankProfile?.id || null,
      };

      if (userRow.role === 'donor' && donorProfile) {
        donationHistory = db
          .prepare('SELECT * FROM donation_records WHERE donor_id = ? ORDER BY donation_date DESC')
          .all(donorProfile.id)
          .map((h) => ({
            id: h.id,
            donorId: h.donor_id,
            date: h.donation_date,
            center: h.center,
            component: h.component,
            units: h.units,
            certificateNo: h.certificate_no,
            verified: Boolean(h.verified),
          }));
      }

      if (userRow.role === 'volunteer' || userRow.role === 'admin') {
        volunteerTasks = db
          .prepare('SELECT * FROM volunteer_tasks ORDER BY created_at DESC')
          .all()
          .map((t) => ({
            id: t.id,
            volunteerUserId: t.volunteer_user_id,
            title: t.title,
            location: t.location,
            dueDate: t.due_date,
            priority: t.priority,
            status: t.status,
            hoursLogged: t.hours_logged,
            notes: t.notes,
          }));
      }

      notifications = db
        .prepare(
          `SELECT * FROM notifications
           WHERE user_id = ? OR role_target = ?
           ORDER BY created_at DESC LIMIT 30`
        )
        .all(userRow.id, userRow.role)
        .map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          isRead: Boolean(n.is_read),
          createdAt: n.created_at,
        }));
    }
  }

  const stats = {
    registeredDonors: donors.length,
    bloodRequests: requests.length,
    bloodCamps: camps.filter((c) => c.status === 'Approved').length,
    totalCampsSubmitted: camps.length,
    registeredBloodBanks: bloodBanks.length,
    registeredVolunteers: volunteerCountRow?.cnt || 0,
    successfulConnections: requests.filter((r) => r.status === 'Fulfilled').length,
    previouslyDonatedDonors: donors.filter((d) => d.donationHistoryStatus === 'Previously Donated').length,
    firstTimeDonors: donors.filter((d) => d.donationHistoryStatus === 'Never Donated').length,
    availableDonors: donors.filter((d) => d.available).length,
    unavailableDonors: donors.filter((d) => !d.available).length,
  };

  res.json({
    hasAdmin: (adminCountRow?.cnt || 0) > 0,
    currentUser,
    stats,
    donors,
    requests,
    camps,
    bloodBanks,
    donationHistory,
    volunteerTasks,
    notifications,
  });
});

// ------------------------------------------------------------------
// AUTHENTICATION & REGISTRATION (No Default Accounts)
// ------------------------------------------------------------------
router.post('/auth/send-otp', (req, res) => {
  const { mobile, email } = req.body || {};
  if (!/^\d{10}$/.test(String(mobile || '').trim())) {
    return res.status(400).json({ message: 'Valid 10-digit mobile number is required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
    return res.status(400).json({ message: 'Valid email address is required.' });
  }

  const db = getDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedMobile = String(mobile).trim();

  const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existingEmail) {
    return res.status(409).json({ message: 'An account with this email is already registered.' });
  }
  const existingMobile = db
    .prepare('SELECT id FROM donors WHERE mobile = ? UNION SELECT id FROM users WHERE mobile = ?')
    .get(normalizedMobile, normalizedMobile);
  if (existingMobile) {
    return res.status(409).json({ message: 'A donor or user with this mobile number is already registered.' });
  }

  const code = String(Math.floor(100000 + Math.random() * 899999));
  const challengeId = uid('otp');
  otpChallenges.set(challengeId, {
    code,
    mobile: normalizedMobile,
    email: normalizedEmail,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  res.json({
    challengeId,
    verificationCode: code,
    expiresInSeconds: 600,
  });
});

router.post('/auth/register-donor', (req, res) => {
  const body = req.body || {};
  const {
    fullName,
    dob,
    gender = '',
    bloodGroup,
    mobile,
    email,
    state,
    district,
    city,
    locality,
    pinCode,
    donatedBefore,
    lastDonationDate = '',
    preferredContact,
    consentToContact,
    password,
    challengeId,
    otpCode,
  } = body;

  // Validate OTP challenge
  const challenge = otpChallenges.get(challengeId);
  if (!challenge || challenge.expiresAt < Date.now()) {
    return res.status(400).json({ message: 'Verification OTP expired. Please request a new OTP.' });
  }
  if (challenge.code !== String(otpCode || '').trim()) {
    return res.status(400).json({ message: 'Invalid verification OTP.' });
  }

  // Validate Donor fields
  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({ message: 'Full name is required.' });
  }
  if (!dob) {
    return res.status(400).json({ message: 'Date of birth is required.' });
  }
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  if (Number.isNaN(age) || age < 18 || age > 65) {
    return res.status(400).json({ message: 'Voluntary donors must be between 18 and 65 years old.' });
  }
  if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    return res.status(400).json({ message: 'Valid blood group is required.' });
  }
  if (!/^\d{10}$/.test(String(mobile || '').trim())) {
    return res.status(400).json({ message: 'Valid 10-digit mobile number is required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
    return res.status(400).json({ message: 'Valid email address is required.' });
  }
  if (!state || !district || !city || !locality || !/^\d{6}$/.test(String(pinCode || '').trim())) {
    return res.status(400).json({ message: 'Complete location details and 6-digit PIN code are required.' });
  }
  if (donatedBefore !== true && donatedBefore !== false) {
    return res.status(400).json({ message: 'Please indicate whether you have donated blood before.' });
  }
  if (donatedBefore === true) {
    if (!lastDonationDate) {
      return res.status(400).json({ message: 'Last blood donation date is mandatory when Yes is selected.' });
    }
    if (new Date(lastDonationDate) > today) {
      return res.status(400).json({ message: 'Last blood donation date cannot be in the future.' });
    }
  }
  if (!consentToContact) {
    return res.status(400).json({ message: 'Consent to be contacted is required.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }

  const db = getDb();
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedMobile = String(mobile).trim();
  const historyStatus = donatedBefore ? 'Previously Donated' : 'Never Donated';
  const storedLastDate = donatedBefore ? lastDonationDate : null;

  const userId = uid('usr');
  const donorId = uid('don');
  const now = new Date().toISOString();

  try {
    db.exec('BEGIN');
    db.prepare(
      `INSERT INTO users (id, role, name, email, mobile, password_hash, location, verified, created_at)
       VALUES (?, 'donor', ?, ?, ?, ?, ?, 1, ?)`
    ).run(
      userId,
      String(fullName).trim(),
      normalizedEmail,
      normalizedMobile,
      hashPassword(password),
      `${String(district).trim()}, ${String(state).trim()}`,
      now
    );

    db.prepare(
      `INSERT INTO donors (
        id, user_id, full_name, dob, gender, blood_group, mobile, email,
        state, district, city, locality, pin_code,
        donated_before, donation_history_status, last_donation_date,
        preferred_contact, consent_to_contact, available, verified, otp_verified, joined_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, 1, ?)`
    ).run(
      donorId,
      userId,
      String(fullName).trim(),
      dob,
      String(gender || '').trim(),
      bloodGroup,
      normalizedMobile,
      normalizedEmail,
      String(state).trim(),
      String(district).trim(),
      String(city).trim(),
      String(locality).trim(),
      String(pinCode).trim(),
      donatedBefore ? 1 : 0,
      historyStatus,
      storedLastDate,
      preferredContact || 'WhatsApp',
      now.slice(0, 10)
    );

    createNotification(db, {
      userId,
      title: donatedBefore ? 'Donor Registration Complete' : 'Welcome First-Time Blood Donor',
      message: donatedBefore
        ? 'Your voluntary blood donor profile has been saved.'
        : 'Welcome! You are registered as a first-time blood donor. Thank you for taking the first step towards saving lives.',
    });

    db.exec('COMMIT');
    otpChallenges.delete(challengeId);
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback error
    }
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({
        message: 'Duplicate registration prevented: email or mobile number is already registered.',
      });
    }
    throw err;
  }

  const token = signAuthToken({ id: userId, role: 'donor', email: normalizedEmail });
  res.status(201).json({ token });
});

router.post('/auth/register', (req, res) => {
  const {
    role,
    name,
    email,
    mobile,
    password,
    location = '',
    // Blood Bank specific fields
    bankName,
    licenseNo,
    address,
    state,
    district,
    city,
  } = req.body || {};

  if (!VALID_ROLES.includes(role) || role === 'donor') {
    return res.status(400).json({ message: 'Please select a valid account role.' });
  }
  if (!name || String(name).trim().length < 2) {
    return res.status(400).json({ message: 'Full name is required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim())) {
    return res.status(400).json({ message: 'Valid email address is required.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  }
  if (mobile && !/^\d{10}$/.test(String(mobile).trim())) {
    return res.status(400).json({ message: 'Mobile number must be 10 digits.' });
  }

  const db = getDb();

  if (role === 'admin') {
    const existingAdmin = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE role = 'admin'").get();
    if ((existingAdmin?.cnt || 0) > 0) {
      return res.status(403).json({
        message: 'A Super Administrator is already registered. Only an existing administrator can authorize additional admin accounts.',
      });
    }
  }

  if (role === 'blood_bank') {
    if (!bankName || !licenseNo || !address || !state || !district || !city || !mobile) {
      return res.status(400).json({
        message: 'Blood bank name, license number, phone, address, state, district, and city are required.',
      });
    }
  }

  const userId = uid('usr');
  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedMobile = mobile ? String(mobile).trim() : null;
  const now = new Date().toISOString();

  try {
    db.exec('BEGIN');
    db.prepare(
      `INSERT INTO users (id, role, name, email, mobile, password_hash, location, verified, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      userId,
      role,
      String(name).trim(),
      normalizedEmail,
      normalizedMobile,
      hashPassword(password),
      String(location || (city && state ? `${city}, ${state}` : '')).trim(),
      role === 'admin' ? 1 : 0,
      now
    );

    if (role === 'blood_bank') {
      db.prepare(
        `INSERT INTO blood_banks (id, user_id, name, city, district, state, phone, address, license_no, verified, inventory_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
      ).run(
        uid('bank'),
        userId,
        String(bankName).trim(),
        String(city).trim(),
        String(district).trim(),
        String(state).trim(),
        normalizedMobile,
        String(address).trim(),
        String(licenseNo).trim().toUpperCase(),
        JSON.stringify(EMPTY_INVENTORY),
        now
      );

      createNotification(db, {
        roleTarget: 'admin',
        title: 'New Blood Bank Registered',
        message: `${String(bankName).trim()} (${String(licenseNo).trim().toUpperCase()}) registered and awaits verification.`,
      });
    }

    db.exec('COMMIT');
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({
        message: 'Duplicate registration prevented: email, mobile, or blood bank license number already exists.',
      });
    }
    throw err;
  }

  const token = signAuthToken({ id: userId, role, email: normalizedEmail });
  res.status(201).json({ token });
});

router.post('/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }
  const db = getDb();
  const user = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(String(email).trim().toLowerCase());

  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = signAuthToken({ id: user.id, role: user.role, email: user.email });
  res.json({ token });
});

// ------------------------------------------------------------------
// DONOR ACTIONS
// ------------------------------------------------------------------
router.patch('/donors/:id/availability', requireAuth, (req, res) => {
  const db = getDb();
  const donor = db.prepare('SELECT * FROM donors WHERE id = ?').get(req.params.id);
  if (!donor) return res.status(404).json({ message: 'Donor not found.' });
  if (req.authUser.role !== 'admin' && donor.user_id !== req.authUser.id) {
    return res.status(403).json({ message: 'Not authorized to modify this donor profile.' });
  }

  const nextAvailable = donor.available ? 0 : 1;
  db.prepare('UPDATE donors SET available = ? WHERE id = ?').run(nextAvailable, donor.id);
  res.json({ available: Boolean(nextAvailable) });
});

router.put('/donors/:id', requireAuth, (req, res) => {
  const db = getDb();
  const donor = db.prepare('SELECT * FROM donors WHERE id = ?').get(req.params.id);
  if (!donor) return res.status(404).json({ message: 'Donor not found.' });
  if (req.authUser.role !== 'admin' && donor.user_id !== req.authUser.id) {
    return res.status(403).json({ message: 'Not authorized to edit this donor profile.' });
  }

  const {
    fullName,
    bloodGroup,
    mobile,
    state,
    district,
    city,
    locality,
    pinCode,
    preferredContact,
    donatedBefore,
    lastDonationDate,
  } = req.body || {};

  if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    return res.status(400).json({ message: 'Valid blood group is required.' });
  }
  const hasDonated = typeof donatedBefore === 'boolean' ? donatedBefore : Boolean(donor.donated_before);
  if (hasDonated && !lastDonationDate) {
    return res.status(400).json({ message: 'Last blood donation date is required when Previously Donated is selected.' });
  }

  try {
    db.prepare(
      `UPDATE donors SET
        full_name = ?, blood_group = ?, mobile = ?, state = ?, district = ?,
        city = ?, locality = ?, pin_code = ?, preferred_contact = ?,
        donated_before = ?, donation_history_status = ?, last_donation_date = ?
       WHERE id = ?`
    ).run(
      String(fullName || donor.full_name).trim(),
      bloodGroup,
      String(mobile || donor.mobile).trim(),
      String(state || donor.state).trim(),
      String(district || donor.district).trim(),
      String(city || donor.city).trim(),
      String(locality || donor.locality).trim(),
      String(pinCode || donor.pin_code).trim(),
      preferredContact || donor.preferred_contact,
      hasDonated ? 1 : 0,
      hasDonated ? 'Previously Donated' : 'Never Donated',
      hasDonated ? lastDonationDate : null,
      donor.id
    );

    db.prepare('UPDATE users SET name = ?, location = ? WHERE id = ?').run(
      String(fullName || donor.full_name).trim(),
      `${String(district || donor.district).trim()}, ${String(state || donor.state).trim()}`,
      donor.user_id
    );
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ message: 'Mobile number is already used by another donor.' });
    }
    throw err;
  }

  const updated = db.prepare('SELECT * FROM donors WHERE id = ?').get(donor.id);
  res.json(mapDonorRow(db, updated));
});

router.post('/donors/:id/donations', requireAuth, (req, res) => {
  const db = getDb();
  if (!['blood_bank', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({
      message: 'Only verified Blood Bank Staff or Super Administrators can record verified blood donations.',
    });
  }
  const donor = db.prepare('SELECT * FROM donors WHERE id = ?').get(req.params.id);
  if (!donor) return res.status(404).json({ message: 'Donor not found.' });

  const { date, center, component = 'Whole Blood (350 ml)', units = 1 } = req.body || {};
  if (!date || !center) {
    return res.status(400).json({ message: 'Donation date and center name are required.' });
  }

  const certNo = `CERT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 899)}`;
  const now = new Date().toISOString();

  db.exec('BEGIN');
  db.prepare(
    `INSERT INTO donation_records (id, donor_id, donation_date, center, component, units, certificate_no, verified, recorded_by_user_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
  ).run(uid('dh'), donor.id, date, String(center).trim(), component, Number(units) || 1, certNo, req.authUser.id, now);

  db.prepare(
    `UPDATE donors SET donated_before = 1, donation_history_status = 'Previously Donated', last_donation_date = ?
     WHERE id = ?`
  ).run(date, donor.id);

  createNotification(db, {
    userId: donor.user_id,
    title: 'Verified Donation Recorded',
    message: `Your blood donation at ${String(center).trim()} on ${date} has been recorded (${certNo}).`,
  });
  db.exec('COMMIT');

  res.status(201).json({ certificateNo: certNo });
});

router.patch('/donors/:id/verify', requireAuth, (req, res) => {
  if (!['admin', 'blood_bank'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Only administrators or blood bank staff can verify donors.' });
  }
  const db = getDb();
  const donor = db.prepare('SELECT * FROM donors WHERE id = ?').get(req.params.id);
  if (!donor) return res.status(404).json({ message: 'Donor not found.' });
  const nextVal = donor.verified ? 0 : 1;
  db.prepare('UPDATE donors SET verified = ? WHERE id = ?').run(nextVal, donor.id);
  res.json({ verified: Boolean(nextVal) });
});

// ------------------------------------------------------------------
// EMERGENCY BLOOD REQUESTS
// ------------------------------------------------------------------
router.post('/requests', optionalAuth, (req, res) => {
  const {
    patientName,
    bloodGroup,
    unitsNeeded,
    urgency = 'Critical',
    hospitalName,
    state,
    district,
    city,
    locality = '',
    contactName,
    contactPhone,
    notes = '',
    assignedBank = '',
  } = req.body || {};

  if (!patientName || !hospitalName || !state || !district || !city || !contactName) {
    return res.status(400).json({ message: 'Patient, hospital, location, and contact name are required.' });
  }
  if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    return res.status(400).json({ message: 'Valid blood group is required.' });
  }
  if (!/^\d{10}$/.test(String(contactPhone || '').trim())) {
    return res.status(400).json({ message: 'Valid 10-digit contact phone is required.' });
  }

  const db = getDb();
  const id = `REQ-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO blood_requests (
      id, patient_name, blood_group, units_needed, units_fulfilled, urgency,
      hospital_name, state, district, city, locality, contact_name, contact_phone,
      requester_user_id, requester_email, notes, status, assigned_bank, created_at
    ) VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)`
  ).run(
    id,
    String(patientName).trim(),
    bloodGroup,
    Math.max(1, Number(unitsNeeded) || 1),
    urgency,
    String(hospitalName).trim(),
    String(state).trim(),
    String(district).trim(),
    String(city).trim(),
    String(locality || '').trim(),
    String(contactName).trim(),
    String(contactPhone).trim(),
    req.authUser?.id || null,
    req.authUser?.email || '',
    String(notes || '').trim(),
    String(assignedBank || '').trim(),
    now
  );

  // Notify matching available donors and administrators
  const matchingDonors = db
    .prepare('SELECT user_id FROM donors WHERE blood_group = ? AND available = 1')
    .all(bloodGroup);
  for (const d of matchingDonors) {
    createNotification(db, {
      userId: d.user_id,
      title: `${urgency} ${bloodGroup} Blood Request`,
      message: `${patientName} at ${hospitalName} (${city}, ${district}) needs ${unitsNeeded} unit(s).`,
    });
  }
  createNotification(db, {
    roleTarget: 'admin',
    title: `New ${urgency} Request (${id})`,
    message: `${bloodGroup} (${unitsNeeded} unit/s) requested at ${hospitalName}, ${city}.`,
  });

  const created = db.prepare('SELECT * FROM blood_requests WHERE id = ?').get(id);
  res.status(201).json(mapRequestRow(db, created));
});

router.post('/requests/:id/respond', requireAuth, (req, res) => {
  const { action } = req.body || {};
  if (!['accepted', 'rejected'].includes(action)) {
    return res.status(400).json({ message: 'Action must be accepted or rejected.' });
  }
  const db = getDb();
  const request = db.prepare('SELECT * FROM blood_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ message: 'Blood request not found.' });

  const donor = db.prepare('SELECT * FROM donors WHERE user_id = ?').get(req.authUser.id);
  if (!donor) return res.status(403).json({ message: 'Only registered donors can respond to requests.' });

  const now = new Date().toISOString();
  db.exec('BEGIN');
  db.prepare(
    `INSERT INTO request_responses (id, request_id, donor_id, donor_name, action, responded_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(request_id, donor_id) DO UPDATE SET action = excluded.action, responded_at = excluded.responded_at`
  ).run(uid('resp'), request.id, donor.id, donor.full_name, action, now);

  const acceptedCount = db
    .prepare("SELECT COUNT(*) as cnt FROM request_responses WHERE request_id = ? AND action = 'accepted'")
    .get(request.id);

  if (action === 'accepted' && request.status === 'Open') {
    db.prepare("UPDATE blood_requests SET status = 'Donor Matched' WHERE id = ?").run(request.id);
  } else if ((acceptedCount?.cnt || 0) === 0 && request.status === 'Donor Matched') {
    db.prepare("UPDATE blood_requests SET status = 'Open' WHERE id = ?").run(request.id);
  }

  if (request.requester_user_id) {
    createNotification(db, {
      userId: request.requester_user_id,
      title: `Donor Response on ${request.id}`,
      message: `${donor.full_name} (${donor.blood_group}) ${action} your blood request.`,
    });
  }
  db.exec('COMMIT');

  const updated = db.prepare('SELECT * FROM blood_requests WHERE id = ?').get(request.id);
  res.json(mapRequestRow(db, updated));
});

router.patch('/requests/:id/status', requireAuth, (req, res) => {
  const { status, unitsFulfilled } = req.body || {};
  if (!['Open', 'Donor Matched', 'In Progress', 'Fulfilled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }
  const db = getDb();
  const request = db.prepare('SELECT * FROM blood_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ message: 'Request not found.' });

  const isOwner = request.requester_user_id && request.requester_user_id === req.authUser.id;
  if (!isOwner && !['admin', 'blood_bank'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Not authorized to update this request status.' });
  }

  db.prepare('UPDATE blood_requests SET status = ?, units_fulfilled = ? WHERE id = ?').run(
    status,
    unitsFulfilled !== undefined ? Number(unitsFulfilled) : request.units_fulfilled,
    request.id
  );
  const updated = db.prepare('SELECT * FROM blood_requests WHERE id = ?').get(request.id);
  res.json(mapRequestRow(db, updated));
});

// ------------------------------------------------------------------
// BLOOD CAMPS
// ------------------------------------------------------------------
router.post('/camps', requireAuth, (req, res) => {
  if (!['organizer', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Only Camp Organizers or Administrators can create camps.' });
  }
  const {
    title,
    organizer,
    date,
    startTime = '09:00 AM',
    endTime = '04:00 PM',
    state,
    district,
    city,
    venue,
    category = 'Community Drive',
    targetUnits = 50,
    description = '',
  } = req.body || {};

  if (!title || !organizer || !date || !state || !district || !city || !venue) {
    return res.status(400).json({ message: 'All camp location, date, and title fields are required.' });
  }

  const db = getDb();
  const id = uid('camp');
  const status = req.authUser.role === 'admin' ? 'Approved' : 'Pending Approval';
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO blood_camps (
      id, title, organizer, organizer_user_id, organizer_email, date, start_time, end_time,
      state, district, city, venue, category, target_units, status, description, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    String(title).trim(),
    String(organizer).trim(),
    req.authUser.id,
    req.authUser.email,
    date,
    startTime,
    endTime,
    String(state).trim(),
    String(district).trim(),
    String(city).trim(),
    String(venue).trim(),
    category,
    Math.max(10, Number(targetUnits) || 50),
    status,
    String(description || '').trim(),
    now
  );

  if (status === 'Pending Approval') {
    createNotification(db, {
      roleTarget: 'admin',
      title: 'New Blood Camp Pending Approval',
      message: `${title} in ${city}, ${state} (${date}) awaits administrator review.`,
    });
  }

  const created = db.prepare('SELECT * FROM blood_camps WHERE id = ?').get(id);
  res.status(201).json(mapCampRow(db, created));
});

router.patch('/camps/:id/status', requireAuth, (req, res) => {
  if (req.authUser.role !== 'admin') {
    return res.status(403).json({ message: 'Only Super Administrators can approve or hold blood camps.' });
  }
  const { status } = req.body || {};
  if (!['Approved', 'Pending Approval', 'Rejected', 'Completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid camp status.' });
  }
  const db = getDb();
  const camp = db.prepare('SELECT * FROM blood_camps WHERE id = ?').get(req.params.id);
  if (!camp) return res.status(404).json({ message: 'Camp not found.' });

  db.prepare('UPDATE blood_camps SET status = ? WHERE id = ?').run(status, camp.id);
  if (camp.organizer_user_id) {
    createNotification(db, {
      userId: camp.organizer_user_id,
      title: `Camp Status Updated: ${status}`,
      message: `Your blood donation camp "${camp.title}" is now marked ${status}.`,
    });
  }
  const updated = db.prepare('SELECT * FROM blood_camps WHERE id = ?').get(camp.id);
  res.json(mapCampRow(db, updated));
});

router.post('/camps/:id/register', requireAuth, (req, res) => {
  const db = getDb();
  const camp = db.prepare('SELECT * FROM blood_camps WHERE id = ?').get(req.params.id);
  if (!camp) return res.status(404).json({ message: 'Camp not found.' });
  if (camp.status !== 'Approved') {
    return res.status(400).json({ message: 'Registration is open only for approved camps.' });
  }

  const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(req.authUser.id);
  if (!user) return res.status(401).json({ message: 'User account not found.' });

  try {
    db.prepare(
      `INSERT INTO camp_registrations (id, camp_id, user_id, participant_name, participant_email, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(uid('creg'), camp.id, user.id, user.name, user.email, user.role, new Date().toISOString());
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ message: 'You are already registered for this camp.' });
    }
    throw err;
  }

  const updated = db.prepare('SELECT * FROM blood_camps WHERE id = ?').get(camp.id);
  res.status(201).json(mapCampRow(db, updated));
});

// ------------------------------------------------------------------
// BLOOD BANKS & INVENTORY
// ------------------------------------------------------------------
router.patch('/blood-banks/:id/inventory', requireAuth, (req, res) => {
  if (!['blood_bank', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Only Blood Bank Staff or Administrators can update inventory.' });
  }
  const { bloodGroup, delta } = req.body || {};
  if (!VALID_BLOOD_GROUPS.includes(bloodGroup)) {
    return res.status(400).json({ message: 'Invalid blood group.' });
  }
  const db = getDb();
  const bank = db.prepare('SELECT * FROM blood_banks WHERE id = ?').get(req.params.id);
  if (!bank) return res.status(404).json({ message: 'Blood bank not found.' });
  if (req.authUser.role !== 'admin' && bank.user_id !== req.authUser.id) {
    return res.status(403).json({ message: 'Not authorized to modify another blood bank inventory.' });
  }

  const current = mapBloodBankRow(bank).inventory;
  const nextQty = Math.max(0, (current[bloodGroup] || 0) + Number(delta || 0));
  const updatedInv = { ...current, [bloodGroup]: nextQty };

  db.prepare('UPDATE blood_banks SET inventory_json = ? WHERE id = ?').run(
    JSON.stringify(updatedInv),
    bank.id
  );
  res.json(mapBloodBankRow(db.prepare('SELECT * FROM blood_banks WHERE id = ?').get(bank.id)));
});

router.patch('/blood-banks/:id/verify', requireAuth, (req, res) => {
  if (req.authUser.role !== 'admin') {
    return res.status(403).json({ message: 'Only Super Administrators can verify blood banks.' });
  }
  const db = getDb();
  const bank = db.prepare('SELECT * FROM blood_banks WHERE id = ?').get(req.params.id);
  if (!bank) return res.status(404).json({ message: 'Blood bank not found.' });
  const nextVal = bank.verified ? 0 : 1;
  db.prepare('UPDATE blood_banks SET verified = ? WHERE id = ?').run(nextVal, bank.id);
  res.json({ verified: Boolean(nextVal) });
});

// ------------------------------------------------------------------
// VOLUNTEER TASKS
// ------------------------------------------------------------------
router.post('/volunteer-tasks', requireAuth, (req, res) => {
  if (!['volunteer', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Only Volunteers or Administrators can log missions.' });
  }
  const { title, location, dueDate, priority = 'Standard', notes = '' } = req.body || {};
  if (!title || !location || !dueDate) {
    return res.status(400).json({ message: 'Task title, location, and due date are required.' });
  }
  const db = getDb();
  const id = uid('vt');
  db.prepare(
    `INSERT INTO volunteer_tasks (id, volunteer_user_id, title, location, due_date, priority, status, hours_logged, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'Assigned', 0, ?, ?)`
  ).run(
    id,
    req.authUser.id,
    String(title).trim(),
    String(location).trim(),
    dueDate,
    priority,
    String(notes || '').trim(),
    new Date().toISOString()
  );
  const created = db.prepare('SELECT * FROM volunteer_tasks WHERE id = ?').get(id);
  res.status(201).json({
    id: created.id,
    volunteerUserId: created.volunteer_user_id,
    title: created.title,
    location: created.location,
    dueDate: created.due_date,
    priority: created.priority,
    status: created.status,
    hoursLogged: created.hours_logged,
    notes: created.notes,
  });
});

router.patch('/volunteer-tasks/:id', requireAuth, (req, res) => {
  if (!['volunteer', 'admin'].includes(req.authUser.role)) {
    return res.status(403).json({ message: 'Not authorized.' });
  }
  const { status, extraHours = 0 } = req.body || {};
  const db = getDb();
  const task = db.prepare('SELECT * FROM volunteer_tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found.' });

  const nextHours = Number((task.hours_logged + Number(extraHours || 0)).toFixed(1));
  db.prepare('UPDATE volunteer_tasks SET status = ?, hours_logged = ? WHERE id = ?').run(
    status || task.status,
    nextHours,
    task.id
  );
  res.json({ id: task.id, status: status || task.status, hoursLogged: nextHours });
});

// ------------------------------------------------------------------
// NOTIFICATIONS & CONTACT
// ------------------------------------------------------------------
router.patch('/notifications/:id/read', requireAuth, (req, res) => {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.post('/contact', (req, res) => {
  const { name, email, role = 'General Inquiry', message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email, and message are required.' });
  }
  const db = getDb();
  db.prepare(
    'INSERT INTO contact_messages (id, name, email, category, message, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    uid('msg'),
    String(name).trim(),
    String(email).trim(),
    String(role).trim(),
    String(message).trim(),
    new Date().toISOString()
  );
  res.status(201).json({ ok: true });
});

export default router;
