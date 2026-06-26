import React from 'react';
import { SPECIALTIES } from '../data/specialties';
import { Check, AlertTriangle, Printer, Calendar, Stethoscope, User } from 'lucide-react';

export const triggerPrintReport = ({
  specialty,
  formData,
  doctorName,
  date,
  patientName,
  patientAge,
  patientGender,
  patientClass,
  institutionName
}) => {
  const spec = SPECIALTIES.find(s => s.id === specialty) || SPECIALTIES[3];

  const printWindow = window.open('', '_blank', 'width=850,height=1100');
  if (!printWindow) {
    alert("Please allow popups to print reports.");
    return;
  }

  const vitalsHTML = formData.vitals ? `
    <div class="section-title">Vitals & Measurements</div>
    <div class="vitals-grid">
      <div class="vital-card">
        <div class="vital-label">Blood Pressure</div>
        <div class="vital-val">${formData.vitals.bp || '—'}</div>
      </div>
      <div class="vital-card">
        <div class="vital-label">Pulse Rate</div>
        <div class="vital-val">${formData.vitals.pulse ? formData.vitals.pulse + ' bpm' : '—'}</div>
      </div>
      <div class="vital-card">
        <div class="vital-label">Temp (°F)</div>
        <div class="vital-val">${formData.vitals.temp ? formData.vitals.temp + ' °F' : '—'}</div>
      </div>
      <div class="vital-card">
        <div class="vital-label">Height</div>
        <div class="vital-val">${formData.vitals.height ? formData.vitals.height + ' cm' : '—'}</div>
      </div>
      <div class="vital-card">
        <div class="vital-label">Weight</div>
        <div class="vital-val">${formData.vitals.weight ? formData.vitals.weight + ' kg' : '—'}</div>
      </div>
      <div class="vital-card">
        <div class="vital-label">BMI Score</div>
        <div class="vital-val">${formData.vitals.bmi || '—'}</div>
      </div>
    </div>
  ` : '';

  const teethHTML = formData.toothChart && formData.toothChart.length > 0 ? `
    <div class="section-title">Affected Teeth (Dental Grid)</div>
    <div class="value-text">
      ${formData.toothChart.map(t => `<span class="badge">Tooth ${t}</span>`).join(' ')}
    </div>
  ` : '';

  const prescriptionHTML = formData.prescription && formData.prescription.length > 0 ? `
    <div class="section-title">Rx (Prescribed Medications)</div>
    <table class="med-table">
      <thead>
        <tr>
          <th>Medicine</th>
          <th>Dosage</th>
          <th>Frequency</th>
          <th>Duration</th>
        </tr>
      </thead>
      <tbody>
        ${formData.prescription.map(item => `
          <tr>
            <td class="med-name">${item.medicine}</td>
            <td>${item.dosage || '—'}</td>
            <td>${item.frequency || '—'}</td>
            <td>${item.duration || '—'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '<div class="section-title">Rx (Prescribed Medications)</div><div class="value-text">No medications prescribed.</div>';

  const referralHTML = formData.referral ? `
    <div class="referral-box">
      <strong>⚠️ REFERRAL REQUIRED:</strong> ${formData.referral}
    </div>
  ` : '';

  // Handle generic fields that aren't vitals, toothChart, prescription, or referral
  const excludedFields = ['vitals', 'toothChart', 'prescription', 'referral'];
  const otherFieldsHTML = spec.fields
    .filter(field => !excludedFields.includes(field.id))
    .map(field => {
      const val = formData[field.id];
      if (val === undefined || val === null || val === '') return '';
      let displayVal = val;
      if (typeof val === 'boolean') displayVal = val ? 'Yes' : 'No';
      if (Array.isArray(val)) {
        if (val.length === 0) return '';
        displayVal = val.join(', ');
      }
      return `
        <div class="section-title">${field.label}</div>
        <div class="value-text">${displayVal}</div>
      `;
    }).join('');

  printWindow.document.write(`
    <html>
      <head>
        <title>Prescription Pad - ${patientName}</title>
        <style>
          @media print {
            body {
              padding: 0;
              margin: 0;
            }
            .prescription-pad {
              border: 4px double #0d9488 !important;
              box-shadow: none !important;
            }
          }
          body {
            font-family: 'Helvetica Neue', Arial, sans-serif;
            color: #1e293b;
            padding: 20px;
            background-color: #fff;
          }
          .prescription-pad {
            border: 4px double #0d9488;
            padding: 35px;
            min-height: 850px;
            position: relative;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            box-sizing: border-box;
          }
          .header-pad {
            display: flex;
            justify-content: space-between;
            border-bottom: 2px solid #0d9488;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .logo-area {
            font-weight: bold;
            font-size: 24px;
            color: #1e3a8b;
          }
          .logo-area span {
            color: #0d9488;
          }
          .camp-info {
            text-align: right;
            font-size: 11px;
            color: #475569;
            line-height: 1.4;
          }
          .patient-info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 25px;
            font-size: 13px;
          }
          .patient-info-table td {
            padding: 6px 10px;
            border: 1px solid #e2e8f0;
          }
          .patient-info-table td.label {
            font-weight: bold;
            color: #475569;
            width: 18%;
            background-color: #f8fafc;
          }
          .rx-symbol {
            font-size: 28px;
            font-family: Georgia, serif;
            color: #0d9488;
            font-weight: bold;
            margin-top: 15px;
            margin-bottom: 10px;
          }
          .section-title {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #475569;
            font-weight: bold;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 3px;
            margin-top: 18px;
            margin-bottom: 6px;
          }
          .value-text {
            font-size: 13px;
            line-height: 1.5;
            margin-bottom: 12px;
            color: #0f172a;
          }
          .badge {
            display: inline-block;
            padding: 2px 8px;
            background-color: #f0fdfa;
            color: #0d9488;
            border: 1px solid #ccfbf1;
            border-radius: 4px;
            font-size: 11px;
            font-weight: bold;
            margin-right: 4px;
          }
          .vitals-grid {
            display: grid;
            grid-template-cols: repeat(6, 1fr);
            gap: 10px;
            margin-bottom: 15px;
          }
          .vital-card {
            border: 1px solid #e2e8f0;
            padding: 6px;
            border-radius: 4px;
            background-color: #f8fafc;
            text-align: center;
          }
          .vital-label {
            font-size: 9px;
            text-transform: uppercase;
            color: #64748b;
            font-weight: bold;
          }
          .vital-val {
            font-size: 12px;
            font-weight: bold;
            color: #1e293b;
            margin-top: 2px;
          }
          .med-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 6px;
            margin-bottom: 15px;
          }
          .med-table th, .med-table td {
            border: 1px solid #e2e8f0;
            padding: 6px 10px;
            font-size: 12px;
          }
          .med-table th {
            background-color: #f8fafc;
            font-weight: bold;
            text-align: left;
            text-transform: uppercase;
            font-size: 9px;
            color: #64748b;
          }
          .med-name {
            font-weight: bold;
            color: #1e3a8b;
          }
          .referral-box {
            border: 1px solid #fecaca;
            background-color: #fef2f2;
            color: #991b1b;
            padding: 10px 15px;
            border-radius: 6px;
            margin-top: 15px;
            font-size: 12px;
            font-weight: 500;
          }
          .signature-area {
            margin-top: 60px;
            float: right;
            text-align: center;
            font-size: 11px;
          }
          .signature-line {
            width: 180px;
            border-bottom: 1px solid #94a3b8;
            margin-bottom: 4px;
          }
          .footer-note {
            clear: both;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
            padding-top: 40px;
          }
        </style>
      </head>
      <body>
        <div class="prescription-pad">
          <div class="header-pad">
            <div class="logo-area">Medi<span>Camp</span></div>
            <div class="camp-info">
              <strong>${spec.label} Specialist Report</strong><br>
              Date: ${date || '—'}<br>
              Doctor: ${doctorName || '—'}
            </div>
          </div>
          <table class="patient-info-table">
            <tr>
              <td class="label">Patient Name</td>
              <td><strong>${patientName || '—'}</strong></td>
              <td class="label">Age / Gender</td>
              <td>${patientAge || '—'} / ${patientGender || '—'}</td>
            </tr>
            <tr>
              <td class="label">Institution</td>
              <td>${institutionName || '—'}</td>
              <td class="label">Class / Ward</td>
              <td>${patientClass || '—'}</td>
            </tr>
          </table>
          <div class="rx-symbol">Rx</div>
          
          ${vitalsHTML}
          ${teethHTML}
          ${otherFieldsHTML}
          ${prescriptionHTML}
          ${referralHTML}
          
          <div class="signature-area">
            <div class="signature-line"></div>
            <strong>${doctorName || 'Camp Specialist'}</strong><br>
            Authorized Signature
          </div>
          
          <div class="footer-note">
            This is a digital medical passport report generated by MediCamp Universal Health Platform.
          </div>
        </div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

export default function ReportDisplay({
  specialty,
  formData,
  doctorName,
  date,
  patientName,
  patientAge,
  patientGender,
  patientClass,
  institutionName
}) {
  const spec = SPECIALTIES.find(s => s.id === specialty) || SPECIALTIES[3];

  const handlePrint = () => {
    triggerPrintReport({
      specialty,
      formData,
      doctorName,
      date,
      patientName,
      patientAge,
      patientGender,
      patientClass,
      institutionName
    });
  };

  const renderToothChart = (toothChart) => {
    if (!toothChart || toothChart.length === 0) return <p className="text-sm text-textmuted">None recorded</p>;
    return (
      <div className="flex flex-wrap gap-1.5 mt-1">
        {toothChart.map(t => (
          <span key={t} className="px-2 py-1 bg-teal-light text-teal border border-teal/10 rounded text-xs font-semibold">
            Tooth {t}
          </span>
        ))}
      </div>
    );
  };

  const renderVitals = (vitals) => {
    if (!vitals) return <p className="text-sm text-textmuted">No vitals recorded</p>;
    
    // Get BMI classification and color
    const getBmiDetails = (bmiVal) => {
      const val = parseFloat(bmiVal);
      if (isNaN(val)) return { text: '', colorClass: 'text-textdark bg-gray-100 border-gray-200' };
      if (val < 18.5) return { text: 'Underweight', colorClass: 'text-blue-700 bg-blue-50 border-blue-200' };
      if (val < 25.0) return { text: 'Normal weight', colorClass: 'text-green-700 bg-green-50 border-green-200' };
      if (val < 30.0) return { text: 'Overweight', colorClass: 'text-amber-700 bg-amber-50 border-amber-200' };
      return { text: 'Obese', colorClass: 'text-red-700 bg-red-50 border-red-200' };
    };
    
    const bmiDetails = getBmiDetails(vitals.bmi);

    return (
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 p-3 bg-gray-50 border border-borderdefault rounded">
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">Blood Pressure</p>
          <p className="text-sm font-semibold text-textdark">{vitals.bp || '—'}</p>
        </div>
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">Pulse Rate</p>
          <p className="text-sm font-semibold text-textdark">{vitals.pulse ? `${vitals.pulse} bpm` : '—'}</p>
        </div>
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">Temp (°F)</p>
          <p className="text-sm font-semibold text-textdark">{vitals.temp ? `${vitals.temp} °F` : '—'}</p>
        </div>
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">Height</p>
          <p className="text-sm font-semibold text-textdark">{vitals.height ? `${vitals.height} cm` : '—'}</p>
        </div>
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">Weight</p>
          <p className="text-sm font-semibold text-textdark">{vitals.weight ? `${vitals.weight} kg` : '—'}</p>
        </div>
        <div>
          <p className="text-[10px] text-textmuted uppercase tracking-wider">BMI Score</p>
          <div className="flex flex-col gap-0.5 mt-0.5">
            <span className="text-sm font-bold text-navy">{vitals.bmi || '—'}</span>
            {vitals.bmi && (
              <span className={`text-[8px] font-bold px-1 py-0.2 rounded border text-center ${bmiDetails.colorClass}`}>
                {bmiDetails.text}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderPrescription = (pres) => {
    if (!pres || pres.length === 0) return <p className="text-sm text-textmuted italic">No medications prescribed.</p>;
    return (
      <div className="overflow-x-auto border border-borderdefault rounded mt-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-borderdefault text-[10px] font-bold text-textmuted uppercase tracking-wider">
              <th className="px-4 py-2">Medicine</th>
              <th className="px-4 py-2">Dosage</th>
              <th className="px-4 py-2">Frequency</th>
              <th className="px-4 py-2">Duration</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borderdefault text-xs text-textdark">
            {pres.map((item, idx) => (
              <tr key={idx} className="hover:bg-gray-50/50">
                <td className="px-4 py-2 font-semibold text-navy">{item.medicine}</td>
                <td className="px-4 py-2">{item.dosage}</td>
                <td className="px-4 py-2">{item.frequency}</td>
                <td className="px-4 py-2">{item.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderField = (field, value) => {
    if (value === undefined || value === null) return null;

    // Format boolean values
    let displayVal = value;
    if (typeof value === 'boolean') {
      displayVal = value ? 'Yes' : 'No';
    }

    // Format array values
    if (Array.isArray(value)) {
      if (value.length === 0) return <p className="text-sm text-textmuted italic">None selected</p>;
      return (
        <div className="flex flex-wrap gap-1 mt-1">
          {value.map(val => (
            <span key={val} className="px-2 py-0.5 bg-gray-100 border border-borderdefault rounded text-xs text-textdark">
              {val}
            </span>
          ))}
        </div>
      );
    }

    switch (field.type) {
      case 'toothChart':
        return renderToothChart(value);
      case 'vitalsGroup':
        return renderVitals(value);
      case 'prescription':
        return renderPrescription(value);
      case 'referralToggle':
        return value ? (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-800 p-3 rounded mt-1">
            <AlertTriangle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-danger">Referral Needed</p>
              <p className="text-sm mt-0.5">{value}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-textmuted">No referral needed</p>
        );
      case 'textarea':
        return <p className="text-sm text-textdark whitespace-pre-line leading-relaxed">{displayVal}</p>;
      default:
        return <p className="text-sm font-medium text-textdark">{displayVal}</p>;
    }
  };

  return (
    <div className="bg-white rounded-lg border border-borderdefault p-6 space-y-6 shadow-sm">
      {/* Header banner */}
      <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-borderdefault">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span 
              className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider"
              style={{ color: spec.color, backgroundColor: spec.bgColor }}
            >
              {spec.label} Report
            </span>
            {formData.referral && (
              <span className="text-[10px] font-bold bg-red-100 text-danger px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Referral
              </span>
            )}
          </div>
          <h4 className="text-lg font-bold text-navy truncate">{patientName || 'Patient Name'}</h4>
        </div>
        <div className="flex items-start gap-3 text-xs text-textmuted sm:text-right">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 sm:justify-end">
              <Calendar className="w-3.5 h-3.5 text-teal" />
              <span>Date: {date || '—'}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:justify-end">
              <Stethoscope className="w-3.5 h-3.5 text-teal" />
              <span>Doctor: {doctorName || 'Assigned Specialist'}</span>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="p-2 border border-borderstrong hover:border-teal rounded-md text-textmuted hover:text-teal hover:bg-teal-light/20 transition-all duration-200 flex items-center justify-center shadow-sm"
            title="Print Clinical Prescription Pad"
          >
            <Printer className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Main Fields Grid */}
      <div className="space-y-4">
        {spec.fields.map(field => {
          const val = formData[field.id];
          if (val === undefined || val === null || val === '') return null;
          if (field.id === 'referral') {
            return (
              <div key={field.id} className="pt-2">
                {renderField(field, val)}
              </div>
            );
          }
          return (
            <div key={field.id} className="space-y-1">
              <label className="text-[11px] font-bold text-textmuted uppercase tracking-wider block">
                {field.label}
              </label>
              {renderField(field, val)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
