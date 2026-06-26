import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import {
  Plus,
  Calendar,
  MapPin,
  Users,
  Stethoscope,
  X,
  Smile,
  Ear,
  Eye,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye, Stethoscope, Droplets, ScanFace, Bone };

export default function AdminSessions() {
  const {
    sessions,
    doctors,
    institutions,
    addSession,
    updateSession,
    showToast
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeViewSession, setActiveViewSession] = useState(null);

  // Form state
  const [sessionForm, setSessionForm] = useState({
    name: '',
    type: 'camp',
    date: '',
    location: '',
    institutionId: '',
    selectedSpecs: [],
    docAssignments: {}
  });

  const handleSpecialtyToggle = (specId) => {
    let updatedSpecs;
    if (sessionForm.selectedSpecs.includes(specId)) {
      updatedSpecs = sessionForm.selectedSpecs.filter(id => id !== specId);
      const updatedAssignments = { ...sessionForm.docAssignments };
      delete updatedAssignments[specId];
      setSessionForm({
        ...sessionForm,
        selectedSpecs: updatedSpecs,
        docAssignments: updatedAssignments
      });
    } else {
      updatedSpecs = [...sessionForm.selectedSpecs, specId];
      // Pick first active doctor as default
      const defaultDoc = doctors.find(d => d.specialty === specId && d.status === 'active')?.id || '';
      setSessionForm({
        ...sessionForm,
        selectedSpecs: updatedSpecs,
        docAssignments: { ...sessionForm.docAssignments, [specId]: defaultDoc }
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sessionForm.name || !sessionForm.date || !sessionForm.location) {
      showToast('Name, Date, and Location are required', 'danger');
      return;
    }
    if (sessionForm.selectedSpecs.length === 0) {
      showToast('Please select at least one specialty', 'danger');
      return;
    }

    addSession({
      name: sessionForm.name,
      type: sessionForm.type,
      date: sessionForm.date,
      location: sessionForm.location,
      institutionId: sessionForm.type === 'school' || sessionForm.type === 'hospital' ? sessionForm.institutionId : null,
      specialties: sessionForm.selectedSpecs,
      doctors: Object.values(sessionForm.docAssignments).filter(Boolean)
    });

    setSessionForm({
      name: '',
      type: 'camp',
      date: '',
      location: '',
      institutionId: '',
      selectedSpecs: [],
      docAssignments: {}
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Camps & Sessions ({sessions.length})</h1>
          <p className="text-xs text-textmuted">Schedule health camps, coordinate specialty setups, and assign duty lists.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center justify-center gap-2 transition-all-200"
        >
          <Plus className="w-4 h-4" /> Create Session
        </button>
      </div>

      {/* Grid of Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sessions.map(session => {
          const instName = institutions.find(i => i.id === session.institutionId)?.name || '';
          const assignedDocs = doctors.filter(d => session.doctors.includes(d.id));

          return (
            <div
              key={session.id}
              className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header status */}
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    session.type === 'school'
                      ? 'bg-blue-50 text-blue-700'
                      : session.type === 'hospital'
                      ? 'bg-red-50 text-red-700'
                      : session.type === 'clinic'
                      ? 'bg-purple-50 text-purple-700'
                      : 'bg-teal-light text-teal'
                  }`}>
                    {session.type}
                  </span>
                  
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    session.status === 'completed'
                      ? 'bg-gray-100 text-gray-600'
                      : session.status === 'active'
                      ? 'bg-green-100 text-success'
                      : 'bg-amber-100 text-warning'
                  }`}>
                    {session.status}
                  </span>
                </div>

                {/* Session info */}
                <div>
                  <h4 className="font-bold text-navy text-lg">{session.name}</h4>
                  {instName && <p className="text-xs text-textmuted font-medium mt-0.5">{instName}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-textmuted">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal" />
                    <span>{new Date(session.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-teal" />
                    <span>{session.patientsEnrolled} Enrolled</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <MapPin className="w-4 h-4 text-teal" />
                    <span className="truncate">{session.location}</span>
                  </div>
                </div>

                {/* Specialty Desks Pills */}
                <div className="pt-2 border-t border-borderdefault">
                  <p className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-2">Desks Setup</p>
                  <div className="flex flex-wrap gap-1">
                    {session.specialties.map(specId => {
                      const spec = SPECIALTIES.find(s => s.id === specId);
                      return (
                        <span
                          key={specId}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded capitalize"
                          style={{ color: spec?.color, backgroundColor: spec?.bgColor }}
                        >
                          {spec?.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Assigned Doctors */}
                <div className="pt-2 border-t border-borderdefault">
                  <p className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-2">Duty Doctors</p>
                  <div className="flex flex-wrap gap-3">
                    {assignedDocs.map(doc => {
                      const initials = doc.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase();
                      const spec = SPECIALTIES.find(s => s.id === doc.specialty);
                      return (
                        <div 
                          key={doc.id} 
                          className="flex items-center gap-1.5 p-1 px-2 rounded bg-pagebg/50 border border-borderdefault text-xs text-textdark"
                          title={`${doc.name} (${spec?.label})`}
                        >
                          <div 
                            className="w-5 h-5 rounded-full flex items-center justify-center font-bold text-white text-[9px]"
                            style={{ backgroundColor: spec?.color }}
                          >
                            {initials[0] || 'D'}
                          </div>
                          <span className="font-semibold text-[10px]">{doc.name.split(' ')[1] ? `Dr. ${doc.name.split(' ')[1]}` : doc.name}</span>
                        </div>
                      );
                    })}
                    {assignedDocs.length === 0 && <p className="text-xs text-textmuted italic">No duty assignments</p>}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-between gap-3 pt-4 border-t border-borderdefault">
                <button
                  onClick={() => setActiveViewSession(session)}
                  className="text-xs font-semibold text-teal hover:underline"
                >
                  View Details
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (session.status === 'completed') {
                        showToast('Cannot edit completed session', 'warning');
                        return;
                      }
                      updateSession(session.id, {
                        status: session.status === 'active' ? 'upcoming' : 'active'
                      });
                      showToast(`Session is now ${session.status === 'active' ? 'upcoming' : 'active'}`);
                    }}
                    className="text-xs font-semibold text-textdark hover:text-navy"
                  >
                    {session.status === 'active' ? 'End Session' : 'Start Session'}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to cancel session "${session.name}"?`)) {
                        updateSession(session.id, { status: 'cancelled' });
                        showToast('Session cancelled', 'warning');
                      }
                    }}
                    className="text-xs font-semibold text-danger hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE SESSION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-2xl w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Create Camp Session
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                    placeholder="e.g. Community Centre Sector 14"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  >
                    <option value="">Select Institution...</option>
                    {institutions.map(inst => (
                      <option key={inst.id} value={inst.id}>{inst.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Specialties Selection */}
              <div>
                <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-2">
                  Specialties to Offer*
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SPECIALTIES.map(spec => {
                    const isChecked = sessionForm.selectedSpecs.includes(spec.id);
                    const SpecIcon = ICON_MAP[spec.icon] || Stethoscope;
                    return (
                      <div
                        key={spec.id}
                        onClick={() => handleSpecialtyToggle(spec.id)}
                        style={{
                          borderColor: isChecked ? spec.color : '#E2E8F0',
                          backgroundColor: isChecked ? spec.bgColor : '#FFFFFF',
                          color: isChecked ? spec.color : '#1E293B'
                        }}
                        className="border rounded p-3 flex flex-col items-center justify-center text-center cursor-pointer transition-all-200 shadow-sm"
                      >
                        <SpecIcon className="w-5 h-5 mb-1" />
                        <span className="text-xs font-semibold">{spec.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Doctors Assignment Dropdowns */}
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
                            className="w-full px-2 py-1 border border-borderdefault rounded text-xs bg-white text-textdark focus:outline-none"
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
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-xs font-semibold shadow"
                >
                  Create Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SESSION DETAILS MODAL */}
      {activeViewSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setActiveViewSession(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in space-y-4">
            <div className="flex items-start justify-between border-b border-borderdefault pb-3">
              <div>
                <span className="text-[10px] font-bold text-textmuted uppercase tracking-wider">Session Details</span>
                <h3 className="text-xl font-bold text-navy">{activeViewSession.name}</h3>
              </div>
              <button
                onClick={() => setActiveViewSession(null)}
                className="p-1 rounded hover:bg-gray-100 text-textmuted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-3 text-sm">
              <p><strong>Type:</strong> <span className="capitalize">{activeViewSession.type}</span></p>
              <p><strong>Date:</strong> {new Date(activeViewSession.date).toLocaleDateString()}</p>
              <p><strong>Location:</strong> {activeViewSession.location}</p>
              <p><strong>Status:</strong> <span className="capitalize font-semibold text-teal">{activeViewSession.status}</span></p>
              <p><strong>Patients Enrolled:</strong> {activeViewSession.patientsEnrolled}</p>
            </div>

            <div className="pt-3 border-t border-borderdefault">
              <h4 className="text-xs font-bold text-textmuted uppercase tracking-wider mb-2">Desks & Assignments</h4>
              <div className="space-y-2">
                {activeViewSession.specialties.map(specId => {
                  const spec = SPECIALTIES.find(s => s.id === specId);
                  const assignedDoc = doctors.find(
                    d => d.specialty === specId && activeViewSession.doctors.includes(d.id)
                  );
                  return (
                    <div key={specId} className="flex justify-between items-center text-xs p-2 bg-pagebg/50 border border-borderdefault rounded">
                      <span className="font-semibold text-textdark capitalize">{spec?.label} Desk</span>
                      <span className="text-textmuted">{assignedDoc ? assignedDoc.name : 'No doctor assigned'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
