<<<<<<< HEAD
# Blood Donors Registry and Emergency Blood Request System

A responsive full-stack web application prototype designed to connect voluntary blood donors, patients, hospitals, blood banks, blood donation camp organizers, and rural/urban volunteers through one centralized platform.

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React Icons
- **Backend (Reference Integration):** Node.js, Express, MongoDB (Mongoose) in `/server`
- **Prototype Persistence:** Realistic sample data + browser `localStorage` state in `src/services/apiAdapter.js` (clearly separated from production REST integration)

## Features Implemented

### Public Pages
- **Home:** Hero section (`"Your One Donation Can Make a Difference."`), dual emergency/donor CTAs, DEMO impact counters, interactive 8-blood-group cards (`A+` through `O-`), How It Works workflow, Active Emergency Requests preview, Upcoming Blood Donation Camps, Blood Donation Awareness section, Sample Testimonials, and Footer with FAQs, Privacy Policy, and Emergency Disclaimer.
- **Find Blood:** Filterable directory of voluntary donors & regional blood bank stock across states, districts, cities, and PIN codes.
- **Become a Donor:** Complete 15-field donor registration form with validation and **simulated 6-digit OTP verification**.
- **Emergency Request:** Submit urgent blood requests and view the live active emergency board.
- **Blood Camps:** Browse upcoming urban & rural drives and RSVP with one click.
- **Awareness:** Interactive donor eligibility calculator, Myths vs. Facts, and full 8-group RBC compatibility table.
- **About Us & Contact Us:** Architecture breakdown and 24×7 helpline contact form.

### Six Role-Based Dashboards (Demo Credentials)

| Role | Demo Email | Password | Key Capabilities |
| :--- | :--- | :--- | :--- |
| **Blood Donor** | `donor@lifedrop.demo` | `Demo@123` | My Profile, Edit Profile, My Blood Group, Availability Toggle, Accept/Reject Emergency Requests, Donation History, Upcoming Camps |
| **Patient / Blood Requester** | `patient@lifedrop.demo` | `Demo@123` | Submit urgent requests, track donor matches, mark fulfilled, search compatible donors |
| **Blood Bank / Hospital Staff** | `bloodbank@lifedrop.demo` | `Demo@123` | Manage 8-group unit inventory (`+`/`-`), dispatch & fulfill requests, verify donors |
| **Blood Camp Organizer** | `organizer@lifedrop.demo` | `Demo@123` | Publish new blood camps, track donor/volunteer signups, readiness checklist |
| **Volunteer** | `volunteer@lifedrop.demo` | `Demo@123` | Update rural outreach & emergency helpdesk tasks, log hours, sign up for camp shifts |
| **Super Administrator** | `admin@lifedrop.demo` | `Demo@123` | Platform analytics, approve pending camps, verify donors, audit requests, reset demo data |

## Running Locally

### 1. Frontend Prototype (Standalone — No Database Required)
```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

### 2. Optional Express + MongoDB Backend
```bash
cd server
cp .env.example .env
npm install
npm run dev
```
=======
# Blood-Donation-Webapp-
>>>>>>> 4c727c68d46b3e9a24bdabf051ec5cf7ab37af4e
