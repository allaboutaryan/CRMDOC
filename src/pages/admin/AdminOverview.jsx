import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import {
  Users,
  Clock,
  FileText,
  UserCheck,
  Calendar,
  Plus,
  TrendingUp,
  Stethoscope,
  MapPin,
  ArrowRight,
  Smile,
  Ear,
  Eye,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye, Stethoscope, Droplets, ScanFace, Bone };

export default function AdminOverview() {
  const {
    patients,
    doctors,
    reports,
    sessions,
    institutions,
    addPatient,
    addDoctor,
    addSession,
    bulkApprovePatients,
    showToast
  } = useApp();

  const navigate = useNavigate();

  // Modal states
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);

  // Form states - Patient
  const [patientForm, setPatientForm] = useState({
    name: '', age: '', gender: 'M', contact: '', institutionId: 'i1', class: '', parentName: '', sessionId: 's3'
  });

  // Form states - Doctor
  const [doctorForm, setDoctorForm] = useState({
    name: '', specialty: 'dental', dept: 'Dental', email: '', phone: '', status: 'active'
  });

  // Form states - Session
  const [sessionForm, setSessionForm] = useState({
    name: '', type: 'camp', date: '', location: '', institutionId: '', selectedSpecs: [], docAssignments: {}
  });

  // Basic Metrics
  const totalPatients = patients.length;
  const pendingPatients = patients.filter(p => p.status === 'pending');
  const pendingCount = pendingPatients.length;

  const todayStr = new Date().toISOString().split('T')[0];
  const reportsToday = reports.filter(r => r.date === todayStr).length;
  
  const activeDoctorsCount = doctors.filter(d => d.status === 'active').length;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const sessionsThisMonth = sessions.filter(s => {
    const d = new Date(s.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  // Active Session
  const activeSession = sessions.find(s => s.status === 'active') || sessions[2]; // Fallback to s3
  const activeSessionPatients = patients.filter(p => p.sessionId === activeSession?.id);
  const activeSessionTotal = activeSessionPatients.length;
  const activeSessionDone = activeSessionPatients.filter(p => p.status === 'done').length;
  const progressPercent = activeSessionTotal > 0 ? Math.round((activeSessionDone / activeSessionTotal) * 100) : 0;

  // Doctors on duty
  const dutyDoctors = doctors.filter(d => activeSession?.doctors?.includes(d.id));

  // Calculate flow map data
  const flowDesks = SPECIALTIES.filter(spec => activeSession?.specialties?.includes(spec.id)).map(spec => {
    // Find doctor for this specialty in the active session
    const doc = doctors.find(d => d.specialty === spec.id && activeSession?.doctors?.includes(d.id));
    
    // Patients assigned to this desk
    const docPatients = patients.filter(p => p.assignedDoctors && p.assignedDoctors[spec.id] === doc?.id && p.sessionId === activeSession?.id);
    const checked = docPatients.filter(p => p.specialtiesDone && p.specialtiesDone.includes(spec.id));
    const waiting = docPatients.filter(p => !p.specialtiesDone.includes(spec.id));
    
    // Bottleneck level
    let statusText = 'Clear';
    let pulseColor = 'bg-green-500';
    let borderStyle = 'border-green-200';
    let bgStyle = 'bg-green-50/10';
    
    if (waiting.length >= 3) {
      statusText = 'Congested';
      pulseColor = 'bg-red-500';
      borderStyle = 'border-red-200';
      bgStyle = 'bg-red-50/20';
    } else if (waiting.length > 0) {
      statusText = 'Moderate';
      pulseColor = 'bg-amber-500';
      borderStyle = 'border-amber-200';
      bgStyle = 'bg-amber-50/20';
    }
    
    return {
      spec,
      doctor: doc,
      checkedCount: checked.length,
      waitingCount: waiting.length,
      waitingPatients: waiting,
      statusText,
      pulseColor,
      borderStyle,
      bgStyle
    };
  });

  // Quick Approve All Pending
  const handleApproveAllPending = () => {
    if (pendingCount === 0) {
      showToast('No pending patients to approve', 'info');
      return;
    }
    const pendingIds = pendingPatients.map(p => p.id);
    bulkApprovePatients(pendingIds);
  };

  // Submit Patient Form
  const handlePatientSubmit = (e) => {
    e.preventDefault();
    if (!patientForm.name || !patientForm.age) {
      showToast('Name and Age are required', 'danger');
      return;
    }
    addPatient({
      name: patientForm.name,
      age: parseInt(patientForm.age),
      gender: patientForm.gender,
      contact: patientForm.contact,
      institutionId: patientForm.institutionId,
      class: patientForm.class || null,
      parentName: patientForm.parentName || null,
      sessionId: patientForm.sessionId
    });
    setPatientForm({
      name: '', age: '', gender: 'M', contact: '', institutionId: 'i1', class: '', parentName: '', sessionId: 's3'
    });
    setShowPatientModal(false);
  };

  // Submit Doctor Form
  const handleDoctorSubmit = (e) => {
    e.preventDefault();
    if (!doctorForm.name || !doctorForm.email) {
      showToast('Name and Email are required', 'danger');
      return;
    }
    addDoctor(doctorForm);
    setDoctorForm({
      name: '', specialty: 'dental', dept: 'Dental', email: '', phone: '', status: 'active'
    });
    setShowDoctorModal(false);
  };

  // Submit Session Form
  const handleSessionSubmit = (e) => {
    e.preventDefault();
    if (!sessionForm.name || !sessionForm.date || !sessionForm.location) {
      showToast('Name, Date and Location are required', 'danger');
      return;
    }
    addSession({
      name: sessionForm.name,
      type: sessionForm.type,
      date: sessionForm.date,
      location: sessionForm.location,
      institutionId: sessionForm.type === 'school' || sessionForm.type === 'hospital' ? sessionForm.institutionId : null,
      specialties: sessionForm.selectedSpecs,
      doctors: Object.values(sessionForm.docAssignments).filter(id => id !== '')
    });
    setSessionForm({
      name: '', type: 'camp', date: '', location: '', institutionId: '', selectedSpecs: [], docAssignments: {}
    });
    setShowSessionModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Quick Add Bar */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowPatientModal(true)}
            className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center gap-2 transition-all-200"
          >
            <Plus className="w-4 h-4" /> Add Patient
          </button>
          <button
            onClick={() => setShowDoctorModal(true)}
            className="bg-navy text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-navy-dark shadow-sm flex items-center gap-2 transition-all-200"
          >
            <Plus className="w-4 h-4" /> Add Doctor
          </button>
          <button
            onClick={() => setShowSessionModal(true)}
            className="bg-white border border-borderstrong text-textdark text-sm font-semibold px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2 transition-all-200"
          >
            <Plus className="w-4 h-4" /> Create Session
          </button>
        </div>
        <div>
          <button
            onClick={handleApproveAllPending}
            disabled={pendingCount === 0}
            className="bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-amber-700 shadow-sm flex items-center gap-2 transition-all-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Approve All Pending ({pendingCount}) &rarr;
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-navy">{totalPatients}</p>
            <p className="text-xs font-medium text-textmuted uppercase tracking-wider">Total Patients</p>
          </div>
        </div>

        <Link
          to="/admin/patients?status=pending"
          className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4 hover:border-amber-400 transition-all duration-200"
        >
          <div className="p-3 bg-amber-50 rounded-full text-amber-600">
            <Clock className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-2xl font-bold text-warning">{pendingCount}</p>
            <p className="text-xs font-medium text-textmuted uppercase tracking-wider">Pending Appr.</p>
          </div>
        </Link>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-full text-green-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-success">{reportsToday}</p>
            <p className="text-xs font-medium text-textmuted uppercase tracking-wider">Reports Today</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 rounded-full text-purple-600">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-600">{activeDoctorsCount}</p>
            <p className="text-xs font-medium text-textmuted uppercase tracking-wider">Active Doctors</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4 col-span-2 lg:col-span-1">
          <div className="p-3 bg-teal-light rounded-full text-teal">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-teal">{sessionsThisMonth}</p>
            <p className="text-xs font-medium text-textmuted uppercase tracking-wider">Camps This Month</p>
          </div>
        </div>
      </div>

      {/* Live Camp Desk Flow Map */}
      {activeSession && (
        <div className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-navy text-lg">Live Camp Desk Flow Map</h3>
              <p className="text-xs text-textmuted">Realtime waitlists, bottleneck analysis, and duty desks monitoring.</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-teal-light text-teal border border-teal/15 px-2.5 py-1 rounded-full animate-pulse select-none">
              Live Monitoring Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-2">
            {/* Enrollment Node */}
            <div className="border border-borderdefault rounded-lg p-4 bg-gray-50/50 flex flex-col justify-between relative shadow-sm hover:border-teal/30 hover:bg-white transition-all duration-200">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center font-bold text-xs">
                    REG
                  </div>
                  <div>
                    <h4 className="font-bold text-navy text-sm">Enrollment</h4>
                    <p className="text-[9px] text-textmuted uppercase tracking-wider font-bold">Camp Entry</p>
                  </div>
                </div>
                
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-textmuted">Total Registered:</span>
                    <span className="font-semibold text-textdark">{activeSessionTotal}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-textmuted">Pending Approval:</span>
                    <span className={`font-bold ${pendingCount > 0 ? 'text-amber-600' : 'text-textmuted'}`}>
                      {pendingCount} patients
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-[9px] bg-navy/5 text-navy px-2 py-1 rounded font-bold text-center uppercase tracking-wider border border-navy/10">
                Front Camp Desk
              </div>
            </div>

            {/* Specialties Flow */}
            {flowDesks.map(({ spec, doctor, checkedCount, waitingCount, waitingPatients, statusText, pulseColor, borderStyle, bgStyle }) => {
              const SpecIcon = ICON_MAP[spec.icon] || Stethoscope;
              return (
                <div 
                  key={spec.id} 
                  className={`border rounded-lg p-4 flex flex-col justify-between relative shadow-sm transition-all duration-200 hover:shadow-md hover:border-teal/40 bg-white`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                          style={{ backgroundColor: spec.color }}
                        >
                          <SpecIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-textdark text-xs truncate">{spec.label} Desk</h4>
                          <p className="text-[9px] text-textmuted truncate w-24">
                            {doctor ? doctor.name : 'No specialist'}
                          </p>
                        </div>
                      </div>
                      
                      {/* Pulse Bottleneck */}
                      <div className="flex items-center gap-1" title={`Status: ${statusText}`}>
                        <span className="relative flex h-1.5 w-1.5">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${pulseColor} opacity-75`}></span>
                          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${pulseColor}`}></span>
                        </span>
                        <span className="text-[8px] font-bold uppercase text-textmuted tracking-wide">{statusText}</span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-textmuted">Checked:</span>
                        <span className="font-semibold text-green-700">🟢 {checkedCount} done</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-textmuted">Waiting:</span>
                        <span className={`font-semibold ${waitingCount >= 3 ? 'text-red-600' : waitingCount > 0 ? 'text-amber-600' : 'text-textmuted'}`}>
                          🟡 {waitingCount} queue
                        </span>
                      </div>
                    </div>
                  </div>

                  {waitingCount > 0 ? (
                    <div className="mt-3 pt-2 border-t border-borderdefault/40">
                      <span className="text-[8px] font-bold text-textmuted uppercase tracking-wider block mb-1">Queue List:</span>
                      <div className="flex flex-wrap gap-1">
                        {waitingPatients.slice(0, 2).map(p => (
                          <span key={p.id} className="text-[9px] bg-gray-50 border border-borderdefault rounded px-1.5 py-0.5 text-textdark font-semibold truncate max-w-[70px]">
                            {p.name.split(' ')[0]}
                          </span>
                        ))}
                        {waitingCount > 2 && (
                          <span className="text-[8px] bg-gray-100 text-textmuted px-1.5 py-0.5 rounded font-bold">
                            +{waitingCount - 2}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 pt-2 border-t border-borderdefault/40 text-center text-[9px] text-textmuted italic">
                      Queue clear
                    </div>
                  )}
                </div>
              );
            })}

            {/* Checkout Node */}
            <div className="border border-borderdefault rounded-lg p-4 bg-gray-50/50 flex flex-col justify-between relative shadow-sm hover:border-teal/30 hover:bg-white transition-all duration-200">
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-xs">
                    ✓
                  </div>
                  <div>
                    <h4 className="font-bold text-textdark text-sm">Clearance</h4>
                    <p className="text-[9px] text-textmuted uppercase tracking-wider font-bold">Camp Exit</p>
                  </div>
                </div>
                
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-textmuted">Total Clear:</span>
                    <span className="font-bold text-success">{activeSessionDone} patients</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-textmuted">In Progress:</span>
                    <span className="font-semibold text-info">{activeSessionTotal - activeSessionDone - pendingCount} patients</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 text-[9px] bg-green-50 text-green-700 border border-green-200 px-2 py-1 rounded font-bold text-center uppercase tracking-wider">
                Clearance Clear
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dashboard Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Session Card */}
        {activeSession && (
          <div className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy text-lg">Active Camp Session</h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-green-100 text-success px-2.5 py-1 rounded-full">
                Live Now
              </span>
            </div>
            <div>
              <h4 className="text-xl font-bold text-textdark">{activeSession.name}</h4>
              <div className="flex items-center gap-1 text-sm text-textmuted mt-1">
                <MapPin className="w-4 h-4 text-teal flex-shrink-0" />
                {activeSession.location}
              </div>
            </div>

            {/* Progress bar */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-textmuted">Patient Progress</span>
                <span className="text-navy">{activeSessionDone} / {activeSessionTotal} Done ({progressPercent}%)</span>
              </div>
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-teal transition-all duration-500 rounded-full" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Doctors on duty */}
            <div className="pt-2 border-t border-borderdefault">
              <span className="text-xs font-bold text-textmuted uppercase tracking-wider block mb-3">
                Doctors On Duty ({dutyDoctors.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dutyDoctors.map(doc => {
                  const spec = SPECIALTIES.find(s => s.id === doc.specialty);
                  const DocIcon = ICON_MAP[spec?.icon] || Stethoscope;
                  
                  // Live queue calculation
                  const docPatients = patients.filter(p => p.assignedDoctors && p.assignedDoctors[doc.specialty] === doc.id);
                  const done = docPatients.filter(p => p.specialtiesDone && p.specialtiesDone.includes(doc.specialty)).length;
                  const waiting = docPatients.length - done;

                  return (
                    <div key={doc.id} className="flex items-center gap-3 p-3 bg-pagebg/40 rounded border border-borderdefault hover:bg-white transition-all-200">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                        style={{ backgroundColor: spec?.color }}
                      >
                        <DocIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-textdark truncate">{doc.name}</p>
                        <p className="text-[10px] text-textmuted capitalize">{spec?.label} Desk</p>
                        
                        <div className="flex items-center gap-2 mt-1 text-[9px] font-bold">
                          <span className="text-success flex items-center gap-0.5">🟢 {done} Checked</span>
                          <span className="text-warning flex items-center gap-0.5">🟡 {waiting} Waiting</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Pending Approvals Widget */}
        <div className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-navy text-lg">Pending Registrations</h3>
              <span className="bg-amber-100 text-warning text-xs px-2.5 py-0.5 rounded-full font-bold">
                {pendingCount} Awaiting
              </span>
            </div>

            <div className="divide-y divide-borderdefault">
              {pendingPatients.slice(0, 4).map(p => (
                <div key={p.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-textdark truncate">{p.name}</p>
                    <p className="text-xs text-textmuted">
                      Age {p.age} · {p.class || 'Walk-in'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      bulkApprovePatients([p.id]);
                    }}
                    className="text-xs font-semibold bg-teal-light text-teal hover:bg-teal hover:text-white px-2.5 py-1 rounded transition-all-200 border border-teal/10"
                  >
                    Quick Appr.
                  </button>
                </div>
              ))}
              {pendingCount === 0 && (
                <div className="text-center py-8 text-xs text-textmuted">
                  No pending patient approvals.
                </div>
              )}
            </div>
          </div>

          {pendingCount > 0 && (
            <div className="pt-4 border-t border-borderdefault text-center mt-4">
              <Link
                to="/admin/patients?status=pending"
                className="text-xs text-navy font-semibold inline-flex items-center gap-1 hover:underline"
              >
                View all pending patients <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* PATIENT MODAL */}
      {showPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowPatientModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Quick Add Patient
            </h3>
            <form onSubmit={handlePatientSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={e => setPatientForm({ ...patientForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Age*
                  </label>
                  <input
                    type="number"
                    required
                    value={patientForm.age}
                    onChange={e => setPatientForm({ ...patientForm, age: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Gender*
                  </label>
                  <select
                    value={patientForm.gender}
                    onChange={e => setPatientForm({ ...patientForm, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  >
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={patientForm.contact}
                    onChange={e => setPatientForm({ ...patientForm, contact: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Institution
                  </label>
                  <select
                    value={patientForm.institutionId}
                    onChange={e => setPatientForm({ ...patientForm, institutionId: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  >
                    {institutions.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Class / Ward
                  </label>
                  <input
                    type="text"
                    value={patientForm.class}
                    onChange={e => setPatientForm({ ...patientForm, class: e.target.value })}
                    placeholder="e.g. 8-A"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Parent Name
                  </label>
                  <input
                    type="text"
                    value={patientForm.parentName}
                    onChange={e => setPatientForm({ ...patientForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Assign Session
                  </label>
                  <select
                    value={patientForm.sessionId}
                    onChange={e => setPatientForm({ ...patientForm, sessionId: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  >
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault">
                <button
                  type="button"
                  onClick={() => setShowPatientModal(false)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-sm font-semibold shadow"
                >
                  Add Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCTOR MODAL */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowDoctorModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-3xl w-full p-6 animate-scale-in grid md:grid-cols-5 gap-6">
            
            {/* Form Left (3 cols) */}
            <div className="md:col-span-3 space-y-4">
              <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-2">
                Quick Add Doctor
              </h3>
              <form onSubmit={handleDoctorSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={doctorForm.name}
                    onChange={e => setDoctorForm({ ...doctorForm, name: e.target.value })}
                    placeholder="e.g. Dr. Ramesh Patel"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Specialty*
                    </label>
                    <select
                      value={doctorForm.specialty}
                      onChange={e => {
                        const specObj = SPECIALTIES.find(s => s.id === e.target.value);
                        setDoctorForm({ 
                          ...doctorForm, 
                          specialty: e.target.value,
                          dept: specObj ? specObj.label : 'General Medicine'
                        });
                      }}
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                    >
                      {SPECIALTIES.map(s => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      value={doctorForm.dept}
                      onChange={e => setDoctorForm({ ...doctorForm, dept: e.target.value })}
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Email Address*
                  </label>
                  <input
                    type="email"
                    required
                    value={doctorForm.email}
                    onChange={e => setDoctorForm({ ...doctorForm, email: e.target.value })}
                    placeholder="dr.name@medicamp.in"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={doctorForm.phone}
                      onChange={e => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                      placeholder="9876500000"
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Status
                    </label>
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="checkbox"
                        id="doc-status-toggle"
                        checked={doctorForm.status === 'active'}
                        onChange={e => setDoctorForm({ ...doctorForm, status: e.target.checked ? 'active' : 'inactive' })}
                        className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal"
                      />
                      <label htmlFor="doc-status-toggle" className="text-xs font-semibold text-textdark capitalize">
                        {doctorForm.status}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault">
                  <button
                    type="button"
                    onClick={() => setShowDoctorModal(false)}
                    className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-sm font-semibold shadow"
                  >
                    Add Doctor
                  </button>
                </div>
              </form>
            </div>

            {/* Preview Card Right (2 cols) */}
            <div className="md:col-span-2 bg-pagebg/50 rounded-lg p-5 border border-borderdefault flex flex-col justify-center items-center text-center space-y-4">
              <span className="text-xs font-bold text-textmuted uppercase tracking-wider">Live Preview Card</span>
              
              {/* Doctor Display Card */}
              {(() => {
                const specConfig = SPECIALTIES.find(s => s.id === doctorForm.specialty) || SPECIALTIES[3];
                const SpecPreviewIcon = ICON_MAP[specConfig.icon] || Stethoscope;
                const initials = doctorForm.name
                  ? doctorForm.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase()
                  : 'DOC';

                return (
                  <div className="w-full bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden text-left">
                    <div className="h-1.5 w-full" style={{ backgroundColor: specConfig.color }} />
                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow"
                          style={{ backgroundColor: specConfig.color }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-textdark truncate">
                            {doctorForm.name || 'Dr. Full Name'}
                          </h4>
                          <span 
                            className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider inline-block mt-0.5"
                            style={{ color: specConfig.color, backgroundColor: specConfig.bgColor }}
                          >
                            {specConfig.label}
                          </span>
                        </div>
                      </div>
                      <div className="text-xs text-textmuted space-y-1 pt-2 border-t border-borderdefault">
                        <p><strong>Dept:</strong> {doctorForm.dept || 'Department'}</p>
                        <p className="truncate"><strong>Email:</strong> {doctorForm.email || 'name@medicamp.in'}</p>
                        <p><strong>Cases Today:</strong> 0</p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

          </div>
        </div>
      )}

      {/* SESSION MODAL */}
      {showSessionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowSessionModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-2xl w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Create Camp Session
            </h3>
            <form onSubmit={handleSessionSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Session Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={sessionForm.name}
                    onChange={e => setSessionForm({ ...sessionForm, name: e.target.value })}
                    placeholder="e.g. Summer Camp 2026"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Date*
                  </label>
                  <input
                    type="date"
                    required
                    value={sessionForm.date}
                    onChange={e => setSessionForm({ ...sessionForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Camp Type*
                  </label>
                  <div className="flex gap-2">
                    {['camp', 'school', 'hospital', 'clinic'].map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSessionForm({ ...sessionForm, type: t })}
                        className={`flex-1 py-1.5 border rounded text-xs font-semibold uppercase tracking-wider text-center capitalize transition-all-200 ${
                          sessionForm.type === t
                            ? 'bg-navy border-navy text-white'
                            : 'bg-white border-borderdefault text-textdark hover:bg-gray-50'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Location*
                  </label>
                  <input
                    type="text"
                    required
                    value={sessionForm.location}
                    onChange={e => setSessionForm({ ...sessionForm, location: e.target.value })}
                    placeholder="e.g. Block A Community Hall"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
              </div>

              {(sessionForm.type === 'school' || sessionForm.type === 'hospital') && (
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Partner Institution
                  </label>
                  <select
                    value={sessionForm.institutionId}
                    onChange={e => setSessionForm({ ...sessionForm, institutionId: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  >
                    <option value="">Select Institution...</option>
                    {institutions.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Specialties Checkbox Grid */}
              <div>
                <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-2">
                  Specialties to Offer*
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SPECIALTIES.map(spec => {
                    const isChecked = sessionForm.selectedSpecs.includes(spec.id);
                    const SpecFormIcon = ICON_MAP[spec.icon] || Stethoscope;
                    return (
                      <div
                        key={spec.id}
                        onClick={() => {
                          let updatedSpecs;
                          if (isChecked) {
                            updatedSpecs = sessionForm.selectedSpecs.filter(id => id !== spec.id);
                          } else {
                            updatedSpecs = [...sessionForm.selectedSpecs, spec.id];
                          }
                          setSessionForm({ ...sessionForm, selectedSpecs: updatedSpecs });
                        }}
                        style={{
                          borderColor: isChecked ? spec.color : '#E2E8F0',
                          backgroundColor: isChecked ? spec.bgColor : '#FFFFFF',
                          color: isChecked ? spec.color : '#1E293B'
                        }}
                        className="border rounded p-3 flex flex-col items-center justify-center text-center cursor-pointer transition-all-200 shadow-sm"
                      >
                        <SpecFormIcon className="w-5 h-5 mb-1" />
                        <span className="text-xs font-semibold">{spec.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Assign Doctors Dropdowns */}
              {sessionForm.selectedSpecs.length > 0 && (
                <div className="pt-2 border-t border-borderdefault">
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-2">
                    Assign Doctor per Desk
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-40 overflow-y-auto pr-1">
                    {sessionForm.selectedSpecs.map(specId => {
                      const spec = SPECIALTIES.find(s => s.id === specId);
                      const matchingDocs = doctors.filter(d => d.specialty === specId && d.status === 'active');
                      return (
                        <div key={specId} className="flex flex-col gap-1 p-2 bg-pagebg/40 rounded border border-borderdefault">
                          <span className="text-xs font-semibold text-textdark capitalize">{spec?.label} Desk:</span>
                          <select
                            value={sessionForm.docAssignments[specId] || ''}
                            onChange={e => {
                              const updatedAssignments = {
                                ...sessionForm.docAssignments,
                                [specId]: e.target.value
                              };
                              setSessionForm({ ...sessionForm, docAssignments: updatedAssignments });
                            }}
                            className="w-full px-2 py-1 border border-borderdefault rounded text-xs bg-white"
                          >
                            <option value="">Select doctor...</option>
                            {matchingDocs.map(doc => (
                              <option key={doc.id} value={doc.id}>{doc.name}</option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault">
                <button
                  type="button"
                  onClick={() => setShowSessionModal(false)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-sm font-semibold shadow"
                >
                  Create Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
