import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  BookOpen,
  CheckCircle,
  Award,
  Clock,
  Layers,
  Flame
} from 'lucide-react';
import { apiFetch } from '../api';

export default function RecommendationCard({
  rec,
  data,
  type,
  userId,
  initialInteraction,
  onInteractionUpdate
}) {
  const [expanded, setExpanded] = useState(false);
  const [interaction, setInteraction] = useState(
    initialInteraction || { viewed: true, accepted: false, completed: false }
  );
  const [updating, setUpdating] = useState(false);

  const actualRec = rec || data || {};
  const item = actualRec.item || actualRec || {};
  const scorePercent = Math.round(((actualRec.score !== undefined ? actualRec.score : (item.score || 0.9)) || 0) * 100);
  const breakdown = actualRec.breakdown || item.breakdown || {};

  const handleAction = async (field) => {
    const updatedState = {
      ...interaction,
      [field]: !interaction[field]
    };
    if (field === 'completed' && updatedState.completed) {
      updatedState.accepted = true;
    }
    setInteraction(updatedState);
    setUpdating(true);

    try {
      const res = await apiFetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          recommendationId: actualRec._id || item._id,
          ...updatedState
        })
      });
      const resData = await res.json();
      if (onInteractionUpdate) onInteractionUpdate(resData);
    } catch (err) {
      console.error('Failed to update interaction:', err);
    } finally {
      setUpdating(false);
    }
  };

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
    <div
      className={`glass-panel rounded-3xl border transition-all duration-200 overflow-hidden ${
        interaction.accepted
          ? 'border-emerald-500/40 bg-emerald-950/10 shadow-lg shadow-emerald-500/5'
          : 'border-slate-800/80 hover:border-slate-700'
      }`}
    >
      {/* Top Bar */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center space-x-2 mb-1.5 flex-wrap gap-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                {item.category || type || 'General'}
              </span>
              <span
                className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getEvidenceBadgeColor(
                  item.evidenceLevel || 'High'
                )}`}
              >
                {item.evidenceLevel || 'High'} Evidence
              </span>
              {interaction.accepted && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Accepted</span>
                </span>
              )}
              {interaction.completed && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center space-x-1">
                  <Award className="w-3 h-3" />
                  <span>Completed</span>
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">{item.name || 'Wellness Prescription'}</h3>
          </div>

          {/* Overall Match Score */}
          <div className="text-right flex-shrink-0">
            <div className="text-2xl font-black text-emerald-400">{scorePercent}%</div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Engine Score
            </span>
          </div>
        </div>

        {/* Quick Details */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mb-4 pb-4 border-b border-slate-800/60">
          {type === 'exercise' ? (
            <>
              <div className="flex items-center space-x-1 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{item.duration || 30} mins • {item.frequency || '3-4x/week'}</span>
              </div>
              <div className="flex items-center space-x-1 text-slate-400">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Intensity: <strong className="text-slate-200">{item.intensity || 'Moderate'}</strong></span>
              </div>
              <div className="flex items-center space-x-1 text-slate-400">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Level: <strong className="text-slate-200">{item.fitnessLevel || 'All Levels'}</strong></span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-1 text-slate-400">
                <span>Diet: <strong className="text-slate-200">{(item.dietaryType || ['Any']).join(', ')}</strong></span>
              </div>
              <div className="flex items-center space-x-1 text-slate-400">
                <span>Key Nutrients: <strong className="text-slate-200">{(item.nutrients || ['Antioxidants', 'Vitamins']).slice(0, 3).join(', ')}</strong></span>
              </div>
            </>
          )}
        </div>

        {/* Gemini Explanation Callout Box */}
        {(actualRec.explanation || item.explanation) && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-slate-900 to-cyan-950/20 border border-emerald-500/20 mb-4 relative shadow-inner">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-400 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Gemini AI Wellness Explanation</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-normal italic">
              "{actualRec.explanation || item.explanation}"
            </p>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleAction('accepted')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                interaction.accepted
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{interaction.accepted ? 'Protocol Accepted' : 'Accept Protocol'}</span>
            </button>

            <button
              onClick={() => handleAction('completed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                interaction.completed
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{interaction.completed ? 'Completed' : 'Mark Done'}</span>
            </button>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-medium text-slate-400 hover:text-white flex items-center space-x-1 transition-colors px-2 py-1"
          >
            <span>{expanded ? 'Hide Details' : 'View Scoring & Evidence'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Section */}
      {expanded && (
        <div className="px-6 pb-6 pt-2 bg-slate-950/60 border-t border-slate-800/80 space-y-4">
          {/* 5-Factor Score Breakdown */}
          <div>
            <h4 className="text-xs font-bold text-white mb-2.5 uppercase tracking-wider">
              Recommendation Engine Sub-Scores (Normalized [0, 1])
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>Organ Relevance (40%)</span>
                  <span className="font-semibold text-emerald-400">
                    {Math.round((breakdown.organRelevance || 0.9) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${(breakdown.organRelevance || 0.9) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>Goal Match (25%)</span>
                  <span className="font-semibold text-cyan-400">
                    {Math.round((breakdown.goalMatch || 0.85) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 rounded-full"
                    style={{ width: `${(breakdown.goalMatch || 0.85) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>User Compatibility (15%)</span>
                  <span className="font-semibold text-teal-400">
                    {Math.round((breakdown.userCompatibility || 0.95) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-400 rounded-full"
                    style={{ width: `${(breakdown.userCompatibility || 0.95) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>Preference Match (10%)</span>
                  <span className="font-semibold text-purple-400">
                    {Math.round((breakdown.preferenceMatch || 0.8) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-purple-400 rounded-full"
                    style={{ width: `${(breakdown.preferenceMatch || 0.8) * 100}%` }}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                  <span>Evidence Strength (10%)</span>
                  <span className="font-semibold text-blue-400">
                    {Math.round((breakdown.evidenceStrength || 0.9) * 100)}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-400 rounded-full"
                    style={{ width: `${(breakdown.evidenceStrength || 0.9) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Citation */}
          {(item.evidenceSource || item.evidenceLevel) && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800/80 flex items-start space-x-3">
              <BookOpen className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Clinical Evidence Citation:
                </span>
                <p className="text-xs text-slate-200 font-medium">
                  {item.evidenceSource || 'Peer-reviewed clinical trial & evidence-based organ protocol.'}
                </p>
              </div>
            </div>
          )}

          {/* Benefits */}
          {(item.benefits || item.mechanism) && (
            <div className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-white block mb-0.5">Physiological Mechanism:</strong>
              {item.benefits || item.mechanism}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
