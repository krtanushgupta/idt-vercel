import React, { useState } from 'react';
import { SkillItem } from '../types';
import { Sliders, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';

interface InteractivePieChartProps {
  skills: SkillItem[];
  selectedSkillId: string | null;
  onSelectSkill: (id: string) => void;
  onUpdateProficiency: (id: string, newLevel: number) => void;
}

// High-Contrast Non-Purple Analytics Palette for Slices
const SAAS_PALETTE = [
  { fill: '#22D3EE', stroke: '#06B6D4', label: 'Cyan' },
  { fill: '#38BDF8', stroke: '#0284C7', label: 'Sky' },
  { fill: '#3B82F6', stroke: '#2563EB', label: 'Blue' },
  { fill: '#14B8A6', stroke: '#0D9488', label: 'Teal' },
  { fill: '#10B981', stroke: '#059669', label: 'Emerald' },
  { fill: '#F59E0B', stroke: '#D97706', label: 'Amber' },
  { fill: '#F97316', stroke: '#EA580C', label: 'Orange' },
  { fill: '#64748B', stroke: '#475569', label: 'Slate' },
];

export const InteractivePieChart: React.FC<InteractivePieChartProps> = ({
  skills,
  selectedSkillId,
  onSelectSkill,
  onUpdateProficiency,
}) => {
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'concentric' | 'side-by-side' | 'gap-slices'>('concentric');

  // Active skill strictly uses the selected skill so slider calibration never resets
  const activeSkill = skills.find((s) => s.id === selectedSkillId) || skills[0];

  const totalDemand = skills.reduce((acc, s) => acc + s.marketDemand, 0) || 1;
  const totalProficiency = skills.reduce((acc, s) => acc + s.personalProficiency, 0) || 1;

  // SVG Geometry
  const size = 380;
  const center = size / 2;
  const outerRadius = 150;
  const midRadius = 110;
  const innerRadius = 70;
  const donutHole = 42;

  // Calculate angles for concentric donut
  let cumulativeAngle = -Math.PI / 2;
  const sliceAngles = skills.map((skill, index) => {
    const sliceAngle = (2 * Math.PI) / skills.length;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + sliceAngle;
    cumulativeAngle = endAngle;

    const palette = SAAS_PALETTE[index % SAAS_PALETTE.length];
    return {
      skill,
      index,
      startAngle,
      endAngle,
      palette,
    };
  });

  const makeArcPath = (startA: number, endA: number, rIn: number, rOut: number, expand: number = 0) => {
    const adjustedOut = rOut + expand;
    const adjustedIn = Math.max(0, rIn - (expand > 0 ? 2 : 0));
    const padding = 0.02;
    const sA = startA + padding;
    const eA = endA - padding;

    const x1 = center + adjustedOut * Math.cos(sA);
    const y1 = center + adjustedOut * Math.sin(sA);
    const x2 = center + adjustedOut * Math.cos(eA);
    const y2 = center + adjustedOut * Math.sin(eA);

    const x3 = center + adjustedIn * Math.cos(eA);
    const y3 = center + adjustedIn * Math.sin(eA);
    const x4 = center + adjustedIn * Math.cos(sA);
    const y4 = center + adjustedIn * Math.sin(sA);

    const largeArc = eA - sA > Math.PI ? 1 : 0;

    return `M ${x1} ${y1} A ${adjustedOut} ${adjustedOut} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${adjustedIn} ${adjustedIn} 0 ${largeArc} 0 ${x4} ${y4} Z`;
  };

  const overallReadiness = Math.round(
    (skills.reduce((acc, s) => acc + Math.min(s.personalProficiency, s.marketDemand), 0) / totalDemand) * 100
  );

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      {/* Header with Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-800/80 gap-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <span>Market Demand vs. Personal Proficiency Matrix</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Concentric dual-ring radar · Outer arc: Industry Market Demand · Inner arc: Current Proficiency
          </p>
        </div>

        {/* View Mode Segmented Control */}
        <div className="flex items-center p-1 bg-[#181e2b] border border-slate-800 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('concentric')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              viewMode === 'concentric'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Concentric Dual-Ring
          </button>
          <button
            type="button"
            onClick={() => setViewMode('gap-slices')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              viewMode === 'gap-slices'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Deficit Slices
          </button>
          <button
            type="button"
            onClick={() => setViewMode('side-by-side')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              viewMode === 'side-by-side'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Proportional Share
          </button>
        </div>
      </div>

      {/* Main Visualizer Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-6">
        {/* SVG Interactive Pie Chart Area (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center relative">
          <div className="relative w-[340px] h-[340px] sm:w-[380px] sm:h-[380px] flex items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full drop-shadow-2xl transition-all duration-300"
            >
              {/* Concentric Mode */}
              {viewMode === 'concentric' && (
                <g>
                  {/* Outer Ring: Market Demand */}
                  {sliceAngles.map(({ skill, startAngle, endAngle, palette }) => {
                    const isSelected = skill.id === activeSkill?.id;
                    const isHovered = skill.id === hoveredSkillId;
                    const expansion = isSelected || isHovered ? 6 : 0;
                    const dynamicOuter = midRadius + ((outerRadius - midRadius) * skill.marketDemand) / 100;

                    return (
                      <g
                        key={`outer-${skill.id}`}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredSkillId(skill.id)}
                        onMouseLeave={() => setHoveredSkillId(null)}
                        onClick={() => onSelectSkill(skill.id)}
                      >
                        <path
                          d={makeArcPath(startAngle, endAngle, midRadius + 3, dynamicOuter, expansion)}
                          fill={palette.fill}
                          opacity={isSelected ? 1 : 0.85}
                          stroke="#0B0D12"
                          strokeWidth="2"
                          className="transition-all duration-200 hover:opacity-100"
                        />
                      </g>
                    );
                  })}

                  {/* Inner Ring: User Personal Proficiency */}
                  {sliceAngles.map(({ skill, startAngle, endAngle, palette }) => {
                    const isSelected = skill.id === activeSkill?.id;
                    const isHovered = skill.id === hoveredSkillId;
                    const expansion = isSelected || isHovered ? 4 : 0;
                    const dynamicInnerOuter = donutHole + ((midRadius - donutHole - 4) * skill.personalProficiency) / 100;
                    const hasSevereDeficit = skill.marketDemand - skill.personalProficiency >= 35;

                    return (
                      <g
                        key={`inner-${skill.id}`}
                        className="cursor-pointer transition-all duration-200"
                        onMouseEnter={() => setHoveredSkillId(skill.id)}
                        onMouseLeave={() => setHoveredSkillId(null)}
                        onClick={() => onSelectSkill(skill.id)}
                      >
                        <path
                          d={makeArcPath(startAngle, endAngle, donutHole, dynamicInnerOuter, expansion)}
                          fill={hasSevereDeficit ? '#F59E0B' : palette.stroke}
                          opacity={isSelected ? 1 : 0.75}
                          stroke="#0B0D12"
                          strokeWidth="2"
                          className="transition-all duration-200"
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Deficit Mode */}
              {viewMode === 'gap-slices' && (
                <g>
                  {sliceAngles.map(({ skill, startAngle, endAngle }) => {
                    const isSelected = skill.id === activeSkill?.id;
                    const isHovered = skill.id === hoveredSkillId;
                    const expansion = isSelected || isHovered ? 6 : 0;
                    const gap = Math.max(0, skill.marketDemand - skill.personalProficiency);
                    const gapRadius = donutHole + ((outerRadius - donutHole) * gap) / 100;

                    return (
                      <g
                        key={`gap-${skill.id}`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredSkillId(skill.id)}
                        onMouseLeave={() => setHoveredSkillId(null)}
                        onClick={() => onSelectSkill(skill.id)}
                      >
                        <path
                          d={makeArcPath(startAngle, endAngle, donutHole, gapRadius, expansion)}
                          fill={gap >= 35 ? '#EF4444' : gap >= 15 ? '#F59E0B' : '#10B981'}
                          opacity={isSelected ? 1 : 0.85}
                          stroke="#0B0D12"
                          strokeWidth="2"
                          className="transition-all duration-200"
                        />
                      </g>
                    );
                  })}
                </g>
              )}

              {/* Proportional Share Mode */}
              {viewMode === 'side-by-side' && (
                <g>
                  {(() => {
                    let runningAngle = -Math.PI / 2;
                    return skills.map((skill, index) => {
                      const shareAngle = (skill.marketDemand / totalDemand) * 2 * Math.PI;
                      const sA = runningAngle;
                      const eA = runningAngle + shareAngle;
                      runningAngle = eA;

                      const isSelected = skill.id === activeSkill?.id;
                      const isHovered = skill.id === hoveredSkillId;
                      const palette = SAAS_PALETTE[index % SAAS_PALETTE.length];

                      return (
                        <g
                          key={`share-${skill.id}`}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredSkillId(skill.id)}
                          onMouseLeave={() => setHoveredSkillId(null)}
                          onClick={() => onSelectSkill(skill.id)}
                        >
                          <path
                            d={makeArcPath(sA, eA, donutHole, outerRadius, isSelected || isHovered ? 6 : 0)}
                            fill={palette.fill}
                            opacity={isSelected ? 1 : 0.85}
                            stroke="#0B0D12"
                            strokeWidth="2"
                            className="transition-all duration-200"
                          />
                        </g>
                      );
                    });
                  })()}
                </g>
              )}

              {/* Center Donut Hub showing Readiness Benchmark */}
              <circle cx={center} cy={center} r={donutHole - 3} fill="#0e121a" stroke="#1f2638" strokeWidth="2" />
              <text
                x={center}
                y={center - 7}
                textAnchor="middle"
                className="text-[10px] font-semibold fill-slate-400 uppercase tracking-widest"
              >
                MATCH
              </text>
              <text
                x={center}
                y={center + 14}
                textAnchor="middle"
                className="text-base font-extrabold fill-cyan-400 font-mono tabular-nums"
              >
                {overallReadiness}%
              </text>
            </svg>
          </div>

          {/* Chart Key */}
          <div className="flex items-center gap-6 text-xs text-slate-400 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-sky-500 inline-block"></span>
              <span>Outer: Market Demand</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-cyan-400 inline-block"></span>
              <span>Inner: Proficiency</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500 inline-block"></span>
              <span>Deficit Gap (&gt;35%)</span>
            </div>
          </div>
        </div>

        {/* Selected Skill Detailed Inspector (5 Cols) */}
        {activeSkill && (
          <div className="lg:col-span-5 bg-[#0e121b] border border-slate-800 rounded-xl p-5 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
                  {activeSkill.category}
                </span>
                <h4 className="text-base font-bold text-white mt-0.5 leading-snug">
                  {activeSkill.name}
                </h4>
              </div>
              <span className="text-xs font-mono text-sky-400 tabular-nums shrink-0 font-bold bg-sky-950/60 border border-sky-800/40 px-2 py-0.5 rounded">
                {activeSkill.growthYoY} YoY
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              {activeSkill.description}
            </p>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-800">
              <div className="bg-[#141a27] border border-slate-800 rounded-lg p-3">
                <span className="text-[11px] text-slate-400 block">Market Benchmark</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-bold text-white font-mono tabular-nums">
                    {activeSkill.marketDemand}%
                  </span>
                  <span className="text-[11px] text-sky-400">Demand</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div
                    className="bg-sky-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${activeSkill.marketDemand}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-[#141a27] border border-slate-800 rounded-lg p-3">
                <span className="text-[11px] text-slate-400 block">Your Current Level</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-bold text-cyan-400 font-mono tabular-nums">
                    {activeSkill.personalProficiency}%
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {activeSkill.personalProficiency < 30
                      ? 'Novice'
                      : activeSkill.personalProficiency < 65
                      ? 'Mid'
                      : 'Proficient'}
                  </span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full ${
                      activeSkill.marketDemand - activeSkill.personalProficiency >= 35
                        ? 'bg-amber-500'
                        : 'bg-cyan-400'
                    }`}
                    style={{ width: `${activeSkill.personalProficiency}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Gap Analysis Delta Tag */}
            <div className="mt-3 bg-[#141a27] border border-slate-800 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {activeSkill.marketDemand - activeSkill.personalProficiency >= 30 ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <div>
                  <span className="text-xs font-semibold text-slate-200">
                    {activeSkill.marketDemand - activeSkill.personalProficiency >= 30
                      ? 'Priority Skill Deficit'
                      : activeSkill.personalProficiency >= activeSkill.marketDemand
                      ? 'Benchmark Achieved'
                      : 'Moderate Alignment Gap'}
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Est. {activeSkill.recommendedLearningWeeks} weeks to parity
                  </p>
                </div>
              </div>

              <span
                className={`text-sm font-bold font-mono tabular-nums ${
                  activeSkill.marketDemand - activeSkill.personalProficiency >= 30
                    ? 'text-amber-400'
                    : 'text-cyan-400'
                }`}
              >
                {activeSkill.personalProficiency - activeSkill.marketDemand > 0 ? '+' : ''}
                {activeSkill.personalProficiency - activeSkill.marketDemand}%
              </span>
            </div>

            {/* Immediate Interactive Proficiency Calibrator */}
            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-300 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  Calibrate Your Proficiency
                </span>
                <span className="font-mono text-cyan-400 font-bold tabular-nums">
                  {activeSkill.personalProficiency}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={activeSkill.personalProficiency}
                onChange={(e) => onUpdateProficiency(activeSkill.id, parseInt(e.target.value, 10))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>0% Novice</span>
                <span>50% Mid</span>
                <span>100% Expert</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Slices Grid Bar for Quick Selection */}
      <div className="mt-6 pt-5 border-t border-slate-800/80">
        <span className="text-xs font-semibold text-slate-400 block mb-2">
          Click any competency to inspect or calibrate:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {skills.map((skill, index) => {
            const isSelected = skill.id === activeSkill?.id;
            const gap = skill.marketDemand - skill.personalProficiency;
            const palette = SAAS_PALETTE[index % SAAS_PALETTE.length];

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onSelectSkill(skill.id)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  isSelected
                    ? 'border-cyan-500/80 bg-cyan-950/35 shadow-sm ring-1 ring-cyan-500/35'
                    : 'border-slate-800/90 bg-[#141a27]/60 hover:border-slate-700 hover:bg-[#182030]'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: palette.fill }}
                  ></span>
                  <span className="text-xs font-bold text-slate-200 truncate" title={skill.name}>
                    {skill.name}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                  <span>Req: {skill.marketDemand}%</span>
                  <span className={gap >= 30 ? 'text-amber-400 font-semibold' : 'text-cyan-400'}>
                    You: {skill.personalProficiency}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
