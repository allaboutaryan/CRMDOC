import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  Search,
  Download,
  Share2,
  Eye,
  X,
  FileText,
  AlertTriangle,
  ClipboardCheck,
  TrendingUp,
  Activity
} from 'lucide-react';

export default function AdminReports() {
  const {
    reports,
    patients,
    doctors,
    institutions,
    showToast
  } = useApp();

  const [activeViewReport, setActiveViewReport] = useState(null);

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [doctorFilter, setDoctorFilter] = useState('all');
  const [institutionFilter, setInstitutionFilter] = useState('all');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');
  const [referralOnly, setReferralOnly] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  // Today string
  const todayStr = new Date().toISOString().split('T')[0];

  // Filtering reports
  const filteredReports = reports.filter(r => {
    const patient = patients.find(p => p.id === r.patientId);
    const doctor = doctors.find(d => d.id === r.doctorId);
    
    const matchesSearch = !searchTerm || (
      patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient?.id.includes(searchTerm)
    );
    const matchesSpecialty = specialtyFilter === 'all' || r.specialty === specialtyFilter;
    const matchesDoctor = doctorFilter === 'all' || r.doctorId === doctorFilter;
    const matchesInst = institutionFilter === 'all' || patient?.institutionId === institutionFilter;
    const matchesDiagnosis = !diagnosisFilter || r.formData.diagnosis?.toLowerCase().includes(diagnosisFilter.toLowerCase());
    const matchesReferral = !referralOnly || !!r.formData.referral;
    const matchesDate = !dateFilter || r.date === dateFilter;

    return matchesSearch && matchesSpecialty && matchesDoctor && matchesInst && matchesDiagnosis && matchesReferral && matchesDate;
  });

  // Calculate stats based on filtered reports
  const totalCount = filteredReports.length;
  const referralCount = filteredReports.filter(r => !!r.formData.referral).length;
  const reportsToday = filteredReports.filter(r => r.date === todayStr).length;

  // Most common diagnosis
  const getMostCommonDiagnosis = () => {
    if (filteredReports.length === 0) return 'None';
    const counts = {};
    filteredReports.forEach(r => {
      const diag = r.formData.diagnosis;
      if (diag) {
        counts[diag] = (counts[diag] || 0) + 1;
      }
    });
    
    let maxDiag = 'None';
    let maxCount = 0;
    Object.entries(counts).forEach(([diag, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxDiag = diag;
      }
    });
    return maxDiag;
  };

  const commonDiagnosis = getMostCommonDiagnosis();

  // Print PDF Simulation
  const handlePrintPDF = (report) => {
    const pt = patients.find(p => p.id === report.patientId);
    if (!pt) return;
    const doctorObj = doctors.find(d => d.id === report.doctorId);
    const instName = institutions.find(i => i.id === pt.institutionId)?.name || 'Walk-in';
    
    triggerPrintReport({
      specialty: report.specialty,
      formData: report.formData,
      doctorName: doctorObj ? doctorObj.name : 'Unknown Doctor',
      date: report.date,
      patientName: pt.name,
      patientAge: pt.age,
      patientGender: pt.gender,
      patientClass: pt.class,
      institutionName: instName
    });
  };

  // Toggle Share Simulation
  const handleToggleShare = (report) => {
    showToast(`Report sharing updated for this patient record.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">Specialty Reports ({reports.length})</h1>
        <p className="text-xs text-textmuted">View, analyze, print, and share clinical camp checkup reports.</p>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 border border-borderdefault shadow-sm flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-full text-blue-600">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-navy">{totalCount}</p>
            <p className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Filtered Reports</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-borderdefault shadow-sm flex items-center gap-3">
          <div className="p-2 bg-red-50 rounded-full text-red-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-danger">{referralCount}</p>
            <p className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Referrals Flagged</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-borderdefault shadow-sm flex items-center gap-3">
          <div className="p-2 bg-purple-50 rounded-full text-purple-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-purple-700 truncate" title={commonDiagnosis}>{commonDiagnosis}</p>
            <p className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Top Diagnosis</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-borderdefault shadow-sm flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-full text-green-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-lg font-bold text-success">{reportsToday}</p>
            <p className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Reports Today</p>
          </div>
        </div>
      </div>

      {/* Filter controls */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* Search */}
        <div className="relative col-span-1 sm:col-span-2">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search patient..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          />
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

        {/* Doctor */}
        <div>
          <select
            value={doctorFilter}
            onChange={e => setDoctorFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          >
            <option value="all">All Doctors</option>
            {doctors.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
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

        {/* Diagnosis */}
        <div>
          <input
            type="text"
            placeholder="Diagnosis keyword..."
            value={diagnosisFilter}
            onChange={e => setDiagnosisFilter(e.target.value)}
            className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
          />
        </div>

        {/* Referral Toggle */}
        <div className="flex items-center gap-2 justify-center lg:justify-start">
          <input
            type="checkbox"
            id="referral-only-toggle"
            checked={referralOnly}
            onChange={e => setReferralOnly(e.target.checked)}
            className="w-4 h-4 text-teal border-borderdefault rounded focus:ring-teal bg-white"
          />
          <label htmlFor="referral-only-toggle" className="text-xs font-semibold text-textdark cursor-pointer">
            Referrals Only
          </label>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-lg border border-borderdefault shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-borderdefault text-xs font-semibold text-textmuted uppercase tracking-wider">
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Age/Gender</th>
                <th className="px-6 py-4">Institution</th>
                <th className="px-6 py-4">Specialty</th>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Diagnosis</th>
                <th className="px-6 py-4 text-center">Referral</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderdefault text-sm text-textdark">
              {filteredReports.map(report => {
                const patient = patients.find(p => p.id === report.patientId);
                const doctor = doctors.find(d => d.id === report.doctorId);
                const instName = institutions.find(i => i.id === patient?.institutionId)?.name || 'Walk-in';
                const spec = SPECIALTIES.find(s => s.id === report.specialty);

                return (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-navy">
                      {patient ? patient.name : 'Unknown Patient'}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {patient ? `${patient.age} / ${patient.gender}` : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs truncate max-w-[140px]" title={instName}>{instName}</td>
                    <td className="px-6 py-4">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded capitalize"
                        style={{ color: spec?.color, backgroundColor: spec?.bgColor }}
                      >
                        {spec?.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium">{doctor ? doctor.name : '—'}</td>
                    <td className="px-6 py-4 text-xs text-textmuted">{report.date}</td>
                    <td className="px-6 py-4 text-xs font-semibold max-w-[150px] truncate" title={report.formData.diagnosis}>
                      {report.formData.diagnosis}
                    </td>
                    
                    <td className="px-6 py-4 text-center">
                      {report.formData.referral ? (
                        <span className="inline-block p-1 bg-red-100 text-danger rounded-full" title={report.formData.referral}>
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-gray-300 text-xs">—</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => setActiveViewReport(report)}
                          className="p-1 rounded hover:bg-gray-100 text-textmuted hover:text-navy"
                          title="View Report details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintPDF(report)}
                          className="p-1 rounded hover:bg-gray-100 text-textmuted hover:text-teal"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggleShare(report)}
                          className={`p-1 rounded hover:bg-gray-100 ${
                            report.sharedWithPatient ? 'text-teal' : 'text-gray-400'
                          }`}
                          title={report.sharedWithPatient ? 'Shared' : 'Private'}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center text-xs text-textmuted italic">
                    No reports matched the filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW INDIVIDUAL REPORT MODAL */}
      {activeViewReport && (() => {
        const patientObj = patients.find(p => p.id === activeViewReport.patientId);
        const doctorObj = doctors.find(d => d.id === activeViewReport.doctorId);
        
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-navy/45 backdrop-blur-sm" onClick={() => setActiveViewReport(null)} />
            <div className="relative bg-white rounded-xl shadow-2xl border border-borderdefault max-w-xl w-full p-6 animate-scale-in max-h-[85vh] overflow-y-auto">
              <div className="absolute right-4 top-4">
                <button
                  onClick={() => setActiveViewReport(null)}
                  className="p-1.5 rounded hover:bg-gray-100 text-textmuted"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ReportDisplay
                specialty={activeViewReport.specialty}
                formData={activeViewReport.formData}
                doctorName={doctorObj ? doctorObj.name : 'Unknown Doctor'}
                date={activeViewReport.date}
                patientName={patientObj ? patientObj.name : 'Unknown'}
                patientAge={patientObj?.age}
                patientGender={patientObj?.gender}
                patientClass={patientObj?.class}
                institutionName={institutions.find(i => i.id === patientObj?.institutionId)?.name || 'Walk-in'}
              />

              <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-borderdefault">
                <button
                  onClick={() => handlePrintPDF(activeViewReport)}
                  className="bg-teal text-white text-xs font-semibold px-4 py-2 rounded hover:bg-teal-dark shadow flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <button
                  onClick={() => setActiveViewReport(null)}
                  className="px-4 py-2 border border-borderdefault text-textdark rounded hover:bg-gray-50 text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
