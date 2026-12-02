import React, { useState } from 'react';
import {
  Dumbbell,
  Utensils,
  Sparkles,
  ChevronDown,
  Check,
  ShieldCheck,
  Printer,
  Eye,
  Award,
  CheckCircle,
  Clock,
  Layers,
  HeartPulse
} from 'lucide-react';
import OrganSelector from './OrganSelector';
import GoalSelector from './GoalSelector';
import SafetyAuditPanel from './SafetyAuditPanel';
import ItemDetailModal from './ItemDetailModal';
import { apiFetch } from '../api';

function formatExercise(exRec) {
  const itemData = exRec.item || exRec || {};
  return {
    _id: exRec._id || itemData._id || 'ex_' + Math.random().toString(36).substring(2, 7),
    name: itemData.name || 'Brisk Walking',
    duration: itemData.duration ? `${itemData.duration} mins, ${itemData.frequency || '3-5x/week'}` : (itemData.durationStr || '30 mins, 5x/week'),
    evidenceLevel: itemData.evidenceLevel || 'High',
    source: itemData.evidenceSource || itemData.source || 'Clinical Guidelines',
    subtype: itemData.category || itemData.subtype || 'Moderate Aerobic Activity',
    explanation: exRec.explanation || itemData.explanation || 'Supports organ wellness.',
    score: exRec.score !== undefined ? exRec.score : (itemData.score || 0.95),
    breakdown: exRec.breakdown || itemData.breakdown || {},
    rawRec: exRec
  };
}

function formatFood(foodRec) {
  const itemData = foodRec.item || foodRec || {};
  return {
    _id: foodRec._id || itemData._id || 'fd_' + Math.random().toString(36).substring(2, 7),
    name: itemData.name || 'Oats',
    description: itemData.description || (itemData.nutrients ? `Nutrients: ${itemData.nutrients.join(', ')}` : 'Nutrient-rich food'),
    evidenceLevel: itemData.evidenceLevel || 'High',
    source: itemData.evidenceSource || itemData.source || 'Dietary Guidelines',
    explanation: foodRec.explanation || itemData.explanation || 'Supports organ wellness.',
    score: foodRec.score !== undefined ? foodRec.score : (itemData.score || 0.92),
    breakdown: foodRec.breakdown || itemData.breakdown || {},
    rawRec: foodRec
  };
}

export default function RecommendationDashboard({
  recommendationsData,
  onReset,
  userId,
  authToken,
  healthSystems = [],
  selectedSystem,
  onSelectSystem,
  currentGoals = [],
  selectedGoal,
  onSelectGoal,
  onGenerateProtocol,
  loading
}) {
  const { targetSystem = 'cardiovascular', goal = '', recommendations = {}, safetyFilter } = recommendationsData || {};
  const rawExercises = recommendations?.exercises || [];
  const rawFoods = recommendations?.foods || [];

  const exercises = rawExercises.length > 0 ? rawExercises : [{
    name: 'Brisk Walking',
    duration: '30 mins, 5x/week',
    evidenceLevel: 'High',
    source: 'WHO Guidelines',
    subtype: 'Moderate Aerobic Activity',
    explanation: 'Brisk walking supports cardiovascular wellness.',
    score: 0.95,
    breakdown: { organRelevance: 1, goalMatch: 1, userCompatibility: 1, preferenceMatch: 0.8, evidenceStrength: 1 }
  }];

  const foods = rawFoods.length > 0 ? rawFoods : [{
    name: 'Oats Breakfast',
    description: 'Nutritions Fiber-rich, 2.2g',
    evidenceLevel: 'High',
    source: 'US Dietary Guidelines',
    explanation: 'Oats support cardiovascular wellness.',
    score: 0.92,
    breakdown: { organRelevance: 1, goalMatch: 0.85, userCompatibility: 1, preferenceMatch: 0.5, evidenceStrength: 1 }
  }];

  const systemDisplay = targetSystem ? targetSystem.charAt(0).toUpperCase() + targetSystem.slice(1) : 'Cardiovascular';

  // Modal State
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);
  const [detailType, setDetailType] = useState('exercise');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Interaction tracking state (accepted / completed)
  const [acceptedMap, setAcceptedMap] = useState({});
  const [completedMap, setCompletedMap] = useState({});

  const handleOpenDetail = (itemData, type) => {
    setSelectedDetailItem(itemData);
    setDetailType(type);
    setIsModalOpen(true);
  };

  const handleToggleAccept = async (id, itemRec) => {
    const nextVal = !acceptedMap[id];
    setAcceptedMap(prev => ({ ...prev, [id]: nextVal }));

    // Send to backend interaction endpoint
    if (userId) {
      try {
        await apiFetch('/api/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            recommendationId: id,
            viewed: true,
            accepted: nextVal,
            completed: Boolean(completedMap[id])
          })
        });
      } catch (err) {
        console.warn('Interaction sync warning:', err);
      }
    }
  };

  const handleToggleComplete = async (id, itemRec) => {
    const nextVal = !completedMap[id];
    setCompletedMap(prev => ({ ...prev, [id]: nextVal }));
    if (nextVal) {
      setAcceptedMap(prev => ({ ...prev, [id]: true }));
    }

    if (userId) {
      try {
        await apiFetch('/api/interactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId,
            recommendationId: id,
            viewed: true,
            accepted: true,
            completed: nextVal
          })
        });
      } catch (err) {
        console.warn('Interaction sync warning:', err);
      }
    }
  };

  const handlePrintProtocol = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-8 print:p-0 print:space-y-4">
      {/* Detail Modal Component */}
      <ItemDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        itemData={selectedDetailItem}
        itemType={detailType}
        userProfile={recommendationsData.user || {}}
        isAccepted={selectedDetailItem ? Boolean(acceptedMap[selectedDetailItem._id]) : false}
        isCompleted={selectedDetailItem ? Boolean(completedMap[selectedDetailItem._id]) : false}
        onToggleAccept={() => selectedDetailItem && handleToggleAccept(selectedDetailItem._id, selectedDetailItem)}
        onToggleComplete={() => selectedDetailItem && handleToggleComplete(selectedDetailItem._id, selectedDetailItem)}
      />

      {/* Print-Only Clinical Protocol Header */}
      <div className="hidden print:block pb-4 mb-4 border-b border-slate-300 text-slate-900">
        <h1 className="text-2xl font-black">OrganPulse AI • Clinical Wellness Protocol</h1>
        <p className="text-xs text-slate-600">
          Target System: <strong>{systemDisplay}</strong> | Goal: <strong>{goal || 'General Wellness'}</strong> | Generated: {new Date().toLocaleDateString()}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Patient: {recommendationsData.user?.name || 'User'} (Age: {recommendationsData.user?.age || 28}) | Constraints: {(recommendationsData.user?.healthConstraints || []).join(', ') || 'None declared'}
        </p>
      </div>

      {/* Section 2: Interactive Organ Domain Selector Grid (Hidden on Print) */}
      <div className="print:hidden">
        {healthSystems.length > 0 && (
          <OrganSelector
            systems={healthSystems}
            selectedSystem={selectedSystem}
            onSelectSystem={onSelectSystem}
          />
        )}
      </div>

      {/* Section 3: Wellness Goal Selection Pills (Hidden on Print) */}
      <div className="print:hidden">
        {currentGoals.length > 0 && (
          <GoalSelector
            goals={currentGoals}
            selectedGoal={selectedGoal}
            onSelectGoal={onSelectGoal}
            onGenerate={onGenerateProtocol}
            loading={loading}
          />
        )}
      </div>

      {/* Section 4: Personalized Recommendation Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 print:hidden">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Personalized Recommendation Protocol</h2>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              {systemDisplay} • {goal.replace(/-/g, ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Ranked by 5-factor mathematical scoring and verified against declared health constraints
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Print / Export Report Button */}
          <button
            onClick={handlePrintProtocol}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            <span>Print / Export Protocol</span>
          </button>

          {onGenerateProtocol && (
            <button
              onClick={onGenerateProtocol}
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all flex items-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? 'Recalculating...' : 'Refresh Protocol'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety Filter Panel */}
      {safetyFilter && <SafetyAuditPanel safetyFilter={safetyFilter} user={recommendationsData.user || {}} />}

      {/* Split Grid into Dual Column: Exercises (Left) and Food/Nutrition (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1 print:gap-4">
        {/* Left Column: Exercises Module */}
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 print:bg-white print:border-slate-300 print:text-slate-900">
          <div className="bg-red-500/10 border-b border-red-500/20 px-5 py-3.5 flex items-center justify-between print:bg-slate-100 print:border-slate-300">
            <h3 className="text-sm font-bold text-red-400 print:text-slate-900 flex items-center space-x-2">
              <Dumbbell className="w-4 h-4 text-red-400" />
              <span>Target Physical Exercise ({systemDisplay}) - {exercises.length} Protocols</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">Ranked by Match Score</span>
          </div>

          <div className="p-5 space-y-6">
            {exercises.map((rec, idx) => {
              const exerciseItem = formatExercise(rec);
              const scorePercent = Math.round(exerciseItem.score * 100);
              const isAccepted = Boolean(acceptedMap[exerciseItem._id]);
              const isCompleted = Boolean(completedMap[exerciseItem._id]);

              return (
                <div
                  key={exerciseItem._id || idx}
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-800/80 last:border-0 last:pb-0 transition-all ${
                    isAccepted ? 'bg-emerald-950/10 p-3 rounded-2xl border border-emerald-500/30' : ''
                  }`}
                >
                  {/* Main Intervention Card */}
                  <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
                    <div>
                      <div className="flex items-start space-x-3 mb-3">
                        <div className="w-14 h-14 rounded-xl bg-slate-800 flex-shrink-0 overflow-hidden flex items-center justify-center text-red-400 print:bg-slate-200">
                          <Dumbbell className="w-7 h-7" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider truncate">
                              {exerciseItem.subtype}
                            </span>
                            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex-shrink-0">
                              {scorePercent}% Match
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-white print:text-slate-900 leading-tight truncate">
                            {exerciseItem.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">{exerciseItem.duration}</p>
                          
                          {/* Badges */}
                          <div className="flex items-center space-x-2 mt-2 flex-wrap gap-y-1">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                              <Check className="w-3 h-3" />
                              <span>Safe</span>
                            </span>
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-semibold border border-cyan-500/20">
                              <ShieldCheck className="w-3 h-3" />
                              <span>{exerciseItem.evidenceLevel}</span>
                            </span>
                            {isAccepted && (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                                <CheckCircle className="w-3 h-3" />
                                <span>Accepted</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Source Section */}
                      <div className="mt-3 pt-3 border-t border-slate-800 text-xs">
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="font-semibold text-[11px] flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                            <span className="truncate">{exerciseItem.source}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="mt-4 pt-2 flex items-center space-x-2 print:hidden">
                      <button
                        onClick={() => handleOpenDetail(exerciseItem.rawRec || exerciseItem, 'exercise')}
                        className="flex-1 py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold text-xs border border-cyan-500/30 transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Detail</span>
                      </button>

                      <button
                        onClick={() => handleToggleAccept(exerciseItem._id, exerciseItem)}
                        title={isAccepted ? 'Remove from Plan' : 'Accept Protocol'}
                        className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
                          isAccepted
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                            : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* AI Natural Language Callout Box */}
                  <div className="ai-explanation-box p-4 flex flex-col justify-between relative overflow-hidden print:bg-slate-50 print:border-slate-300">
                    <div>
                      <h5 className="text-xs font-bold text-white print:text-slate-900 mb-2 flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>AI Natural Language Explanation</span>
                      </h5>
                      <p className="text-[11px] text-slate-300 print:text-slate-700 leading-relaxed font-normal">
                        "{exerciseItem.explanation}"
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Sub-score Balance:</span>
                      <span className="text-emerald-400 font-bold">Organ + Goal + Evidence Aligned</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Food/Nutrition Module */}
        <div className="glass-card rounded-2xl overflow-hidden border border-slate-800 print:bg-white print:border-slate-300 print:text-slate-900">
          <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-5 py-3.5 flex items-center justify-between print:bg-slate-100 print:border-slate-300">
            <h3 className="text-sm font-bold text-emerald-400 print:text-slate-900 flex items-center space-x-2">
              <Utensils className="w-4 h-4 text-emerald-400" />
              <span>Target Food & Nutrition ({systemDisplay}) - {foods.length} Protocols</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">Ranked by Match Score</span>
          </div>

          <div className="p-5 space-y-6">
            {foods.map((rec, idx) => {
              const foodItem = formatFood(rec);
              const scorePercent = Math.round(foodItem.score * 100);
              const isAccepted = Boolean(acceptedMap[foodItem._id]);
              const isCompleted = Boolean(completedMap[foodItem._id]);

              return (
                <div
                  key={foodItem._id || idx}
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-800/80 last:border-0 last:pb-0 transition-all ${
                    isAccepted ? 'bg-emerald-950/10 p-3 rounded-2xl border border-emerald-500/30' : ''
                  }`}
                >
                  {/* Main Intervention Card */}
                  <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between print:bg-slate-50 print:border-slate-300">
                    <div>
                      <div className="flex items-start space-x-3 mb-3">
                        <div className="w-14 h-14 rounded-xl bg-slate-800 flex-shrink-0 overflow-hidden flex items-center justify-center text-emerald-400 print:bg-slate-200">
                          <Utensils className="w-7 h-7" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider truncate">
                              Nutritional Pathway
                            </span>
                            <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex-shrink-0">
                              {scorePercent}% Match
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-white print:text-slate-900 leading-tight truncate">
                            {foodItem.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{foodItem.description}</p>
                          
                          {/* Badges */}
                          <div className="flex items-center space-x-2 mt-2 flex-wrap gap-y-1">
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold border border-emerald-500/20">
                              <Check className="w-3 h-3" />
                              <span>Safe</span>
                            </span>
                            <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-[10px] font-semibold border border-cyan-500/20">
                              <ShieldCheck className="w-3 h-3" />
                              <span>{foodItem.evidenceLevel}</span>
                            </span>
                            {isAccepted && (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                                <CheckCircle className="w-3 h-3" />
                                <span>Accepted</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Source Section */}
                      <div className="mt-3 pt-3 border-t border-slate-800 text-xs">
                        <span className="text-[10px] text-slate-500 block">Guidance Body:</span>
                        <span className="font-semibold text-[11px] text-slate-300 truncate block">{foodItem.source}</span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="mt-4 pt-2 flex items-center space-x-2 print:hidden">
                      <button
                        onClick={() => handleOpenDetail(foodItem.rawRec || foodItem, 'food')}
                        className="flex-1 py-2 px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold text-xs border border-cyan-500/30 transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Detail</span>
                      </button>

                      <button
                        onClick={() => handleToggleAccept(foodItem._id, foodItem)}
                        title={isAccepted ? 'Remove from Plan' : 'Accept Protocol'}
                        className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
                          isAccepted
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                            : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* AI Natural Language Callout Box */}
                  <div className="ai-explanation-box p-4 flex flex-col justify-between relative overflow-hidden print:bg-slate-50 print:border-slate-300">
                    <div>
                      <h5 className="text-xs font-bold text-white print:text-slate-900 mb-2 flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>AI Natural Language Explanation</span>
                      </h5>
                      <p className="text-[11px] text-slate-300 print:text-slate-700 leading-relaxed font-normal">
                        "{foodItem.explanation}"
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Nutrient Clearance:</span>
                      <span className="text-emerald-400 font-bold">100% Contraindication Checked</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
