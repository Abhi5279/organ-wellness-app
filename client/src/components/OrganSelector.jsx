import React from 'react';
import { Heart, Wind, Brain, Flame, Droplets, Activity, CheckCircle2 } from 'lucide-react';

// Color mapping matching Clinical Vitality Design Spec:
// Cardiovascular: #EF4444 (Pulse Red)
// Respiratory: #06B6D4 (Oxygen Cyan)
// Brain/Cognitive: #8B5CF6 (Synapse Purple)
// Liver/Metabolic: #10B981 (Emerald Green)
// Kidney/Renal: #F59E0B (Amber Gold)
// Bone/Musculoskeletal: #64748B (Titanium Slate)

const SYSTEM_META = {
  cardiovascular: {
    icon: Heart,
    color: '#EF4444',
    bgTint: 'rgba(239, 68, 68, 0.15)',
    borderGlow: 'rgba(239, 68, 68, 0.4)',
    boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
    label: 'Cardiovascular'
  },
  respiratory: {
    icon: Wind,
    color: '#06B6D4',
    bgTint: 'rgba(6, 182, 212, 0.15)',
    borderGlow: 'rgba(6, 182, 212, 0.4)',
    boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)',
    label: 'Respiratory'
  },
  'brain/cognitive': {
    icon: Brain,
    color: '#8B5CF6',
    bgTint: 'rgba(139, 92, 246, 0.15)',
    borderGlow: 'rgba(139, 92, 246, 0.4)',
    boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
    label: 'Brain/Cognitive'
  },
  'liver/metabolic': {
    icon: Flame,
    color: '#10B981',
    bgTint: 'rgba(16, 185, 129, 0.15)',
    borderGlow: 'rgba(16, 185, 129, 0.4)',
    boxShadow: '0 0 20px rgba(16, 185, 129, 0.3)',
    label: 'Liver/Metabolic'
  },
  kidney: {
    icon: Droplets,
    color: '#F59E0B',
    bgTint: 'rgba(245, 158, 11, 0.15)',
    borderGlow: 'rgba(245, 158, 11, 0.4)',
    boxShadow: '0 0 20px rgba(245, 158, 11, 0.3)',
    label: 'Kidney'
  },
  'bone/musculoskeletal': {
    icon: Activity,
    color: '#64748B',
    bgTint: 'rgba(100, 116, 139, 0.15)',
    borderGlow: 'rgba(100, 116, 139, 0.4)',
    boxShadow: '0 0 20px rgba(100, 116, 139, 0.3)',
    label: 'Bone/Musculoskeletal'
  }
};

export default function OrganSelector({
  systems,
  selectedSystem,
  onSelectSystem
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white tracking-tight">Health System Selector</h2>
      </div>

      {/* 6-Column Responsive Grid as per Section 2 of Spec */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {systems.map((system) => {
          const meta = SYSTEM_META[system.key] || {
            icon: Heart,
            color: '#06B6D4',
            bgTint: 'rgba(6, 182, 212, 0.15)',
            borderGlow: 'rgba(6, 182, 212, 0.4)',
            boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)',
            label: system.name
          };
          const Icon = meta.icon;
          const isSelected = selectedSystem === system.key;

          return (
            <div
              key={system.key}
              onClick={() => onSelectSystem(system.key)}
              style={{
                borderColor: isSelected ? meta.color : undefined,
                boxShadow: isSelected ? meta.boxShadow : undefined,
                backgroundColor: isSelected ? meta.bgTint : undefined
              }}
              className={`relative cursor-pointer rounded-2xl p-5 transition-all duration-300 flex flex-col items-center justify-center text-center group border ${
                isSelected
                  ? 'bg-slate-900 scale-[1.03]'
                  : 'bg-slate-900/80 border-slate-800/80 hover:scale-[1.02] hover:border-slate-700'
              }`}
            >
              {/* Organ Vector Icon in solid organ theme color */}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110"
                style={{ color: meta.color }}
              >
                <Icon className="w-10 h-10 stroke-[1.8]" />
              </div>

              {/* Title label */}
              <h3 className="text-xs font-bold text-white tracking-wide">
                {meta.label}
              </h3>
            </div>
          );
        })}
      </div>
    </div>
  );
}
