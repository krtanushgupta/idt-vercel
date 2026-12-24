import React, { useState } from 'react';
import { RoleTrack, SkillItem, AIGapAnalysisResult } from '../types';
import {
  Sparkles,
  RefreshCw,
  AlertCircle,
  Award,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Layers,
  CheckCircle2,
  Calendar,
  Compass,
  FileCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface AISkillGapAnalyzerProps {
  currentRole: RoleTrack;
  skills: SkillItem[];
  experienceLevel?: string;
  onApplyPlanToRoadmap?: (plan: AIGapAnalysisResult) => void;
}

export const AISkillGapAnalyzer: React.FC<AISkillGapAnalyzerProps> = ({
  currentRole,
  skills,
  experienceLevel = 'Mid-Level (3-5 yrs)',
}) => {
  const [analysisResult, setAnalysisResult] = useState<AIGapAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<'all' | 'projects' | 'sprint'>('all');

  const handleRunAnalysis = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const payload = {
        roleId: currentRole.id,
        roleTitle: currentRole.title,
        category: currentRole.category,
        experienceLevel,
        skills: skills.map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          marketDemand: s.marketDemand,
          personalProficiency: s.personalProficiency,
          importance: s.importance,
          growthYoY: s.growthYoY,
        })),
      };

      const res = await fetch('/api/ai/analyze-gap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}: Failed to generate AI analysis.`);
      }

      setAnalysisResult(data);
    } catch (err: any) {
      console.error('AI Analysis failed:', err);
      setErrorMessage(
        err?.message || 'Unable to connect to the AI analysis service. Please check server status or API key.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header and Trigger Banner */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-sky-400 text-xs font-semibold tracking-wide uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>AI Competency Diagnostic Engine</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            AI-Powered Career Gap & Sprint Synthesizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Grounded in your current proficiency assessments and live industry benchmark coefficients for{' '}
            <span className="text-cyan-400 font-medium">{currentRole.title}</span>.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={isLoading}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-cyan-600 hover:bg-cyan-500 transition-all duration-200 shadow-lg shadow-cyan-950/40 border border-cyan-400/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Sparkles className={`w-4 h-4 text-cyan-300 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Analyzing Competency Matrix...' : 'Analyze My Skill Gaps with AI'}</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div className="relative z-10 mt-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 flex items-start gap-3 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-red-300">Analysis Request Notice</p>
            <p className="mt-0.5 text-red-200/90 leading-relaxed">{errorMessage}</p>
            <p className="mt-2 text-[11px] text-slate-400">
              Note: The AI analyzer connects to a secure server-side endpoint. If <code className="text-slate-300 bg-black/40 px-1 py-0.5 rounded font-mono">GEMINI_API_KEY</code> is not yet attached to your environment, configure it via the Secrets panel.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunAnalysis}
            className="px-3 py-1 text-[11px] bg-red-900/40 hover:bg-red-900/60 text-red-200 rounded border border-red-500/30 cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State with Intelligent Multi-Step Diagnostic Visualizer */}
      {isLoading && (
        <div className="relative z-10 mt-8 p-8 sm:p-12 text-center rounded-2xl bg-[#0e111a]/90 border border-slate-700/80 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-cyan-500/[0.03] pointer-events-none animate-pulse" />

          <div className="inline-flex p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 mb-5 relative">
            <Sparkles className="w-8 h-8 text-cyan-400 animate-spin" style={{ animationDuration: '3s' }} />
          </div>

          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Synthesizing Strategic Competency Audit
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5 max-w-lg mx-auto leading-relaxed">
            Running real-time inference on {skills.length} assessed proficiencies against active {currentRole.title} market benchmarks...
          </p>

          {/* Stepped Reasoning Sequence */}
          <div className="max-w-md mx-auto mt-6 space-y-2.5 text-left text-xs font-mono">
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#141a27] border border-slate-800 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Step 1: Normalizing skill vectors against market demand indices</span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#141a27] border border-slate-800 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>Step 2: Calculating enterprise deficit risk & priority ranking</span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#141a27] border border-slate-800 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
              <span>Step 3: Synthesizing customized week-by-week sprint & deliverables</span>
            </div>
          </div>

          <div className="mt-6 max-w-sm h-1.5 bg-slate-800/80 rounded-full mx-auto overflow-hidden">
            <div className="h-full bg-cyan-400 rounded-full animate-pulse w-full" />
          </div>
        </div>
      )}

      {/* Empty State when no analysis has been generated yet */}
      {!isLoading && !analysisResult && !errorMessage && (
        <div className="relative z-10 mt-6 p-8 text-center rounded-xl bg-[#0e111a]/50 border border-slate-800/80">
          <Compass className="w-8 h-8 text-cyan-400/80 mx-auto mb-2.5" />
          <h3 className="text-sm font-semibold text-slate-300">Ready to Generate Personalized AI Analysis</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
            Click <strong className="text-cyan-400">“Analyze My Skill Gaps with AI”</strong> above to run a comprehensive audit.
            The model will evaluate your strongest competencies, prioritize critical deficits, and generate a tailored week-by-week sprint roadmap.
          </p>
        </div>
      )}

      {/* Active Analysis Results Display */}
      {!isLoading && analysisResult && (
        <div className="relative z-10 mt-6 space-y-6">
          {/* Executive Strategic Summary */}
          <div className="p-5 rounded-xl bg-[#161c28] border border-slate-700/80">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span className="font-semibold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                Strategic Synthesis
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Model: {analysisResult.modelUsed} · Generated {new Date(analysisResult.generatedAt).toLocaleTimeString()}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans mt-2">
              {analysisResult.strategicSummary}
            </p>
          </div>

          {/* 2-Column: Strongest Competencies vs Critical Gaps */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Strongest Skills */}
            <div className="p-5 rounded-xl bg-[#0f131c] border border-cyan-500/20">
              <div className="flex items-center gap-2 mb-3">
                <Award className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Identified Strengths & Anchors
                </h3>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Competencies where your proficiency reliably aligns with or exceeds senior industry requirements.
              </p>

              <div className="space-y-3">
                {analysisResult.strongestSkills.map((s, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg bg-[#141a27] border border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{s.skillName}</span>
                      <span className="text-xs font-mono font-bold text-cyan-400">
                        {s.currentProficiency}% Proficient
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {s.rationale}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Critical Gaps & Enterprise Impact */}
            <div className="p-5 rounded-xl bg-[#0f131c] border border-amber-500/20">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  High-Priority Skill Deficits & Production Impact
                </h3>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Specific areas creating bottleneck risk during technical screening or architecture reviews.
              </p>

              <div className="space-y-3">
                {analysisResult.criticalGaps.map((g, idx) => (
                  <div key={idx} className="p-3.5 rounded-lg bg-[#141a27] border border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-200">{g.skillName}</span>
                      <span className="text-xs font-mono font-bold text-amber-400">
                        -{g.gapPercentage}% Deficit
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2 font-mono">
                      <span>Market Demand: {g.marketDemand}%</span>
                      <span>·</span>
                      <span>Your Level: {g.currentProficiency}%</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                      <strong className="text-slate-400">Why it matters:</strong> {g.importanceToRole}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      <strong className="text-slate-500">Business impact:</strong> {g.businessImpact}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Strategic Priority Order */}
          <div className="p-5 rounded-xl bg-[#0f131c] border border-cyan-500/25">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-400" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Suggested Upskilling Sequence & Priority Ranking
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Recommended Weekly Investment
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {analysisResult.priorityOrder.map((item, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-[#141a27] border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold flex items-center justify-center font-mono">
                        {item.priorityRank}
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400 font-semibold">
                        ~{item.suggestedFocusHours} hrs/wk
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-white mt-1">{item.skillName}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {item.urgencyReason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Practical Week-by-Week Learning Sprint */}
          <div className="p-5 rounded-xl bg-[#0f131c] border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Structured Week-by-Week Learning Sprint
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {analysisResult.weekByWeekPlan.length} Milestones
              </span>
            </div>

            <div className="space-y-3">
              {analysisResult.weekByWeekPlan.map((week) => (
                <div key={week.weekNumber} className="p-4 rounded-lg bg-[#141a27] border border-slate-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded">
                        Week {week.weekNumber}
                      </span>
                      <h4 className="text-xs font-bold text-white">{week.weekTitle}</h4>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      Target: ~{week.estimatedWeeklyHours} Hours
                    </span>
                  </div>

                  <div className="text-[11px] text-cyan-300 font-medium mb-2">
                    Focus: {week.focusSkills.join(' · ')}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 pt-2 border-t border-slate-800">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                        Learning Objectives
                      </span>
                      <ul className="space-y-1 list-disc pl-4 text-slate-400 text-xs">
                        {week.learningObjectives.map((obj, i) => (
                          <li key={i}>{obj}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                        Action Steps
                      </span>
                      <ul className="space-y-1 list-disc pl-4 text-slate-400 text-xs">
                        {week.actionSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested Practice Projects & Demonstration Artifacts */}
          <div className="p-5 rounded-xl bg-[#0f131c] border border-slate-800">
            <div className="flex items-center gap-2 mb-4">
              <FileCheck className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white tracking-tight">
                Recommended Portfolio Artifacts & Practice Projects
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysisResult.practiceProjects.map((proj, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-[#141a27] border border-slate-800 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-sky-400 uppercase tracking-wider block">
                      Target Project {idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-white mt-1">{proj.projectTitle}</h4>
                    <div className="text-[11px] text-cyan-400 font-mono mt-1">
                      {proj.targetSkills.join(', ')}
                    </div>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {proj.problemStatement}
                    </p>
                    <div className="mt-3 pt-2 border-t border-slate-800 text-xs">
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block">Architecture:</span>
                      <p className="text-slate-300 text-xs mt-0.5">{proj.architectureOutline}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-2 border-t border-slate-800">
                    <span className="text-[10px] font-semibold text-emerald-400 uppercase block">Proof of Competency:</span>
                    <p className="text-slate-400 text-xs mt-0.5">{proj.evidenceOfCompetency}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
