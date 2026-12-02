import React, { useState } from 'react';
import { User, ShieldAlert, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { apiFetch } from '../api';

const COMMON_CONSTRAINTS = [
  'pregnancy',
  'asthma',
  'knee injury',
  'kidney condition',
  'cirrhosis',
  'fish allergy',
  'tree nut allergy',
  'soy allergy',
  'sesame allergy',
  'kidney stones',
  'hypertension',
  'concussion'
];

const EXERCISE_OPTIONS = [
  'walking',
  'cycling',
  'running',
  'dance',
  'strength',
  'breathing',
  'weights',
  'outdoor',
  'indoor'
];

export default function ProfileForm({ onProfileSaved, existingUser }) {
  const [formData, setFormData] = useState(
    existingUser || {
      name: 'Alex Rivera',
      email: '',
      age: 32,
      gender: 'Male',
      height: 172,
      weight: 68,
      activityLevel: 'Beginner',
      fitnessLevel: 'Beginner',
      dietaryPreference: 'Any',
      availableTime: 30,
      exercisePreferences: ['walking', 'breathing'],
      healthConstraints: []
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [customConstraint, setCustomConstraint] = useState('');

  const togglePreference = (tag) => {
    setFormData((prev) => {
      const exists = prev.exercisePreferences.includes(tag);
      return {
        ...prev,
        exercisePreferences: exists
          ? prev.exercisePreferences.filter((t) => t !== tag)
          : [...prev.exercisePreferences, tag]
      };
    });
  };

  const toggleConstraint = (tag) => {
    setFormData((prev) => {
      const exists = prev.healthConstraints.includes(tag);
      return {
        ...prev,
        healthConstraints: exists
          ? prev.healthConstraints.filter((t) => t !== tag)
          : [...prev.healthConstraints, tag]
      };
    });
  };

  const addCustomConstraint = (e) => {
    e.preventDefault();
    if (!customConstraint.trim()) return;
    const val = customConstraint.trim().toLowerCase();
    if (!formData.healthConstraints.includes(val)) {
      setFormData((prev) => ({
        ...prev,
        healthConstraints: [...prev.healthConstraints, val]
      }));
    }
    setCustomConstraint('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = { ...formData };
      if (payload.email) {
        payload.email = payload.email.trim();
        if (!payload.email) delete payload.email;
      } else {
        delete payload.email;
      }
      
      const isEditing = Boolean(existingUser && existingUser._id);
      const url = isEditing ? `/api/users/${existingUser._id}` : '/api/users';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await apiFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save profile');
      }

      onProfileSaved(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative">
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Step 1: Wellness Profile</h2>
            <p className="text-xs text-slate-400">Used by the recommendation engine and safety filters</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Basic Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                placeholder="Name"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Age</label>
              <input
                type="number"
                min="1"
                max="120"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Gender (Optional)</label>
              <input
                type="text"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500/50"
                placeholder="e.g. Female, Male"
              />
            </div>
          </div>

          {/* Row 2: Levels & Diet */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Activity / Fitness Level</label>
              <select
                value={formData.activityLevel}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    activityLevel: e.target.value,
                    fitnessLevel: e.target.value
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500/50"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Dietary Preference</label>
              <select
                value={formData.dietaryPreference}
                onChange={(e) => setFormData({ ...formData, dietaryPreference: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500/50"
              >
                <option value="Any">Any / Omnivore</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Pescatarian">Pescatarian</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Available Time: <span className="text-emerald-400 font-bold">{formData.availableTime} mins/day</span>
              </label>
              <input
                type="range"
                min="15"
                max="90"
                step="5"
                value={formData.availableTime}
                onChange={(e) => setFormData({ ...formData, availableTime: Number(e.target.value) })}
                className="w-full mt-2 accent-emerald-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Row 3: Exercise Preferences */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Exercise Preferences</label>
            <div className="flex flex-wrap gap-2">
              {EXERCISE_OPTIONS.map((tag) => {
                const selected = formData.exercisePreferences.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => togglePreference(tag)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      selected
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Health Constraints & Contraindications */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-rose-300 flex items-center space-x-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Health Constraints & Allergens (Safety Filter)</span>
              </label>
              <span className="text-[10px] text-slate-400">Items tagged will be safely excluded</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {COMMON_CONSTRAINTS.map((tag) => {
                const selected = formData.healthConstraints.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleConstraint(tag)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      selected
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {/* Custom constraint adder */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customConstraint}
                onChange={(e) => setCustomConstraint(e.target.value)}
                placeholder="Add other condition or allergy (e.g. cold air, peanuts)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500/50"
              />
              <button
                type="button"
                onClick={addCustomConstraint}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-all"
              >
                Add
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-emerald-500/20 flex items-center space-x-2 transition-all disabled:opacity-50"
            >
              <span>{loading ? 'Saving Profile...' : 'Save & Continue to Organ Systems'}</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
