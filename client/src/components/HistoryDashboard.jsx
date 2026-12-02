import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Calendar, Trash2, ArrowRight, ShieldAlert, CheckCircle, Sparkles, Filter } from 'lucide-react';
import RecommendationCard from './RecommendationCard';
import { apiFetch } from '../api';

export default function HistoryDashboard({ user, authToken, onLoadPlan, onNewAssessment }) {
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [user, authToken]);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      const url = user ? `/api/history?userId=${user._id}` : '/api/history';
      const res = await apiFetch(url, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch history');

      setHistoryItems(data);
      if (data.length > 0 && !selectedPlan) {
        setSelectedPlan(data[0]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePlan = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this saved plan from your history?')) return;

    try {
      const headers = {};
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const url = `/api/history/${id}${user ? `?userId=${user._id}` : ''}`;
      const res = await apiFetch(url, { method: 'DELETE', headers });
      if (!res.ok) throw new Error('Failed to delete history item');

      const updated = historyItems.filter((item) => item._id !== id);
      setHistoryItems(updated);
      if (selectedPlan && selectedPlan._id === id) {
        setSelectedPlan(updated.length > 0 ? updated[0] : null);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-400 mb-4"></div>
        <p className="text-slate-400 text-sm">Loading your wellness history...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1.5">
              <HistoryIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Assessment Logs</span>
            </span>
            <span className="text-xs text-slate-400">
              Total Plans Saved: <strong className="text-white">{historyItems.length}</strong>
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-white">Your Saved Health Plans</h2>
        </div>

        <button
          onClick={onNewAssessment}
          className="self-start md:self-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all"
        >
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>New Assessment</span>
        </button>
      </div>

      {historyItems.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 border border-slate-800/80 rounded-3xl max-w-xl mx-auto">
          <HistoryIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Saved Assessments Found</h3>
          <p className="text-xs text-slate-400 mb-6">
            You haven't saved any multi-organ protocols yet. Generate a recommendation plan and click "Save to History" to track your wellness progress!
          </p>
          <button
            onClick={onNewAssessment}
            className="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all"
          >
            Start Your First Assessment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* History List Column */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
              Select Plan ({historyItems.length})
            </h3>
            {historyItems.map((plan) => {
              const isSelected = selectedPlan && selectedPlan._id === plan._id;
              const dateStr = new Date(plan.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              });

              return (
                <div
                  key={plan._id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-slate-900 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-semibold text-slate-400 flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{dateStr}</span>
                    </span>
                    <button
                      onClick={(e) => handleDeletePlan(plan._id, e)}
                      title="Delete plan"
                      className="p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4 className="text-sm font-bold text-white mb-2 line-clamp-1">{plan.title}</h4>

                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1 text-[10px]">
                    {plan.selectedOrgans.map((org, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-medium">
                        {org}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 font-medium">
                      {(plan.recommendations?.food?.length || 0) + (plan.recommendations?.exercise?.length || 0)} Items
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Plan Detail Viewer Column */}
          <div className="lg:col-span-8 bg-slate-900/40 border border-slate-800 rounded-3xl p-6 sm:p-8">
            {selectedPlan ? (
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
                  <div>
                    <span className="text-xs text-slate-400">Saved Protocol Detail</span>
                    <h3 className="text-2xl font-extrabold text-white mt-0.5">{selectedPlan.title}</h3>
                  </div>

                  {onLoadPlan && (
                    <button
                      onClick={() => onLoadPlan(selectedPlan)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all"
                    >
                      <span>Load into Viewer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Profile Snapshot */}
                {selectedPlan.userProfileSnapshot && (
                  <div className="mb-6 p-4 rounded-2xl bg-slate-950 border border-slate-800/80 text-xs text-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Age / Gender</span>
                      <strong className="text-white">{selectedPlan.userProfileSnapshot.age || 30} yrs • {selectedPlan.userProfileSnapshot.gender || 'Other'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Activity Level</span>
                      <strong className="text-white">{selectedPlan.userProfileSnapshot.activityLevel || 'Beginner'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Dietary Preference</span>
                      <strong className="text-white">{selectedPlan.userProfileSnapshot.dietaryPreference || 'Any'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Constraints</span>
                      <strong className="text-emerald-400">
                        {selectedPlan.userProfileSnapshot.healthConstraints?.length
                          ? selectedPlan.userProfileSnapshot.healthConstraints.join(', ')
                          : 'None'}
                      </strong>
                    </div>
                  </div>
                )}

                {/* Exercise Section */}
                {selectedPlan.recommendations?.exercise?.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-400 mb-4 flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>Recommended Exercise Routines ({selectedPlan.recommendations.exercise.length})</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedPlan.recommendations.exercise.map((item, idx) => (
                        <RecommendationCard key={idx} rec={item} data={item} type="exercise" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Food Section */}
                {selectedPlan.recommendations?.food?.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-400 mb-4 flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4" />
                      <span>Target Food & Dietary Interventions ({selectedPlan.recommendations.food.length})</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedPlan.recommendations.food.map((item, idx) => (
                        <RecommendationCard key={idx} rec={item} data={item} type="food" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety Audit Summary */}
                {selectedPlan.safetyAudit?.warnings?.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                    <h5 className="font-bold flex items-center space-x-2 mb-2">
                      <ShieldAlert className="w-4 h-4 text-amber-400" />
                      <span>Safety Audit Alerts Logged for this Plan</span>
                    </h5>
                    <ul className="list-disc list-inside space-y-1 text-slate-300">
                      {selectedPlan.safetyAudit.warnings.map((w, i) => (
                        <li key={i}>{typeof w === 'string' ? w : w.reason || JSON.stringify(w)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm">
                Select a plan from the left sidebar to view its details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
