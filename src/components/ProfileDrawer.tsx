import React, { useState } from 'react';
import { UserProfile, RoleTrack, PersonalizedRoadmap } from '../types';
import { User, X, Check, Save, LogOut } from 'lucide-react';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  roles: RoleTrack[];
  onUpdateProfile: (updated: UserProfile) => Promise<void>;
  onSignOut: () => void;
  savedRoadmaps: PersonalizedRoadmap[];
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  roles,
  onUpdateProfile,
  onSignOut,
  savedRoadmaps,
}) => {
  const [fullName, setFullName] = useState(profile.full_name || '');
  const [targetRole, setTargetRole] = useState(profile.target_role || 'ai-ml-engineer');
  const [expLevel, setExpLevel] = useState(profile.experience_level || 'Mid-Level (3-5 yrs)');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);

    try {
      await onUpdateProfile({
        ...profile,
        full_name: fullName,
        target_role: targetRole,
        experience_level: expLevel,
      });
      setStatusMsg('Profile successfully updated.');
      setTimeout(() => setStatusMsg(null), 3000);
    } catch {
      setStatusMsg('Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm modal-backdrop">
      <div className="bg-[#121620] border-l border-slate-800 shadow-2xl w-full max-w-md h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#161c28]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-cyan-500/15 border border-cyan-500/30 text-sky-400 rounded-xl">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                User Profile & Preferences
              </h3>
              <p className="text-[11px] text-slate-400">
                Manage your credentials and track alignment
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-300">
          {statusMsg && (
            <div className="p-3 bg-cyan-950/35 border border-cyan-500/30 rounded-xl flex items-center gap-2 text-cyan-300">
              <Check className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* User metadata form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Account Email
              </label>
              <input
                type="text"
                disabled
                value={profile.email || 'guest-session@local'}
                className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b]/80 border border-slate-800 rounded-xl text-slate-500 font-mono cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Primary Target Role
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-500 focus:outline-none"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#121620]">
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Experience Level
              </label>
              <select
                value={expLevel}
                onChange={(e) => setExpLevel(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 bg-[#171d2b] border border-slate-700 rounded-xl text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="Entry-Level (0-2 yrs)" className="bg-[#121620]">Entry-Level (0-2 yrs)</option>
                <option value="Mid-Level (3-5 yrs)" className="bg-[#121620]">Mid-Level (3-5 yrs)</option>
                <option value="Senior (6-9 yrs)" className="bg-[#121620]">Senior (6-9 yrs)</option>
                <option value="Staff / Principal (10+ yrs)" className="bg-[#121620]">Staff / Principal (10+ yrs)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md shadow-cyan-900/30 border border-cyan-400/30 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>

          {/* Saved Roadmaps Count */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Saved Roadmaps in Session ({savedRoadmaps.length})
            </h4>
            {savedRoadmaps.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No roadmaps saved yet.</p>
            ) : (
              <div className="space-y-2">
                {savedRoadmaps.map((rm) => (
                  <div
                    key={rm.id}
                    className="p-3 bg-[#161c28] border border-slate-800 rounded-xl text-xs"
                  >
                    <div className="font-bold text-white">{rm.roleTitle}</div>
                    <div className="text-[11px] text-cyan-400 mt-0.5 font-mono">
                      {rm.estimatedTotalWeeks} Weeks · {rm.completedMilestoneIds.length} Milestones Completed
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-[#161c28] flex items-center justify-between">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
