import React from 'react';
import { SkillItem, RoleTrack } from '../types';
import { AlertCircle, CheckCircle2, Calendar, ArrowRight, Award, Zap, TrendingUp } from 'lucide-react';

interface GapAnalysisDashboardProps {
  currentRole: RoleTrack;
  skills: SkillItem[];
  onGenerateRoadmap: () => void;
  onSelectSkill: (skillId: string) => void;
}

export const GapAnalysisDashboard: React.FC<GapAnalysisDashboardProps> = ({
  currentRole,
  skills,
  onGenerateRoadmap,
  onSelectSkill,
}) => {
  const totalDemand = skills.reduce((acc, s) => acc + s.marketDemand, 0) || 1;
  const totalUserMet = skills.reduce(
    (acc, s) => acc + Math.min(s.personalProficiency, s.marketDemand),
    0
  );
  const readinessPercentage = Math.round((totalUserMet / totalDemand) * 100);

  // Categorize gaps
  const criticalGaps = skills
    .filter((s) => s.marketDemand - s.personalProficiency >= 30)
    .sort((a, b) => b.marketDemand - a.marketDemand);

  const moderateGaps = skills.filter((s) => {
    const delta = s.marketDemand - s.personalProficiency;
    return delta > 0 && delta < 30;
  });

  const alignedSkills = skills.filter((s) => s.personalProficiency >= s.marketDemand);

  const totalEstimatedWeeks = criticalGaps.reduce(
    (acc, s) => acc + s.recommendedLearningWeeks,
    0
  );

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-slate-800/80 gap-4">
        <div>
          <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
            Gap Diagnostics Engine · Deterministic Metrics
          </span>
          <h3 className="text-base sm:text-lg font-bold text-white mt-0.5 tracking-tight">
            Readiness & Gap Audit for {currentRole.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onGenerateRoadmap}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_8px_20px_rgba(8,145,178,0.3)] border border-cyan-400/30 whitespace-nowrap self-start md:self-auto cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <span>View Learning Roadmap</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Primary KPI Row - Overall Readiness Score is a prominent elegant dashboard card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
        {/* Prominent Readiness Score Card */}
        <div className="p-5 rounded-xl bg-gradient-to-br from-[#1a2033] to-[#121620] border border-cyan-500/30 shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Overall Readiness</span>
            <Award className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono tabular-nums">
              {readinessPercentage}%
            </span>
            <span className="text-xs text-slate-400 font-mono">/ 100%</span>
          </div>
          <div className="w-full bg-slate-800/80 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-cyan-400 h-2 rounded-full transition-all duration-500 shadow-sm shadow-cyan-400/40"
              style={{ width: `${readinessPercentage}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-medium">
            {readinessPercentage >= 80
              ? 'Senior market parity'
              : readinessPercentage >= 60
              ? 'Moderate qualification gap'
              : 'Significant upskilling needed'}
          </div>
        </div>

        {/* Critical Gaps Count Card */}
        <div className="p-5 rounded-xl bg-[#141a27] border border-amber-500/20 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Critical Gaps</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono tabular-nums">
            {criticalGaps.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Competencies with deficit &gt; 30% against market
          </div>
        </div>

        {/* Time to Parity Card */}
        <div className="p-5 rounded-xl bg-[#141a27] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Est. Timeline</span>
            <Calendar className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-white font-mono tabular-nums">
            {Math.max(4, totalEstimatedWeeks)} <span className="text-lg font-normal text-slate-400 font-sans">wks</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Based on 8–12 dedicated focus hours/week
          </div>
        </div>

        {/* Aligned Competencies Card */}
        <div className="p-5 rounded-xl bg-[#141a27] border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Aligned Skills</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono tabular-nums">
            {alignedSkills.length} <span className="text-lg font-normal text-slate-400 font-sans">/ {skills.length}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-2">
            Meeting or exceeding industry bar
          </div>
        </div>
      </div>

      {/* Critical Deficits Breakdown List */}
      <div className="mt-8 pt-6 border-t border-slate-800/80">
        <h4 className="text-xs sm:text-sm font-bold text-white mb-3 uppercase tracking-wider flex items-center gap-2">
          <span>Priority Remediation Deficits</span>
          <span className="text-xs font-normal text-slate-400 lowercase">({criticalGaps.length} identified)</span>
        </h4>

        {criticalGaps.length === 0 ? (
          <div className="p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
            No critical gaps detected. Your competencies currently align with baseline market standards for this track.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {criticalGaps.map((skill) => {
              const gap = skill.marketDemand - skill.personalProficiency;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => onSelectSkill(skill.id)}
                  className="text-left w-full p-4 bg-[#141a27]/80 border border-slate-800 rounded-xl hover:border-cyan-500/50 transition-all cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_8px_18px_-12px_rgba(2,6,23,0.7)]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wider block">
                        {skill.category}
                      </span>
                      <h5 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors mt-0.5">
                        {skill.name}
                      </h5>
                    </div>
                    <span className="text-xs font-mono font-bold text-amber-400 tabular-nums bg-amber-950/60 border border-amber-800/40 px-1.5 py-0.5 rounded">
                      -{gap}%
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                    <span>Market Req: <strong className="text-slate-300">{skill.marketDemand}%</strong></span>
                    <span>Your Level: <strong className="text-cyan-400">{skill.personalProficiency}%</strong></span>
                  </div>

                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-amber-400 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${skill.personalProficiency}%` }}
                    ></div>
                  </div>

                  <div className="mt-2.5 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Est. {skill.recommendedLearningWeeks} wks to close</span>
                    <span className="text-sky-400 font-medium group-hover:text-cyan-300 transition-colors">Inspect →</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
