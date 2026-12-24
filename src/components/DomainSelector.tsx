import React from 'react';
import { RoleTrack } from '../types';
import { Check, Cpu, Code2, Cloud, Database, ShieldAlert, Sparkles } from 'lucide-react';

interface DomainSelectorProps {
  roles: RoleTrack[];
  currentRoleId: string;
  onSelectRole: (roleId: string) => void;
}

// Consistent icons mapped to technical domains
const getRoleIcon = (roleId: string) => {
  switch (roleId) {
    case 'ai-ml-engineer':
      return Cpu;
    case 'fullstack-engineer':
      return Code2;
    case 'cloud-platform-engineer':
      return Cloud;
    case 'data-engineer':
      return Database;
    case 'cybersecurity-engineer':
      return ShieldAlert;
    default:
      return Sparkles;
  }
};

export const DomainSelector: React.FC<DomainSelectorProps> = ({
  roles,
  currentRoleId,
  onSelectRole,
}) => {
  const currentRole = roles.find((r) => r.id === currentRoleId) || roles[0];

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-800/80 gap-3 relative z-10">
        <div>
          <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
            Target Domain Track · Step 1
          </span>
          <h2 className="text-base font-bold text-white mt-0.5 tracking-tight flex items-center gap-2">
            <span>Select Technical Career Domain</span>
          </h2>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-400">
          <span>Active Track Demand: <strong className="text-cyan-400 font-bold">{currentRole.marketDemandIndex}%</strong></span>
          <span aria-hidden="true" className="text-slate-700">·</span>
          <span>Open Postings: <strong className="text-emerald-400 font-bold">{currentRole.annualOpenings}</strong></span>
        </div>
      </div>

      {/* Domain Selection Cards Grid with Consistent Icons, Clean Spacing & Hover Effects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 relative z-10">
        {roles.map((role) => {
          const isSelected = role.id === currentRoleId;
          const RoleIcon = getRoleIcon(role.id);

          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onSelectRole(role.id)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 relative cursor-pointer group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                isSelected
                  ? 'border-cyan-500/80 bg-[#141c2c] shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_10px_24px_-12px_rgba(6,182,212,0.4)] ring-1 ring-cyan-500/35 -translate-y-0.5'
                  : 'border-slate-800/90 bg-[#161b27]/60 hover:border-slate-700 hover:bg-[#1a2030] hover:-translate-y-0.5'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-1 mb-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-slate-800/60 text-slate-400 group-hover:text-cyan-400 group-hover:bg-cyan-950/40 border border-slate-700/60'
                    }`}
                  >
                    <RoleIcon className="w-3.5 h-3.5" />
                  </div>

                  {isSelected ? (
                    <span className="w-4 h-4 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 group-hover:text-slate-400 transition-colors">
                      {role.marketDemandIndex}%
                    </span>
                  )}
                </div>

                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 group-hover:text-cyan-400 transition-colors truncate block">
                  {role.category}
                </span>

                <h3 className="text-xs font-bold text-white leading-snug group-hover:text-cyan-300 transition-colors mt-0.5">
                  {role.title}
                </h3>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                <span className={isSelected ? 'text-cyan-400 font-semibold' : 'text-slate-400 group-hover:text-slate-300'}>
                  {role.marketDemandIndex}% Demand
                </span>
                <span className="text-slate-500 text-[10px]">{role.annualOpenings}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
