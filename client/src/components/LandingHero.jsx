import React from 'react';
import { ArrowRight, ShieldCheck, Cpu, Database, HeartPulse, Sparkles } from 'lucide-react';

export default function LandingHero({ onStart }) {
  return (
    <div className="relative overflow-hidden pt-12 pb-20">
      {/* Background glow spots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Banner Pill */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-emerald-400 mb-8 shadow-inner">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Evidence-Based Clinical Guidelines • WHO, BHOF, ATS, EASL, KDIGO</span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6">
          <span className="font-['Outfit']">OrganPulse <span className="text-cyan-400">AI</span></span>
          <span className="block text-2xl sm:text-4xl text-slate-300 font-medium mt-2">Precision Multi-Organ Wellness Protocol</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed font-light">
          Targeted exercise and nutrition recommendations across <span className="text-white font-medium">6 biological systems</span>. 
          Scored with mathematical rigor, filtered with strict contraindication safety rules, and transparently explained via AI natural language guidance.
        </p>

        {/* Call to action */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm tracking-wide transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2 group"
          >
            <span>Create Profile & Generate Protocol</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-3">
              <HeartPulse className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-white mb-1">6 Organ Systems</h2>
            <p className="text-xs text-slate-400 leading-normal">
              Cardiovascular, Respiratory, Brain/Cognitive, Liver, Kidney, and Musculoskeletal health pathways.
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-3">
              <Cpu className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-white mb-1">5-Factor Scoring</h2>
            <p className="text-xs text-slate-400 leading-normal">
              Weighted mathematical scoring balancing Organ Relevance, Goal Match, Compatibility, Preferences, and Evidence.
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
            <div className="w-9 h-9 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-white mb-1">Safety Filter First</h2>
            <p className="text-xs text-slate-400 leading-normal">
              Hard contraindication checks for pregnancy, asthma, cardiac, renal, allergies, and age 65+ constraints.
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-sm font-semibold text-white mb-1">Gemini AI Explanations</h2>
            <p className="text-xs text-slate-400 leading-normal">
              Non-clinical natural-language explanations citing published guidance without making medical claims.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
