import React, { useState } from 'react';
import { RoleTrack, SkillItem } from '../types';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Save,
  RotateCcw,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  Sliders
} from 'lucide-react';
import { INITIAL_ROLE_TRACKS } from '../data/marketTrends';

interface AdminPortalProps {
  roles: RoleTrack[];
  onUpdateRoles: (newRoles: RoleTrack[]) => void;
  onClose: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  roles,
  onUpdateRoles,
  onClose,
}) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('skillgap_admin_auth') === 'true';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeAdminRoleId, setActiveAdminRoleId] = useState<string>(roles[0]?.id || 'ai-ml-engineer');
  const [editableRoles, setEditableRoles] = useState<RoleTrack[]>(roles);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  const [showAddSkillForm, setShowAddSkillForm] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Core Engineering');
  const [newSkillDemand, setNewSkillDemand] = useState(90);
  const [newSkillGrowth, setNewSkillGrowth] = useState('+40%');
  const [newSkillSalary, setNewSkillSalary] = useState('+$25,000');

  const selectedRole = editableRoles.find((r) => r.id === activeAdminRoleId) || editableRoles[0];

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (username.trim() === 'admin' && password === '2008') {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem('skillgap_admin_auth', 'true');
    } else {
      setAuthError('Invalid credentials. Username must be "admin" and password must be "2008".');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem('skillgap_admin_auth');
    setUsername('');
    setPassword('');
  };

  const handleRolePropChange = (field: keyof RoleTrack, value: any) => {
    const updated = editableRoles.map((r) => {
      if (r.id === activeAdminRoleId) {
        return { ...r, [field]: value };
      }
      return r;
    });
    setEditableRoles(updated);
  };

  const handleSkillDemandChange = (skillId: string, demand: number) => {
    const updated = editableRoles.map((r) => {
      if (r.id === activeAdminRoleId) {
        const updatedSkills = r.skills.map((s) =>
          s.id === skillId ? { ...s, marketDemand: demand } : s
        );
        return { ...r, skills: updatedSkills };
      }
      return r;
    });
    setEditableRoles(updated);
  };

  const handleDeleteSkill = (skillId: string) => {
    const updated = editableRoles.map((r) => {
      if (r.id === activeAdminRoleId) {
        return { ...r, skills: r.skills.filter((s) => s.id !== skillId) };
      }
      return r;
    });
    setEditableRoles(updated);
  };

  const handleAddNewSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    const newSkill: SkillItem = {
      id: `admin_skill_${Date.now()}`,
      name: newSkillName.trim(),
      category: newSkillCategory,
      marketDemand: newSkillDemand,
      personalProficiency: 50,
      importance: 'essential',
      growthYoY: newSkillGrowth,
      medianSalaryImpact: newSkillSalary,
      description: `Curated enterprise competency added via Admin Portal for ${selectedRole.title}.`,
      recommendedLearningWeeks: 4,
      resources: [],
    };

    const updated = editableRoles.map((r) => {
      if (r.id === activeAdminRoleId) {
        return { ...r, skills: [...r.skills, newSkill] };
      }
      return r;
    });

    setEditableRoles(updated);
    setNewSkillName('');
    setShowAddSkillForm(false);
  };

  const handleSaveAllChanges = () => {
    onUpdateRoles(editableRoles);
    setSaveSuccessNotice('Market benchmark overrides published successfully across the platform.');
    setTimeout(() => setSaveSuccessNotice(null), 3500);
  };

  const handleResetToDefaults = () => {
    setEditableRoles(INITIAL_ROLE_TRACKS);
    onUpdateRoles(INITIAL_ROLE_TRACKS);
    setSaveSuccessNotice('Market benchmarks restored to system baseline defaults.');
    setTimeout(() => setSaveSuccessNotice(null), 3500);
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="bg-[#121620] border border-slate-800 rounded-2xl p-8 max-w-md mx-auto shadow-2xl relative overflow-hidden">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-amber-500/15 text-amber-400 rounded-xl flex items-center justify-center mx-auto mb-3 border border-amber-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Admin Portal Access
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Enter administrator credentials to manage industry benchmarks and curriculum catalogs.
          </p>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl flex items-start gap-2 text-xs text-red-300">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Username
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_6px_16px_rgba(8,145,178,0.3)] border border-cyan-400/30 cursor-pointer"
            >
              Sign In as Admin
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs text-slate-400 hover:text-white border border-slate-700 rounded-xl hover:bg-slate-800/40 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Header Bar */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Authenticated Administrator Session: admin</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Market Benchmark & Competency Administration
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Modify industry demand coefficients, salary impact ranges, and active competency catalogs.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveAllChanges}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-colors shadow-md border border-cyan-400/30 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Publish Overrides
          </button>

          <button
            type="button"
            onClick={handleResetToDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-300 bg-[#171d2b] border border-slate-700 rounded-xl hover:bg-[#1e2638] transition-colors cursor-pointer"
            title="Reset all benchmarks to baseline factory defaults"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleAdminLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-red-400 bg-red-950/40 border border-red-500/30 rounded-xl hover:bg-red-900/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Exit Admin
          </button>
        </div>
      </div>

      {saveSuccessNotice && (
        <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl flex items-center gap-2 text-xs text-emerald-300">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccessNotice}</span>
        </div>
      )}

      {/* Select Domain to Administer */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          Select Domain Track to Edit
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {editableRoles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setActiveAdminRoleId(role.id)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                role.id === activeAdminRoleId
                  ? 'border-cyan-500/80 bg-cyan-950/35 shadow-sm ring-1 ring-cyan-500/35'
                  : 'border-slate-800 bg-[#161c28] hover:border-slate-700'
              }`}
            >
              <div className="text-[10px] font-semibold text-cyan-400 uppercase">
                {role.category}
              </div>
              <div className="text-xs font-bold text-white mt-0.5 truncate">
                {role.title}
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-1">
                Demand: {role.marketDemandIndex}%
              </div>
            </button>
          ))}
        </div>

        {/* Selected Domain Meta Parameters Form */}
        <div className="mt-6 pt-6 border-t border-slate-800">
          <h4 className="text-sm font-bold text-white mb-3">
            Domain Meta Parameters: {selectedRole.title}
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Market Demand Index (0–100)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={selectedRole.marketDemandIndex}
                  onChange={(e) => handleRolePropChange('marketDemandIndex', parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-slate-800 rounded cursor-pointer accent-cyan-400"
                />
                <span className="font-mono text-xs font-bold text-cyan-400 w-10 text-right">
                  {selectedRole.marketDemandIndex}%
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Average Salary Range
              </label>
              <input
                type="text"
                value={selectedRole.averageSalary}
                onChange={(e) => handleRolePropChange('averageSalary', e.target.value)}
                className="w-full text-xs px-3 py-2 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Annual Job Openings
              </label>
              <input
                type="text"
                value={selectedRole.annualOpenings}
                onChange={(e) => handleRolePropChange('annualOpenings', e.target.value)}
                className="w-full text-xs px-3 py-2 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Competencies Table Editor */}
        <div className="mt-6 pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-white">
                Track Competencies ({selectedRole.skills.length})
              </h4>
              <p className="text-xs text-slate-400">
                Adjust baseline market demand weights and priority parameters.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddSkillForm(!showAddSkillForm)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 rounded-xl hover:bg-cyan-900/40 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddSkillForm ? 'Close Form' : 'Add Competency'}
            </button>
          </div>

          {showAddSkillForm && (
            <form onSubmit={handleAddNewSkill} className="mb-4 p-4 bg-[#0f131c] border border-slate-800 rounded-xl">
              <h5 className="text-xs font-bold text-white mb-2">New Competency Details</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1">Skill Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Consensus"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-[#171d2b] border border-slate-700 rounded-lg text-white focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1">Category</label>
                  <input
                    type="text"
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-[#171d2b] border border-slate-700 rounded-lg text-white focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1">Demand ({newSkillDemand}%)</label>
                  <input
                    type="range"
                    min="40"
                    max="100"
                    value={newSkillDemand}
                    onChange={(e) => setNewSkillDemand(parseInt(e.target.value, 10))}
                    className="w-full h-2 mt-2 bg-slate-800 rounded accent-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1">Salary Impact</label>
                  <input
                    type="text"
                    value={newSkillSalary}
                    onChange={(e) => setNewSkillSalary(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-[#171d2b] border border-slate-700 rounded-lg text-white focus:border-cyan-400"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setShowAddSkillForm(false)}
                  className="px-3 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-xs font-semibold text-white bg-cyan-600 rounded-lg hover:bg-cyan-500 cursor-pointer"
                >
                  Save to Domain
                </button>
              </div>
            </form>
          )}

          <div className="border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80">
            {selectedRole.skills.map((skill) => (
              <div key={skill.id} className="p-3.5 bg-[#141a27] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="sm:w-1/3">
                  <div className="text-xs font-bold text-white">{skill.name}</div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    <span className="text-cyan-400">{skill.category}</span> · {skill.growthYoY} YoY · {skill.medianSalaryImpact}
                  </div>
                </div>

                <div className="sm:w-1/3 flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 shrink-0">Demand:</span>
                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={skill.marketDemand}
                    onChange={(e) => handleSkillDemandChange(skill.id, parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                  />
                  <span className="font-mono text-xs font-bold text-cyan-400 w-10 text-right">
                    {skill.marketDemand}%
                  </span>
                </div>

                <div className="sm:w-auto flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(skill.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Remove from domain"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
