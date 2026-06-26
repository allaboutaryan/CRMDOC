import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import ReportDisplay, { triggerPrintReport } from '../../components/ReportDisplay';
import {
  ClipboardList,
  MapPin,
  Play,
  ArrowRight,
  Eye,
  FileText,
  Clock,
  X,
  Stethoscope,
  Smile,
  Ear,
  Eye as EyeIcon,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye: EyeIcon, Stethoscope, Droplets, ScanFace, Bone };

export default function DoctorQueue() {
  const {
    currentUser,
    doctors,
    patients,
    sessions,
    reports,
    draftReports,
    institutions
  } = useApp();

  const navigate = useNavigate();
  const [activeViewReport, setActiveViewReport] = useState(null);

  // Find active doctor
  const activeDoctor = doctors.find(d => d.id === currentUser?.doctorId) || {
    id: 'd1', name: 'Dr. Priya Sharma', specialty: 'dental', dept: 'Dental'
  };

  const specialtyConfig = SPECIALTIES.find(s => s.id === activeDoctor.specialty) || SPECIALTIES[0];
  const SpecIcon = ICON_MAP[specialtyConfig.icon] || Stethoscope;

  // Find active camp session
  const activeSession = sessions.find(s => s.status === 'active') || sessions[2];

  // Filter patients in queue assigned to this doctor
  const queuePatients = patients.filter(p => p.assignedDoctors && p.assignedDoctors[activeDoctor.specialty] === activeDoctor.id);

  // Calculate stats
  const totalInQueue = queuePatients.length;
  const donePatients = queuePatients.filter(p => p.specialtiesDone && p.specialtiesDone.includes(activeDoctor.specialty));
  const doneCount = donePatients.length;
  const waitingCount = totalInQueue - doneCount;

  const getPatientQueueStatus = (patient) => {
    const isDone = patient.specialtiesDone && patient.specialtiesDone.includes(activeDoctor.specialty);
    if (isDone) return 'done';
    
    // Check if draft exists
    const draftKey = `${patient.id}_${activeDoctor.specialty}`;
    const hasDraft = draftReports[draftKey] !== undefined;
    if (hasDraft) return 'draft';
    
    return 'waiting';
  };

  return (
    <div className="space-y-6">
      {/* Good Morning / Doctor Header Card */}
      <div 
        className="bg-white rounded-lg border border-borderdefault overflow-hidden shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between p-6 gap-4"
        style={{ borderTopWidth: '4px', borderTopColor: specialtyConfig.color }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-navy">Good day, {activeDoctor.name} 👋</h2>
            <span 
              className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1"
              style={{ color: specialtyConfig.color, backgroundColor: specialtyConfig.bgColor }}
            >
              <SpecIcon className="w-3 h-3" /> {specialtyConfig.label} Desk
            </span>
          </div>
          <p className="text-xs text-textmuted">
            You have <strong className="text-navy">{waitingCount} patient(s) waiting</strong> in your queue out of {totalInQueue} today.
          </p>
        </div>

        {/* Active Session details */}
        {activeSession && (
          <div className="bg-pagebg/50 border border-borderdefault rounded-lg p-3 text-xs flex items-center gap-3 max-w-sm w-full">
            <div 
              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
              style={{ backgroundColor: specialtyConfig.color }}
            >
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-textdark truncate">{activeSession.name}</p>
              <p className="text-textmuted truncate">{activeSession.location}</p>
            </div>
          </div>
        )}
      </div>

      {/* Patients Queue List */}
      <div className="space-y-4">
        <h3 className="font-bold text-navy text-sm uppercase tracking-wider block">Today's Patient Queue</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {queuePatients.map(p => {
            const status = getPatientQueueStatus(p);
            const instName = institutions.find(i => i.id === p.institutionId)?.name || 'Walk-in';
            const initials = p.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
            
            return (
              <div 
                key={p.id}
                className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-all duration-200"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow"
                      style={{ backgroundColor: specialtyConfig.color + '20', color: specialtyConfig.color }}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-textdark truncate">{p.name}</h4>
                      <p className="text-[11px] text-textmuted">
                        Age {p.age} · {p.gender} · {p.class || 'Walk-in'}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    status === 'done'
                      ? 'bg-green-50 text-success border border-green-200'
                      : status === 'draft'
                      ? 'bg-blue-50 text-info border border-blue-200'
                      : 'bg-amber-50 text-warning border border-amber-200'
                  }`}>
                    {status === 'draft' ? 'draft' : status}
                  </span>
                </div>

                {/* Institution detail */}
                <div className="text-xs text-textmuted border-t border-borderdefault pt-3 space-y-1">
                  <p><strong>Institution:</strong> {instName}</p>
                  <p><strong>ID:</strong> <span className="font-mono">{p.id}</span></p>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-borderdefault">
                  {status === 'waiting' && (
                    <button
                      onClick={() => navigate(`/doctor/checkup/${p.id}/${activeDoctor.specialty}`)}
                      className="w-full bg-teal text-white text-xs font-semibold py-2 rounded hover:bg-teal-dark shadow-sm flex items-center justify-center gap-1.5 transition-all-200"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" /> Start Checkup
                    </button>
                  )}

                  {status === 'draft' && (
                    <button
                      onClick={() => navigate(`/doctor/checkup/${p.id}/${activeDoctor.specialty}`)}
                      className="w-full bg-blue-600 text-white text-xs font-semibold py-2 rounded hover:bg-blue-700 shadow-sm flex items-center justify-center gap-1.5 transition-all-200"
                    >
                      <Clock className="w-3.5 h-3.5" /> Continue Checkup
                    </button>
                  )}

                  {status === 'done' && (
                    <button
                      onClick={() => {
                        const r = reports.find(rep => rep.patientId === p.id && rep.specialty === activeDoctor.specialty);
                        if (r) {
                          setActiveViewReport(r);
                        } else {
                          showToast('Report details not found', 'danger');
                        }
                      }}
                      className="w-full border border-borderstrong text-textdark text-xs font-semibold py-2 rounded hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-all-200"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Report
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {queuePatients.length === 0 && (
            <div className="col-span-full text-center py-16 bg-white border border-borderdefault rounded-lg">
              <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-textdark">No patients in queue</p>
              <p className="text-xs text-textmuted mt-1">Please ask the Admin to assign patients to your desk.</p>
            </div>
          )}
        </div>
      </div>

      {/* VIEW REPORT MODAL */}
      {activeViewReport && (() => {
        const patientObj = patients.find(p => p.id === activeViewReport.patientId);
        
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
                doctorName={activeDoctor.name}
                date={activeViewReport.date}
                patientName={patientObj ? patientObj.name : 'Unknown'}
                patientAge={patientObj?.age}
                patientGender={patientObj?.gender}
                patientClass={patientObj?.class}
                institutionName={institutions.find(i => i.id === patientObj?.institutionId)?.name || 'Walk-in'}
              />

              <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-borderdefault">
                <button
                  onClick={() => {
                    const instName = institutions.find(i => i.id === patientObj?.institutionId)?.name || 'Walk-in';
                    triggerPrintReport({
                      specialty: activeViewReport.specialty,
                      formData: activeViewReport.formData,
                      doctorName: activeDoctor.name,
                      date: activeViewReport.date,
                      patientName: patientObj ? patientObj.name : 'Unknown',
                      patientAge: patientObj?.age,
                      patientGender: patientObj?.gender,
                      patientClass: patientObj?.class,
                      institutionName: instName
                    });
                  }}
                  className="bg-teal text-white text-xs font-semibold px-4 py-2 rounded hover:bg-teal-dark shadow flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Download PDF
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
