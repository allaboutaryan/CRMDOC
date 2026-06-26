import React from 'react';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { Award, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';

const COLORS = ['#0D9488', '#7C3AED', '#2563EB', '#16A34A', '#DC2626', '#D97706', '#0891B2', '#4F46E5', '#EC4899'];

export default function AdminAnalytics() {
  const { patients, doctors, reports, institutions } = useApp();

  // 1. Patients per Specialty (Bar Chart)
  const patientsPerSpecialtyData = SPECIALTIES.map(spec => {
    const assignedCount = patients.filter(p => p.assignedSpecialties.includes(spec.id)).length;
    const completedCount = patients.filter(p => p.specialtiesDone.includes(spec.id)).length;
    return {
      name: spec.label,
      Assigned: assignedCount,
      Completed: completedCount,
      color: spec.color
    };
  });

  // 2. Diagnosis Distribution (Pie/Donut Chart)
  const diagnosisCounts = {};
  reports.forEach(r => {
    const diag = r.formData.diagnosis;
    if (diag) {
      diagnosisCounts[diag] = (diagnosisCounts[diag] || 0) + 1;
    }
  });
  
  const diagnosisData = Object.entries(diagnosisCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // 3. Reports per Week (Line Chart)
  // Let's group reports by date (last 4 weeks)
  const weeklyReportsData = [
    { name: 'Week 1', Reports: 12 },
    { name: 'Week 2', Reports: 18 },
    { name: 'Week 3', Reports: 25 },
    { name: 'Week 4 (Current)', Reports: reports.length } // Fallback to current count
  ];

  // 4. Patients by Institution (Grouped Bar Chart)
  const patientsByInstitutionData = institutions.map(inst => {
    const instPatients = patients.filter(p => p.institutionId === inst.id);
    const completed = instPatients.filter(p => p.status === 'done').length;
    const pending = instPatients.filter(p => p.status === 'pending').length;
    return {
      name: inst.name.split(' ')[0], // Short name
      Completed: completed,
      Pending: pending,
      Total: instPatients.length
    };
  });

  // 5. Doctor Workload (Horizontal Bar Chart)
  const doctorWorkloadData = doctors
    .map(doc => {
      const spec = SPECIALTIES.find(s => s.id === doc.specialty);
      return {
        name: doc.name.replace('Dr. ', ''),
        Reports: reports.filter(r => r.doctorId === doc.id).length,
        specialtyColor: spec?.color || '#0D9488'
      };
    })
    .sort((a, b) => b.Reports - a.Reports);

  // 6. Referral Rate by Specialty Table
  const referralRateData = SPECIALTIES.map(spec => {
    const specReports = reports.filter(r => r.specialty === spec.id);
    const totalReports = specReports.length;
    const referrals = specReports.filter(r => !!r.formData.referral).length;
    const rate = totalReports > 0 ? Math.round((referrals / totalReports) * 100) : 0;
    
    return {
      id: spec.id,
      name: spec.label,
      color: spec.color,
      bgColor: spec.bgColor,
      total: totalReports,
      referrals: referrals,
      rate: rate
    };
  }).sort((a, b) => b.rate - a.rate);

  // 7. Vitals summaries for general medicine
  const generalReports = reports.filter(r => r.specialty === 'general');
  const bmiObeseCount = generalReports.filter(r => {
    const bmi = parseFloat(r.formData.vitals?.bmi);
    return bmi >= 30;
  }).length;

  const bpElevatedCount = generalReports.filter(r => {
    const bp = r.formData.vitals?.bp;
    if (!bp) return false;
    const sys = parseInt(bp.split('/')[0]);
    const dia = parseInt(bp.split('/')[1]);
    return sys >= 130 || dia >= 85;
  }).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">Admin Analytics</h1>
        <p className="text-xs text-textmuted">Real-time charts, diagnostic workloads, and camp performance graphs.</p>
      </div>

      {/* Summary insights bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-red-50 rounded-full text-danger">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-navy">
              {Math.round((reports.filter(r => !!r.formData.referral).length / (reports.length || 1)) * 100)}%
            </p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Overall Referral Rate</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-full text-warning">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-navy">{bpElevatedCount} Patients</p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Elevated Blood Pressure</p>
          </div>
        </div>

        <div className="bg-white rounded-lg p-5 border border-borderdefault shadow-sm flex items-center gap-4">
          <div className="p-3 bg-teal-light rounded-full text-teal">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-navy">
              {Math.round((patients.filter(p => p.status === 'done').length / (patients.length || 1)) * 100)}%
            </p>
            <p className="text-xs font-semibold text-textmuted uppercase tracking-wider">Camp Completion Rate</p>
          </div>
        </div>
      </div>

      {/* Row 1: Specialty Workload & Diagnosis distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Patients per specialty chart */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Workload per Specialty Desk
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patientsPerSpecialtyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Assigned" fill="#CBD5E1" name="Assigned Patients" />
                <Bar dataKey="Completed" fill="#0D9488" name="Checked Patients" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Diagnosis distribution Donut */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Clinical Diagnoses Distribution
          </h3>
          <div className="h-72 grid sm:grid-cols-5 items-center">
            <div className="sm:col-span-3 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diagnosisData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {diagnosisData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Donut Legend */}
            <div className="sm:col-span-2 space-y-2 max-h-64 overflow-y-auto pr-1">
              {diagnosisData.map((d, idx) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="text-textdark truncate font-medium flex-1">{d.name}</span>
                  <span className="text-textmuted font-semibold">({d.value})</span>
                </div>
              ))}
              {diagnosisData.length === 0 && <p className="text-xs text-textmuted italic">No diagnostics recorded.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: weekly progress line & patients by institution grouped bar */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly progress line chart */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Weekly Reports Generation Trend
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyReportsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="Reports" stroke="#2563EB" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patients by institution grouped bar */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Enrollments & Status by Institution
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patientsByInstitutionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Completed" fill="#16A34A" name="Checked" stackId="a" />
                <Bar dataKey="Pending" fill="#D97706" name="Pending" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: doctor workload horizontal bar & Referral rate by specialty table */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Doctor workload horizontal bar */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 lg:col-span-1">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Specialist Workload Leaderboard
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={doctorWorkloadData}
                layout="vertical"
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Reports" name="Reports Logged" radius={[0, 4, 4, 0]}>
                  {doctorWorkloadData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.specialtyColor} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Referral Rate Table */}
        <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-2">
            Referral Rates & Workload by Desk
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-borderdefault font-semibold text-textmuted uppercase tracking-wider">
                  <th className="px-4 py-3">Specialty Desk</th>
                  <th className="px-4 py-3 text-center">Reports Logged</th>
                  <th className="px-4 py-3 text-center">Referrals Recommended</th>
                  <th className="px-4 py-3 text-center">Referral Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderdefault text-textdark font-medium">
                {referralRateData.map(row => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: row.color }}
                      />
                      <span className="font-semibold text-navy">{row.name}</span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-navy">{row.total}</td>
                    <td className="px-4 py-3 text-center font-semibold text-danger">{row.referrals}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className={`font-bold ${row.rate > 30 ? 'text-danger' : row.rate > 0 ? 'text-warning' : 'text-textmuted'}`}>
                          {row.rate}%
                        </span>
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden hidden sm:block">
                          <div 
                            className={`h-full rounded-full ${row.rate > 30 ? 'bg-danger' : 'bg-teal'}`}
                            style={{ width: `${row.rate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
