import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import SmartAssignButton from '../../components/SmartAssignButton';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Download,
  Share2,
  FileText,
  X,
  MoreVertical,
  CheckCircle,
  Clock,
  HelpCircle,
  UserPlus,
  AlertTriangle
} from 'lucide-react';

export default function AdminPatients() {
  const {
    patients,
    doctors,
    reports,
    sessions,
    institutions,
    addPatient,
    approvePatient,
    bulkApprovePatients,
    updatePatient,
    removePatient,
    showToast
  } = useApp();

  const [searchParams] = useSearchParams();
  const initialStatusFilter = searchParams.get('status') || 'all';

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [institutionFilter, setInstitutionFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  // Row selection state
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals / Drawers state
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeAssignPatient, setActiveAssignPatient] = useState(null);
  const [activeReportPatient, setActiveReportPatient] = useState(null);
  const [activeReportTab, setActiveReportTab] = useState('');
  const [activeEditPatient, setActiveEditPatient] = useState(null);

  // Quick Action Dropdown State
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Forms state
  const [addForm, setAddForm] = useState({
    name: '', age: '', gender: 'M', contact: '', institutionId: 'i1', class: '', parentName: '', sessionId: 's3'
  });
  
  const [editForm, setEditForm] = useState({
    id: '', name: '', age: '', gender: 'M', contact: '', institutionId: 'i1', class: '', parentName: '', sessionId: 's3'
  });

  // Assign Drawer state
  const [assignedSpecs, setAssignedSpecs] = useState([]);
  const [assignedDocs, setAssignedDocs] = useState({});

  // Reset search params or sync
  React.useEffect(() => {
    const status = searchParams.get('status');
    setStatusFilter(status || 'all');
  }, [searchParams]);

  // Extract classes list for filter dropdown
  const allClasses = [...new Set(patients.map(p => p.class).filter(Boolean))];

  // Filtering patients
  const filteredPatients = patients.filter(p => {
    const nameStr = p.name || '';
    const parentStr = p.parentName || '';
    const idStr = p.id || '';
    const assignedSpecs = p.assignedSpecialties || [];

    const matchesSearch = nameStr.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          parentStr.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          idStr.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || (p.status || '') === statusFilter;
    const matchesInst = institutionFilter === 'all' || p.institutionId === institutionFilter;
    const matchesClass = classFilter === 'all' || p.class === classFilter;
    const matchesSpec = specialtyFilter === 'all' || assignedSpecs.includes(specialtyFilter);
    const matchesDate = !dateFilter || p.enrolledOn === dateFilter;

    return matchesSearch && matchesStatus && matchesInst && matchesClass && matchesSpec && matchesDate;
  });

  // Checkbox functions
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredPatients.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id, checked) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(item => item !== id));
    }
  };

  // Bulk operations
  const handleBulkApprove = () => {
    const pendings = patients.filter(p => selectedIds.includes(p.id) && p.status === 'pending');
    if (pendings.length === 0) {
      showToast('No selected pending patients to approve', 'warning');
      return;
    }
    bulkApprovePatients(pendings.map(p => p.id));
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected patients?`)) {
      selectedIds.forEach(id => removePatient(id));
      setSelectedIds([]);
    }
  };

  const handleBulkZIP = () => {
    showToast(`Preparing PDF reports package for ${selectedIds.length} patients...`, 'info');
    setTimeout(() => {
      showToast(`ZIP package downloaded successfully.`, 'success');
    }, 1800);
  };

  // Patient Add Submission
  const handleAddPatientSubmit = (e, approveNow = false) => {
    if (e) e.preventDefault();
    if (!addForm.name || !addForm.age) {
      showToast('Name and Age are required', 'danger');
      return;
    }
    
    const newPt = addPatient({
      name: addForm.name,
      age: parseInt(addForm.age),
      gender: addForm.gender,
      contact: addForm.contact,
      institutionId: addForm.institutionId,
      class: addForm.class || null,
      parentName: addForm.parentName || null,
      sessionId: addForm.sessionId
    });

    setAddForm({
      name: '', age: '', gender: 'M', contact: '', institutionId: 'i1', class: '', parentName: '', sessionId: 's3'
    });
    setShowAddModal(false);

    if (approveNow) {
      // Trigger assign drawer immediately for the new patient
      handleOpenAssign(newPt);
    }
  };

  // Edit Patient Submission
  const handleEditPatientSubmit = (e) => {
    e.preventDefault();
    if (!editForm.name || !editForm.age) {
      showToast('Name and Age are required', 'danger');
      return;
    }
    updatePatient(editForm.id, {
      name: editForm.name,
      age: parseInt(editForm.age),
      gender: editForm.gender,
      contact: editForm.contact,
      institutionId: editForm.institutionId,
      class: editForm.class || null,
      parentName: editForm.parentName || null,
      sessionId: editForm.sessionId
    });
    setActiveEditPatient(null);
  };

  // Open Assignment Drawer
  const handleOpenAssign = (patient) => {
    setActiveAssignPatient(patient);
    setAssignedSpecs(patient.assignedSpecialties || []);
    setAssignedDocs(patient.assignedDoctors || {});
    setActiveMenuId(null);
  };

  // Confirm Assignment Submission
  const handleConfirmAssignment = () => {
    if (assignedSpecs.length === 0) {
      showToast('Please select at least one specialty', 'danger');
      return;
    }
    
    // Check if doctors are assigned for all selected specialties
    const missingDocs = assignedSpecs.some(specId => !assignedDocs[specId]);
    if (missingDocs) {
      showToast('Please assign a doctor for each selected specialty', 'danger');
      return;
    }

    approvePatient(activeAssignPatient.id, assignedSpecs, assignedDocs);
    setActiveAssignPatient(null);
  };

  // Open Report Drawer
  const handleOpenReports = (patient) => {
    setActiveReportPatient(patient);
    if (patient.specialtiesDone && patient.specialtiesDone.length > 0) {
      setActiveReportTab(patient.specialtiesDone[0]);
    } else {
      setActiveReportTab('');
    }
    setActiveMenuId(null);
  };

  // Print PDF Simulation
  const handlePrintPDF = (specialtyId) => {
    if (!activeReportPatient) return;
    const r = reports.find(
      rep => rep.patientId === activeReportPatient.id && rep.specialty === specialtyId
    );
    if (!r) return;
    const doctorObj = doctors.find(d => d.id === r.doctorId);
    const instName = institutions.find(i => i.id === activeReportPatient.institutionId)?.name || 'Walk-in';
    
    triggerPrintReport({
      specialty: specialtyId,
      formData: r.formData,
      doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
      date: r.date,
      patientName: activeReportPatient.name,
      patientAge: activeReportPatient.age,
      patientGender: activeReportPatient.gender,
      patientClass: activeReportPatient.class,
      institutionName: instName
    });
  };

  // Print All PDFs Simulation
  const handlePrintAllPDFs = (patient) => {
    const doneSpecs = patient.specialtiesDone || [];
    if (doneSpecs.length === 0) {
      showToast('No completed reports to print', 'warning');
      return;
    }
    
    doneSpecs.forEach((specId, index) => {
      const r = reports.find(rep => rep.patientId === patient.id && rep.specialty === specId);
      if (r) {
        const doctorObj = doctors.find(d => d.id === r.doctorId);
        const instName = institutions.find(i => i.id === patient.institutionId)?.name || 'Walk-in';
        setTimeout(() => {
          triggerPrintReport({
            specialty: specId,
            formData: r.formData,
            doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
            date: r.date,
            patientName: patient.name,
            patientAge: patient.age,
            patientGender: patient.gender,
            patientClass: patient.class,
            institutionName: instName
          });
        }, index * 400);
      }
    });
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Patients ({patients.length})</h1>
          <p className="text-xs text-textmuted">Manage clinic enrollments, specialties desks, and digital cards.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center justify-center gap-2 transition-all-200"
        >
          <Plus className="w-4 h-4" /> Add Patient
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Search */}
        <div className="relative col-span-1 sm:col-span-2">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by name, parent, or ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          />
        </div>

        {/* Status */}
        <div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark capitalize"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Completed</option>
          </select>
        </div>

        {/* Institution */}
        <div>
          <select
            value={institutionFilter}
            onChange={e => setInstitutionFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          >
            <option value="all">All Institutions</option>
            {institutions.map(inst => (
              <option key={inst.id} value={inst.id}>{inst.name}</option>
            ))}
          </select>
        </div>

        {/* Class */}
        <div>
          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          >
            <option value="all">All Classes</option>
            {allClasses.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Specialty */}
        <div>
          <select
            value={specialtyFilter}
            onChange={e => setSpecialtyFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          >
            <option value="all">All Specialties</option>
            {SPECIALTIES.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-teal-light border border-teal/20 rounded-lg p-3 px-5 flex items-center justify-between gap-4 animate-slide-down">
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-dark">
            <CheckCircle className="w-4 h-4 text-teal" />
            <span>{selectedIds.length} patient(s) selected</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkApprove}
              className="bg-teal text-white text-xs font-semibold px-3 py-1.5 rounded hover:bg-teal-dark shadow transition-all-200"
            >
              Approve Selected
            </button>
            <button
              onClick={handleBulkZIP}
              className="bg-white border border-teal/30 text-teal text-xs font-semibold px-3 py-1.5 rounded hover:bg-teal-light transition-all-200"
            >
              Download Reports ZIP
            </button>
            <button
              onClick={handleBulkZIP}
              className="bg-white border border-borderstrong text-textdark text-xs font-semibold px-3 py-1.5 rounded hover:bg-gray-50 transition-all-200"
            >
              Share PDF Docs
            </button>
            <button
              onClick={handleBulkDelete}
              className="bg-red-50 border border-red-200 text-danger text-xs font-semibold px-3 py-1.5 rounded hover:bg-red-100 transition-all-200"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Main Table Card */}
      <div className="bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-borderdefault text-xs font-semibold text-textmuted uppercase tracking-wider">
                <th className="px-6 py-4 w-4">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredPatients.length && filteredPatients.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
                  />
                </th>
                <th className="px-6 py-4"># ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Age/Gender</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4">Institution</th>
                <th className="px-6 py-4">Enrolled On</th>
                <th className="px-6 py-4 text-center">Specialty Desks</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderdefault text-sm text-textdark">
              {filteredPatients.map((p, idx) => {
                const isSelected = selectedIds.includes(p.id);
                const instName = institutions.find(i => i.id === p.institutionId)?.name || 'Unknown';
                return (
                  <tr key={p.id} className={`hover:bg-gray-50 ${isSelected ? 'bg-teal-light/10' : ''}`}>
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={e => handleSelectRow(p.id, e.target.checked)}
                        className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
                      />
                    </td>
                    <td className="px-6 py-4 text-xs font-mono font-bold text-navy">{p.id}</td>
                    <td className="px-6 py-4 font-semibold">{p.name}</td>
                    <td className="px-6 py-4 text-xs">{p.age} / {p.gender}</td>
                    <td className="px-6 py-4 text-xs font-medium text-textmuted">{p.class || 'Walk-in'}</td>
                    <td className="px-6 py-4 text-xs">{instName}</td>
                    <td className="px-6 py-4 text-xs text-textmuted">{p.enrolledOn}</td>
                    
                    {/* Specialties status circles */}
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                        {(p.assignedSpecialties || []).length === 0 ? (
                          <span className="text-[10px] text-textmuted italic">Unassigned</span>
                        ) : (
                          (p.assignedSpecialties || []).map(specId => {
                            const spec = SPECIALTIES.find(s => s.id === specId);
                            const isDone = (p.specialtiesDone || []).includes(specId);
                            const docId = p.assignedDoctors?.[specId];
                            const doc = doctors.find(d => d.id === docId);
                            const docName = doc ? doc.name.replace('Dr. ', '') : 'Unassigned';
                            return (
                              <span
                                key={specId}
                                title={`${spec?.label} checkup by Dr. ${doc ? doc.name : 'Unassigned'} is ${isDone ? 'Completed' : 'Pending'}`}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border cursor-help transition-all duration-200"
                                style={{
                                  color: spec?.color || '#475569',
                                  backgroundColor: isDone ? (spec?.color ? spec.color + '10' : '#f1f5f9') : '#f8fafc',
                                  borderColor: isDone ? (spec?.color ? spec.color + '30' : '#cbd5e1') : '#e2e8f0'
                                }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: isDone ? (spec?.color || '#000') : '#cbd5e1' }}
                                />
                                <span>{spec?.label || specId} ({docName})</span>
                                <span className="text-[9px] font-normal">{isDone ? '✓' : '⏰'}</span>
                              </span>
                            );
                          })
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        p.status === 'done' 
                          ? 'bg-green-100 text-success' 
                          : p.status === 'in-progress'
                          ? 'bg-blue-100 text-info'
                          : 'bg-amber-100 text-warning'
                      }`}>
                        {p.status.replace('-', ' ')}
                      </span>
                    </td>

                    {/* Actions Menu */}
                    <td className="px-6 py-4 text-center relative">
                      <button
                        onClick={() => setActiveMenuId(activeMenuId === p.id ? null : p.id)}
                        className="p-1.5 rounded hover:bg-gray-100 inline-block text-textmuted"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenuId === p.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                          <div className="absolute right-6 top-12 w-44 bg-white rounded-md shadow-lg border border-borderdefault z-20 py-1 text-left">
                            
                            {p.status === 'pending' && (
                              <button
                                onClick={() => handleOpenAssign(p)}
                                className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2"
                              >
                                Approve & Assign
                              </button>
                            )}

                            {p.status === 'in-progress' && (
                              <>
                                <button
                                  onClick={() => handleOpenReports(p)}
                                  className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2"
                                >
                                  View Reports
                                </button>
                                <button
                                  onClick={() => handleOpenAssign(p)}
                                  className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2"
                                >
                                  Edit Assignment
                                </button>
                              </>
                            )}

                            {p.status === 'done' && (
                              <>
                                <button
                                  onClick={() => handleOpenReports(p)}
                                  className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2"
                                >
                                  View Reports
                                </button>
                                <button
                                  onClick={() => handlePrintAllPDFs(p)}
                                  className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2"
                                >
                                  Download PDFs
                                </button>
                              </>
                            )}

                            <button
                              onClick={() => {
                                setEditForm({
                                  id: p.id,
                                  name: p.name,
                                  age: p.age,
                                  gender: p.gender,
                                  contact: p.contact || '',
                                  institutionId: p.institutionId,
                                  class: p.class || '',
                                  parentName: p.parentName || '',
                                  sessionId: p.sessionId
                                });
                                setActiveEditPatient(p);
                                setActiveMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-xs font-semibold text-textdark hover:bg-gray-50 flex items-center gap-2 border-t border-borderdefault"
                            >
                              Edit Profile
                            </button>
                            
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to remove ${p.name}?`)) {
                                  removePatient(p.id);
                                }
                                setActiveMenuId(null);
                              }}
                              className="w-full px-4 py-2 text-xs font-semibold text-danger hover:bg-red-50 flex items-center gap-2"
                            >
                              Remove Patient
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-xs text-textmuted italic">
                    No patients matched the criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QUICK ADD PATIENT MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Add Camp Patient
            </h3>
            <form onSubmit={e => handleAddPatientSubmit(e, false)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={addForm.name}
                    onChange={e => setAddForm({ ...addForm, name: e.target.value })}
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
                    value={addForm.age}
                    onChange={e => setAddForm({ ...addForm, age: e.target.value })}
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
                    value={addForm.gender}
                    onChange={e => setAddForm({ ...addForm, gender: e.target.value })}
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
                    value={addForm.contact}
                    onChange={e => setAddForm({ ...addForm, contact: e.target.value })}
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
                    value={addForm.institutionId}
                    onChange={e => setAddForm({ ...addForm, institutionId: e.target.value })}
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
                    value={addForm.class}
                    onChange={e => setAddForm({ ...addForm, class: e.target.value })}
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
                    value={addForm.parentName}
                    onChange={e => setAddForm({ ...addForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Assign Session
                  </label>
                  <select
                    value={addForm.sessionId}
                    onChange={e => setAddForm({ ...addForm, sessionId: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  >
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-borderdefault">
                <button
                  type="button"
                  onClick={() => handleAddPatientSubmit(null, true)}
                  className="bg-navy text-white text-xs font-semibold px-4 py-2 rounded hover:bg-navy-dark shadow"
                >
                  Add & Approve Now
                </button>
                <div className="flex gap-2">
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
                    Add & Approve Later
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PATIENT PROFILE MODAL */}
      {activeEditPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setActiveEditPatient(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Edit Patient Profile
            </h3>
            <form onSubmit={handleEditPatientSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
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
                    value={editForm.age}
                    onChange={e => setEditForm({ ...editForm, age: e.target.value })}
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
                    value={editForm.gender}
                    onChange={e => setEditForm({ ...editForm, gender: e.target.value })}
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
                    value={editForm.contact}
                    onChange={e => setEditForm({ ...editForm, contact: e.target.value })}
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
                    value={editForm.institutionId}
                    onChange={e => setEditForm({ ...editForm, institutionId: e.target.value })}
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
                    value={editForm.class}
                    onChange={e => setEditForm({ ...editForm, class: e.target.value })}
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
                    value={editForm.parentName}
                    onChange={e => setEditForm({ ...editForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Camp Session
                  </label>
                  <select
                    value={editForm.sessionId}
                    onChange={e => setEditForm({ ...editForm, sessionId: e.target.value })}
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
                  onClick={() => setActiveEditPatient(null)}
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

      {/* ASSIGN MODAL (RIGHT DRAWER) */}
      {activeAssignPatient && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div 
            className="fixed inset-0 bg-navy/45 backdrop-blur-sm" 
            onClick={() => setActiveAssignPatient(null)} 
          />
          <div className="relative w-full max-w-[480px] bg-white h-full shadow-2xl border-l border-borderdefault flex flex-col justify-between p-6 animate-slide-left z-10 overflow-y-auto">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-borderdefault pb-4">
                <div>
                  <span className="text-[10px] font-bold text-textmuted uppercase tracking-wider">Assign desks</span>
                  <h3 className="text-xl font-bold text-navy">{activeAssignPatient.name}</h3>
                  <p className="text-xs text-textmuted mt-0.5">
                    Age {activeAssignPatient.age} · {activeAssignPatient.class || 'Walk-in'} · {institutions.find(i => i.id === activeAssignPatient.institutionId)?.name}
                  </p>
                </div>
                <button
                  onClick={() => setActiveAssignPatient(null)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-textmuted"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Smart Assign utility */}
              <div className="bg-teal-light/50 border border-teal/20 rounded p-4 flex items-center justify-between">
                <div className="text-xs text-teal-dark font-medium max-w-[200px]">
                  Let the platform auto-balance doctor queues based on daily workload.
                </div>
                <SmartAssignButton
                  selectedSpecialties={assignedSpecs}
                  doctors={doctors}
                  onAssign={(smartAssignments) => {
                    setAssignedDocs(smartAssignments);
                    showToast('Doctors auto-assigned based on workload balance', 'success');
                  }}
                />
              </div>

              {/* Specialty selection checkboxes grid */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-textmuted uppercase tracking-wider block">
                  Select Checkup Desks
                </label>
                <div className="space-y-3">
                  {SPECIALTIES.map(spec => {
                    const isChecked = assignedSpecs.includes(spec.id);
                    const matchingActiveDocs = doctors.filter(d => d.specialty === spec.id && d.status === 'active');
                    
                    return (
                      <div 
                        key={spec.id} 
                        className={`p-4 rounded border transition-all duration-200 space-y-3 ${
                          isChecked 
                            ? 'bg-white border-teal/30 shadow-sm' 
                            : 'bg-pagebg/20 border-borderdefault hover:bg-white'
                        }`}
                        style={{ borderLeftWidth: isChecked ? '4px' : '1px', borderLeftColor: isChecked ? spec.color : undefined }}
                      >
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={e => {
                                let updatedSpecs;
                                if (e.target.checked) {
                                  updatedSpecs = [...assignedSpecs, spec.id];
                                  // Auto-fill default active doctor if not set
                                  if (matchingActiveDocs.length > 0 && !assignedDocs[spec.id]) {
                                    setAssignedDocs(prev => ({ ...prev, [spec.id]: matchingActiveDocs[0].id }));
                                  }
                                } else {
                                  updatedSpecs = assignedSpecs.filter(id => id !== spec.id);
                                  const updatedDocs = { ...assignedDocs };
                                  delete updatedDocs[spec.id];
                                  setAssignedDocs(updatedDocs);
                                }
                                setAssignedSpecs(updatedSpecs);
                              }}
                              className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
                            />
                            <span className="text-sm font-semibold text-textdark">{spec.label} Specialist</span>
                          </label>
                          <span 
                            className="w-3.5 h-3.5 rounded-full" 
                            style={{ backgroundColor: spec.color }}
                          />
                        </div>

                        {/* Doctor Dropdown */}
                        {isChecked && (
                          <div className="animate-fade-in space-y-1">
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider block">
                              Assigned Specialist
                            </label>
                            <select
                              value={assignedDocs[spec.id] || ''}
                              onChange={e => setAssignedDocs({ ...assignedDocs, [spec.id]: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-borderdefault rounded text-xs bg-white focus:outline-none focus:border-teal"
                            >
                              <option value="">Select doctor...</option>
                              {matchingActiveDocs.map(doc => (
                                <option key={doc.id} value={doc.id}>
                                  {doc.name} ({doc.casesToday} cases today)
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-borderdefault pt-4 flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => setActiveAssignPatient(null)}
                className="flex-1 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-sm font-semibold text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssignment}
                className="flex-1 py-2 bg-teal text-white rounded hover:bg-teal-dark text-sm font-semibold shadow text-center"
              >
                Confirm & Approve
              </button>
            </div>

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
                            onClick={() => handlePrintPDF(activeReportTab)}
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
                  onClick={() => handlePrintAllPDFs(activeReportPatient)}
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
