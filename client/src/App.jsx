import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingHero from './components/LandingHero';
import ProfileForm from './components/ProfileForm';
import OrganSelector from './components/OrganSelector';
import GoalSelector from './components/GoalSelector';
import RecommendationDashboard from './components/RecommendationDashboard';
import AuthModal from './components/AuthModal';
import HistoryDashboard from './components/HistoryDashboard';
import { apiFetch } from './api';

export default function App() {
  const [activeStep, setActiveStep] = useState('landing');
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(localStorage.getItem('bioSyncToken') || '');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [healthSystems, setHealthSystems] = useState([]);
  const [selectedSystem, setSelectedSystem] = useState('');
  const [selectedGoal, setSelectedGoal] = useState('');
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-fetch profile if token exists on mount
  useEffect(() => {
    async function checkAuth() {
      if (!authToken) return;
      try {
        const res = await apiFetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          // Token invalid or expired
          localStorage.removeItem('bioSyncToken');
          setAuthToken('');
        }
      } catch (err) {
        console.error('Auth verification error:', err);
      }
    }
    checkAuth();
  }, [authToken]);

  // Fetch health systems on load
  useEffect(() => {
    async function loadSystems() {
      try {
        const res = await apiFetch('/api/health-systems');
        if (res.ok) {
          const data = await res.json();
          setHealthSystems(data);
          if (data.length > 0) {
            setSelectedSystem(data[0].key);
            if (data[0].availableGoals && data[0].availableGoals.length > 0) {
              setSelectedGoal(data[0].availableGoals[0]);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load health systems:', err);
      }
    }
    loadSystems();
  }, []);

  const handleAuthSuccess = (authUser, token) => {
    setUser(authUser);
    setAuthToken(token);
  };

  const handleLogout = () => {
    localStorage.removeItem('bioSyncToken');
    setAuthToken('');
    setUser(null);
  };

  const handleProfileSaved = (savedUser) => {
    setUser(savedUser);
    setActiveStep('organ');
  };

  const handleSelectSystem = (systemKey) => {
    setSelectedSystem(systemKey);
    const sys = healthSystems.find((s) => s.key === systemKey);
    if (sys && sys.availableGoals && sys.availableGoals.length > 0) {
      setSelectedGoal(sys.availableGoals[0]);
    }
    setActiveStep('goal');
  };

  const handleDashboardSelectSystem = (systemKey) => {
    setSelectedSystem(systemKey);
    const sys = healthSystems.find((s) => s.key === systemKey);
    if (sys && sys.availableGoals && sys.availableGoals.length > 0) {
      setSelectedGoal(sys.availableGoals[0]);
    }
  };

  const handleGenerateProtocol = async () => {
    if (!selectedSystem || !selectedGoal) return;
    setLoading(true);
    setError(null);

    try {
      let activeUser = user;
      // If user profile is not saved yet, create a default anonymous profile
      if (!activeUser) {
        const userRes = await apiFetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Guest User',
            age: 28,
            gender: 'Standard',
            activityLevel: 'Beginner',
            fitnessLevel: 'Beginner',
            dietaryPreference: 'Any',
            availableTime: 30,
            healthConstraints: []
          })
        });
        if (userRes.ok) {
          activeUser = await userRes.json();
          setUser(activeUser);
        }
      }

      if (!activeUser || !activeUser._id) {
        throw new Error('Please create a user profile first');
      }

      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const res = await apiFetch('/api/recommendations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          userId: activeUser._id,
          targetSystem: selectedSystem,
          goal: selectedGoal
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch recommendations');
      }

      setRecommendations(data);
      setActiveStep('dashboard');

      // Auto-save generated plan to history
      try {
        await apiFetch('/api/history', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            userId: activeUser._id,
            title: `${selectedSystem.charAt(0).toUpperCase() + selectedSystem.slice(1)} ${selectedGoal.replace(/-/g, ' ')} Plan`,
            selectedGoals: [selectedGoal],
            selectedOrgans: [selectedSystem],
            userProfileSnapshot: activeUser,
            recommendations: {
              exercise: data.recommendations?.exercises || [],
              food: data.recommendations?.foods || []
            },
            safetyAudit: {
              warnings: data.safetyFilter?.excludedExercises || [],
              hasContraindications: (data.safetyFilter?.excludedExercises?.length || 0) > 0
            }
          })
        });
      } catch (histErr) {
        console.warn('Auto-save history warning:', histErr);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadPlanFromHistory = (plan) => {
    const targetSys = (plan.selectedOrgans && plan.selectedOrgans[0]) || 'cardiovascular';
    const targetGoal = (plan.selectedGoals && plan.selectedGoals[0]) || 'general-wellness';
    setSelectedSystem(targetSys);
    setSelectedGoal(targetGoal);
    setRecommendations({
      targetSystem: targetSys,
      goal: targetGoal,
      user: plan.userProfileSnapshot || user,
      recommendations: {
        exercises: plan.recommendations?.exercise || plan.recommendations?.exercises || [],
        foods: plan.recommendations?.food || plan.recommendations?.foods || []
      },
      safetyFilter: plan.safetyAudit || { warnings: [], excludedExercises: [], excludedFoods: [] }
    });
    setActiveStep('dashboard');
  };

  const handleReset = () => {
    setActiveStep('organ');
  };

  const currentSystemObj = healthSystems.find((s) => s.key === selectedSystem);
  const currentGoals = currentSystemObj ? currentSystemObj.availableGoals : [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar
        activeStep={activeStep}
        setActiveStep={setActiveStep}
        hasProfile={Boolean(user)}
        hasRecommendations={Boolean(recommendations)}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <main className="flex-1">
        {activeStep === 'landing' && (
          <>
            <LandingHero onStart={() => setActiveStep(user ? 'organ' : 'profile')} />
            <OrganSelector
              systems={healthSystems}
              selectedSystem={selectedSystem}
              onSelectSystem={(key) => {
                setSelectedSystem(key);
                if (!user) {
                  setActiveStep('profile');
                } else {
                  handleSelectSystem(key);
                }
              }}
            />
          </>
        )}

        {activeStep === 'profile' && (
          <ProfileForm onProfileSaved={handleProfileSaved} existingUser={user} />
        )}

        {activeStep === 'organ' && (
          <OrganSelector
            systems={healthSystems}
            selectedSystem={selectedSystem}
            onSelectSystem={handleSelectSystem}
          />
        )}

        {activeStep === 'goal' && (
          <div>
            <div className="max-w-3xl mx-auto px-4 pt-6 flex items-center justify-between">
              <button
                onClick={() => setActiveStep('organ')}
                className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
              >
                <span>← Back to Organ Selection</span>
              </button>
              <span className="text-xs text-emerald-400 font-medium capitalize">
                Selected: {selectedSystem}
              </span>
            </div>

            {error && (
              <div className="max-w-3xl mx-auto px-4 mt-4">
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              </div>
            )}

            <GoalSelector
              goals={currentGoals}
              selectedGoal={selectedGoal}
              onSelectGoal={setSelectedGoal}
              onGenerate={handleGenerateProtocol}
              loading={loading}
            />
          </div>
        )}

        {activeStep === 'dashboard' && recommendations && (
          <RecommendationDashboard
            recommendationsData={recommendations}
            onReset={handleReset}
            userId={user ? user._id : ''}
            authToken={authToken}
            healthSystems={healthSystems}
            selectedSystem={selectedSystem}
            onSelectSystem={handleDashboardSelectSystem}
            currentGoals={currentGoals}
            selectedGoal={selectedGoal}
            onSelectGoal={setSelectedGoal}
            onGenerateProtocol={handleGenerateProtocol}
            loading={loading}
          />
        )}

        {activeStep === 'history' && (
          <HistoryDashboard
            user={user}
            authToken={authToken}
            onLoadPlan={handleLoadPlanFromHistory}
            onNewAssessment={() => setActiveStep(user ? 'organ' : 'profile')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4 text-center text-xs text-slate-500">
        <p className="max-w-2xl mx-auto">
          OrganPulse AI © 2026. All Rights Reserved. • Educational & Wellness Decision Support • AI Natural Language Explanation Layer
        </p>
      </footer>
    </div>
  );
}
