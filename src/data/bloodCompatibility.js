export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const BLOOD_COMPATIBILITY = {
  'A+': {
    canDonateTo: ['A+', 'AB+'],
    canReceiveFrom: ['A+', 'A-', 'O+', 'O-'],
    summary: 'Compatible with A+ and AB+ red-cell recipients.',
  },
  'A-': {
    canDonateTo: ['A+', 'A-', 'AB+', 'AB-'],
    canReceiveFrom: ['A-', 'O-'],
    summary: 'Compatible with all A and AB red-cell recipients.',
  },
  'B+': {
    canDonateTo: ['B+', 'AB+'],
    canReceiveFrom: ['B+', 'B-', 'O+', 'O-'],
    summary: 'Compatible with B+ and AB+ red-cell recipients.',
  },
  'B-': {
    canDonateTo: ['B+', 'B-', 'AB+', 'AB-'],
    canReceiveFrom: ['B-', 'O-'],
    summary: 'Compatible with all B and AB red-cell recipients.',
  },
  'AB+': {
    canDonateTo: ['AB+'],
    canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    summary: 'Universal red-cell recipient; plasma is universally compatible.',
  },
  'AB-': {
    canDonateTo: ['AB+', 'AB-'],
    canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'],
    summary: 'Compatible with AB+ and AB- red-cell recipients.',
  },
  'O+': {
    canDonateTo: ['O+', 'A+', 'B+', 'AB+'],
    canReceiveFrom: ['O+', 'O-'],
    summary: 'Compatible with all Rh-positive red-cell recipients.',
  },
  'O-': {
    canDonateTo: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    canReceiveFrom: ['O-'],
    summary: 'Universal red-cell donor for emergency transfusions.',
  },
};

export const STATES_DISTRICTS = {
  Karnataka: ['Bengaluru Urban', 'Mysuru', 'Mangaluru (Dakshina Kannada)', 'Hubballi-Dharwad', 'Belagavi', 'Tumakuru', 'Mandya'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Satara', 'Kolhapur'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli', 'Vellore'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar'],
  Kerala: ['Thiruvananthapuram', 'Ernakulam', 'Kozhikode', 'Thrissur', 'Palakkad'],
  Delhi: ['Central Delhi', 'South Delhi', 'North Delhi', 'East Delhi', 'West Delhi'],
  'Uttar Pradesh': ['Lucknow', 'Varanasi', 'Kanpur Nagar', 'Prayagraj', 'Agra'],
};

export const USER_ROLES = {
  DONOR: 'donor',
  PATIENT: 'patient',
  BLOOD_BANK: 'blood_bank',
  ORGANIZER: 'organizer',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin',
};

export const ROLE_META = {
  [USER_ROLES.DONOR]: {
    label: 'Blood Donor',
    shortLabel: 'Donor',
    color: 'bg-red-50 text-[#C62828] border-red-200',
    description: 'Manage your donor profile, availability toggle, emergency alerts, donation history, and camp RSVPs.',
  },
  [USER_ROLES.PATIENT]: {
    label: 'Patient / Blood Requester',
    shortLabel: 'Patient / Requester',
    color: 'bg-blue-50 text-blue-800 border-blue-200',
    description: 'Submit urgent blood requests, track donor matches, and contact registered blood banks.',
  },
  [USER_ROLES.BLOOD_BANK]: {
    label: 'Blood Bank / Hospital Staff',
    shortLabel: 'Blood Bank Staff',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    description: 'Manage live blood unit inventory, dispatch units to emergencies, and record verified donations.',
  },
  [USER_ROLES.ORGANIZER]: {
    label: 'Blood Camp Organizer',
    shortLabel: 'Camp Organizer',
    color: 'bg-purple-50 text-purple-800 border-purple-200',
    description: 'Publish donation camps, track donor/volunteer signups, and manage camp readiness.',
  },
  [USER_ROLES.VOLUNTEER]: {
    label: 'Volunteer',
    shortLabel: 'Volunteer',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
    description: 'Coordinate rural awareness drives, assist families in emergencies, and support donation camps.',
  },
  [USER_ROLES.ADMIN]: {
    label: 'Super Administrator',
    shortLabel: 'Super Admin',
    color: 'bg-[#172B4D] text-white border-[#172B4D]',
    description: 'Oversee real-time donor statistics, filter donors, verify blood banks, and approve camps.',
  },
};

export function checkDonationEligibility(lastDonationDate, donationHistoryStatus) {
  if (donationHistoryStatus === 'Never Donated' || !lastDonationDate) {
    return {
      eligible: true,
      daysRemaining: 0,
      nextEligibleDate: 'Eligible Now (First-Time Donor)',
      reason: 'Eligible for first voluntary donation subject to standard medical screening.',
    };
  }
  const last = new Date(lastDonationDate);
  if (Number.isNaN(last.getTime())) {
    return {
      eligible: true,
      daysRemaining: 0,
      nextEligibleDate: 'Eligible Now',
      reason: 'Ready for screening.',
    };
  }
  const nextDate = new Date(last);
  nextDate.setDate(nextDate.getDate() + 90);
  const now = new Date();
  const diffMs = nextDate.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (daysRemaining <= 0) {
    return {
      eligible: true,
      daysRemaining: 0,
      nextEligibleDate: 'Eligible Now',
      reason: '90-day recovery window completed.',
    };
  }
  return {
    eligible: false,
    daysRemaining,
    nextEligibleDate: nextDate.toISOString().slice(0, 10),
    reason: `${daysRemaining} day(s) remaining in standard 90-day recovery interval.`,
  };
}
