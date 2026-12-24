import React from 'react';
import { Clock } from 'lucide-react';
import { ERA_IDENTITIES, MascotEra } from '../data/mascotDialogue';
import { useMascot } from '../context/MascotContext';

const ERAS: MascotEra[] = ['1999', '2010', 'NOW', '2077'];

const ERA_THEME_NAMES: Record<MascotEra, string> = {
  '1999': 'Retro CRT',
  '2010': 'Web 2.0',
  NOW: 'Dark SaaS',
  '2077': 'Cyber HUD',
};

export const TimeMachineSwitcher: React.FC = () => {
  const { era, setEra } = useMascot();

  return (
    <div
      data-mascot-control="true"
      data-barnaby-preserve="true"
      data-mascot-hint="Switch the entire SkillGap Engine theme and Barnaby between 1999 Retro CRT, 2010 Glossy Web 2.0, NOW Dark SaaS, and 2077 Cyber HUD without resetting timers or moods."
      className="fixed bottom-4 left-4 z-40 flex items-center gap-1 p-1.5 rounded-2xl bg-[#0F131C]/95 backdrop-blur-md border border-slate-700/80 shadow-2xl no-print"
      role="group"
      aria-label="Theme and Time Machine Era Switcher"
    >
      <div className="hidden sm:flex items-center gap-1.5 px-2 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400">
        <Clock className="w-3 h-3 text-cyan-400" />
        <span>Theme</span>
      </div>

      {ERAS.map((id) => {
        const active = era === id;
        const info = ERA_IDENTITIES[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => setEra(id)}
            aria-pressed={active}
            title={`${ERA_THEME_NAMES[id]} · ${info.name} — ${info.description}`}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              active
                ? id === '1999'
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(251,191,36,0.45)]'
                  : id === '2010'
                  ? 'bg-sky-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_10px_rgba(14,165,233,0.45)]'
                  : id === '2077'
                  ? 'bg-cyan-400 text-slate-950 shadow-[0_0_14px_rgba(0,240,255,0.55)]'
                  : 'bg-[#E8D6B5] text-[#111318]'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            {id}
          </button>
        );
      })}

      <span className="hidden md:inline-block pl-1 pr-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 border-l border-slate-700/70 ml-0.5">
        {ERA_THEME_NAMES[era]}
      </span>
    </div>
  );
};
