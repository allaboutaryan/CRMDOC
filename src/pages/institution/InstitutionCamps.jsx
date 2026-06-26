import React from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import { Calendar, MapPin, Users, Stethoscope, Download } from 'lucide-react';

export default function InstitutionCamps() {
  const { sessions, institutions, doctors, currentUser, showToast } = useApp();

  // Find active institution
  const activeInstitution = institutions.find(i => i.id === currentUser?.institutionId) || institutions[0];

  // Filter sessions for this institution
  const instSessions = sessions.filter(s => s.institutionId === activeInstitution.id);

  // Group by status
  const upcomingCamps = instSessions.filter(s => s.status === 'upcoming' || s.status === 'active');
  const pastCamps = instSessions.filter(s => s.status === 'completed');

  const handleEnrollStudents = (camp) => {
    showToast(`Redirecting class enrollments to ${camp.name}...`, 'info');
    setTimeout(() => {
      showToast('Students enrollment list updated.', 'success');
    }, 1200);
  };

  const handleDownloadSummary = (camp) => {
    showToast(`Generating health camp audit summary for ${camp.name}...`, 'info');
    setTimeout(() => {
      showToast('Camp summary downloaded successfully.', 'success');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">Health Camps & Sessions</h1>
        <p className="text-xs text-textmuted">Track scheduled specialty checkup dates and access past camp logs.</p>
      </div>

      {/* Upcoming Camps Section */}
      <div className="space-y-4">
        <h3 className="font-bold text-navy text-sm uppercase tracking-wider block">Upcoming Health Camps</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingCamps.map(camp => (
            <div key={camp.id} className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-light text-teal">
                    {camp.type} Camp
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    camp.status === 'active' ? 'bg-green-100 text-success' : 'bg-amber-100 text-warning'
                  }`}>
                    {camp.status}
                  </span>
                </div>

                <h4 className="font-bold text-navy text-lg">{camp.name}</h4>
                
                <div className="grid grid-cols-2 gap-2 text-xs text-textmuted">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal" />
                    <span>{new Date(camp.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-teal" />
                    <span>{camp.patientsEnrolled} Enrolled</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <MapPin className="w-4 h-4 text-teal" />
                    <span className="truncate">{camp.location}</span>
                  </div>
                </div>

                {/* Specialties list */}
                <div className="pt-2 border-t border-borderdefault">
                  <p className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-2">Desks Setup</p>
                  <div className="flex flex-wrap gap-1">
                    {camp.specialties.map(specId => {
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
              </div>

              <button
                onClick={() => handleEnrollStudents(camp)}
                className="w-full bg-teal text-white text-xs font-semibold py-2 rounded hover:bg-teal-dark shadow-sm flex items-center justify-center gap-1.5 transition-all duration-200 mt-2"
              >
                Enroll Students List
              </button>
            </div>
          ))}
          {upcomingCamps.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white border border-borderdefault rounded-lg text-xs text-textmuted italic">
              No upcoming health camps scheduled at this time.
            </div>
          )}
        </div>
      </div>

      {/* Past Camps Section */}
      <div className="space-y-4 pt-4">
        <h3 className="font-bold text-navy text-sm uppercase tracking-wider block">Past Camp Audits</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pastCamps.map(camp => (
            <div key={camp.id} className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                    {camp.type} Camp
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                    Completed
                  </span>
                </div>

                <h4 className="font-bold text-navy text-lg">{camp.name}</h4>
                
                <div className="grid grid-cols-2 gap-2 text-xs text-textmuted">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-teal" />
                    <span>{new Date(camp.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-teal" />
                    <span>{camp.patientsEnrolled} Patients Checked</span>
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2">
                    <MapPin className="w-4 h-4 text-teal" />
                    <span className="truncate">{camp.location}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleDownloadSummary(camp)}
                className="w-full bg-white border border-borderstrong text-textdark text-xs font-semibold py-2 rounded hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-all duration-200 mt-2"
              >
                <Download className="w-3.5 h-3.5 text-textmuted" /> Download Camp Summary PDF
              </button>
            </div>
          ))}
          {pastCamps.length === 0 && (
            <div className="col-span-full text-center py-12 bg-white border border-borderdefault rounded-lg text-xs text-textmuted italic">
              No historical camp reports found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
