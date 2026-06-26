import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  Heart,
  LogOut,
  Download,
  Share2,
  CheckCircle,
  Clock,
  ArrowDown,
  Stethoscope,
  Smile,
  Ear,
  Eye,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye, Stethoscope, Droplets, ScanFace, Bone };

export default function PatientPortal() {
  const { currentUser, patients, reports, doctors, institutions, logout, showToast } = useApp();
  const navigate = useNavigate();

  // Find active patient (linked to parent)
  const [activePatientId, setActivePatientId] = useState(currentUser?.patientId || 'p1');
  const patient = patients.find(p => p.id === activePatientId) || patients[0];

  // Find all family members linked by parent name and contact info
  const familyMembers = patients.filter(
    p => p.contact === patient.contact && p.contact && p.parentName === patient.parentName
  );

  // Find institution name
  const instName = institutions.find(i => i.id === patient.institutionId)?.name || 'Walk-in';

  // Filter reports for this patient
  const patientReports = reports.filter(r => r.patientId === patient.id && r.sharedWithPatient);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDownloadPDF = (report) => {
    const doctorObj = doctors.find(d => d.id === report.doctorId);
    triggerPrintReport({
      specialty: report.specialty,
      formData: report.formData,
      doctorName: doctorObj ? doctorObj.name : 'Camp Specialist',
      date: report.date,
      patientName: patient.name,
      patientAge: patient.age,
      patientGender: patient.gender,
      patientClass: patient.class,
      institutionName: instName
    });
  };

  const handleShareReport = () => {
    showToast('Report link copied to clipboard.', 'success');
  };

  // Get first letters of patient name for avatar
  const initials = patient.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="bg-pagebg min-h-screen text-textdark flex flex-col font-sans">
      {/* Top Navbar */}
      <nav className="h-16 bg-white border-b border-borderdefault shadow-sm px-6 md:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-teal fill-teal animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-navy">MediCamp</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-textdark">Hello, {patient.parentName || 'Parent'}</p>
            <p className="text-[10px] text-textmuted font-medium uppercase tracking-wider">Patient Family</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 border border-borderstrong text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-all-200"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-5xl w-full mx-auto p-6 space-y-6 flex-1">
        
        {/* Patient Identity Card */}
        <div className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm flex flex-col sm:flex-row items-center sm:justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <div className="w-16 h-16 rounded-full bg-teal text-white flex items-center justify-center text-xl font-bold shadow-inner">
              {initials}
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-navy leading-tight">{patient.name}</h2>
              <p className="text-xs text-textmuted font-semibold">
                Age {patient.age} · Gender {patient.gender} · Class {patient.class || 'Walk-in'}
              </p>
              <p className="text-xs text-textmuted">{instName}</p>
            </div>
          </div>

          <div className="text-center sm:text-right space-y-2 flex flex-col items-center sm:items-end">
            <span className="text-[10px] bg-teal-light text-teal border border-teal/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              Patient Portal
            </span>
            <p className="text-xs font-mono font-bold text-navy mt-1">ID: {patient.id}</p>
            
            {familyMembers.length > 1 && (
              <div className="pt-1">
                <select
                  value={activePatientId}
                  onChange={e => {
                    setActivePatientId(e.target.value);
                    showToast(`Switched profile to ${patients.find(pt => pt.id === e.target.value)?.name}`);
                  }}
                  className="px-2.5 py-1 border border-borderstrong rounded bg-white text-xs font-semibold focus:outline-none focus:border-teal text-navy shadow-sm transition-all duration-200"
                >
                  {familyMembers.map(member => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.class || 'Walk-in'})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Health Passport Card */}
        <div className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Camp Health Passport
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(patient.assignedSpecialties || []).map(specId => {
              const spec = SPECIALTIES.find(s => s.id === specId) || SPECIALTIES[3];
              const isDone = (patient.specialtiesDone || []).includes(specId);
              const SpecIcon = ICON_MAP[spec.icon] || Stethoscope;
              
              const reportObj = patientReports.find(r => r.specialty === specId);

              return (
                <div
                  key={specId}
                  style={{ borderColor: isDone ? spec.color + '30' : '#E2E8F0' }}
                  className={`border rounded-lg p-5 flex flex-col justify-between space-y-4 transition-all duration-200 ${
                    isDone 
                      ? 'bg-white shadow-sm' 
                      : 'bg-gray-50/50 border-dashed hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: spec.color }}
                    >
                      <SpecIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-textdark text-sm capitalize">{spec.label} Desk</h4>
                      <p className="text-[10px] text-textmuted font-semibold uppercase tracking-wider">Checkup Desk</p>
                    </div>
                  </div>

                  <div>
                    {isDone && reportObj ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-1.5 text-xs text-green-700 font-semibold bg-green-50 px-2 py-0.5 rounded border border-green-200 inline-block">
                          <CheckCircle className="w-3.5 h-3.5 text-success" /> Checked on {reportObj.date}
                        </div>
                        <a 
                          href={`#report-passport-${specId}`}
                          className="text-xs font-bold text-teal hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                        >
                          View diagnostic sheet <ArrowDown className="w-3 h-3 animate-bounce" />
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block">
                          <Clock className="w-3.5 h-3.5 text-warning" /> Awaiting checkup
                        </div>
                        <p className="text-[10px] text-textmuted leading-relaxed">
                          Assigned for evaluation at next health camp visit.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {(patient.assignedSpecialties || []).length === 0 && (
              <div className="col-span-full text-center py-8 text-xs text-textmuted italic">
                No checkup desks assigned by Admin yet.
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Reports Sheet (Stacked cards) */}
        {patientReports.length > 0 && (
          <div className="space-y-6">
            <h3 className="font-bold text-navy text-sm uppercase tracking-wider block">Completed Diagnostic Sheets</h3>
            
            <div className="space-y-6">
              {patientReports.map(report => {
                const spec = SPECIALTIES.find(s => s.id === report.specialty) || SPECIALTIES[3];
                const doctorObj = doctors.find(d => d.id === report.doctorId);
                return (
                  <div 
                    key={report.id} 
                    id={`report-passport-${report.specialty}`}
                    className="relative group scroll-mt-20"
                  >
                    <ReportDisplay
                      specialty={report.specialty}
                      formData={report.formData}
                      doctorName={doctorObj ? doctorObj.name : 'Camp Specialist'}
                      date={report.date}
                      patientName={patient.name}
                      patientAge={patient.age}
                      patientGender={patient.gender}
                      patientClass={patient.class}
                      institutionName={instName}
                    />

                    {/* Quick Report actions */}
                    <div className="bg-gray-50 border-t border-borderdefault px-6 py-3 rounded-b-lg flex justify-between gap-3 -mt-2">
                      <button
                        onClick={() => handleDownloadPDF(report)}
                        className="text-xs font-semibold text-textdark hover:text-teal flex items-center gap-1.5 transition-all-200"
                      >
                        <Download className="w-4 h-4" /> Download PDF Report
                      </button>
                      <button
                        onClick={handleShareReport}
                        className="text-xs font-semibold text-textdark hover:text-teal flex items-center gap-1.5 transition-all-200"
                      >
                        <Share2 className="w-4 h-4" /> Share Clinical Sheet
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
