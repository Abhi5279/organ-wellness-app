import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Info,
  HelpCircle
} from 'lucide-react';

const SIMULATION_SCENARIOS = [
  {
    id: 'pregnancy',
    title: 'Pregnancy',
    icon: '🤰',
    system: 'Cardiovascular',
    excluded: 'High-Intensity Interval Training (HIIT)',
    kind: 'Exercise',
    rule: 'Hard Safety Rule 1: High-intensity exercise is excluded due to declared pregnancy to prevent acute hyperthermia and hemodynamic stress.'
  },
  {
    id: 'heart',
    title: 'Heart Condition / Hypertension',
    icon: '❤️',
    system: 'Cardiovascular',
    excluded: 'HIIT & Maximum Heart Rate Sprints',
    kind: 'Exercise',
    rule: 'Hard Safety Rule 2: HIIT excluded due to declared heart condition — recommend physician clearance and moderate aerobic pacing first.'
  },
  {
    id: 'kidney',
    title: 'Chronic Kidney Disease (CKD)',
    icon: '🫘',
    system: 'Kidney / Renal',
    excluded: 'Avocado, Bananas, Spinach (High-Potassium)',
    kind: 'Nutrition',
    rule: 'Hard Safety Rule 3: High-potassium food excluded due to declared kidney condition to prevent impaired electrolyte excretion and hyperkalemia.'
  },
  {
    id: 'geriatric',
    title: 'Age 65+ (Geriatric Wellness)',
    icon: '👴',
    system: 'Musculoskeletal',
    excluded: 'Heavy Plyometric Jump Training',
    kind: 'Exercise',
    rule: 'Hard Safety Rule 4: High-intensity/advanced exercise excluded for age 65+ to mitigate fracture and joint shearing risk.'
  },
  {
    id: 'asthma',
    title: 'Asthma / Airway Sensitivity',
    icon: '🫁',
    system: 'Respiratory',
    excluded: 'Cold-Air Outdoor Sprint Intervals',
    kind: 'Exercise',
    rule: 'Data-driven Contraindication: Cold dry air during hyperventilation triggers airway mucosal hyperresponsiveness and bronchospasm.'
  },
  {
    id: 'knee',
    title: 'Knee / Joint Injury',
    icon: '🦿',
    system: 'Bone / Musculoskeletal',
    excluded: 'High-Impact Jump Squats & Plyometrics',
    kind: 'Exercise',
    rule: 'Data-driven Contraindication: High peak ground reaction forces exceed joint cartilage tolerance during acute or chronic patellofemoral injury.'
  },
  {
    id: 'allergens',
    title: 'Nut / Fish Allergies',
    icon: '🥜',
    system: 'Brain & Respiratory',
    excluded: 'English Walnuts & Wild Salmon',
    kind: 'Nutrition',
    rule: 'Data-driven Contraindication: Conflicting allergen profile triggers instantaneous exclusion from dietary inventory.'
  }
];

export default function SafetyAuditPanel({ safetyFilter, user }) {
  const { excludedExercises = [], excludedFoods = [] } = safetyFilter || {};
  const totalExcluded = excludedExercises.length + excludedFoods.length;
  const [showSimulator, setShowSimulator] = useState(false);
  const [activeScenario, setActiveScenario] = useState(SIMULATION_SCENARIOS[0]);

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 shadow-xl mb-8 transition-all">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-white">Clinical Safety Filter Audit</h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                Layer 1 & 2 Verification
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Active Constraints: {(user.healthConstraints || []).length > 0 ? (
                <span className="text-rose-300 font-semibold">{user.healthConstraints.join(', ')}</span>
              ) : (
                <span className="text-emerald-400 font-medium">None declared (Standard Profile)</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
              totalExcluded > 0
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}
          >
            {totalExcluded > 0 ? `${totalExcluded} Items Filtered Out` : '100% Items Safe'}
          </span>

          <button
            onClick={() => setShowSimulator(!showSimulator)}
            className="px-3 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-cyan-400 text-xs font-semibold border border-cyan-500/30 flex items-center space-x-1.5 transition-all"
          >
            <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />
            <span>{showSimulator ? 'Hide Simulator' : 'Viva Safety Simulator'}</span>
            {showSimulator ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Actual Results for current plan */}
      {totalExcluded === 0 ? (
        <div className="flex items-center space-x-2 text-xs text-emerald-300 py-1">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>No candidate items conflicted with user profile constraints or high-risk rules. All displayed interventions are clinically safe for this profile.</span>
        </div>
      ) : (
        <div className="space-y-2 text-xs mb-3">
          {excludedExercises.map((ex, idx) => (
            <div
              key={`ex-${idx}`}
              className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 flex items-start space-x-2.5"
            >
              <div className="w-2 h-2 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
              <div>
                <strong className="text-rose-200 block font-semibold">{ex.name} (Exercise Intervention)</strong>
                <span className="text-slate-300 text-[11px] leading-relaxed">{ex.reason}</span>
              </div>
            </div>
          ))}

          {excludedFoods.map((fd, idx) => (
            <div
              key={`fd-${idx}`}
              className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/20 flex items-start space-x-2.5"
            >
              <div className="w-2 h-2 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
              <div>
                <strong className="text-rose-200 block font-semibold">{fd.name} (Nutritional Intervention)</strong>
                <span className="text-slate-300 text-[11px] leading-relaxed">{fd.reason}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Safety Simulator (for Viva & Demonstration) */}
      {showSimulator && (
        <div className="mt-4 pt-4 border-t border-slate-800 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-1.5">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Safety Filter Demonstration Matrix (Viva Quick-Test)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400">
              Select condition to demonstrate deterministic safety exclusion
            </span>
          </div>

          {/* Condition Pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {SIMULATION_SCENARIOS.map((sc) => {
              const isSelected = activeScenario.id === sc.id;
              return (
                <button
                  type="button"
                  key={sc.id}
                  onClick={() => setActiveScenario(sc)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all border ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10 scale-[1.02]'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <span>{sc.icon}</span>
                  <span>{sc.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Scenario Card */}
          <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-0.5">
                  Target System: {activeScenario.system}
                </span>
                <h5 className="text-sm font-bold text-white flex items-center space-x-1.5">
                  <span>Excluded Item:</span>
                  <span className="text-rose-400 font-extrabold">{activeScenario.excluded}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                    {activeScenario.kind}
                  </span>
                </h5>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase flex-shrink-0">
                Deterministic Exclusion
              </span>
            </div>

            <p className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 leading-relaxed font-normal">
              {activeScenario.rule}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
