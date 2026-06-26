import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import { Eye, X, Search, FileText, Download, Calendar } from 'lucide-react';

export default function DoctorReports() {
  const { reports, patients, currentUser, showToast, institutions } = useApp();
  const [activeViewReport, setActiveViewReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Find active doctor ID (using currentUser.doctorId)
  const doctorId = currentUser?.doctorId || 'd1';

  // Filter reports submitted by this doctor
  const doctorReports = reports.filter(r => r.doctorId === doctorId);

  // Apply filters
  const filteredReports = doctorReports.filter(r => {
    const patient = patients.find(p => p.id === r.patientId);
    const matchesSearch = !searchTerm || (
      patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient?.id.includes(searchTerm)
    );
    const matchesDate = !dateFilter || r.date === dateFilter;

    return matchesSearch && matchesDate;
  });

  const handlePrintPDF = (report) => {
    const pt = patients.find(p => p.id === report.patientId);
    if (!pt) return;
    const instName = institutions?.find(i => i.id === pt.institutionId)?.name || 'Walk-in';
    triggerPrintReport({
      specialty: report.specialty,
      formData: report.formData,
      doctorName: currentUser?.name || 'Camp Specialist',
      date: report.date,
      patientName: pt.name,
      patientAge: pt.age,
      patientGender: pt.gender,
      patientClass: pt.class,
      institutionName: instName
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">My Submitted Reports ({doctorReports.length})</h1>
        <p className="text-xs text-textmuted">Access and print historical reports for checkups you have completed.</p>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center flex-1 max-w-xl">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search patient by name or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
            />
          </div>
          {/* Date Picker */}
          <div className="w-44">
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
            />
          </div>
        </div>

        <div className="text-xs text-textmuted font-semibold">
          Showing {filteredReports.length} reports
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
                <th className="px-6 py-4">Desk Specialty</th>
                <th className="px-6 py-4">Submitted Date</th>
                <th className="px-6 py-4">Clinical Diagnosis</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderdefault text-sm text-textdark">
              {filteredReports.map(report => {
                const patient = patients.find(p => p.id === report.patientId);
                const spec = SPECIALTIES.find(s => s.id === report.specialty);

                return (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-navy">
                      {patient ? patient.name : 'Unknown Patient'}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {patient ? `${patient.age} / ${patient.gender}` : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded capitalize"
                        style={{ color: spec?.color, backgroundColor: spec?.bgColor }}
                      >
                        {spec?.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-textmuted">{report.date}</td>
                    <td className="px-6 py-4 text-xs font-semibold">{report.formData.diagnosis}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => setActiveViewReport(report)}
                          className="p-1 rounded hover:bg-gray-100 text-textmuted hover:text-navy"
                          title="View Details"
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
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-xs text-textmuted italic">
                    No reports submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW REPORT DETAILS MODAL */}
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
                institutionName={institutions?.find(i => i.id === patientObj?.institutionId)?.name || 'Walk-in'}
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
