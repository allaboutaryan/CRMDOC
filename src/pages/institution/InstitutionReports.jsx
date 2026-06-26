import React from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { Award, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

const COLORS = ['#0D9488', '#7C3AED', '#2563EB', '#16A34A', '#DC2626', '#D97706', '#0891B2'];

export default function InstitutionReports() {
  const { patients, reports, currentUser, institutions } = useApp();

  // Find active institution
  const activeInstitution = institutions.find(i => i.id === currentUser?.institutionId) || institutions[0];

  // Filter patients belonging to this institution
  const instPatients = patients.filter(p => p.institutionId === activeInstitution.id);
  const instPatientIds = instPatients.map(p => p.id);

  // Filter reports belonging to these patients
  const instReports = reports.filter(r => instPatientIds.includes(r.patientId));

  // 1. Specialty Coverage Chart (Pie Chart)
  // Value = count of checkups completed in this specialty
  const specialtyCoverageData = SPECIALTIES.map(spec => {
    const count = instReports.filter(r => r.specialty === spec.id).length;
    return {
      name: spec.label,
      value: count
    };
  }).filter(d => d.value > 0);

  // 2. Class-wise outcomes (Grouped Bar Chart)
  const classOutcomesData = (activeInstitution.classes || []).map(className => {
    const classPts = instPatients.filter(p => p.class === className);
    const classPtIds = classPts.map(p => p.id);
    const classReports = instReports.filter(r => classPtIds.includes(r.patientId));

    const referralCount = classReports.filter(r => !!r.formData.referral).length;
    const completedCount = classPts.filter(p => p.status === 'done').length;
    const healthyCount = Math.max(0, completedCount - referralCount);
    const attentionCount = classPts.filter(p => p.status === 'in-progress').length;

    return {
      name: className,
      Healthy: healthyCount,
      'Needs Attention': attentionCount,
      Referral: referralCount
    };
  }).filter(d => d.Healthy > 0 || d['Needs Attention'] > 0 || d.Referral > 0);

  // 3. Top 5 Diagnoses
  const diagnosisCounts = {};
  instReports.forEach(r => {
    const diag = r.formData.diagnosis;
    if (diag) {
      diagnosisCounts[diag] = (diagnosisCounts[diag] || 0) + 1;
    }
  });

  const topDiagnoses = Object.entries(diagnosisCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 4. Referral tracking list
  const referralTrackingList = [];
  instReports.forEach(r => {
    if (r.formData.referral) {
      const student = instPatients.find(p => p.id === r.patientId);
      const spec = SPECIALTIES.find(s => s.id === r.specialty);
      if (student) {
        referralTrackingList.push({
          id: r.id,
          studentName: student.name,
          class: student.class || 'Walk-in',
          specialty: spec ? spec.label : 'General',
          specialtyColor: spec ? spec.color : '#0D9488',
          specialtyBg: spec ? spec.bgColor : '#F0FDFA',
          referralDetail: r.formData.referral,
          date: r.date
        });
      }
    }
  });

  // Basic KPI numbers
  const totalStudents = instPatients.length;
  const totalChecked = instPatients.filter(p => p.status === 'done').length;
  const totalReferrals = referralTrackingList.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">Health Summary Reports</h1>
        <p className="text-xs text-textmuted">Access clinical insights, specialty coverage charts, and health statistics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-navy">{totalStudents}</p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Total Enrolled</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 rounded-full text-green-600">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-success">
              {totalChecked} / {totalStudents} ({totalStudents > 0 ? Math.round((totalChecked / totalStudents) * 100) : 0}%)
            </p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Checkups Completed</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 rounded-full text-danger">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-danger">{totalReferrals}</p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Referrals Recommended</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Coverage Pie Chart */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Camp Specialty Coverage Distribution
          </h3>
          <div className="h-72 grid sm:grid-cols-5 items-center">
            {specialtyCoverageData.length === 0 ? (
              <div className="col-span-full text-center text-xs text-textmuted py-16">
                No checkup reports recorded.
              </div>
            ) : (
              <>
                <div className="sm:col-span-3 h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={specialtyCoverageData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {specialtyCoverageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Donut Legend */}
                <div className="sm:col-span-2 space-y-2 max-h-64 overflow-y-auto pr-1">
                  {specialtyCoverageData.map((d, idx) => (
                    <div key={d.name} className="flex items-center gap-2 text-xs">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="text-textdark truncate font-medium flex-1">{d.name}</span>
                      <span className="text-textmuted font-semibold">({d.value})</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Class Outcomes Grouped Bar Chart */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Diagnostic Outcomes by Class
          </h3>
          <div className="h-72">
            {classOutcomesData.length === 0 ? (
              <div className="text-center text-xs text-textmuted py-16">
                No active class data logged.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classOutcomesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Healthy" fill="#16A34A" name="Healthy" />
                  <Bar dataKey="Needs Attention" fill="#2563EB" name="Needs Attention" />
                  <Bar dataKey="Referral" fill="#DC2626" name="Needs Referral" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Top Diagnoses & Referral Tracking List */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Top Diagnoses Table (1 col) */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 lg:col-span-1">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Top Diagnoses Count
          </h3>
          <div className="space-y-3">
            {topDiagnoses.map((diag, idx) => (
              <div key={diag.name} className="flex justify-between items-center text-xs p-2 bg-pagebg/40 border border-borderdefault rounded">
                <span className="font-semibold text-textdark">{idx + 1}. {diag.name}</span>
                <span className="bg-teal text-white font-bold px-2 py-0.5 rounded-full">{diag.count}</span>
              </div>
            ))}
            {topDiagnoses.length === 0 && (
              <p className="text-xs text-textmuted italic py-6 text-center">No diagnoses recorded yet.</p>
            )}
          </div>
        </div>

        {/* Referral Tracking List (2 cols) */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Flagged Referrals Tracker
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-borderdefault font-semibold text-textmuted uppercase tracking-wider">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Specialty Desk</th>
                  <th className="px-4 py-3">Referral Reason</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderdefault text-textdark font-medium">
                {referralTrackingList.map(row => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-bold text-navy">{row.studentName}</td>
                    <td className="px-4 py-3 text-textmuted">{row.class}</td>
                    <td className="px-4 py-3">
                      <span 
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded capitalize"
                        style={{ color: row.specialtyColor, backgroundColor: row.specialtyBg }}
                      >
                        {row.specialty}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-danger max-w-[180px] truncate" title={row.referralDetail}>
                      {row.referralDetail}
                    </td>
                    <td className="px-4 py-3 text-textmuted">{row.date}</td>
                  </tr>
                ))}
                {referralTrackingList.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-xs text-textmuted italic">
                      No student referrals recommended at this time.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
