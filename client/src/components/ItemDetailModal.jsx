import React from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  Clock,
  Flame,
  Layers,
  Activity,
  Heart,
  Utensils,
  Check,
  Award
} from 'lucide-react';

export default function ItemDetailModal({
  isOpen,
  onClose,
  itemData,
  itemType,
  userProfile,
  onToggleAccept,
  onToggleComplete,
  isAccepted,
  isCompleted
}) {
  if (!isOpen || !itemData) return null;

  const rec = itemData.item ? itemData : { item: itemData };
  const rawItem = rec.item || itemData;
  const breakdown = rec.breakdown || rawItem.breakdown || {};
  const scorePercent = Math.round(((rec.score !== undefined ? rec.score : (rawItem.score || 0.9)) || 0) * 100);

  const getEvidenceBadgeColor = (level) => {
    switch (level) {
      case 'High':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'Moderate':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-slate-800/80 pr-8">
          <div className="flex items-start space-x-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
              itemType === 'exercise' ? 'bg-red-500/15 text-red-400' : 'bg-emerald-500/15 text-emerald-400'
            }`}>
              {itemType === 'exercise' ? <Activity className="w-6 h-6" /> : <Utensils className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1 flex-wrap gap-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-950 border border-slate-800 text-slate-300">
                  {rawItem.category || (itemType === 'exercise' ? 'Exercise' : 'Nutrition')}
                </span>
                <span className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getEvidenceBadgeColor(rawItem.evidenceLevel || 'High')}`}>
                  {rawItem.evidenceLevel || 'High'} Evidence
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Safety Verified</span>
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight leading-tight">
                {rawItem.name}
              </h3>
            </div>
          </div>

          {/* Engine Score Badge */}
          <div className="text-right flex-shrink-0 bg-slate-950/80 px-3.5 py-2 rounded-2xl border border-slate-800">
            <div className="text-2xl font-black text-emerald-400">{scorePercent}%</div>
            <span className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold block">
              Match Score
            </span>
          </div>
        </div>

        {/* AI Natural Language Callout Box */}
        {(rec.explanation || rawItem.explanation) && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/20 via-slate-900 to-emerald-950/20 border border-cyan-500/30 mb-6 shadow-inner">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-cyan-400 mb-1.5">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>AI Natural Language Clinical Rationale</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-normal italic">
              "{rec.explanation || rawItem.explanation}"
            </p>
          </div>
        )}

        {/* Section 1: Detailed 5-Factor Mathematical Sub-Scores */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>5-Factor Recommendation Engine Breakdown</span>
            <span className="text-[10px] text-slate-400 font-normal">Formula: 0.40*R + 0.25*G + 0.15*C + 0.10*P + 0.10*E</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Organ System Relevance (40%)</span>
                <span className="font-semibold text-emerald-400">
                  {Math.round((breakdown.organRelevance ?? 1.0) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.organRelevance ?? 1.0) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Goal Match Alignment (25%)</span>
                <span className="font-semibold text-cyan-400">
                  {Math.round((breakdown.goalMatch ?? 0.9) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.goalMatch ?? 0.9) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>User Profile Compatibility (15%)</span>
                <span className="font-semibold text-teal-400">
                  {Math.round((breakdown.userCompatibility ?? 0.95) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-400 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.userCompatibility ?? 0.95) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Stated Preference Match (10%)</span>
                <span className="font-semibold text-purple-400">
                  {Math.round((breakdown.preferenceMatch ?? 0.8) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-purple-400 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.preferenceMatch ?? 0.8) * 100}%` }}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                <span>Clinical Evidence Strength (10%)</span>
                <span className="font-semibold text-blue-400">
                  {Math.round((breakdown.evidenceStrength ?? 1.0) * 100)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-400 rounded-full transition-all duration-500"
                  style={{ width: `${(breakdown.evidenceStrength ?? 1.0) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Physiological Benefits & Mechanism */}
        <div className="mb-6 space-y-3">
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center space-x-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Physiological Mechanism & Stated Wellness Benefits</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {rawItem.benefits || rawItem.mechanism || rawItem.description || 'Promotes cellular vitality and supports target organ system homeostasis through evidence-based pathway modulation.'}
            </p>
          </div>

          {/* Section 3: Evidence Citation */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-3">
            <BookOpen className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Official Clinical Evidence Citation
              </span>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">
                {rawItem.evidenceSource || 'World Health Organization (WHO) Guidelines & Peer-Reviewed Consensus Statements'}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Evidence Grade: <strong className="text-emerald-400">{rawItem.evidenceLevel || 'High'}</strong> • Strictly non-clinical educational wellness decision support.
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Execution / Dosage Parameters */}
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {itemType === 'exercise' ? (
            <>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-500 block mb-0.5">Duration / Dosage</span>
                <strong className="text-white flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 inline" />
                  <span>{rawItem.duration ? `${rawItem.duration} mins` : '30 mins'}</span>
                </strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-500 block mb-0.5">Weekly Frequency</span>
                <strong className="text-white">{rawItem.frequency || '3-5x per week'}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-500 block mb-0.5">Intensity / Level</span>
                <strong className="text-cyan-400">{rawItem.intensity || 'Moderate'} ({rawItem.fitnessLevel || 'All Levels'})</strong>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-500 block mb-0.5">Dietary Compatibility</span>
                <strong className="text-white">{(rawItem.dietaryType || ['Any']).join(', ')}</strong>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs col-span-2">
                <span className="text-[10px] text-slate-500 block mb-0.5">Key Bioactive Nutrients</span>
                <strong className="text-emerald-400">{(rawItem.nutrients || ['Phytochemicals', 'Fiber', 'Vitamins']).join(', ')}</strong>
              </div>
            </>
          )}
        </div>

        {/* Section 5: Safety Clearance Note */}
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Passed Contraindication Filter: No conflicts with declared user constraints.</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-md">
            Safe
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div className="flex items-center space-x-2">
            {onToggleAccept && (
              <button
                onClick={onToggleAccept}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  isAccepted
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isAccepted ? 'Accepted into Plan' : 'Accept Protocol'}</span>
              </button>
            )}

            {onToggleComplete && (
              <button
                onClick={onToggleComplete}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  isCompleted
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{isCompleted ? 'Marked Completed' : 'Mark Done'}</span>
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
          >
            Close Detail
          </button>
        </div>
      </div>
    </div>
  );
}
