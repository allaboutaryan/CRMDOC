import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import { MEDICINE_SUGGESTIONS } from '../../data/medicines';
import ReportDisplay from '../../components/ReportDisplay';
import {
  ArrowLeft,
  Save,
  CheckSquare,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  AlertTriangle,
  MoveUp,
  MoveDown,
  Stethoscope,
  Smile,
  Ear,
  Eye,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = { Smile, Ear, Eye, Stethoscope, Droplets, ScanFace, Bone };

export default function CheckupForm() {
  const { patientId, specialty } = useParams();
  const navigate = useNavigate();
  
  const {
    patients,
    doctors,
    reports,
    currentUser,
    saveDraft,
    getDraft,
    submitReport,
    showToast
  } = useApp();

  // Find active patient and specialty
  const patient = patients.find(p => p.id === patientId);
  const spec = SPECIALTIES.find(s => s.id === specialty);
  const activeDoctor = doctors.find(d => d.id === currentUser?.doctorId) || { id: 'd1', name: 'Dr. Priya Sharma' };

  if (!patient || !spec) {
    return (
      <div className="text-center py-12">
        <p className="text-danger font-semibold">Invalid Patient ID or Specialty Desk.</p>
        <Link to="/doctor" className="text-teal hover:underline mt-2 inline-block">Back to Queue</Link>
      </div>
    );
  }

  const SpecIcon = ICON_MAP[spec.icon] || Stethoscope;

  // Prior visits checkups
  const priorVisits = reports.filter(r => r.patientId === patient.id);
  const [expandedVisitId, setExpandedVisitId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Typeahead state for prescription
  const [medQuery, setMedQuery] = useState({});
  const [showMedSuggestions, setShowMedSuggestions] = useState({});

  // Initialize form state (either from draft or defaults)
  useEffect(() => {
    const draft = getDraft(patient.id, spec.id);
    if (draft) {
      setFormData(draft);
    } else {
      // Setup initial defaults
      const defaults = {};
      spec.fields.forEach(f => {
        if (f.type === 'checkbox') {
          defaults[f.id] = [];
        } else if (f.type === 'toothChart') {
          defaults[f.id] = [];
        } else if (f.type === 'prescription') {
          defaults[f.id] = [];
        } else if (f.type === 'vitalsGroup') {
          defaults[f.id] = { bp: '', pulse: '', temp: '', weight: '', height: '', bmi: '' };
        } else if (f.type === 'toggle') {
          defaults[f.id] = false;
        } else if (f.type === 'referralToggle') {
          defaults[f.id] = ''; // Will hold text detail if referral is yes
        } else {
          defaults[f.id] = '';
        }
      });
      setFormData(defaults);
    }
  }, [patientId, specialty]);

  // Handle Input Changes
  const handleInputChange = (fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
    
    // Clear validation error when typing
    if (errors[fieldId]) {
      setErrors(prev => {
        const e = { ...prev };
        delete e[fieldId];
        return e;
      });
    }
  };

  // Vitals sub-field change
  const handleVitalsChange = (vitalId, value) => {
    const updatedVitals = {
      ...(formData.vitals || { bp: '', pulse: '', temp: '', weight: '', height: '', bmi: '' }),
      [vitalId]: value
    };

    // Auto-calculate BMI
    if (vitalId === 'weight' || vitalId === 'height') {
      const weight = parseFloat(vitalId === 'weight' ? value : updatedVitals.weight);
      const heightCm = parseFloat(vitalId === 'height' ? value : updatedVitals.height);
      
      if (weight > 0 && heightCm > 0) {
        const heightM = heightCm / 100;
        const bmi = (weight / (heightM * heightM)).toFixed(1);
        updatedVitals.bmi = bmi;
      } else {
        updatedVitals.bmi = '';
      }
    }

    handleInputChange('vitals', updatedVitals);
  };

  // Tooth toggle selection
  const handleToothToggle = (toothNum) => {
    const currentTeeth = formData.toothChart || [];
    let updatedTeeth;
    if (currentTeeth.includes(toothNum)) {
      updatedTeeth = currentTeeth.filter(t => t !== toothNum);
    } else {
      updatedTeeth = [...currentTeeth, toothNum].sort((a, b) => a - b);
    }
    handleInputChange('toothChart', updatedTeeth);
  };

  // Checklist pill toggle
  const handleChecklistToggle = (fieldId, optionVal) => {
    const currentList = formData[fieldId] || [];
    let updatedList;
    if (currentList.includes(optionVal)) {
      updatedList = currentList.filter(o => o !== optionVal);
    } else {
      updatedList = [...currentList, optionVal];
    }
    handleInputChange(fieldId, updatedList);
  };

  // Prescription: Add row
  const addPrescriptionRow = () => {
    const currentPres = formData.prescription || [];
    const updatedPres = [
      ...currentPres,
      { medicine: '', dosage: '', frequency: '', duration: '' }
    ];
    handleInputChange('prescription', updatedPres);
  };

  // Prescription: Remove row
  const removePrescriptionRow = (index) => {
    const currentPres = formData.prescription || [];
    const updatedPres = currentPres.filter((_, idx) => idx !== index);
    handleInputChange('prescription', updatedPres);
  };

  // Prescription: Edit cell
  const handlePrescriptionCellEdit = (index, cellId, val) => {
    const currentPres = formData.prescription || [];
    const updatedPres = currentPres.map((row, idx) => {
      if (idx === index) {
        return { ...row, [cellId]: val };
      }
      return row;
    });
    handleInputChange('prescription', updatedPres);
  };

  // Prescription: Reorder row
  const movePrescriptionRow = (index, direction) => {
    const currentPres = formData.prescription || [];
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === currentPres.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updatedPres = [...currentPres];
    const temp = updatedPres[index];
    updatedPres[index] = updatedPres[targetIndex];
    updatedPres[targetIndex] = temp;

    handleInputChange('prescription', updatedPres);
  };

  // Save Draft Click
  const handleSaveDraft = () => {
    saveDraft(patient.id, spec.id, formData);
  };

  // Submit Report Click
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate required fields
    spec.fields.forEach(f => {
      if (f.required) {
        const val = formData[f.id];
        if (f.type === 'checkbox' || f.type === 'toothChart') {
          if (!val || val.length === 0) {
            newErrors[f.id] = 'Please select at least one option';
          }
        } else {
          if (!val || val === '') {
            newErrors[f.id] = 'This field is required';
          }
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast('Please correct validation errors before submitting.', 'danger');
      
      // Scroll to first error
      const firstErrorId = Object.keys(newErrors)[0];
      const errEl = document.getElementById(`form-field-${firstErrorId}`);
      if (errEl) {
        errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);

    // Simulate database submit delay
    setTimeout(() => {
      submitReport({
        patientId: patient.id,
        doctorId: activeDoctor.id,
        specialty: spec.id,
        formData: formData
      });
      setIsSubmitting(false);
      navigate('/doctor');
    }, 800);
  };

  // BMI status styles helper
  const getBmiStatus = (bmi) => {
    const b = parseFloat(bmi);
    if (isNaN(b)) return null;
    if (b < 18.5) return { label: 'Underweight', text: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' };
    if (b <= 24.9) return { label: 'Normal Weight', text: 'text-green-600', bg: 'bg-green-50 border-green-200' };
    if (b <= 29.9) return { label: 'Overweight', text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' };
    return { label: 'Obese', text: 'text-red-600', bg: 'bg-red-50 border-red-200' };
  };

  const bmiStatus = formData.vitals?.bmi ? getBmiStatus(formData.vitals.bmi) : null;

  return (
    <div className="space-y-6">
      {/* Sticky top actions bar */}
      <div className="sticky top-16 z-20 bg-white border border-borderdefault rounded-lg p-4 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/doctor" className="p-1.5 rounded-full hover:bg-gray-100 text-textmuted">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              Checkup: {patient.name}
            </h2>
            <span 
              className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider inline-flex items-center gap-1 mt-0.5"
              style={{ color: spec.color, backgroundColor: spec.bgColor }}
            >
              <SpecIcon className="w-3 h-3" /> {spec.label} Desk
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="border border-borderstrong text-textdark text-xs font-semibold px-4 py-2 rounded-md hover:bg-gray-50 flex items-center gap-1.5 transition-all-200"
          >
            <Save className="w-4 h-4 text-textmuted" /> Save Draft
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-teal text-white text-xs font-semibold px-4 py-2 rounded-md hover:bg-teal-dark shadow-sm flex items-center gap-1.5 transition-all-200 disabled:opacity-75"
          >
            <FileCheck className="w-4 h-4" /> {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid lg:grid-cols-5 gap-6">
        
        {/* Left Form side (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Patient Info Card */}
          <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-textmuted uppercase tracking-wider border-b border-borderdefault pb-2">
              Patient Information
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-[10px] text-textmuted uppercase tracking-wider">Patient Name</p>
                <p className="font-bold text-textdark mt-0.5">{patient.name}</p>
              </div>
              <div>
                <p className="text-[10px] text-textmuted uppercase tracking-wider">Age / Gender</p>
                <p className="font-semibold text-textdark mt-0.5">{patient.age} Yrs / {patient.gender}</p>
              </div>
              <div>
                <p className="text-[10px] text-textmuted uppercase tracking-wider">Class / Ward</p>
                <p className="font-semibold text-textdark mt-0.5">{patient.class || 'Walk-in'}</p>
              </div>
              <div>
                <p className="text-[10px] text-textmuted uppercase tracking-wider">Contact</p>
                <p className="font-semibold text-textdark mt-0.5">{patient.contact || '—'}</p>
              </div>
            </div>
          </div>

          {/* Prior visits accordion */}
          {priorVisits.length > 0 && (
            <div className="bg-white rounded-lg border border-borderdefault p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-textmuted uppercase tracking-wider border-b border-borderdefault pb-2">
                Previous visits ({priorVisits.length})
              </h3>
              <div className="space-y-2">
                {priorVisits.map(visit => {
                  const isExpanded = expandedVisitId === visit.id;
                  const visitSpec = SPECIALTIES.find(s => s.id === visit.specialty);
                  return (
                    <div key={visit.id} className="border border-borderdefault rounded overflow-hidden">
                      <div
                        onClick={() => setExpandedVisitId(isExpanded ? null : visit.id)}
                        className="p-3 bg-gray-50 flex items-center justify-between cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-2">
                          <span 
                            className="text-[9px] font-bold px-2 py-0.5 rounded uppercase"
                            style={{ color: visitSpec?.color, backgroundColor: visitSpec?.bgColor }}
                          >
                            {visitSpec?.label}
                          </span>
                          <span className="text-xs text-textdark font-semibold">{visit.formData.diagnosis}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-textmuted font-medium">
                          <span>{visit.date}</span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="p-4 bg-white border-t border-borderdefault max-h-96 overflow-y-auto">
                          <ReportDisplay
                            specialty={visit.specialty}
                            formData={visit.formData}
                            doctorName="Assigned Doctor"
                            date={visit.date}
                            patientName={patient.name}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Form Desk */}
          <form className="bg-white rounded-lg border border-borderdefault p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-navy text-sm uppercase tracking-wider border-b border-borderdefault pb-3">
              Desk Examination Forms
            </h3>

            <div className="space-y-6">
              {spec.fields.map(field => {
                const hasError = errors[field.id];
                const value = formData[field.id];

                return (
                  <div key={field.id} id={`form-field-${field.id}`} className="space-y-2">
                    <label className="block text-xs font-semibold text-textdark uppercase tracking-wider">
                      {field.label} {field.required && <span className="text-danger">*</span>}
                    </label>

                    {/* TEXTAREA TYPE */}
                    {field.type === 'textarea' && (
                      <textarea
                        value={value || ''}
                        onChange={e => handleInputChange(field.id, e.target.value)}
                        placeholder={`Log ${field.label.toLowerCase()} details...`}
                        className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark resize-y min-h-[90px] ${
                          hasError ? 'border-danger' : 'border-borderdefault'
                        }`}
                      />
                    )}

                    {/* TEXT/NUMBER TYPE */}
                    {(field.type === 'text' || field.type === 'number') && (
                      <input
                        type={field.type}
                        value={value || ''}
                        onChange={e => handleInputChange(field.id, e.target.value)}
                        placeholder={field.placeholder || ''}
                        className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark ${
                          hasError ? 'border-danger' : 'border-borderdefault'
                        }`}
                      />
                    )}

                    {/* DATE TYPE */}
                    {field.type === 'date' && (
                      <input
                        type="date"
                        value={value || ''}
                        onChange={e => handleInputChange(field.id, e.target.value)}
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} // Min is tomorrow
                        className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark ${
                          hasError ? 'border-danger' : 'border-borderdefault'
                        }`}
                      />
                    )}

                    {/* SELECT TYPE */}
                    {field.type === 'select' && (
                      <select
                        value={value || ''}
                        onChange={e => handleInputChange(field.id, e.target.value)}
                        className={`w-full px-3 py-2 border rounded focus:outline-none focus:border-teal text-sm bg-white text-textdark ${
                          hasError ? 'border-danger' : 'border-borderdefault'
                        }`}
                      >
                        <option value="">Select option...</option>
                        {field.options.map(opt => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}

                    {/* TOGGLE TYPE */}
                    {field.type === 'toggle' && (
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleInputChange(field.id, !value)}
                          className={`w-10 h-5 rounded-full transition-all duration-200 relative border ${
                            value ? 'bg-teal border-teal' : 'bg-gray-300 border-gray-300'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 bg-white rounded-full absolute top-[2px] transition-all duration-200 ${
                            value ? 'left-[22px]' : 'left-[3px]'
                          }`} />
                        </button>
                        <span className="text-xs font-semibold text-textdark">{value ? 'Yes' : 'No'}</span>
                      </div>
                    )}

                    {/* CHECKBOX / PILLS GRID TYPE */}
                    {field.type === 'checkbox' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {field.options.map(opt => {
                          const isChecked = (value || []).includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleChecklistToggle(field.id, opt)}
                              style={{
                                borderColor: isChecked ? spec.color : '#E2E8F0',
                                backgroundColor: isChecked ? spec.bgColor : '#FFFFFF',
                                color: isChecked ? spec.color : '#1E293B'
                              }}
                              className="border rounded px-3 py-2 text-center text-xs font-semibold hover:shadow-sm transition-all duration-200"
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* REFERRAL TOGGLE (YES/NO + TEXT DETAILS) */}
                    {field.type === 'referralToggle' && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleInputChange(field.id, '')}
                            className={`flex-1 py-1.5 border rounded text-xs font-semibold uppercase tracking-wider text-center ${
                              value === ''
                                ? 'bg-white border-borderstrong text-textdark font-bold'
                                : 'bg-gray-50 border-borderdefault text-textmuted hover:bg-white'
                            }`}
                          >
                            No Referral Needed
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInputChange(field.id, 'Referral advice...')}
                            className={`flex-1 py-1.5 border rounded text-xs font-semibold uppercase tracking-wider text-center ${
                              value !== ''
                                ? 'bg-red-50 border-danger text-danger font-bold'
                                : 'bg-gray-50 border-borderdefault text-textmuted hover:bg-white'
                            }`}
                          >
                            Referral Recommended
                          </button>
                        </div>
                        {value !== '' && (
                          <textarea
                            value={value}
                            onChange={e => handleInputChange(field.id, e.target.value)}
                            placeholder="Enter advice and clinical reason for referral..."
                            className="w-full px-3 py-2 border border-danger rounded focus:outline-none text-sm bg-white text-textdark min-h-[70px]"
                          />
                        )}
                      </div>
                    )}

                    {/* VITALS GROUP TYPE */}
                    {field.type === 'vitalsGroup' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-1 block">BP (e.g. 120/80)</label>
                            <input
                              type="text"
                              value={value?.bp || ''}
                              onChange={e => handleVitalsChange('bp', e.target.value)}
                              placeholder="120/80"
                              className="w-full px-2 py-1.5 border border-borderdefault rounded text-xs text-textdark bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-1 block">Pulse (bpm)</label>
                            <input
                              type="number"
                              value={value?.pulse || ''}
                              onChange={e => handleVitalsChange('pulse', e.target.value)}
                              placeholder="72"
                              className="w-full px-2 py-1.5 border border-borderdefault rounded text-xs text-textdark bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-1 block">Temp (°F)</label>
                            <input
                              type="number"
                              step="0.1"
                              value={value?.temp || ''}
                              onChange={e => handleVitalsChange('temp', e.target.value)}
                              placeholder="98.6"
                              className="w-full px-2 py-1.5 border border-borderdefault rounded text-xs text-textdark bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-1 block">Height (cm)</label>
                            <input
                              type="number"
                              value={value?.height || ''}
                              onChange={e => handleVitalsChange('height', e.target.value)}
                              placeholder="150"
                              className="w-full px-2 py-1.5 border border-borderdefault rounded text-xs text-textdark bg-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-textmuted uppercase tracking-wider mb-1 block">Weight (kg)</label>
                            <input
                              type="number"
                              value={value?.weight || ''}
                              onChange={e => handleVitalsChange('weight', e.target.value)}
                              placeholder="45"
                              className="w-full px-2 py-1.5 border border-borderdefault rounded text-xs text-textdark bg-white"
                            />
                          </div>
                        </div>

                        {/* Calculated BMI */}
                        {value?.bmi && (
                          <div className={`p-3 border rounded-lg flex items-center justify-between text-xs ${bmiStatus?.bg} ${bmiStatus?.text}`}>
                            <div>
                              <span className="font-bold uppercase tracking-wider block text-[10px]">Calculated BMI Score</span>
                              <span className="text-lg font-bold">{value.bmi}</span>
                            </div>
                            <span className="font-bold uppercase tracking-wider">{bmiStatus?.label}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* TOOTH CHART (32 GRID) TYPE */}
                    {field.type === 'toothChart' && (
                      <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <span className="text-xs text-textmuted">
                            Click affected teeth to toggle details. Selected teeth will highlight.
                          </span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const molars = [18, 17, 16, 26, 27, 28, 36, 37, 38, 48, 47, 46];
                                const current = value || [];
                                const updated = [...new Set([...current, ...molars])].sort((a, b) => a - b);
                                handleInputChange(field.id, updated);
                              }}
                              className="bg-gray-50 hover:bg-teal-light hover:text-teal hover:border-teal/30 border border-borderdefault text-textdark text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded transition-all duration-200"
                            >
                              Select Molars
                            </button>
                            <button
                              type="button"
                              onClick={() => handleInputChange(field.id, [])}
                              className="bg-gray-50 hover:bg-red-50 hover:text-danger hover:border-red-200 border border-borderdefault text-textdark text-[10px] font-bold uppercase tracking-wider px-2.5 py-1.5 rounded transition-all duration-200"
                            >
                              Clear Selection
                            </button>
                          </div>
                        </div>
                        
                        {/* Upper row: 18->11, 21->28 */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Upper Jaw</span>
                          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
                            {[18,17,16,15,14,13,12,11, 21,22,23,24,25,26,27,28].map(t => {
                              const isSelected = (value || []).includes(t);
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => handleToothToggle(t)}
                                  style={{
                                    backgroundColor: isSelected ? spec.color : '#FFFFFF',
                                    color: isSelected ? '#FFFFFF' : '#1E293B',
                                    borderColor: isSelected ? 'transparent' : '#E2E8F0'
                                  }}
                                  className="border rounded py-1.5 text-center text-xs font-semibold select-none hover:shadow-inner"
                                >
                                  {t}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Lower row: 48->41, 31->38 */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-textmuted uppercase tracking-wider">Lower Jaw</span>
                          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1">
                            {[48,47,46,45,44,43,42,41, 31,32,33,34,35,36,37,38].map(t => {
                              const isSelected = (value || []).includes(t);
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() => handleToothToggle(t)}
                                  style={{
                                    backgroundColor: isSelected ? spec.color : '#FFFFFF',
                                    color: isSelected ? '#FFFFFF' : '#1E293B',
                                    borderColor: isSelected ? 'transparent' : '#E2E8F0'
                                  }}
                                  className="border rounded py-1.5 text-center text-xs font-semibold select-none hover:shadow-inner"
                                >
                                  {t}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {value?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 p-2 bg-gray-50 border border-borderdefault rounded">
                            <span className="text-[10px] font-bold text-textmuted uppercase tracking-wider block w-full">Affected Teeth Selected:</span>
                            {value.map(t => (
                              <span key={t} className="text-xs bg-white text-navy border border-borderdefault font-semibold px-2 py-0.5 rounded">
                                Tooth {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* PRESCRIPTION TABLE TYPE */}
                    {field.type === 'prescription' && (
                      <div className="space-y-3">
                        <div className="overflow-x-auto border border-borderdefault rounded">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-gray-50 border-b border-borderdefault text-[10px] font-bold text-textmuted uppercase tracking-wider">
                                <th className="px-3 py-2 w-4"></th>
                                <th className="px-3 py-2 min-w-[150px]">Medicine Name</th>
                                <th className="px-3 py-2">Dosage</th>
                                <th className="px-3 py-2">Frequency</th>
                                <th className="px-3 py-2">Duration</th>
                                <th className="px-3 py-2 text-center w-8">x</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-borderdefault text-xs text-textdark bg-white">
                              {(value || []).map((row, idx) => {
                                const showSug = showMedSuggestions[idx];
                                const q = medQuery[idx] || '';

                                // Filter suggestions
                                const filteredSuggestions = MEDICINE_SUGGESTIONS.filter(
                                  m => m.toLowerCase().includes(q.toLowerCase()) && q !== ''
                                );

                                return (
                                  <tr key={idx} className="hover:bg-gray-50/50">
                                    {/* Reorder actions */}
                                    <td className="px-3 py-2">
                                      <div className="flex flex-col gap-0.5">
                                        <button 
                                          type="button" 
                                          onClick={() => movePrescriptionRow(idx, 'up')}
                                          disabled={idx === 0}
                                          className="p-0.5 rounded hover:bg-gray-200 text-textmuted disabled:opacity-30"
                                        >
                                          <ChevronUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button 
                                          type="button" 
                                          onClick={() => movePrescriptionRow(idx, 'down')}
                                          disabled={idx === (value || []).length - 1}
                                          className="p-0.5 rounded hover:bg-gray-200 text-textmuted disabled:opacity-30"
                                        >
                                          <ChevronDown className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>
                                    
                                    {/* Medicine input with typeahead dropdown */}
                                    <td className="px-3 py-2 relative">
                                      <input
                                        type="text"
                                        value={row.medicine}
                                        onChange={e => {
                                          handlePrescriptionCellEdit(idx, 'medicine', e.target.value);
                                          setMedQuery({ ...medQuery, [idx]: e.target.value });
                                          setShowMedSuggestions({ ...showMedSuggestions, [idx]: true });
                                        }}
                                        onFocus={() => {
                                          setMedQuery({ ...medQuery, [idx]: row.medicine });
                                          setShowMedSuggestions({ ...showMedSuggestions, [idx]: true });
                                        }}
                                        className="w-full border-b border-borderstrong focus:border-teal focus:outline-none p-1 bg-transparent text-xs text-textdark font-semibold"
                                        placeholder="e.g. Paracetamol 500mg"
                                      />
                                      {/* Autocomplete dropdown */}
                                      {showSug && filteredSuggestions.length > 0 && (
                                        <>
                                          <div className="fixed inset-0 z-30" onClick={() => setShowMedSuggestions({ ...showMedSuggestions, [idx]: false })} />
                                          <div className="absolute left-3 top-9 w-60 bg-white border border-borderdefault shadow-lg rounded z-40 max-h-40 overflow-y-auto py-1">
                                            {filteredSuggestions.map(s => (
                                              <div
                                                key={s}
                                                onClick={() => {
                                                  handlePrescriptionCellEdit(idx, 'medicine', s);
                                                  setShowMedSuggestions({ ...showMedSuggestions, [idx]: false });
                                                }}
                                                className="px-3 py-1.5 hover:bg-teal-light text-xs font-medium cursor-pointer text-textdark"
                                              >
                                                {s}
                                              </div>
                                            ))}
                                          </div>
                                        </>
                                      )}
                                    </td>

                                    {/* Dosage cell */}
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={row.dosage}
                                        onChange={e => handlePrescriptionCellEdit(idx, 'dosage', e.target.value)}
                                        className="w-full border-b border-borderstrong focus:border-teal focus:outline-none p-1 bg-transparent text-xs"
                                        placeholder="e.g. 1 tablet"
                                      />
                                    </td>

                                    {/* Frequency cell */}
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={row.frequency}
                                        onChange={e => handlePrescriptionCellEdit(idx, 'frequency', e.target.value)}
                                        className="w-full border-b border-borderstrong focus:border-teal focus:outline-none p-1 bg-transparent text-xs"
                                        placeholder="e.g. Twice daily"
                                      />
                                    </td>

                                    {/* Duration cell */}
                                    <td className="px-3 py-2">
                                      <input
                                        type="text"
                                        value={row.duration}
                                        onChange={e => handlePrescriptionCellEdit(idx, 'duration', e.target.value)}
                                        className="w-full border-b border-borderstrong focus:border-teal focus:outline-none p-1 bg-transparent text-xs"
                                        placeholder="e.g. 5 days"
                                      />
                                    </td>

                                    {/* Remove row */}
                                    <td className="px-3 py-2 text-center">
                                      <button
                                        type="button"
                                        onClick={() => removePrescriptionRow(idx)}
                                        className="p-1 rounded text-red-400 hover:text-danger hover:bg-red-50"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                              {(value || []).length === 0 && (
                                <tr>
                                  <td colSpan="6" className="px-3 py-4 text-center text-xs text-textmuted italic">
                                    No medicines prescribed yet. Click add row.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <button
                          type="button"
                          onClick={addPrescriptionRow}
                          className="bg-white border border-borderstrong text-textdark text-xs font-semibold px-3 py-1.5 rounded hover:bg-gray-50 flex items-center gap-1.5 transition-all-200"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Medicine Row
                        </button>
                      </div>
                    )}

                    {/* Inline Validation message */}
                    {hasError && (
                      <span className="text-[11px] font-semibold text-danger block mt-1">
                        {hasError}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </form>

        </div>

        {/* Right side live document preview (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="sticky top-[140px] z-10 space-y-3">
            <span className="text-xs font-bold text-textmuted uppercase tracking-wider block">Live Document Preview</span>
            <div className="border border-borderdefault rounded-lg shadow-sm bg-white overflow-hidden max-h-[75vh] overflow-y-auto">
              <ReportDisplay
                specialty={spec.id}
                formData={formData}
                doctorName={activeDoctor.name}
                date={new Date().toISOString().split('T')[0]}
                patientName={patient.name}
              />
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
