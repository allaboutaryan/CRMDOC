import React from 'react';
import { Sparkles } from 'lucide-react';

export default function SmartAssignButton({ selectedSpecialties, doctors, onAssign, className = "" }) {
  const handleSmartAssign = () => {
    const assignments = {};
    
    selectedSpecialties.forEach(specId => {
      // Find active doctors matching the specialty
      const matchingDocs = doctors.filter(
        d => d.specialty === specId && d.status === 'active'
      );
      
      if (matchingDocs.length > 0) {
        // Sort by casesToday ascending, then totalCases ascending
        const sorted = [...matchingDocs].sort((a, b) => {
          if (a.casesToday !== b.casesToday) {
            return a.casesToday - b.casesToday;
          }
          return a.totalCases - b.totalCases;
        });
        assignments[specId] = sorted[0].id;
      } else {
        const allMatchingDocs = doctors.filter(d => d.specialty === specId);
        if (allMatchingDocs.length > 0) {
          assignments[specId] = allMatchingDocs[0].id;
        } else {
          assignments[specId] = '';
        }
      }
    });

    onAssign(assignments);
  };

  const isDisabled = !selectedSpecialties || selectedSpecialties.length === 0;

  return (
    <button
      type="button"
      onClick={handleSmartAssign}
      disabled={isDisabled}
      className={`flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold text-teal border border-teal rounded bg-teal-light hover:bg-teal hover:text-white transition-all-200 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <Sparkles className="w-3.5 h-3.5" />
      Smart Assign
    </button>
  );
}
