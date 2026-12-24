import React, { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, Lock, X, KeyRound } from 'lucide-react';
import { BarnabyHead } from './MascotWidget';
import {
  BOUNCER_REJECTIONS,
  BOUNCER_TRIVIA,
  VIP_CODES,
} from '../data/mascotDialogue';
import { useMascot } from '../context/MascotContext';

interface BouncerCheckpointProps {
  isOpen: boolean;
  onClose: () => void;
  onCleared?: () => void;
}

export const BouncerCheckpoint: React.FC<BouncerCheckpointProps> = ({
  isOpen,
  onClose,
  onCleared,
}) => {
  const { era, mood, reducedMotion, setMoodOverride, showBubble } = useMascot();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [lockoutSecs, setLockoutSecs] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'State your credentials or clear the SkillGap trivia check to pass the velvet rope.'
  );
  const [vipCode, setVipCode] = useState('');
  const [granted, setGranted] = useState(false);
  const [rejectionIdx, setRejectionIdx] = useState(0);

  useEffect(() => {
    if (lockoutSecs <= 0) return;
    const t = window.setInterval(() => {
      setLockoutSecs((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [lockoutSecs]);

  useEffect(() => {
    if (!isOpen) return;
    setGranted(false);
    setStatusMessage(
      'Hold it right there. Answer one SkillGap check—or drop the VIP code—to cross the barrier.'
    );
    showBubble({
      source: 'game_assist',
      message: 'Bouncer Barnaby on duty. Answer correctly or try the Supreme VIP code.',
      durationMs: 5600,
    });
  }, [isOpen, showBubble]);

  if (!isOpen) return null;

  const currentQuestion = BOUNCER_TRIVIA[questionIndex % BOUNCER_TRIVIA.length];

  const grantEntry = (msg: string, isVip = false) => {
    setGranted(true);
    setStrikes(0);
    setLockoutSecs(0);
    setMoodOverride('happy', 12000);
    setStatusMessage(msg);
    showBubble({
      source: 'game_assist',
      message: isVip
        ? 'Alright, VIP treatment. Come on in!'
        : 'Verification cleared. Sunglasses lifted—welcome inside!',
      durationMs: 5600,
    });
    window.setTimeout(() => {
      onCleared?.();
      onClose();
    }, 1800);
  };

  const handleAnswer = (optionIdx: number) => {
    if (lockoutSecs > 0 || granted) return;
    if (optionIdx === currentQuestion.correctIndex) {
      grantEntry('Entry granted. Respectable telemetry knowledge.');
      return;
    }

    const nextStrikes = strikes + 1;
    const rejection = BOUNCER_REJECTIONS[rejectionIdx % BOUNCER_REJECTIONS.length];
    setRejectionIdx((i) => i + 1);
    setMoodOverride('annoyed', 10000);

    if (nextStrikes >= 3) {
      setStrikes(0);
      setLockoutSecs(15);
      setStatusMessage(`3 strikes! Security lockout active for 15 seconds. ${rejection}`);
      showBubble({
        source: 'game_assist',
        message: 'Three strikes! Cooling off for 15 seconds behind the laser barrier.',
        durationMs: 5600,
      });
    } else {
      setStrikes(nextStrikes);
      setQuestionIndex((q) => (q + 1) % BOUNCER_TRIVIA.length);
      setStatusMessage(`${rejection} (Strike ${nextStrikes}/3 · Hint: ${currentQuestion.hint})`);
      showBubble({
        source: 'game_assist',
        message: `${rejection} Hint: ${currentQuestion.hint}`,
        durationMs: 5600,
      });
    }
  };

  const handleVipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSecs > 0 || granted) return;
    const cleaned = vipCode.trim().toUpperCase();
    if (VIP_CODES.includes(cleaned)) {
      setStatusMessage('WAIT... YOU KNOW THE SUPREME CODE?!');
      showBubble({
        source: 'game_assist',
        message: 'WAIT... YOU KNOW THE SUPREME CODE?!',
        durationMs: 2400,
      });
      window.setTimeout(() => {
        grantEntry('Alright, VIP treatment. Come on in!', true);
      }, 900);
      return;
    }
    setMoodOverride('annoyed', 9000);
    setStatusMessage('Unrecognized VIP code. Nice try—stick to the trivia check.');
    showBubble({
      source: 'game_assist',
      message: 'That code does not unlock the velvet rope. Try again or answer the trivia.',
      durationMs: 5600,
    });
  };

  return (
    <div
      data-mascot-control="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Barnaby Security Bouncer Checkpoint"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#10141D] border border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#151B27] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
            {granted ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            )}
            <span>Entrance Security Checkpoint · SEC-01</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close security checkpoint"
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bouncer Stage with Velvet Rope / Laser Barrier */}
        <div className="relative pt-8 pb-6 px-6 flex flex-col items-center bg-[#0B0E15] border-b border-slate-800 overflow-hidden">
          <BarnabyHead
            era={era}
            mood={granted ? 'happy' : lockoutSecs > 0 ? 'annoyed' : mood}
            size={92}
            bouncerCostume={true}
            sunglassesLifted={granted}
            reducedMotion={reducedMotion}
            trackMouse={!reducedMotion}
          />

          {/* Velvet rope / laser barrier */}
          <div className="w-full max-w-sm mt-5 relative flex items-center justify-between px-4">
            <div className="w-3 h-7 rounded-t-full bg-[#D4AF37] border border-yellow-200 shadow-md z-10" />
            <div
              className={`flex-1 h-1.5 -mx-1 transition-all duration-500 ${
                granted
                  ? 'bg-emerald-400/30 translate-y-3 opacity-30'
                  : 'bg-[#DC2626] shadow-[0_0_12px_rgba(220,38,38,0.85)] rounded-full'
              }`}
            />
            <div className="w-3 h-7 rounded-t-full bg-[#D4AF37] border border-yellow-200 shadow-md z-10" />
          </div>

          <p
            className={`mt-4 text-xs text-center font-medium max-w-sm leading-relaxed ${
              granted
                ? 'text-emerald-300'
                : lockoutSecs > 0
                ? 'text-red-300'
                : 'text-slate-300'
            }`}
          >
            {statusMessage}
          </p>
        </div>

        {/* Interactive Trivia & VIP Bypass */}
        <div className="p-6 space-y-5">
          {lockoutSecs > 0 ? (
            <div className="p-5 rounded-xl bg-red-950/40 border border-red-500/30 text-center space-y-2">
              <Lock className="w-6 h-6 text-red-400 mx-auto" />
              <div className="text-sm font-bold text-red-200">3-Strike Security Lockout</div>
              <div className="text-xs font-mono text-red-300 tabular-nums">
                Retry unlocked in {lockoutSecs}s
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Trivia Check</span>
                <span className={strikes > 0 ? 'text-amber-400' : 'text-slate-500'}>
                  Strikes: {strikes} / 3
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-white">
                {currentQuestion.prompt}
              </p>
              <div className="space-y-2">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={granted}
                    onClick={() => handleAnswer(idx)}
                    className="w-full text-left px-4 py-2.5 text-xs font-medium rounded-xl border border-slate-700 bg-[#151B27] text-slate-200 hover:border-cyan-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* VIP Code Input */}
          <form onSubmit={handleVipSubmit} className="pt-4 border-t border-slate-800 space-y-2">
            <label className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
              <KeyRound className="w-3.5 h-3.5 text-[#E8D6B5]" />
              <span>Have a VIP Code? (Hint: check the Admin password or try SUPREME)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={vipCode}
                disabled={lockoutSecs > 0 || granted}
                onChange={(e) => setVipCode(e.target.value)}
                placeholder="Enter code..."
                className="flex-1 px-3.5 py-2 text-xs font-mono bg-[#0B0D12] border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={lockoutSecs > 0 || granted}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#E8D6B5] text-[#111318] hover:bg-[#f3e5cb] transition-colors cursor-pointer disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
