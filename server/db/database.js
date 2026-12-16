import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = process.env.SQLITE_DB_PATH || path.join(DATA_DIR, 'registry.db');

let dbInstance = null;

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database connection is not initialized.');
  }
  return dbInstance;
}

export function isDbConnected() {
  try {
    if (!dbInstance) return false;
    dbInstance.prepare('SELECT 1').get();
    return true;
  } catch {
    return false;
  }
}

export function initDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  dbInstance = new DatabaseSync(DB_PATH);
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  dbInstance.exec('PRAGMA journal_mode = WAL;');

  // Empty schema creation ONLY — zero seed or dummy records inserted.
  dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK(role IN ('donor', 'patient', 'blood_bank', 'organizer', 'volunteer', 'admin')),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      mobile TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS donors (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      full_name TEXT NOT NULL,
      dob TEXT NOT NULL,
      gender TEXT NOT NULL DEFAULT '',
      blood_group TEXT NOT NULL CHECK(blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
      mobile TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      donated_before INTEGER NOT NULL CHECK(donated_before IN (0, 1)),
      donation_history_status TEXT NOT NULL CHECK(donation_history_status IN ('Never Donated', 'Previously Donated')),
      last_donation_date TEXT DEFAULT NULL,
      preferred_contact TEXT NOT NULL CHECK(preferred_contact IN ('WhatsApp', 'Phone Call', 'SMS', 'Email')),
      consent_to_contact INTEGER NOT NULL CHECK(consent_to_contact = 1),
      available INTEGER NOT NULL DEFAULT 1,
      verified INTEGER NOT NULL DEFAULT 0,
      otp_verified INTEGER NOT NULL DEFAULT 1,
      joined_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blood_banks (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      state TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      license_no TEXT NOT NULL UNIQUE,
      hours TEXT NOT NULL DEFAULT '24 x 7 Emergency Service',
      verified INTEGER NOT NULL DEFAULT 0,
      inventory_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blood_requests (
      id TEXT PRIMARY KEY,
      patient_name TEXT NOT NULL,
      blood_group TEXT NOT NULL CHECK(blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
      units_needed INTEGER NOT NULL CHECK(units_needed >= 1),
      units_fulfilled INTEGER NOT NULL DEFAULT 0,
      urgency TEXT NOT NULL CHECK(urgency IN ('Critical', 'High', 'Standard')),
      hospital_name TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT NOT NULL DEFAULT '',
      contact_name TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      requester_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      requester_email TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL CHECK(status IN ('Open', 'Donor Matched', 'In Progress', 'Fulfilled')) DEFAULT 'Open',
      assigned_bank TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS request_responses (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
      donor_id TEXT NOT NULL REFERENCES donors(id) ON DELETE CASCADE,
      donor_name TEXT NOT NULL,
      action TEXT NOT NULL CHECK(action IN ('accepted', 'rejected')),
      responded_at TEXT NOT NULL,
      UNIQUE(request_id, donor_id)
    );

    CREATE TABLE IF NOT EXISTS blood_camps (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      organizer TEXT NOT NULL,
      organizer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      organizer_email TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      city TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Community Drive',
      target_units INTEGER NOT NULL DEFAULT 50 CHECK(target_units >= 1),
      volunteers_assigned INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL CHECK(status IN ('Pending Approval', 'Approved', 'Rejected', 'Completed')) DEFAULT 'Pending Approval',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS camp_registrations (
      id TEXT PRIMARY KEY,
      camp_id TEXT NOT NULL REFERENCES blood_camps(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      participant_name TEXT NOT NULL,
      participant_email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'donor',
      created_at TEXT NOT NULL,
      UNIQUE(camp_id, participant_email)
    );

    CREATE TABLE IF NOT EXISTS donation_records (
      id TEXT PRIMARY KEY,
      donor_id TEXT NOT NULL REFERENCES donors(id) ON DELETE CASCADE,
      donation_date TEXT NOT NULL,
      center TEXT NOT NULL,
      component TEXT NOT NULL DEFAULT 'Whole Blood (350 ml)',
      units INTEGER NOT NULL DEFAULT 1 CHECK(units >= 1),
      certificate_no TEXT NOT NULL UNIQUE,
      verified INTEGER NOT NULL DEFAULT 1,
      recorded_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS volunteer_tasks (
      id TEXT PRIMARY KEY,
      volunteer_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      due_date TEXT NOT NULL,
      priority TEXT NOT NULL CHECK(priority IN ('Critical', 'High', 'Standard')) DEFAULT 'Standard',
      status TEXT NOT NULL CHECK(status IN ('Assigned', 'In Progress', 'Completed')) DEFAULT 'Assigned',
      hours_logged REAL NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      role_target TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  console.log(`SQLite database ready (empty-state initialized): ${DB_PATH}`);
  return dbInstance;
}
