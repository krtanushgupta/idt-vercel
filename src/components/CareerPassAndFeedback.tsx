import React, { useState } from 'react';
import { Star, ShieldCheck, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useMascot } from '../context/MascotContext';

export const CareerPassAndFeedback: React.FC = () => {
  const {
    feedbackAverage,
    feedbackRatings,
    addFeedbackRating,
    baselineMood,
    setMoodOverride,
    showBubble,
    triggerCategory,
    setIsBouncerOpen,
  } = useMascot();

  // VIP Table Pass / Roast My Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skillChips, setSkillChips] = useState<string>('4');
  const [targetDate, setTargetDate] = useState('');
  const [fieldError, setFieldError] = useState<{ field: string; message: string } | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  // Runaway Button state
  const [dodgeAttempts, setDodgeAttempts] = useState(0);
  const [buttonOffset, setButtonOffset] = useState({ x: 0, y: 0 });
  const [surrendered, setSurrendered] = useState(false);

  const roast = (field: string, roastLine: string, fixLine: string) => {
    setSubmittedOk(false);
    setFieldError({ field, message: `${roastLine} Fix: ${fixLine}` });
    setMoodOverride('smug', 16000);
    showBubble({
      source: 'roast',
      message: `${roastLine} Fix: ${fixLine}`,
      durationMs: 6000,
    });
  };

  const handleSubmitPass = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      return roast('name', 'A nameless VIP pass? Mysterious, yet useless.', 'Enter your full name.');
    }
    if (trimmedName.length < 3) {
      return roast('name', 'Two letters? Even my bowtie has more substance.', 'Use at least 3 characters.');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return roast(
        'email',
        'That email looks like a typo from 1999 dial-up.',
        'Provide a valid address like alex@domain.com.'
      );
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      return roast(
        'phone',
        'I cannot reach you on a number shorter than a postcode.',
        'Enter 7 to 15 numeric digits.'
      );
    }

    const chipVal = Number(skillChips);
    if (!Number.isFinite(chipVal) || chipVal < 1 || chipVal > 12) {
      return roast(
        'chips',
        'Trying to audit zero or ninety-nine skills at once?',
        'Pick a chip range between 1 and 12 focus skills.'
      );
    }

    if (!targetDate) {
      return roast('date', 'No deadline means eternal procrastination.', 'Select a target milestone date.');
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const chosen = new Date(`${targetDate}T00:00:00`);
    if (chosen < today) {
      return roast(
        'date',
        'Unless my Time Machine actually rewinds calendars, that date already passed.',
        'Pick today or a future date.'
      );
    }

    setFieldError(null);
    setSubmittedOk(true);
    setMoodOverride('happy', 10000);
    showBubble({
      source: 'roast',
      message: `Impeccably formatted, ${trimmedName}! Your VIP Career Pass is spotless.`,
      durationMs: 5600,
    });
  };

  const handleRunawayHover = () => {
    if (surrendered) return;
    const next = dodgeAttempts + 1;
    setDodgeAttempts(next);

    if (next >= 5) {
      setSurrendered(true);
      setButtonOffset({ x: 0, y: 0 });
      setMoodOverride('annoyed', 10000);
      triggerCategory('surrender', { force: true, customMood: 'annoyed', overrideMs: 10000 });
      return;
    }

    const dx = (Math.random() > 0.5 ? 1 : -1) * (48 + Math.floor(Math.random() * 68));
    const dy = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.floor(Math.random() * 18));
    setButtonOffset({ x: dx, y: dy });

    if (next >= 2) {
      setMoodOverride('annoyed', 10000);
      triggerCategory('runaway', { force: true, customMood: 'annoyed', overrideMs: 10000 });
    }
  };

  return (
    <section
      id="vip-feedback-vault"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 no-print"
    >
      {/* Roast My Form: VIP Career Pass */}
      <div
        data-mascot-hint="Submit your VIP Career Pass—or make an error and watch Barnaby switch to smug mode to roast it with a clear fix."
        className="lg:col-span-7 bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-800/80">
          <div>
            <span className="text-[11px] font-semibold text-[#E8D6B5] uppercase tracking-wider block">
              VIP Table Pass · Roast My Form
            </span>
            <h3 className="text-base font-bold text-white mt-0.5 tracking-tight">
              Reserve Your Study Sprint Pass
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setIsBouncerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#171d2b] border border-[#8F704B]/60 text-[#E8D6B5] hover:bg-[#1e2638] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Open Bouncer Gate</span>
          </button>
        </div>

        <form onSubmit={handleSubmitPass} noValidate className="pt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan Patel"
                data-mascot-hint="Enter your full name (minimum 3 characters) for your sprint pass."
                className={`w-full px-3 py-2 text-xs bg-[#0B0D12] border rounded-xl text-white focus:outline-none ${
                  fieldError?.field === 'name'
                    ? 'border-amber-400'
                    : 'border-slate-700 focus:border-cyan-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@domain.com"
                data-mascot-hint="Must be a valid email format with @ and domain."
                className={`w-full px-3 py-2 text-xs bg-[#0B0D12] border rounded-xl text-white focus:outline-none ${
                  fieldError?.field === 'email'
                    ? 'border-amber-400'
                    : 'border-slate-700 focus:border-cyan-400'
                }`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 234 5678"
                data-mascot-hint="Enter 7 to 15 digits for reminder notifications."
                className={`w-full px-3 py-2 text-xs bg-[#0B0D12] border rounded-xl text-white focus:outline-none ${
                  fieldError?.field === 'phone'
                    ? 'border-amber-400'
                    : 'border-slate-700 focus:border-cyan-400'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">
                  Skill Chips (1–12)
                </label>
                <input
                  type="number"
                  value={skillChips}
                  onChange={(e) => setSkillChips(e.target.value)}
                  className={`w-full px-3 py-2 text-xs font-mono bg-[#0B0D12] border rounded-xl text-white focus:outline-none ${
                    fieldError?.field === 'chips'
                      ? 'border-amber-400'
                      : 'border-slate-700 focus:border-cyan-400'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-400 mb-1">Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className={`w-full px-2.5 py-2 text-xs font-mono bg-[#0B0D12] border rounded-xl text-white focus:outline-none ${
                    fieldError?.field === 'date'
                      ? 'border-amber-400'
                      : 'border-slate-700 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>
          </div>

          {fieldError && (
            <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/35 flex items-start gap-2 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{fieldError.message}</span>
            </div>
          )}

          {submittedOk && (
            <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/35 flex items-start gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>VIP Career Pass validated and locked in! Barnaby approves.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Validate Pass</span>
            </button>

            <button
              type="button"
              onMouseEnter={handleRunawayHover}
              onClick={() => {
                if (surrendered) {
                  setDodgeAttempts(0);
                  setSurrendered(false);
                  showBubble({
                    source: 'commentary',
                    message: 'Reset the Runaway Button. Try not to torment it twice.',
                    durationMs: 4200,
                  });
                } else {
                  handleRunawayHover();
                }
              }}
              data-runaway="true"
              style={{
                transform: `translate(${buttonOffset.x}px, ${buttonOffset.y}px)`,
                transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-700 bg-[#171d2b] text-slate-300 hover:text-white cursor-pointer"
            >
              {surrendered ? 'Okay fine, I surrender' : 'Skip Audit'}
            </button>
          </div>
        </form>
      </div>

      {/* Guest Feedback Ledger driving Barnaby's baseline mood */}
      <div
        data-mascot-hint="Rate your experience from 1 to 5 stars. Your rolling average sets Barnaby's baseline mood: ≥4.0 happy, 3.0–3.9 neutral, <3.0 sad."
        className="lg:col-span-5 bg-[#121620] border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between"
      >
        <div>
          <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
            Guest Feedback Ledger
          </span>
          <h3 className="text-base font-bold text-white mt-0.5 tracking-tight">
            Tune Barnaby’s Baseline Mood
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Average rating drives Barnaby’s resting expression: ≥4.0 happy, 3.0–3.9 neutral, under 3.0 sad. Active annoyed, missed-you, and smug overrides stay protected.
          </p>

          <div className="mt-5 p-4 rounded-xl bg-[#0D111A] border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block">
                Ledger Average ({feedbackRatings.length} ratings)
              </span>
              <div className="text-3xl font-extrabold font-mono text-white tabular-nums mt-0.5">
                {feedbackAverage.toFixed(1)} <span className="text-sm font-normal text-slate-500">/ 5.0</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-mono uppercase text-slate-400 block">Baseline Mood</span>
              <span className="text-xs font-mono font-bold uppercase text-[#E8D6B5]">
                {baselineMood}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <span className="text-[11px] font-medium text-slate-400 block mb-2">
            Add a rating:
          </span>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => addFeedbackRating(star)}
                className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-[#161c28] border border-slate-700/80 hover:border-cyan-400 text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Star className="w-4 h-4 fill-[#E8D6B5] text-[#E8D6B5]" />
                <span className="text-[11px] font-mono font-bold">{star}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
