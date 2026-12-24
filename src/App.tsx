/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { INITIAL_ROLE_TRACKS } from './data/marketTrends';
import { RoleTrack, SkillItem, PersonalizedRoadmap, UserProfile } from './types';
import { Navbar } from './components/Navbar';
import { DomainSelector } from './components/DomainSelector';
import { InteractivePieChart } from './components/InteractivePieChart';
import { SkillSelector } from './components/SkillSelector';
import { GapAnalysisDashboard } from './components/GapAnalysisDashboard';
import { AISkillGapAnalyzer } from './components/AISkillGapAnalyzer';
import { MarketTrendsView } from './components/MarketTrendsView';
import { RoadmapView } from './components/RoadmapView';
import { AdminPortal } from './components/AdminPortal';
import { AuthModal } from './components/AuthModal';
import { ProfileDrawer } from './components/ProfileDrawer';
import { generatePersonalizedRoadmap } from './lib/roadmapGenerator';
import {
  supabase,
  getProfile,
  saveProfile,
  persistAssessment,
  persistRoadmap,
  fetchUserRoadmaps
} from './lib/supabase';
import { ShieldCheck, Sparkles, TrendingUp, Compass, Award } from 'lucide-react';
import DataRain from '@/components/ui/data-rain';
import avatarImg from './assets/images/avatar_engineer_user_1791936723654.jpg';
import { MascotProvider, useMascot } from './context/MascotContext';
import { MascotWidget } from './components/MascotWidget';
import { TimeMachineSwitcher } from './components/TimeMachineSwitcher';
import { BouncerCheckpoint } from './components/BouncerCheckpoint';
import { CareerPassAndFeedback } from './components/CareerPassAndFeedback';

function AppContent() {
  const { era, recommendSection, isBouncerOpen, setIsBouncerOpen } = useMascot();
  const [activeTab, setActiveTab] = useState<'detector' | 'trends' | 'roadmap' | 'admin'>('detector');
  const [roles, setRoles] = useState<RoleTrack[]>(INITIAL_ROLE_TRACKS);
  const [currentRoleId, setCurrentRoleId] = useState<string>('ai-ml-engineer');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  // Active role data
  const currentRole = useMemo(() => {
    return roles.find((r) => r.id === currentRoleId) || roles[0];
  }, [roles, currentRoleId]);

  const [skills, setSkills] = useState<SkillItem[]>(currentRole.skills);

  // Sync skills when current role ID changes (preserved bug fix)
  useEffect(() => {
    const role = roles.find((r) => r.id === currentRoleId) || roles[0];
    setSkills(role.skills);
    setSelectedSkillId(role.skills[0]?.id || null);
  }, [currentRoleId]);

  // Auth & Profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

  // Roadmap & Persistence state
  const [roadmap, setRoadmap] = useState<PersonalizedRoadmap>(() =>
    generatePersonalizedRoadmap(currentRole, currentRole.skills)
  );
  const [savedRoadmaps, setSavedRoadmaps] = useState<PersonalizedRoadmap[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // IntersectionObserver for fast 600ms once-per-section Barnaby recommendations
  useEffect(() => {
    const sections: Array<{ id: string; msg: string }> = [
      { id: 'sec-matrix', msg: 'Try clicking a slice on the concentric matrix to inspect and tune its proficiency.' },
      { id: 'sec-ai-analyzer', msg: 'Ready for a tailored study sprint? Hit Analyze My Skill Gaps with AI right here.' },
      { id: 'sec-gap-audit', msg: 'Click any Critical Gap card to jump directly to calibrating that competency.' },
      { id: 'vip-feedback-vault', msg: 'Test my smug mode in Roast My Form—or tune my mood in the Feedback Ledger.' },
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.id === entry.target.id);
            if (match) {
              recommendSection(match.id, match.msg);
            }
          }
        });
      },
      { threshold: 0.35 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [activeTab, recommendSection]);

  // Initialize Auth Listener & Session Check
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        getProfile(session.user).then((p) => {
          setUserProfile(p);
          if (p.target_role) {
            setCurrentRoleId(p.target_role);
          }
          fetchUserRoadmaps(session.user.id).then(setSavedRoadmaps);
        });
      } else {
        const isGuest = localStorage.getItem('skillgap_guest_mode') === 'true';
        if (isGuest) {
          const guestId = localStorage.getItem('skillgap_guest_id') || 'guest_user';
          setUserProfile({
            id: guestId,
            email: 'guest-session@local',
            full_name: 'Guest Professional',
            target_role: 'ai-ml-engineer',
            experience_level: 'Mid-Level (3-5 yrs)',
          });
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const p = await getProfile(session.user);
        setUserProfile(p);
        fetchUserRoadmaps(session.user.id).then(setSavedRoadmaps);
      } else {
        const isGuest = localStorage.getItem('skillgap_guest_mode') === 'true';
        if (!isGuest) {
          setUserProfile(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Update proficiency for a specific skill without resetting selection
  const handleUpdateProficiency = (skillId: string, newLevel: number) => {
    const updated = skills.map((s) =>
      s.id === skillId ? { ...s, personalProficiency: newLevel } : s
    );
    setSkills(updated);
    setSelectedSkillId(skillId);

    // Update role's master skills list
    setRoles((prev) =>
      prev.map((r) => (r.id === currentRoleId ? { ...r, skills: updated } : r))
    );

    // Auto-recalculate deterministic roadmap while preserving completed milestone IDs
    const regenerated = generatePersonalizedRoadmap(currentRole, updated);
    setRoadmap((prev) => ({
      ...regenerated,
      completedMilestoneIds: prev.completedMilestoneIds,
    }));
  };

  // Add custom skill
  const handleAddCustomSkill = (newSkillData: Omit<SkillItem, 'id'>) => {
    const newSkill: SkillItem = {
      ...newSkillData,
      id: `custom_${Date.now()}`,
    };
    const updated = [newSkill, ...skills];
    setSkills(updated);
    setSelectedSkillId(newSkill.id);
    setRoles((prev) =>
      prev.map((r) => (r.id === currentRoleId ? { ...r, skills: updated } : r))
    );
    const regenerated = generatePersonalizedRoadmap(currentRole, updated);
    setRoadmap(regenerated);
  };

  // Remove skill
  const handleRemoveSkill = (skillId: string) => {
    const updated = skills.filter((s) => s.id !== skillId);
    setSkills(updated);
    if (selectedSkillId === skillId) {
      setSelectedSkillId(updated[0]?.id || null);
    }
    setRoles((prev) =>
      prev.map((r) => (r.id === currentRoleId ? { ...r, skills: updated } : r))
    );
    const regenerated = generatePersonalizedRoadmap(currentRole, updated);
    setRoadmap(regenerated);
  };

  // Toggle milestone completion
  const handleToggleMilestone = (milestoneId: string) => {
    setRoadmap((prev) => {
      const exists = prev.completedMilestoneIds.includes(milestoneId);
      const nextCompleted = exists
        ? prev.completedMilestoneIds.filter((id) => id !== milestoneId)
        : [...prev.completedMilestoneIds, milestoneId];

      const updatedRoadmap = {
        ...prev,
        completedMilestoneIds: nextCompleted,
        updatedAt: new Date().toISOString(),
      };

      if (userProfile) {
        persistRoadmap(userProfile.id, updatedRoadmap);
      }

      return updatedRoadmap;
    });
  };

  // Save progress action
  const handleSaveProgress = async () => {
    if (!userProfile) {
      setIsAuthModalOpen(true);
      return;
    }

    setIsSaving(true);
    setSaveNotice(null);

    try {
      await persistRoadmap(userProfile.id, roadmap);
      const totalDemand = skills.reduce((acc, s) => acc + s.marketDemand, 0) || 1;
      const totalUser = skills.reduce(
        (acc, s) => acc + Math.min(s.personalProficiency, s.marketDemand),
        0
      );
      const readiness = Math.round((totalUser / totalDemand) * 100);

      await persistAssessment(
        userProfile.id,
        currentRole.id,
        currentRole.title,
        skills,
        readiness
      );

      setSavedRoadmaps((prev) => {
        const filtered = prev.filter((r) => r.id !== roadmap.id);
        return [roadmap, ...filtered];
      });

      setSaveNotice('Learning roadmap and competency assessment saved successfully.');
      setTimeout(() => setSaveNotice(null), 4000);
    } catch {
      setSaveNotice('Assessment saved to session cache.');
    } finally {
      setIsSaving(false);
    }
  };

  // Profile update
  const handleUpdateProfile = async (updated: UserProfile) => {
    setUserProfile(updated);
    await saveProfile(updated);
    if (updated.target_role && updated.target_role !== currentRoleId) {
      setCurrentRoleId(updated.target_role);
    }
  };

  // Sign out
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('skillgap_guest_mode');
    localStorage.removeItem('skillgap_guest_id');
    setUserProfile(null);
    setIsProfileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 3-Zone Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={userProfile}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenProfile={() => setIsProfileDrawerOpen(true)}
        avatarUrl={avatarImg}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Modern 21st.dev Hero Section with subtle glow & futuristic aesthetic */}
        <section className="bg-gradient-to-b from-[#131722] to-[#0E1118] border border-slate-800/80 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          {/* Ambient Interactive Data Rain Canvas */}
          <DataRain
            fullscreen={false}
            count={900}
            flowSpeed={era === '2077' ? 1.05 : era === '1999' ? 0.5 : 0.65}
            autopilot={false}
            palette={
              era === '1999'
                ? { calm: '#34D399', mid: '#FBBF24', hot: '#10B981' }
                : era === '2010'
                ? { calm: '#0284C7', mid: '#38BDF8', hot: '#0369A1' }
                : era === '2077'
                ? { calm: '#00F0FF', mid: '#06B6D4', hot: '#FF3B6B' }
                : { calm: '#22D3EE', mid: '#38BDF8', hot: '#0EA5E9' }
            }
            className={`${era === '2010' ? 'opacity-20' : era === '2077' ? 'opacity-35' : 'opacity-25'} pointer-events-none`}
          />

          <div
            className={`absolute bottom-0 left-1/3 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${
              era === '1999'
                ? 'bg-emerald-500/15'
                : era === '2010'
                ? 'bg-sky-400/20'
                : era === '2077'
                ? 'bg-cyan-400/18'
                : 'bg-cyan-500/10'
            }`}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wide uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Enterprise Labor Analytics · 2025–2026 Tech Benchmarks</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
                AI-Powered Skill Gap Analytics Platform
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl font-normal">
                Compare your personal proficiency levels against live industry demand using concentric pie visualizations.
                Synthesize customized week-by-week learning plans with server-side AI intelligence and persistent session tracking.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('detector')}
                  className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-[0_1px_0_rgba(255,255,255,0.16)_inset,0_6px_16px_rgba(2,6,23,0.35)] whitespace-nowrap cursor-pointer border focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    activeTab === 'detector'
                      ? 'bg-cyan-600 text-white border-cyan-400/40 hover:bg-cyan-500'
                      : 'bg-[#161c28] border-slate-700 text-slate-300 hover:text-white hover:bg-[#1a2233]'
                  }`}
                >
                  Skill Gap Detector
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('roadmap')}
                  className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-[0_1px_0_rgba(255,255,255,0.16)_inset,0_6px_16px_rgba(2,6,23,0.35)] whitespace-nowrap cursor-pointer border focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    activeTab === 'roadmap'
                      ? 'bg-cyan-600 text-white border-cyan-400/40 hover:bg-cyan-500'
                      : 'bg-[#161c28] border-slate-700 text-slate-300 hover:text-white hover:bg-[#1a2233]'
                  }`}
                >
                  Learning Roadmap
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('trends')}
                  className={`px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-[0_1px_0_rgba(255,255,255,0.16)_inset,0_6px_16px_rgba(2,6,23,0.35)] whitespace-nowrap cursor-pointer border focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    activeTab === 'trends'
                      ? 'bg-cyan-600 text-white border-cyan-400/40 hover:bg-cyan-500'
                      : 'bg-[#161c28] border-slate-700 text-slate-300 hover:text-white hover:bg-[#1a2233]'
                  }`}
                >
                  Explore Market Trends
                </button>

                <button
                  type="button"
                  onClick={() => setIsBouncerOpen(true)}
                  data-mascot-hint="Step up to Barnaby's entrance security checkpoint—trivia check, 3-strike lockout, and VIP bypass code."
                  className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md whitespace-nowrap cursor-pointer border bg-[#161c28] border-[#8F704B]/60 text-[#E8D6B5] hover:bg-[#1e2638] inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-[#E8D6B5]" />
                  <span>Bouncer Gate</span>
                </button>
              </div>
            </div>

            {/* Live Track Benchmark Snapshot Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                data-mascot-hint="Live summary of your selected career track's demand index, average compensation, and top market skills."
                className="relative w-full max-w-md rounded-2xl overflow-hidden border border-slate-800 bg-[#0E121A] shadow-2xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block">
                      Live Track Snapshot
                    </span>
                    <h2 className="text-sm font-bold text-white mt-0.5">{currentRole.title}</h2>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 px-2.5 py-1 rounded-lg tabular-nums">
                    {currentRole.marketDemandIndex}% Demand
                  </span>
                </div>

                <div className="space-y-2.5">
                  {currentRole.skills.slice(0, 3).map((sk) => (
                    <div key={sk.id} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-300 font-medium truncate pr-2">{sk.name}</span>
                        <span className="font-mono text-cyan-400 tabular-nums">{sk.marketDemand}% req</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                          style={{ width: `${sk.personalProficiency}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                  <span>Avg Comp: <strong className="text-white">{currentRole.averageSalary}</strong></span>
                  <span className="text-cyan-400 font-bold">{currentRole.annualOpenings} Postings</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Tab 1: Interactive Detector, AI Analyzer & Pie Chart */}
        {activeTab === 'detector' && (
          <div className="space-y-8">
            {/* 1. Domain Selection placed above the pie chart of market readiness */}
            <DomainSelector
              roles={roles}
              currentRoleId={currentRoleId}
              onSelectRole={(rId) => {
                setCurrentRoleId(rId);
                const targetR = roles.find((r) => r.id === rId);
                if (targetR) {
                  const reg = generatePersonalizedRoadmap(targetR, targetR.skills);
                  setRoadmap(reg);
                }
              }}
            />

            {/* 2. Interactive Pie Chart of Market Demand vs Personal Proficiency */}
            <div id="sec-matrix" data-mascot-hint="Concentric dual-ring chart comparing industry market demand (outer) against your proficiency (inner).">
              <InteractivePieChart
                skills={skills}
                selectedSkillId={selectedSkillId}
                onSelectSkill={setSelectedSkillId}
                onUpdateProficiency={handleUpdateProficiency}
              />
            </div>

            {/* 3. REAL AI-Powered Skill Gap Analyzer */}
            <div id="sec-ai-analyzer">
              <AISkillGapAnalyzer
                currentRole={currentRole}
                skills={skills}
                experienceLevel={userProfile?.experience_level || 'Mid-Level (3-5 yrs)'}
              />
            </div>

            {/* 4. Deterministic Gap Analysis Dashboard with prominent readiness score */}
            <div id="sec-gap-audit">
              <GapAnalysisDashboard
                currentRole={currentRole}
                skills={skills}
                onGenerateRoadmap={() => setActiveTab('roadmap')}
                onSelectSkill={setSelectedSkillId}
              />
            </div>

            {/* 5. Skill Inventory Calibrator & Custom Skills */}
            <SkillSelector
              currentRole={currentRole}
              skills={skills}
              onUpdateProficiency={handleUpdateProficiency}
              onAddCustomSkill={handleAddCustomSkill}
              onRemoveSkill={handleRemoveSkill}
              selectedSkillId={selectedSkillId}
              onSelectSkill={setSelectedSkillId}
            />
          </div>
        )}

        {/* Tab 2: Market Trends View */}
        {activeTab === 'trends' && <MarketTrendsView />}

        {/* Tab 3: Personalized Learning Roadmap View */}
        {activeTab === 'roadmap' && (
          <RoadmapView
            roadmap={roadmap}
            onToggleMilestone={handleToggleMilestone}
            onSaveProgress={handleSaveProgress}
            isSaving={isSaving}
            saveNotice={saveNotice}
          />
        )}

        {/* Tab 4: Admin Portal (credentials: admin / 2008) */}
        {activeTab === 'admin' && (
          <AdminPortal
            roles={roles}
            onUpdateRoles={(updatedRoles) => {
              setRoles(updatedRoles);
              const active = updatedRoles.find((r) => r.id === currentRoleId) || updatedRoles[0];
              if (active) {
                setSkills(active.skills);
                const reg = generatePersonalizedRoadmap(active, active.skills);
                setRoadmap(reg);
              }
            }}
            onClose={() => setActiveTab('detector')}
          />
        )}
        {/* Interactive VIP Career Pass (Roast My Form) & Guest Feedback Ledger */}
        <CareerPassAndFeedback />
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-[#0B0D12] pt-8 pb-28 text-xs text-slate-500 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-300">SkillGap Engine</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span>21st.dev Dark SaaS Analytics & AI Diagnostics</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('detector')}
              className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Skill Gap Detector
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('trends')}
              className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Market Trends
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('roadmap')}
              className="text-slate-400 hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Learning Roadmap
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
              getProfile(session.user).then(setUserProfile);
            }
          });
        }}
      />

      {/* Profile Drawer */}
      {userProfile && (
        <ProfileDrawer
          isOpen={isProfileDrawerOpen}
          onClose={() => setIsProfileDrawerOpen(false)}
          profile={userProfile}
          roles={roles}
          onUpdateProfile={handleUpdateProfile}
          onSignOut={handleSignOut}
          savedRoadmaps={savedRoadmaps}
        />
      )}

      {/* Bouncer Security Checkpoint Modal */}
      <BouncerCheckpoint
        isOpen={isBouncerOpen}
        onClose={() => setIsBouncerOpen(false)}
      />

      {/* Bottom-Left Time Machine Era Switcher */}
      <TimeMachineSwitcher />

      {/* Bottom-Right Interactive 3D Barnaby Mascot */}
      <MascotWidget />
    </div>
  );
}

export default function App() {
  return (
    <MascotProvider>
      <AppContent />
    </MascotProvider>
  );
}
