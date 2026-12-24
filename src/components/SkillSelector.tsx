import React, { useState } from 'react';
import { RoleTrack, SkillItem } from '../types';
import { Plus, Sliders, Trash2, Sparkles } from 'lucide-react';

interface SkillSelectorProps {
  currentRole: RoleTrack;
  skills: SkillItem[];
  onUpdateProficiency: (skillId: string, level: number) => void;
  onAddCustomSkill: (newSkill: Omit<SkillItem, 'id'>) => void;
  onRemoveSkill: (skillId: string) => void;
  selectedSkillId: string | null;
  onSelectSkill: (skillId: string) => void;
}

export const SkillSelector: React.FC<SkillSelectorProps> = ({
  currentRole,
  skills,
  onUpdateProficiency,
  onAddCustomSkill,
  onRemoveSkill,
  selectedSkillId,
  onSelectSkill,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('Core Engineering');
  const [customDemand, setCustomDemand] = useState(85);
  const [customProficiency, setCustomProficiency] = useState(40);
  const [customGrowth, setCustomGrowth] = useState('+45%');

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    onAddCustomSkill({
      name: customName.trim(),
      category: customCategory,
      marketDemand: customDemand,
      personalProficiency: customProficiency,
      importance: 'high_growth',
      growthYoY: customGrowth,
      medianSalaryImpact: '+$20,000',
      description: `Custom competency evaluated for ${currentRole.title}.`,
      recommendedLearningWeeks: 4,
      resources: [],
      isCustom: true,
    });

    setCustomName('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
      {/* Competencies Calibrator Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
              Skill Inventory Calibration · {currentRole.title}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white mt-0.5 tracking-tight">
              Calibrate Personal Competency Levels
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Adjust your self-assessed proficiency against industry benchmarks to compute exact gaps.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-cyan-300 bg-cyan-950/35 border border-cyan-500/30 rounded-xl hover:bg-cyan-900/40 transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {showAddForm ? 'Cancel' : 'Add Custom Skill'}
          </button>
        </div>

        {/* Custom Skill Modal Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateSkill}
            className="mb-6 p-5 bg-[#0f131c] border border-cyan-500/30 rounded-xl"
          >
            <div className="font-semibold text-xs text-white mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>Add Custom Competency to Assessment</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apache Kafka"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-[#171d2b] border border-slate-700 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-[#171d2b] border border-slate-700 rounded-lg text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Market Demand ({customDemand}%)
                </label>
                <input
                  type="range"
                  min="30"
                  max="100"
                  value={customDemand}
                  onChange={(e) => setCustomDemand(parseInt(e.target.value, 10))}
                  className="w-full h-2 mt-2 bg-slate-800 rounded cursor-pointer accent-cyan-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Your Current Level ({customProficiency}%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={customProficiency}
                  onChange={(e) => setCustomProficiency(parseInt(e.target.value, 10))}
                  className="w-full h-2 mt-2 bg-slate-800 rounded cursor-pointer accent-cyan-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-cyan-600 rounded-lg hover:bg-cyan-500 transition-colors cursor-pointer"
              >
                Add Competency
              </button>
            </div>
          </form>
        )}

        {/* Skill Items Rows */}
        <div className="space-y-3">
          {skills.map((skill) => {
            const gap = skill.marketDemand - skill.personalProficiency;
            const isSelected = skill.id === selectedSkillId;

            return (
              <div
                key={skill.id}
                onClick={() => onSelectSkill(skill.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-cyan-500/60 bg-[#141c2c] shadow-lg shadow-slate-950/40 ring-1 ring-cyan-500/30'
                    : 'border-slate-800/90 bg-[#141a27]/80 hover:border-slate-700 hover:bg-[#182030]'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Skill Identity & Metadata */}
                  <div className="lg:w-1/3">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">
                        {skill.name}
                      </h4>
                      {skill.isCustom && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveSkill(skill.id);
                          }}
                          className="text-slate-500 hover:text-red-400 p-0.5 cursor-pointer"
                          title="Remove custom skill"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="text-cyan-400 font-medium">{skill.category}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono tabular-nums text-slate-300">{skill.growthYoY} YoY</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono tabular-nums text-sky-400">{skill.medianSalaryImpact}</span>
                    </div>
                  </div>

                  {/* Market Benchmark vs Proficiency Visual */}
                  <div className="lg:w-1/3 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="text-slate-400">Market Demand: <strong className="text-slate-200">{skill.marketDemand}%</strong></span>
                      <span className="text-slate-400">Your Level: <strong className="text-cyan-400">{skill.personalProficiency}%</strong></span>
                    </div>

                    {/* Dual Progress Track */}
                    <div className="relative w-full h-3 bg-slate-800/90 rounded-full overflow-hidden">
                      {/* Market demand target line/fill */}
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-sky-500/25 rounded-full"
                        style={{ width: `${skill.marketDemand}%` }}
                      ></div>
                      {/* Personal proficiency bar (cyan for skill proficiency) */}
                      <div
                        className={`absolute top-0 bottom-0 left-0 rounded-full transition-all duration-200 ${
                          gap >= 35 ? 'bg-amber-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${skill.personalProficiency}%` }}
                      ></div>
                      {/* Target marker notch */}
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-white z-10 shadow-sm"
                        style={{ left: `${skill.marketDemand}%` }}
                        title={`Target: ${skill.marketDemand}%`}
                      ></div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Deficit: {gap > 0 ? `-${gap}%` : 'Aligned / Parity'}</span>
                      <span className="text-slate-400">Target Line</span>
                    </div>
                  </div>

                  {/* Quick Level Preset Buttons */}
                  <div className="lg:w-1/4 flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {[
                      { label: 'Novice', val: 20 },
                      { label: 'Mid', val: 50 },
                      { label: 'Senior', val: 75 },
                      { label: 'Master', val: 95 },
                    ].map((lvl) => {
                      const isActive = Math.abs(skill.personalProficiency - lvl.val) <= 12;

                      return (
                        <button
                          key={lvl.label}
                          type="button"
                          onClick={() => onUpdateProficiency(skill.id, lvl.val)}
                          className={`flex-1 py-1.5 px-2 text-[11px] font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                            isActive
                              ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-900/30 border border-cyan-400/40'
                              : 'bg-[#182030] text-slate-300 hover:bg-[#1f293d] border border-slate-700/60'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
