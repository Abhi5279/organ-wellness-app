import React from 'react';
import { Target, Sparkles, ArrowRight } from 'lucide-react';

export default function GoalSelector({
  goals,
  selectedGoal,
  onSelectGoal,
  onGenerate,
  loading
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-white tracking-tight mb-3">Wellness Goal Selection</h2>

        {/* Horizontal flex wrap pill buttons representing goals matching Section 3 */}
        <div className="flex flex-wrap gap-3">
          {goals.map((goal) => {
            const isSelected = selectedGoal === goal;
            return (
              <button
                type="button"
                key={goal}
                onClick={() => onSelectGoal(goal)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide transition-all border ${
                  isSelected
                    ? 'bg-red-500/10 border-red-500 text-red-400 shadow-md shadow-red-500/10 scale-[1.02]'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                {goal.replace(/-/g, ' ')}
              </button>
            );
          })}
        </div>

        {/* Action Button: Get Recommendations / Generate Protocol */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={onGenerate}
            disabled={loading || !selectedGoal}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 group"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>{loading ? 'Running AI Engine...' : 'Get Recommendations'}</span>
            <ArrowRight className="w-4 h-4 text-slate-950 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
