import React, { createContext, useContext, useState } from 'react';
import {
  MOCK_PATIENTS,
  MOCK_DOCTORS,
  MOCK_REPORTS,
  MOCK_SESSIONS,
  MOCK_INSTITUTIONS,
  MOCK_ACTIVITY_LOG,
  MOCK_NOTIFICATIONS,
  MOCK_USERS,
} from '../data/mockData';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser]     = useState(null);
  const [users,       setUsers]           = useState(MOCK_USERS);
  const [patients,    setPatients]        = useState(MOCK_PATIENTS);
  const [doctors,     setDoctors]         = useState(MOCK_DOCTORS);
  const [reports,     setReports]         = useState(MOCK_REPORTS);
  const [sessions,    setSessions]        = useState(MOCK_SESSIONS);
  const [institutions]                    = useState(MOCK_INSTITUTIONS);
  const [activityLog, setActivityLog]     = useState(MOCK_ACTIVITY_LOG);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [draftReports, setDraftReports]   = useState({});
  const [toasts,      setToasts]          = useState([]);

  const login  = (user) => setCurrentUser(user);
  const logout = ()     => setCurrentUser(null);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  };

  const logActivity = (actor, action, target, detail, type) => {
    setActivityLog(p => [
      { id: `a${Date.now()}`, time: new Date().toISOString(), actor, action, target, detail, type },
      ...p
    ]);
  };

  const addNotification = (message, type) =>
    setNotifications(p => [
      { id: `n${Date.now()}`, time: new Date().toISOString(), message, type, read: false },
      ...p
    ]);

  const markAllNotificationsRead = () =>
    setNotifications(p => p.map(n => ({ ...n, read: true })));

  // ── Patient actions ─────────────────────────────────
  const addPatient = (patient) => {
    const newP = {
      ...patient,
      id: `p${Date.now()}`,
      status: 'pending',
      specialtiesDone: [],
      assignedSpecialties: [],
      assignedDoctors: {},
      enrolledOn: new Date().toISOString().split('T')[0]
    };
    setPatients(p => [newP, ...p]);
    logActivity('Admin', 'added patient', newP.name, 'Walk-in', 'enrollment');
    addNotification(`New patient added: ${newP.name}`, 'enrollment');
    showToast(`Patient ${newP.name} added`);
    return newP;
  };

  const approvePatient = (patientId, assignedSpecialties, assignedDoctors) => {
    setPatients(p => p.map(pt => pt.id === patientId ? { ...pt, status: 'in-progress', assignedSpecialties, assignedDoctors } : pt));
    const pt = patients.find(p => p.id === patientId);
    logActivity('Admin', 'approved patient', pt?.name, `Assigned: ${assignedSpecialties.join(', ')}`, 'approval');
    addNotification(`Patient approved: ${pt?.name}`, 'approval');
    showToast(`${pt?.name} approved and assigned`);
  };

  const bulkApprovePatients = (ids) => {
    setPatients(p => p.map(pt =>
      ids.includes(pt.id) && pt.status === 'pending'
        ? { ...pt, status: 'in-progress', assignedSpecialties: ['dental', 'general'], assignedDoctors: { dental: 'd1', general: 'd4' } }
        : pt
    ));
    showToast(`${ids.length} patients approved with default assignments`);
  };

  const updatePatient = (id, updates) => {
    setPatients(p => p.map(pt => pt.id === id ? { ...pt, ...updates } : pt));
    showToast('Patient updated');
  };

  const removePatient = (id) => {
    setPatients(p => p.filter(pt => pt.id !== id));
    setReports(r => r.filter(rp => rp.patientId !== id));
    showToast('Patient removed', 'warning');
  };

  // ── Doctor actions ──────────────────────────────────
  const addDoctor = (doctor) => {
    const newD = { ...doctor, id: `d${Date.now()}`, status: 'active', casesToday: 0, totalCases: 0 };
    setDoctors(d => [...d, newD]);
    
    // Auto-create login credentials for new doctor
    const newU = {
      id: `u${Date.now()}`,
      email: doctor.email.toLowerCase(),
      password: 'doc123',
      role: 'doctor',
      doctorId: newD.id
    };
    setUsers(u => [...u, newU]);

    logActivity('Admin', 'added doctor', newD.name, newD.dept, 'doctor');
    addNotification(`New doctor: ${newD.name} (${newD.dept})`, 'doctor');
    showToast(`${newD.name} added to platform`);
  };

  const updateDoctor  = (id, updates) => {
    setDoctors(d => d.map(dr => dr.id === id ? { ...dr, ...updates } : dr));
    showToast('Doctor updated');
  };

  const removeDoctor  = (id) => {
    setDoctors(d => d.filter(dr => dr.id !== id));
    showToast('Doctor removed', 'warning');
  };

  const toggleDoctorStatus = (id) => {
    const doc = doctors.find(d => d.id === id);
    setDoctors(d => d.map(dr => dr.id === id ? { ...dr, status: dr.status === 'active' ? 'inactive' : 'active' } : dr));
    showToast(`${doc?.name} ${doc?.status === 'active' ? 'deactivated' : 'activated'}`);
  };

  // ── Report / draft actions ──────────────────────────
  const saveDraft = (patientId, specialty, formData) => {
    setDraftReports(d => ({ ...d, [`${patientId}_${specialty}`]: formData }));
    showToast('Draft saved', 'info');
  };

  const getDraft = (patientId, specialty) => {
    return draftReports[`${patientId}_${specialty}`] || null;
  };

  const submitReport = (report) => {
    const newR = { ...report, id: `r${Date.now()}`, date: new Date().toISOString().split('T')[0] };
    setReports(r => [...r, newR]);
    setPatients(p => p.map(pt => {
      if (pt.id !== report.patientId) return pt;
      const newDone = [...new Set([...(pt.specialtiesDone || []), report.specialty])];
      const allDone = (pt.assignedSpecialties || []).every(s => newDone.includes(s));
      return { ...pt, specialtiesDone: newDone, status: allDone ? 'done' : 'in-progress' };
    }));
    setDraftReports(d => {
      const n = { ...d };
      delete n[`${report.patientId}_${report.specialty}`];
      return n;
    });
    const pt  = patients.find(p => p.id === report.patientId);
    const doc = doctors.find(d => d.id === report.doctorId);
    logActivity(doc?.name, 'submitted report', pt?.name, `${report.specialty} checkup`, 'report');
    addNotification(`Report: ${pt?.name} — ${report.specialty} by ${doc?.name}`, 'report');
    showToast('Report submitted');
  };

  // ── Session actions ─────────────────────────────────
  const addSession = (session) => {
    const newS = { ...session, id: `s${Date.now()}`, patientsEnrolled: 0, status: 'upcoming' };
    setSessions(s => [...s, newS]);
    logActivity('Admin', 'created session', newS.name, `${newS.type}`, 'session');
    addNotification(`Session created: ${newS.name}`, 'session');
    showToast(`Session "${newS.name}" created`);
  };

  const updateSession = (id, updates) => {
    setSessions(s => s.map(ss => ss.id === id ? { ...ss, ...updates } : ss));
    showToast('Session updated');
  };

  return (
    <AppContext.Provider value={{
      currentUser, login, logout,
      users, setUsers,
      patients, addPatient, approvePatient, bulkApprovePatients, updatePatient, removePatient,
      doctors,  addDoctor,  updateDoctor,  toggleDoctorStatus,  removeDoctor,
      reports,  submitReport,
      draftReports, saveDraft, getDraft,
      sessions, addSession, updateSession,
      institutions,
      activityLog,
      notifications, markAllNotificationsRead, addNotification,
      toasts, showToast,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
