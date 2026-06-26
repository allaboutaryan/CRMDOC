import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  Plus,
  Upload,
  Download,
  Eye,
  X,
  FileText,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export default function InstitutionPatients() {
  const {
    patients,
    currentUser,
    institutions,
    reports,
    doctors,
    addPatient,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [activeViewPatient, setActiveViewPatient] = useState(null);
  const [activeReportTab, setActiveReportTab] = useState('');

  // Accordion state
  const [expandedClasses, setExpandedClasses] = useState({});

  // Form state
  const [enrollForm, setEnrollForm] = useState({
    name: '', age: '', gender: 'M', class: '8-A', parentName: '', contact: ''
  });

  // Find active institution
  const activeInstitution = institutions.find(i => i.id === currentUser?.institutionId) || institutions[0];

  // Filter patients belonging to this institution
  const institutionPatients = patients.filter(p => p.institutionId === activeInstitution.id);

  // Apply filters (Class tab and search term)
  const filteredPatients = institutionPatients.filter(p => {
    const matchesTab = activeTab === 'all' || p.class === activeTab;
    const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.includes(searchTerm);
    return matchesTab && matchesSearch;
  });

  // Toggle class accordion
  const toggleClassAccordion = (cls) => {
    setExpandedClasses(prev => ({
      ...prev,
      [cls]: !prev[cls]
    }));
  };

  // Enroll student submit
  const handleEnrollSubmit = (e) => {
    e.preventDefault();
    if (!enrollForm.name || !enrollForm.age) {
      showToast('Name and Age are required', 'danger');
      return;
    }

    addPatient({
      name: enrollForm.name,
      age: parseInt(enrollForm.age),
      gender: enrollForm.gender,
      class: enrollForm.class,
      parentName: enrollForm.parentName || null,
      contact: enrollForm.contact || '',
      institutionId: activeInstitution.id,
      sessionId: 's3' // Assign to active session
    });

    setEnrollForm({
      name: '', age: '', gender: 'M', class: '8-A', parentName: '', contact: ''
    });
    setShowEnrollModal(false);
  };

  // Simulated CSV upload
  const handleCSVUpload = () => {
    showToast('Simulating CSV upload process...', 'info');
    setTimeout(() => {
      // Add 2 mock students
      addPatient({
        name: 'Rohan Sharma', age: 12, gender: 'M', class: '7-A', parentName: 'Anoop Sharma', contact: '9876543233', institutionId: activeInstitution.id, sessionId: 's3'
      });
      addPatient({
        name: 'Kriti Sen', age: 13, gender: 'F', class: '8-A', parentName: 'Joy Sen', contact: '9876543234', institutionId: activeInstitution.id, sessionId: 's3'
      });
      showToast('CSV Upload successful: Added 2 students!', 'success');
    }, 1500);
  };

  // Download template
  const handleDownloadTemplate = () => {
    showToast('Downloading student_enrollment_template.csv...', 'info');
    setTimeout(() => {
      showToast('Template downloaded successfully.', 'success');
    }, 1000);
  };

  // ZIP all class reports
  const handleZipClassReports = (className) => {
    const classPts = institutionPatients.filter(p => p.class === className && p.specialtiesDone.length > 0);
    if (classPts.length === 0) {
      showToast(`No completed reports available for class ${className}`, 'warning');
      return;
    }
    showToast(`Bundling reports for Class ${className} into ZIP...`, 'info');
    setTimeout(() => {
      showToast(`ZIP package for Class ${className} downloaded successfully.`, 'success');
    }, 1500);
  };

  // ZIP all reports
  const handleZipAllReports = () => {
    const checkedCount = institutionPatients.filter(p => p.specialtiesDone.length > 0).length;
    if (checkedCount === 0) {
      showToast('No completed checkups found for download.', 'warning');
      return;
    }
    showToast(`Bundling all health reports for ${activeInstitution.name} into ZIP...`, 'info');
    setTimeout(() => {
      showToast('Health reports package downloaded successfully.', 'success');
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Quick Enroll Bar */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowEnrollModal(true)}
            className="bg-teal text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center gap-2 transition-all-200"
          >
            <Plus className="w-4 h-4" /> Enroll Student
          </button>
          <button
            onClick={handleCSVUpload}
            className="bg-white border border-borderstrong text-textdark text-sm font-semibold px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2 transition-all-200"
          >
            <Upload className="w-4 h-4 text-textmuted" /> Upload CSV
          </button>
          <button
            onClick={handleDownloadTemplate}
            className="bg-white border border-borderstrong text-textdark text-sm font-semibold px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-2 transition-all-200"
          >
            <Download className="w-4 h-4 text-textmuted" /> Download Report Template
          </button>
        </div>
        <div>
          <button
            onClick={handleZipAllReports}
            className="bg-navy text-white text-sm font-semibold px-4 py-2 rounded-md hover:bg-navy-dark shadow-sm flex items-center gap-2 transition-all-200"
          >
            <Download className="w-4 h-4" /> Download All reports (ZIP)
          </button>
        </div>
      </div>

      {/* Class tabs */}
      {activeInstitution.classes && activeInstitution.classes.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-borderdefault">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all-200 whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-navy text-white border-navy'
                : 'bg-white text-textdark border-borderdefault hover:bg-gray-50'
            }`}
          >
            All Classes
          </button>
          {activeInstitution.classes.map(cls => (
            <button
              key={cls}
              onClick={() => setActiveTab(cls)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all-200 ${
                activeTab === cls
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-textdark border-borderdefault hover:bg-gray-50'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      )}

      {/* Patients Table Card */}
      <div className="bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden">
        <div className="p-4 border-b border-borderdefault max-w-sm">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by student name or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-borderdefault text-xs font-semibold text-textmuted uppercase tracking-wider">
                <th className="px-6 py-4"># ID</th>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Age / Gender</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4 text-center">Specialties Progress</th>
                <th className="px-6 py-4">Checkup Status</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderdefault text-sm text-textdark">
              {filteredPatients.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-xs font-mono font-bold text-navy">{p.id}</td>
                  <td className="px-6 py-4 font-semibold">{p.name}</td>
                  <td className="px-6 py-4 text-xs">{p.age} / {p.gender}</td>
                  <td className="px-6 py-4 text-xs font-medium text-textmuted">{p.class || 'Walk-in'}</td>
                  
                  {/* progress circles */}
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-1">
                      {(p.assignedSpecialties || []).map(specId => {
                        const spec = SPECIALTIES.find(s => s.id === specId);
                        const isDone = (p.specialtiesDone || []).includes(specId);
                        return (
                          <span
                            key={specId}
                            title={`${spec?.label}: ${isDone ? 'Completed' : 'Pending'}`}
                            style={{
                              backgroundColor: isDone ? spec?.color : 'transparent',
                              borderColor: spec?.color,
                            }}
                            className={`w-3.5 h-3.5 rounded-full border-2 cursor-help`}
                          />
                        );
                      })}
                      {(p.assignedSpecialties || []).length === 0 && <span className="text-[10px] text-textmuted italic">Pending Appr.</span>}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      p.status === 'done' 
                        ? 'bg-green-100 text-success' 
                        : p.status === 'in-progress'
                        ? 'bg-blue-100 text-info'
                        : 'bg-amber-100 text-warning'
                    }`}>
                      {p.status.replace('-', ' ')}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-center">
                    {(p.specialtiesDone || []).length > 0 ? (
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => {
                            setActiveViewPatient(p);
                            setActiveReportTab(p.specialtiesDone[0]);
                          }}
                          className="text-xs font-semibold text-teal hover:underline flex items-center gap-1 justify-center"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Reports
                        </button>
                        <button
                          onClick={() => {
                            showToast(`Downloading reports for ${p.name}...`, 'info');
                            setTimeout(() => showToast('PDF downloaded successfully.', 'success'), 1200);
                          }}
                          className="p-1 rounded hover:bg-gray-100 text-textmuted hover:text-navy"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-textmuted italic">No reports</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredPatients.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-xs text-textmuted italic">
                    No students registered or found matching the criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Class summary section (collapsible accordions) */}
      {activeInstitution.classes && activeInstitution.classes.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider block">Class Progress Summaries</h3>
          
          <div className="space-y-3">
            {activeInstitution.classes.map(className => {
              const classStudents = institutionPatients.filter(p => p.class === className);
              const totalCount = classStudents.length;
              if (totalCount === 0) return null;

              const checkedCount = classStudents.filter(p => p.status === 'done').length;
              
              // Count referrals in class
              const studentIds = classStudents.map(p => p.id);
              const referralCount = reports.filter(
                r => studentIds.includes(r.patientId) && !!r.formData.referral
              ).length;

              const completionRate = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
              const isExpanded = expandedClasses[className];

              return (
                <div key={className} className="bg-white rounded-lg border border-borderdefault overflow-hidden shadow-sm">
                  {/* Accordion Toggle Header */}
                  <div
                    onClick={() => toggleClassAccordion(className)}
                    className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 cursor-pointer select-none bg-gray-50/50 hover:bg-gray-50"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-navy text-base">Class {className}</h4>
                        <span className="text-xs text-textmuted font-medium">
                          {totalCount} Student(s) · {checkedCount} Checked · {referralCount} Referral(s)
                        </span>
                      </div>
                      
                      {/* completion bar */}
                      <div className="flex items-center gap-2 max-w-sm">
                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-teal rounded-full transition-all duration-300"
                            style={{ width: `${completionRate}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-teal">{completionRate}%</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation(); // Stop accordion toggle
                          handleZipClassReports(className);
                        }}
                        className="bg-white border border-borderstrong text-textdark text-xs font-semibold px-3 py-1.5 rounded hover:bg-gray-50 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5 text-textmuted" /> Download Class ZIP
                      </button>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-textmuted" /> : <ChevronDown className="w-4 h-4 text-textmuted" />}
                    </div>
                  </div>

                  {/* Accordion Expand body */}
                  {isExpanded && (
                    <div className="p-4 border-t border-borderdefault bg-white">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-gray-50 border-b border-borderdefault text-textmuted font-semibold uppercase tracking-wider">
                              <th className="px-4 py-2">Student</th>
                              <th className="px-4 py-2">Gender</th>
                              <th className="px-4 py-2">Specialty checkups</th>
                              <th className="px-4 py-2">Status</th>
                              <th className="px-4 py-2 text-center">Referrals</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-borderdefault text-textdark">
                            {classStudents.map(student => {
                              const sReports = reports.filter(r => r.patientId === student.id);
                              const classReferrals = sReports.filter(r => !!r.formData.referral);
                              
                              return (
                                <tr key={student.id} className="hover:bg-gray-50/50">
                                  <td className="px-4 py-2.5 font-bold text-navy">{student.name}</td>
                                  <td className="px-4 py-2.5 capitalize">{student.gender === 'M' ? 'Boy' : 'Girl'}</td>
                                  <td className="px-4 py-2.5">
                                    <div className="flex gap-1">
                                      {student.assignedSpecialties.map(specId => {
                                        const spec = SPECIALTIES.find(s => s.id === specId);
                                        const isDone = student.specialtiesDone.includes(specId);
                                        return (
                                          <span
                                            key={specId}
                                            title={`${spec?.label}: ${isDone ? 'Completed' : 'Pending'}`}
                                            className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase"
                                            style={{
                                              color: isDone ? '#FFFFFF' : spec?.color,
                                              backgroundColor: isDone ? spec?.color : spec?.bgColor,
                                              border: isDone ? 'none' : `1px solid ${spec?.color}20`
                                            }}
                                          >
                                            {spec?.label.slice(0, 3)}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 capitalize">{student.status}</td>
                                  <td className="px-4 py-2.5 text-center">
                                    {classReferrals.length > 0 ? (
                                      <span className="bg-red-50 text-danger border border-red-200 px-1.5 py-0.5 rounded font-semibold">
                                        {classReferrals.map(r => r.specialty).join(', ')}
                                      </span>
                                    ) : (
                                      <span className="text-gray-300">—</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ENROLL STUDENT MODAL */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setShowEnrollModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-lg w-full p-6 animate-scale-in">
            <h3 className="text-xl font-bold text-navy border-b border-borderdefault pb-3 mb-4">
              Enroll Student
            </h3>
            <form onSubmit={handleEnrollSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Student Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollForm.name}
                    onChange={e => setEnrollForm({ ...enrollForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Age*
                  </label>
                  <input
                    type="number"
                    required
                    value={enrollForm.age}
                    onChange={e => setEnrollForm({ ...enrollForm, age: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Gender*
                  </label>
                  <select
                    value={enrollForm.gender}
                    onChange={e => setEnrollForm({ ...enrollForm, gender: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  >
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Class*
                  </label>
                  <select
                    value={enrollForm.class}
                    onChange={e => setEnrollForm({ ...enrollForm, class: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  >
                    {activeInstitution.classes.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Parent / Guardian Name
                  </label>
                  <input
                    type="text"
                    value={enrollForm.parentName}
                    onChange={e => setEnrollForm({ ...enrollForm, parentName: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={enrollForm.contact}
                    onChange={e => setEnrollForm({ ...enrollForm, contact: e.target.value })}
                    className="w-full px-3 py-2 border border-borderdefault rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-teal text-white px-4 py-2 rounded hover:bg-teal-dark text-xs font-semibold shadow"
                >
                  Enroll Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW REPORTS MODAL FOR INDIVIDUAL STUDENT */}
      {activeViewPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setActiveViewPatient(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-2xl w-full p-6 animate-scale-in max-h-[85vh] overflow-y-auto flex flex-col justify-between">
            
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-borderdefault pb-3">
                <div>
                  <span className="text-[10px] font-bold text-textmuted uppercase tracking-wider">Reports Folder</span>
                  <h3 className="text-xl font-bold text-navy">{activeViewPatient.name}</h3>
                  <p className="text-xs text-textmuted">Class {activeViewPatient.class} · Sunshine Public School</p>
                </div>
                <button
                  onClick={() => setActiveViewPatient(null)}
                  className="p-1 rounded hover:bg-gray-100 text-textmuted"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Specialty tabs */}
              <div className="flex flex-wrap gap-1.5 border-b border-borderdefault pb-3">
                {activeViewPatient.specialtiesDone.map(specId => {
                  const spec = SPECIALTIES.find(s => s.id === specId);
                  const isActive = activeReportTab === specId;
                  return (
                    <button
                      key={specId}
                      onClick={() => setActiveReportTab(specId)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all-200 ${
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

              {/* Tab Content */}
              {activeReportTab && (() => {
                const r = reports.find(
                  rep => rep.patientId === activeViewPatient.id && rep.specialty === activeReportTab
                );
                if (!r) return <p className="text-xs text-textmuted">Report not found</p>;
                
                const doctorObj = doctors.find(d => d.id === r.doctorId);
                return (
                  <div className="space-y-4">
                    <ReportDisplay
                      specialty={activeReportTab}
                      formData={r.formData}
                      doctorName={doctorObj ? doctorObj.name : 'Unknown Doctor'}
                      date={r.date}
                      patientName={activeViewPatient.name}
                      patientAge={activeViewPatient.age}
                      patientGender={activeViewPatient.gender}
                      patientClass={activeViewPatient.class}
                      institutionName={activeInstitution.name}
                    />
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-borderdefault mt-6">
               <button
                type="button"
                onClick={() => {
                  if (!activeReportTab) return;
                  const r = reports.find(
                    rep => rep.patientId === activeViewPatient.id && rep.specialty === activeReportTab
                  );
                  if (!r) return;
                  const doctorObj = doctors.find(d => d.id === r.doctorId);
                  triggerPrintReport({
                    specialty: activeReportTab,
                    formData: r.formData,
                    doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
                    date: r.date,
                    patientName: activeViewPatient.name,
                    patientAge: activeViewPatient.age,
                    patientGender: activeViewPatient.gender,
                    patientClass: activeViewPatient.class,
                    institutionName: activeInstitution.name
                  });
                }}
                className="bg-teal text-white text-xs font-semibold px-4 py-2 rounded hover:bg-teal-dark shadow flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download report (PDF)
              </button>
              <button
                onClick={() => setActiveViewPatient(null)}
                className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-xs font-semibold"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
