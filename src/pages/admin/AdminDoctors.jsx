import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Stethoscope,
  Smile,
  Ear,
  Eye,
  Droplets,
  ScanFace,
  Bone,
  X,
  Download,
  FileText
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye, Stethoscope, Droplets, ScanFace, Bone };

export default function AdminDoctors() {
  const {
    doctors,
    patients,
    reports,
    institutions,
    addDoctor,
    updateDoctor,
    toggleDoctorStatus,
    removeDoctor,
    showToast
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeEditDoctor, setActiveEditDoctor] = useState(null);
  const [expandedQueues, setExpandedQueues] = useState({});
  const [activeReportPatient, setActiveReportPatient] = useState(null);
  const [activeReportTab, setActiveReportTab] = useState('');

  const toggleQueue = (docId) => {
    setExpandedQueues(prev => ({
      ...prev,
      [docId]: !prev[docId]
    }));
  };

  const handleOpenReports = (patient, specialtyId) => {
    setActiveReportPatient(patient);
    if (specialtyId) {
      setActiveReportTab(specialtyId);
    } else if (patient.specialtiesDone && patient.specialtiesDone.length > 0) {
      setActiveReportTab(patient.specialtiesDone[0]);
    } else {
      setActiveReportTab('');
    }
  };

  // Form states - Add
  const [addForm, setAddForm] = useState({
    name: '', specialty: 'dental', dept: 'Dental', email: '', phone: '', status: 'active'
  });

  // Form states - Edit
  const [editForm, setEditForm] = useState({
    id: '', name: '', specialty: 'dental', dept: 'Dental', email: '', phone: '', status: 'active'
  });

  // Handle specialty change to auto-fill department
  const handleAddSpecialtyChange = (specId) => {
    const spec = SPECIALTIES.find(s => s.id === specId);
    setAddForm({
      ...addForm,
      specialty: specId,
      dept: spec ? spec.label : 'General Medicine'
    });
  };

  const handleEditSpecialtyChange = (specId) => {
    const spec = SPECIALTIES.find(s => s.id === specId);
    setEditForm({
      ...editForm,
      specialty: specId,
      dept: spec ? spec.label : 'General Medicine'
    });
  };

  // Add doctor submit
  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!addForm.name || !addForm.email) {
      showToast('Name and Email are required', 'danger');
      return;
    }
    addDoctor(addForm);
    setAddForm({
      name: '', specialty: 'dental', dept: 'Dental', email: '', phone: '', status: 'active'
    });
    setShowAddModal(false);
  };

  // Edit doctor submit
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.email) {
      showToast('Name and Email are required', 'danger');
      return;
    }
    updateDoctor(editForm.id, {
      name: editForm.name,
      specialty: editForm.specialty,
      dept: editForm.dept,
      email: editForm.email,
      phone: editForm.phone,
      status: editForm.status
    });
    setActiveEditDoctor(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Doctors ({doctors.length})</h1>
          <p className="text-xs text-textmuted">Manage clinic specialists, availability statuses, and camp assignments.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center justify-center gap-2 transition-all-200"
        >
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      {/* Grid of Doctor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map(doc => {
          const spec = SPECIALTIES.find(s => s.id === doc.specialty) || SPECIALTIES[3];
          const DocIcon = ICON_MAP[spec.icon] || Stethoscope;
          const initials = doc.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 3)
            .toUpperCase();
          const isActive = doc.status === 'active';

          const assignedPatients = patients.filter(p => p.assignedDoctors && p.assignedDoctors[doc.specialty] === doc.id);
          const waitingQueue = assignedPatients.filter(p => !p.specialtiesDone.includes(doc.specialty));
          const completedQueue = assignedPatients.filter(p => p.specialtiesDone.includes(doc.specialty));

          return (
            <div
              key={doc.id}
              className="bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-200"
            >
              {/* Top border colored by specialty */}
              <div className="h-1.5 w-full" style={{ backgroundColor: spec.color }} />

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                {/* Doctor details header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-inner text-sm"
                      style={{ backgroundColor: spec.color }}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-textdark truncate text-sm sm:text-base">{doc.name}</h4>
                      <span
                        className="text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider inline-block mt-0.5"
                        style={{ color: spec.color, backgroundColor: spec.bgColor }}
                      >
                        {spec.label}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isActive 
                      ? 'bg-green-50 text-success border border-green-200' 
                      : 'bg-red-50 text-danger border border-red-200'
                  }`}>
                    {doc.status}
                  </span>
                </div>

                {/* Info parameters */}
                <div className="text-xs text-textdark space-y-2 pt-3 border-t border-borderdefault">
                  <div className="flex items-center gap-2 text-textmuted">
                    <Mail className="w-3.5 h-3.5 text-teal" />
                    <span className="truncate">{doc.email}</span>
                  </div>
                  {doc.phone && (
                    <div className="flex items-center gap-2 text-textmuted">
                      <Phone className="w-3.5 h-3.5 text-teal" />
                      <span>{doc.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-textmuted">
                    <Stethoscope className="w-3.5 h-3.5 text-teal" />
                    <span>Department: {doc.dept}</span>
                  </div>
                </div>

                {/* Cases workloads */}
                <div className="grid grid-cols-2 gap-2 bg-pagebg/40 p-3 rounded text-center border border-borderdefault">
                  <div>
                    <p className="text-sm font-bold text-navy">{doc.casesToday}</p>
                    <p className="text-[9px] font-semibold text-textmuted uppercase tracking-wider">Cases Today</p>
                  </div>
                  <div className="border-l border-borderdefault">
                     <p className="text-sm font-bold text-navy">{doc.totalCases}</p>
                    <p className="text-[9px] font-semibold text-textmuted uppercase tracking-wider">Total Checked</p>
                  </div>
                </div>

                {/* Collapsible Queue Details */}
                <div className="pt-3 border-t border-borderdefault">
                  <button
                    type="button"
                    onClick={() => toggleQueue(doc.id)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-teal hover:text-teal-dark focus:outline-none"
                  >
                    <span>Catered Patients ({assignedPatients.length})</span>
                    <span className="text-[10px] bg-teal-light text-teal px-1.5 py-0.5 rounded font-bold capitalize select-none">
                      {expandedQueues[doc.id] ? 'Hide Queue' : 'Show Queue'}
                    </span>
                  </button>

                  {expandedQueues[doc.id] && (
                    <div className="mt-2 text-xs space-y-3 max-h-36 overflow-y-auto pr-1">
                      {waitingQueue.length > 0 && (
                        <div>
                          <p className="font-bold text-[9px] text-amber-600 uppercase tracking-wider mb-1">Waiting in Queue ({waitingQueue.length})</p>
                          <div className="space-y-1 pl-2">
                            {waitingQueue.map(p => (
                              <div 
                                key={p.id} 
                                onClick={() => handleOpenReports(p, doc.specialty)}
                                className="flex justify-between items-center bg-amber-50 p-1.5 px-2 rounded border border-amber-100 text-[11px] cursor-pointer hover:bg-amber-100 hover:border-amber-200 transition-all duration-150"
                                title="Click to view Patient health passport & reports"
                              >
                                <span className="font-semibold text-textdark truncate">{p.name}</span>
                                <span className="text-[10px] text-textmuted">{p.class || 'Walk-in'}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {completedQueue.length > 0 && (
                        <div>
                          <p className="font-bold text-[9px] text-success uppercase tracking-wider mb-1">Completed Today ({completedQueue.length})</p>
                          <div className="space-y-1 pl-2">
                            {completedQueue.map(p => (
                              <div 
                                key={p.id} 
                                onClick={() => handleOpenReports(p, doc.specialty)}
                                className="flex justify-between items-center bg-green-50 p-1.5 px-2 rounded border border-green-100 text-[11px] cursor-pointer hover:bg-green-100 hover:border-green-200 transition-all duration-150"
                                title="Click to view Patient health passport & reports"
                              >
                                <span className="font-semibold text-textdark truncate">{p.name}</span>
                                <span className="text-[10px] text-success font-semibold">Checked ✓</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {assignedPatients.length === 0 && (
                        <p className="text-[10px] text-textmuted italic py-2 text-center">
                          No patients currently assigned to this doctor.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="bg-gray-50 border-t border-borderdefault px-5 py-3 flex justify-between gap-3">
                <button
                  onClick={() => {
                    setEditForm({
                      id: doc.id,
                      name: doc.name,
                      specialty: doc.specialty,
                      dept: doc.dept,
                      email: doc.email,
                      phone: doc.phone || '',
                      status: doc.status
                    });
                    setActiveEditDoctor(doc);
                  }}
                  className="text-xs font-semibold text-textdark hover:text-teal flex items-center gap-1.5 transition-all-200"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => toggleDoctorStatus(doc.id)}
                  className={`text-xs font-semibold flex items-center gap-1.5 transition-all-200 ${
                    isActive ? 'text-amber-600 hover:text-amber-700' : 'text-green-600 hover:text-green-700'
                  }`}
                >
                  {isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to remove ${doc.name}?`)) {
                      removeDoctor(doc.id);
                    }
                  }}
                  className="text-xs font-semibold text-danger hover:text-red-700 flex items-center gap-1.5 transition-all-200"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* QUICK ADD DOCTOR MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-3xl w-full p-6 animate-scale-in grid md:grid-cols-5 gap-6">
            
            {/* Form Left (3 cols) */}
            <div className="md:col-span-3 space-y-4">
              <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-2">
                Quick Add Doctor
              </h3>
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={addForm.name}
                    onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                    placeholder="e.g. Dr. Rohan Patel"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Specialty Desk*
                    </label>
                    <select
                      value={addForm.specialty}
                      onChange={e => handleAddSpecialtyChange(e.target.value)}
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                    >
                      {SPECIALTIES.map(s => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Department Name
                    </label>
                    <input
                      type="text"
                      value={addForm.dept}
                      onChange={e => setAddForm({ ...addForm, dept: e.target.value })}
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                    value={addForm.email}
                    onChange={e => setAddForm({ ...addForm, email: e.target.value })}
                    placeholder="dr.name@medicamp.in"
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={addForm.phone}
                      onChange={e => setAddForm({ ...addForm, phone: e.target.value })}
                      placeholder="9876500000"
                      className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                      Status
                    </label>
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="checkbox"
                        id="add-doc-status"
                        checked={addForm.status === 'active'}
                        onChange={e => setAddForm({ ...addForm, status: e.target.checked ? 'active' : 'inactive' })}
                        className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
                      />
                      <label htmlFor="add-doc-status" className="text-xs font-semibold text-textdark capitalize">
                        {addForm.status}
                      </label>
                    </div>
                  </div>
                </div>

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
                    Add Doctor
                  </button>
                </div>
              </form>
            </div>

            {/* Preview Card Right (2 cols) */}
            <div className="md:col-span-2 bg-pagebg/50 rounded-lg p-5 border border-borderdefault flex flex-col justify-center items-center text-center space-y-4">
              <span className="text-xs font-bold text-textmuted uppercase tracking-wider">Live Preview Card</span>
              
              {(() => {
                const specConfig = SPECIALTIES.find(s => s.id === addForm.specialty) || SPECIALTIES[3];
                const initials = addForm.name
                  ? addForm.name.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase()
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
                            {addForm.name || 'Dr. Full Name'}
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
                        <p><strong>Dept:</strong> {addForm.dept || 'Department'}</p>
                        <p className="truncate"><strong>Email:</strong> {addForm.email || 'name@medicamp.in'}</p>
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

      {/* EDIT DOCTOR MODAL */}
      {activeEditDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setActiveEditDoctor(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Edit Doctor Profile
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                  Full Name*
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Specialty Desk*
                  </label>
                  <select
                    value={editForm.specialty}
                    onChange={e => handleEditSpecialtyChange(e.target.value)}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                    value={editForm.dept}
                    onChange={e => setEditForm({ ...editForm, dept: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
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
                  value={editForm.email}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="edit-doc-status"
                      checked={editForm.status === 'active'}
                      onChange={e => setEditForm({ ...editForm, status: e.target.checked ? 'active' : 'inactive' })}
                      className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
                    />
                    <label htmlFor="edit-doc-status" className="text-xs font-semibold text-textdark capitalize">
                      {editForm.status}
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault">
                <button
                  type="button"
                  onClick={() => setActiveEditDoctor(null)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-sm font-semibold shadow"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPORT DRAWER (RIGHT DRAWER) */}
      {activeReportPatient && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div 
            className="fixed inset-0 bg-navy/45 backdrop-blur-sm" 
            onClick={() => setActiveReportPatient(null)} 
          />
          <div className="relative w-full max-w-[560px] bg-white h-full shadow-2xl border-l border-borderdefault flex flex-col justify-between p-6 animate-slide-left z-10 overflow-y-auto">
            
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-borderdefault pb-4">
                <div>
                  <span className="text-[10px] font-bold text-textmuted uppercase tracking-wider">Health Passport</span>
                  <h3 className="text-xl font-bold text-navy">{activeReportPatient.name}</h3>
                  <p className="text-xs text-textmuted mt-0.5">
                    Age {activeReportPatient.age} · {activeReportPatient.class || 'Walk-in'} · {institutions.find(i => i.id === activeReportPatient.institutionId)?.name}
                  </p>
                </div>
                <button
                  onClick={() => setActiveReportPatient(null)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-textmuted"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Specialty tabs */}
              {(activeReportPatient.specialtiesDone || []).length === 0 ? (
                <div className="text-center py-16 bg-gray-50 border border-dashed border-borderdefault rounded-lg">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-textmuted font-medium">No checkup reports submitted yet.</p>
                  <p className="text-xs text-gray-400 mt-1">Submit reports via the doctor dashboard queue.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Tab Pills */}
                  <div className="flex flex-wrap gap-1.5 border-b border-borderdefault pb-3">
                    {(activeReportPatient.specialtiesDone || []).map(specId => {
                      const spec = SPECIALTIES.find(s => s.id === specId);
                      const isActive = activeReportTab === specId;
                      return (
                        <button
                          key={specId}
                          onClick={() => setActiveReportTab(specId)}
                          className={`px-3 py-1.5 rounded text-xs font-semibold transition-all-200 border ${
                            isActive
                              ? 'text-white border-transparent'
                              : 'bg-white text-textdark border-borderdefault hover:bg-gray-50'
                          }`}
                          style={{
                            backgroundColor: isActive ? spec?.color : undefined
                          }}
                        >
                          {spec?.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Render Selected Tab Report */}
                  {activeReportTab && (() => {
                    const r = reports.find(
                      rep => rep.patientId === activeReportPatient.id && rep.specialty === activeReportTab
                    );
                    if (!r) return <p className="text-xs text-textmuted">Report details missing</p>;
                    
                    const doctorObj = doctors.find(d => d.id === r.doctorId);
                    return (
                      <div className="space-y-4">
                        <ReportDisplay
                          specialty={activeReportTab}
                          formData={r.formData}
                          doctorName={doctorObj ? doctorObj.name : 'Unknown Doctor'}
                          date={r.date}
                          patientName={activeReportPatient.name}
                          patientAge={activeReportPatient.age}
                          patientGender={activeReportPatient.gender}
                          patientClass={activeReportPatient.class}
                          institutionName={institutions.find(i => i.id === activeReportPatient.institutionId)?.name || 'Walk-in'}
                        />

                        {/* Actions for this individual report */}
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50 border border-borderdefault rounded-lg">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-textdark">Share with Patient Portal:</span>
                            <button
                              onClick={() => {
                                showToast(`Report sharing updated for ${activeReportPatient.name}`, 'success');
                              }}
                              className={`w-10 h-5 rounded-full transition-all duration-200 focus:outline-none relative border ${
                                r.sharedWithPatient ? 'bg-teal border-teal' : 'bg-gray-300 border-gray-300'
                              }`}
                            >
                              <div className={`w-3.5 h-3.5 bg-white rounded-full transition-all duration-200 absolute top-[2px] ${
                                r.sharedWithPatient ? 'left-[22px]' : 'left-[3px]'
                              }`} />
                            </button>
                          </div>
                          <button
                            onClick={() => {
                              const doctorObj = doctors.find(d => d.id === r.doctorId);
                              const instName = institutions.find(i => i.id === activeReportPatient.institutionId)?.name || 'Walk-in';
                              triggerPrintReport({
                                specialty: activeReportTab,
                                formData: r.formData,
                                doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
                                date: r.date,
                                patientName: activeReportPatient.name,
                                patientAge: activeReportPatient.age,
                                patientGender: activeReportPatient.gender,
                                patientClass: activeReportPatient.class,
                                institutionName: instName
                              });
                            }}
                            className="bg-white border border-borderstrong text-textdark text-xs font-semibold px-3 py-1.5 rounded hover:bg-white hover:text-teal hover:border-teal transition-all-200 flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" /> Download PDF
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            {(activeReportPatient.specialtiesDone || []).length > 0 && (
              <div className="border-t border-borderdefault pt-4 flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    const doneSpecs = activeReportPatient.specialtiesDone || [];
                    doneSpecs.forEach((specId, index) => {
                      const r = reports.find(rep => rep.patientId === activeReportPatient.id && rep.specialty === specId);
                      if (r) {
                        const doctorObj = doctors.find(d => d.id === r.doctorId);
                        const instName = institutions.find(i => i.id === activeReportPatient.institutionId)?.name || 'Walk-in';
                        setTimeout(() => {
                          triggerPrintReport({
                            specialty: specId,
                            formData: r.formData,
                            doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
                            date: r.date,
                            patientName: activeReportPatient.name,
                            patientAge: activeReportPatient.age,
                            patientGender: activeReportPatient.gender,
                            patientClass: activeReportPatient.class,
                            institutionName: instName
                          });
                        }, index * 400);
                      }
                    });
                  }}
                  className="flex-1 py-2 bg-navy text-white rounded hover:bg-navy-dark text-sm font-semibold shadow text-center flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download All Reports (ZIP)
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
