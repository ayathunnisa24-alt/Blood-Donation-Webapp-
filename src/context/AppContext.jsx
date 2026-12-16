import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { USER_ROLES } from '../data/bloodCompatibility';
import { apiRequest, getStoredToken, setStoredToken } from '../services/apiAdapter';

const AppContext = createContext(null);

const EMPTY_STATS = {
  registeredDonors: 0,
  bloodRequests: 0,
  bloodCamps: 0,
  totalCampsSubmitted: 0,
  registeredBloodBanks: 0,
  registeredVolunteers: 0,
  successfulConnections: 0,
  previouslyDonatedDonors: 0,
  firstTimeDonors: 0,
  availableDonors: 0,
  unavailableDonors: 0,
};

export function AppProvider({ children }) {
  const [data, setData] = useState({
    hasAdmin: false,
    currentUser: null,
    stats: EMPTY_STATS,
    donors: [],
    requests: [],
    camps: [],
    bloodBanks: [],
    donationHistory: [],
    volunteerTasks: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState('');
  const [activePage, setActivePage] = useState('home');
  const [dashboardTab, setDashboardTab] = useState('overview');
  const [findBloodFilter, setFindBloodFilter] = useState('');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const refreshData = useCallback(async () => {
    try {
      const res = await apiRequest('/bootstrap');
      if (!res.currentUser && getStoredToken()) {
        setStoredToken('');
      }
      setData({
        hasAdmin: Boolean(res.hasAdmin),
        currentUser: res.currentUser || null,
        stats: res.stats || EMPTY_STATS,
        donors: res.donors || [],
        requests: res.requests || [],
        camps: res.camps || [],
        bloodBanks: res.bloodBanks || [],
        donationHistory: res.donationHistory || [],
        volunteerTasks: res.volunteerTasks || [],
        notifications: res.notifications || [],
      });
      setDbError('');
    } catch (err) {
      setDbError(err.message || 'Database service is unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const navigate = (page, options = {}) => {
    if (options.bloodGroup !== undefined) {
      setFindBloodFilter(options.bloodGroup);
    }
    if (options.dashboardTab) {
      setDashboardTab(options.dashboardTab);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Authentication
  const loginWithCredentials = async (email, password) => {
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(res.token);
      await refreshData();
      setDashboardTab('overview');
      setActivePage('dashboard');
      addToast('Signed in successfully.', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const registerAccount = async (payload) => {
    try {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setStoredToken(res.token);
      await refreshData();
      setDashboardTab('overview');
      setActivePage('dashboard');
      addToast('Account created and saved to database.', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const sendDonorOtp = async (mobile, email) => {
    return apiRequest('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile, email }),
    });
  };

  const registerDonor = async (form) => {
    try {
      const res = await apiRequest('/auth/register-donor', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setStoredToken(res.token);
      await refreshData();
      setDashboardTab('overview');
      setActivePage('dashboard');
      addToast('Donor registration verified and saved to the database.', 'success');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = () => {
    setStoredToken('');
    setData((prev) => ({
      ...prev,
      currentUser: null,
      donationHistory: [],
      volunteerTasks: [],
      notifications: [],
    }));
    setActivePage('home');
    addToast('You have been signed out safely.', 'info');
  };

  // Donor Actions
  const updateDonorProfile = async (donorId, updates) => {
    try {
      await apiRequest(`/donors/${donorId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      await refreshData();
      addToast('Donor profile updated in database.', 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const toggleDonorAvailability = async (donorId) => {
    try {
      const res = await apiRequest(`/donors/${donorId}/availability`, {
        method: 'PATCH',
      });
      await refreshData();
      addToast(
        res.available
          ? 'Availability set to AVAILABLE for emergency alerts.'
          : 'Availability paused (Temporarily Unavailable).',
        res.available ? 'success' : 'info'
      );
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const addDonationRecord = async (donorId, record) => {
    try {
      const res = await apiRequest(`/donors/${donorId}/donations`, {
        method: 'POST',
        body: JSON.stringify(record),
      });
      await refreshData();
      addToast(`Verified donation recorded (${res.certificateNo}).`, 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  // Emergency Blood Requests
  const createEmergencyRequest = async (payload) => {
    try {
      const created = await apiRequest('/requests', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await refreshData();
      addToast(`Emergency request ${created.id} saved and broadcast.`, 'success');
      return { ok: true, request: created };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const respondToEmergencyRequest = async (requestId, action) => {
    try {
      await apiRequest(`/requests/${requestId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      await refreshData();
      addToast(
        action === 'accepted'
          ? `You accepted emergency request ${requestId}.`
          : `You declined emergency request ${requestId}.`,
        action === 'accepted' ? 'success' : 'info'
      );
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const updateRequestStatus = async (requestId, status, extra = {}) => {
    try {
      await apiRequest(`/requests/${requestId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, ...extra }),
      });
      await refreshData();
      addToast(`Request ${requestId} updated to "${status}".`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Blood Camps
  const registerForCamp = async (campId) => {
    if (!data.currentUser) {
      addToast('Please sign in or register first to RSVP for a blood camp.', 'info');
      navigate('login');
      return;
    }
    try {
      await apiRequest(`/camps/${campId}/register`, { method: 'POST' });
      await refreshData();
      addToast('Successfully registered for the blood donation camp!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const createBloodCamp = async (campForm) => {
    try {
      const created = await apiRequest('/camps', {
        method: 'POST',
        body: JSON.stringify(campForm),
      });
      await refreshData();
      addToast(
        created.status === 'Approved'
          ? 'Blood camp published live!'
          : 'Blood camp submitted for Super Admin approval.',
        'success'
      );
      return { ok: true, camp: created };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const approveBloodCamp = async (campId, status = 'Approved') => {
    try {
      await apiRequest(`/camps/${campId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await refreshData();
      addToast(`Camp status updated to ${status}.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Blood Banks
  const updateBloodBankUnit = async (bankId, bloodGroup, delta) => {
    try {
      await apiRequest(`/blood-banks/${bankId}/inventory`, {
        method: 'PATCH',
        body: JSON.stringify({ bloodGroup, delta }),
      });
      await refreshData();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const toggleBloodBankVerified = async (bankId) => {
    try {
      await apiRequest(`/blood-banks/${bankId}/verify`, { method: 'PATCH' });
      await refreshData();
      addToast('Blood bank verification status updated.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Volunteers
  const createVolunteerTask = async (taskForm) => {
    try {
      await apiRequest('/volunteer-tasks', {
        method: 'POST',
        body: JSON.stringify(taskForm),
      });
      await refreshData();
      addToast('Volunteer mission saved.', 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const updateVolunteerTaskStatus = async (taskId, status, extraHours = 0) => {
    try {
      await apiRequest(`/volunteer-tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, extraHours }),
      });
      await refreshData();
      addToast(`Task marked as ${status}.`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Admin Verification
  const toggleDonorVerified = async (donorId) => {
    try {
      await apiRequest(`/donors/${donorId}/verify`, { method: 'PATCH' });
      await refreshData();
      addToast('Donor verification status updated.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const markNotificationRead = async (notifId) => {
    try {
      await apiRequest(`/notifications/${notifId}/read`, { method: 'PATCH' });
      await refreshData();
    } catch {
      // ignore
    }
  };

  const submitContactMessage = async (msg) => {
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(msg),
      });
      addToast('Your message has been saved to our coordination desk.', 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    }
  };

  const activeDonorProfile = useMemo(() => {
    if (!data.currentUser || data.currentUser.role !== USER_ROLES.DONOR) return null;
    return (
      data.donors.find(
        (d) => d.id === data.currentUser.donorId || d.userId === data.currentUser.id
      ) || null
    );
  }, [data.currentUser, data.donors]);

  const value = {
    ...data,
    loading,
    dbError,
    activePage,
    dashboardTab,
    setDashboardTab,
    findBloodFilter,
    setFindBloodFilter,
    toasts,
    activeDonorProfile,
    refreshData,
    navigate,
    addToast,
    dismissToast,
    loginWithCredentials,
    registerAccount,
    sendDonorOtp,
    registerDonor,
    logout,
    updateDonorProfile,
    toggleDonorAvailability,
    addDonationRecord,
    createEmergencyRequest,
    respondToEmergencyRequest,
    updateRequestStatus,
    registerForCamp,
    createBloodCamp,
    approveBloodCamp,
    updateBloodBankUnit,
    toggleBloodBankVerified,
    createVolunteerTask,
    updateVolunteerTaskStatus,
    toggleDonorVerified,
    markNotificationRead,
    submitContactMessage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
