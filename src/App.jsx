import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { USER_ROLES } from './data/bloodCompatibility';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';

import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import FindBloodPage from './pages/FindBloodPage';
import BecomeDonorPage from './pages/BecomeDonorPage';
import EmergencyRequestPage from './pages/EmergencyRequestPage';
import BloodCampsPage from './pages/BloodCampsPage';
import AwarenessPage from './pages/AwarenessPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';

import DonorDashboard from './dashboards/DonorDashboard';
import PatientDashboard from './dashboards/PatientDashboard';
import BloodBankDashboard from './dashboards/BloodBankDashboard';
import CampOrganizerDashboard from './dashboards/CampOrganizerDashboard';
import VolunteerDashboard from './dashboards/VolunteerDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

function MainRouter() {
  const { activePage, currentUser, dbError, loading, refreshData } = useApp();

  const renderDashboard = () => {
    if (!currentUser) return <LoginPage />;
    switch (currentUser.role) {
      case USER_ROLES.DONOR:
        return <DonorDashboard />;
      case USER_ROLES.PATIENT:
        return <PatientDashboard />;
      case USER_ROLES.BLOOD_BANK:
        return <BloodBankDashboard />;
      case USER_ROLES.ORGANIZER:
        return <CampOrganizerDashboard />;
      case USER_ROLES.VOLUNTEER:
        return <VolunteerDashboard />;
      case USER_ROLES.ADMIN:
        return <AdminDashboard />;
      default:
        return <LoginPage />;
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'about':
        return <AboutPage />;
      case 'find-blood':
        return <FindBloodPage />;
      case 'become-donor':
        return <BecomeDonorPage />;
      case 'emergency-request':
        return <EmergencyRequestPage />;
      case 'blood-camps':
        return <BloodCampsPage />;
      case 'awareness':
        return <AwarenessPage />;
      case 'contact':
        return <ContactPage />;
      case 'login':
        return <LoginPage />;
      case 'dashboard':
        return renderDashboard();
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#172B4D]">
      <Navbar />

      {dbError && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-xs text-[#C62828]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Database Unavailable: {dbError} No fallback or sample records will be displayed.
              </span>
            </div>
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C62828] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#A31D1D]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Connection
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-7xl px-4 py-20 text-center text-sm text-slate-500">
            Connecting to Blood Donors Registry database...
          </div>
        ) : (
          renderPage()
        )}
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
