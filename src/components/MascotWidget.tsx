import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import {
  ERA_IDENTITIES,
  MOOD_VISUALS,
  MascotEra,
  MascotMood,
} from '../data/mascotDialogue';
import { useMascot } from '../context/MascotContext';

export interface BarnabyHeadProps {
  era: MascotEra;
  mood: MascotMood;
  size?: number;
  bouncerCostume?: boolean;
  sunglassesLifted?: boolean;
  reducedMotion?: boolean;
  trackMouse?: boolean;
}

const PixelBarnaby1999: React.FC<{ mood: MascotMood; size: number; eyeGlow: string }> = ({
  mood,
  size,
  eyeGlow,
}) => {
  const isSmug = mood === 'smug';
  const isAnnoyed = mood === 'annoyed';
  const isBored = mood === 'bored';
  const isSad = mood === 'sad';

  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="block"
      aria-hidden="true"
    >
      {/* Ear tufts */}
      <rect x="2" y="1" width="2" height="2" fill="#4B5563" />
      <rect x="12" y="1" width="2" height="2" fill="#4B5563" />
      <rect x="3" y="2" width="1" height="1" fill="#9CA3AF" />
      <rect x="12" y="2" width="1" height="1" fill="#9CA3AF" />

      {/* Pixel head shell */}
      <rect x="3" y="2" width="10" height="1" fill="#374151" />
      <rect x="2" y="3" width="12" height="9" fill="#1F2937" />
      <rect x="3" y="12" width="10" height="1" fill="#111827" />
      {/* Retro border highlights */}
      <rect x="2" y="3" width="1" height="8" fill="#6B7280" />
      <rect x="13" y="3" width="1" height="8" fill="#0F172A" />

      {/* Facial mask disc */}
      <rect x="3" y="4" width="10" height="7" fill="#334155" />
      <rect x="4" y="4" width="8" height="6" fill="#1E293B" />

      {/* Yellow retro eyes */}
      <rect x="4" y="5" width="3" height="3" fill={isAnnoyed ? '#EF4444' : '#FACC15'} />
      <rect x="9" y="5" width="3" height="3" fill={isAnnoyed ? '#EF4444' : '#FACC15'} />

      {/* Eyelid overlays for mood */}
      {(isBored || isSad) && (
        <>
          <rect x="4" y="5" width="3" height="1" fill="#1E293B" />
          <rect x="9" y="5" width="3" height="1" fill="#1E293B" />
        </>
      )}
      {isSmug && <rect x="4" y="5" width="3" height="1" fill="#1E293B" />}

      {/* Pupils */}
      <rect
        x={isSmug || isBored ? '6' : '5'}
        y={isSad ? '7' : '6'}
        width="1"
        height="1"
        fill="#0F172A"
      />
      <rect
        x={isSmug || isBored ? '11' : '10'}
        y={isSad ? '7' : '6'}
        width="1"
        height="1"
        fill="#0F172A"
      />

      {/* Crisp pixel brows */}
      {isAnnoyed && (
        <>
          <rect x="4" y="4" width="2" height="1" fill="#E5E7EB" />
          <rect x="6" y="5" width="1" height="1" fill="#E5E7EB" />
          <rect x="10" y="4" width="2" height="1" fill="#E5E7EB" />
          <rect x="9" y="5" width="1" height="1" fill="#E5E7EB" />
        </>
      )}
      {isSmug && <rect x="9" y="3" width="3" height="1" fill={eyeGlow} />}

      {/* Cyan retro monocle on right eye (viewer right) */}
      <rect x="8" y="4" width="5" height="1" fill="#22D3EE" />
      <rect x="8" y="8" width="5" height="1" fill="#22D3EE" />
      <rect x="8" y="4" width="1" height="5" fill="#22D3EE" />
      <rect x="12" y="4" width="1" height="5" fill="#22D3EE" />
      <rect x="13" y="8" width="1" height="4" fill="#06B6D4" />

      {/* Beak */}
      <rect x="7" y="8" width="2" height="2" fill="#D97706" />
      <rect x="7" y="9" width="2" height="1" fill="#F59E0B" />
      {isSmug && <rect x="9" y="9" width="1" height="1" fill="#FDE68A" />}

      {/* Red pixel bowtie */}
      <rect x="4" y="12" width="3" height="2" fill="#DC2626" />
      <rect x="9" y="12" width="3" height="2" fill="#DC2626" />
      <rect x="7" y="12" width="2" height="2" fill="#FDE68A" />
      <rect x="5" y="13" width="1" height="1" fill="#991B1B" />
      <rect x="10" y="13" width="1" height="1" fill="#991B1B" />
    </svg>
  );
};

export const BarnabyHead: React.FC<BarnabyHeadProps> = ({
  era,
  mood,
  size = 64,
  bouncerCostume = false,
  sunglassesLifted = false,
  reducedMotion = false,
  trackMouse = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const targetRotRef = useRef({ rx: 0, ry: 0 });
  const currentRotRef = useRef({ rx: 0, ry: 0, vx: 0, vy: 0 });
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });

  const visual = MOOD_VISUALS[mood];

  // Damped spring head cursor tracking (rotateY ±18°, rotateX ±14°)
  useEffect(() => {
    if (reducedMotion || !trackMouse || era === '1999') {
      targetRotRef.current = { rx: 0, ry: 0 };
      if (headRef.current) {
        headRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
      }
      return;
    }

    const onMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
      targetRotRef.current = {
        ry: dx * 18,
        rx: -dy * 14,
      };
      setPupilOffset({ x: dx * 2.2, y: dy * 1.8 });
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    let rafId = 0;
    const step = () => {
      const stiffness = 0.14;
      const damping = 0.72;
      const c = currentRotRef.current;
      const t = targetRotRef.current;
      c.vx = (c.vx + (t.rx - c.rx) * stiffness) * damping;
      c.vy = (c.vy + (t.ry - c.ry) * stiffness) * damping;
      c.rx += c.vx;
      c.ry += c.vy;
      if (headRef.current) {
        headRef.current.style.transform = `rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, [era, reducedMotion, trackMouse]);

  // Mood-specific eye / eyelid / brow / monocle geometry
  const eyelidHeight =
    mood === 'bored'
      ? 56
      : mood === 'neutral'
      ? 18
      : mood === 'sad'
      ? 26
      : mood === 'smug'
      ? 42
      : mood === 'annoyed'
      ? 24
      : 0;

  const leftBrowStyle: React.CSSProperties =
    mood === 'annoyed'
      ? { transform: 'rotate(24deg) translateY(2px)' }
      : mood === 'sad'
      ? { transform: 'rotate(-16deg) translateY(1px)' }
      : mood === 'missed_you' || mood === 'happy'
      ? { transform: 'rotate(-4deg) translateY(-3px)' }
      : mood === 'smug'
      ? { transform: 'rotate(4deg) translateY(1px)' }
      : { transform: 'rotate(0deg) translateY(0px)' };

  const rightBrowStyle: React.CSSProperties =
    mood === 'annoyed'
      ? { transform: 'rotate(-24deg) translateY(2px)' }
      : mood === 'sad'
      ? { transform: 'rotate(16deg) translateY(1px)' }
      : mood === 'missed_you' || mood === 'happy'
      ? { transform: 'rotate(4deg) translateY(-3px)' }
      : mood === 'smug'
      ? { transform: 'rotate(-14deg) translateY(-5px)' }
      : { transform: 'rotate(0deg) translateY(0px)' };

  const pupilShiftX =
    mood === 'bored' ? 2.8 : mood === 'smug' ? 2.6 : reducedMotion ? 0 : pupilOffset.x;
  const pupilShiftY =
    mood === 'sad' ? 2.4 : mood === 'bored' ? 0.8 : reducedMotion ? 0 : pupilOffset.y;
  const pupilScale = mood === 'missed_you' ? 1.2 : mood === 'happy' ? 1.08 : 1;

  const monocleTilt = mood === 'annoyed' ? 14 : mood === 'smug' ? -10 : 0;

  // Era head shell styles (zero purple gradients!)
  const shellStyle: React.CSSProperties =
    era === '2010'
      ? {
          background: 'linear-gradient(180deg, #38BDF8 0%, #0284C7 52%, #0C4A6E 100%)',
          boxShadow: '0 8px 20px rgba(2,132,199,0.55), inset 0 2px 3px rgba(255,255,255,0.65)',
          border: '1.5px solid #7DD3FC',
        }
      : era === '2077'
      ? {
          background: 'linear-gradient(160deg, #0F172A 0%, #0B2538 55%, #07131E 100%)',
          boxShadow: '0 0 18px rgba(34,211,238,0.45), inset 0 0 12px rgba(34,211,238,0.28)',
          border: '1.5px solid #22D3EE',
        }
      : {
          // NOW: obsidian, bronze & champagne
          background: 'linear-gradient(160deg, #27221E 0%, #141210 55%, #0B0A09 100%)',
          boxShadow: '0 10px 24px rgba(0,0,0,0.65), inset 0 1.5px 2px rgba(232,214,181,0.38)',
          border: '1.5px solid #8F704B',
        };

  const maskStyle: React.CSSProperties =
    era === '2010'
      ? {
          background: 'linear-gradient(180deg, #E0F2FE 0%, #BAE6FD 100%)',
          border: '1px solid #38BDF8',
        }
      : era === '2077'
      ? {
          background: 'radial-gradient(circle at 50% 40%, #102A3A 0%, #07131E 100%)',
          border: '1px solid rgba(34,211,238,0.55)',
        }
      : {
          background: 'radial-gradient(circle at 50% 35%, #3C3228 0%, #1D1814 100%)',
          border: '1px solid rgba(217,197,160,0.35)',
        };

  const scale = size / 64;
  const moodAnimClass = reducedMotion ? '' : `barnaby-anim-${mood}`;

  return (
    <div
      ref={containerRef}
      data-barnaby-preserve="true"
      style={{
        width: size,
        height: size,
        perspective: '600px',
      }}
      className="relative flex items-center justify-center select-none"
    >
      {/* Dynamic Mood Ring Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-[-4px] rounded-full transition-all duration-300 pointer-events-none"
        style={{
          boxShadow: `0 0 0 2px ${visual.ringColor}, 0 0 18px ${visual.ringColor}`,
        }}
      />

      {era === '1999' && !bouncerCostume ? (
        <div className={moodAnimClass}>
          <PixelBarnaby1999 mood={mood} size={size} eyeGlow={visual.eyeGlow} />
        </div>
      ) : (
        <div
          className={moodAnimClass}
          style={{
            width: 64,
            height: 64,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            ref={headRef}
            className="relative w-16 h-16"
            style={{
              transformStyle: 'preserve-3d',
              transition: reducedMotion ? 'none' : undefined,
            }}
          >
            {/* Layer 1 (translateZ(4px)): Ear tufts */}
            <div
              style={{ transform: 'translateZ(4px)' }}
              className="absolute inset-x-0 top-0 pointer-events-none"
            >
              <div
                style={{
                  background:
                    era === '2077'
                      ? '#22D3EE'
                      : era === '2010'
                      ? '#0284C7'
                      : '#8F704B',
                  clipPath: 'polygon(10% 100%, 25% 0%, 100% 65%)',
                }}
                className="w-5 h-5 absolute left-1 -top-1 rounded-sm"
              />
              <div
                style={{
                  background:
                    era === '2077'
                      ? '#22D3EE'
                      : era === '2010'
                      ? '#0284C7'
                      : '#8F704B',
                  clipPath: 'polygon(90% 100%, 75% 0%, 0% 65%)',
                }}
                className="w-5 h-5 absolute right-1 -top-1 rounded-sm"
              />
            </div>

            {/* Layer 2 (translateZ(12px)): Rounded head shell */}
            <div
              style={{ ...shellStyle, transform: 'translateZ(12px)' }}
              className="absolute inset-1 rounded-[22px] overflow-hidden"
            >
              {/* Web 2.0 Glossy top sheen for 2010 */}
              {era === '2010' && (
                <div
                  className="absolute top-0.5 left-1 right-1 h-5 rounded-t-[18px] rounded-b-[100%]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.08) 100%)',
                  }}
                />
              )}
              {/* Cybernetic scanline detail for 2077 */}
              {era === '2077' && (
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(34,211,238,0.28) 3px, rgba(34,211,238,0.28) 4px)',
                  }}
                />
              )}
            </div>

            {/* Coiled security earpiece (Bouncer Costume) */}
            {bouncerCostume && (
              <div
                style={{ transform: 'translateZ(16px)' }}
                className="absolute -right-1 top-6 w-2.5 h-6 flex flex-col items-center pointer-events-none"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-500" />
                <div className="w-0.5 h-3.5 border-l-2 border-dashed border-slate-400" />
              </div>
            )}

            {/* Layer 3 (translateZ(18px)): Facial mask disc */}
            <div
              style={{ ...maskStyle, transform: 'translateZ(18px)' }}
              className="absolute left-2.5 right-2.5 top-3.5 bottom-3 rounded-[18px]"
            >
              {/* Cheerful cheek smile curve for happy mood */}
              {mood === 'happy' && (
                <>
                  <div className="absolute left-1 bottom-2 w-2.5 h-1 border-b-2 border-[#E8D6B5]/80 rounded-full" />
                  <div className="absolute right-1 bottom-2 w-2.5 h-1 border-b-2 border-[#E8D6B5]/80 rounded-full" />
                </>
              )}
            </div>

            {/* Layer 4 (translateZ(24px)): Dual animated eyes, pupils, dynamic eyelids & right-eye monocle/scanner */}
            <div
              style={{ transform: 'translateZ(24px)' }}
              className="absolute left-3 right-3 top-5 flex items-center justify-between px-1"
            >
              {/* Left Eye */}
              <div
                className="relative w-4 h-4 rounded-full bg-[#090B0F] overflow-hidden border border-slate-700/70"
                style={{
                  boxShadow: `0 0 8px ${era === '2077' ? '#22D3EE' : visual.eyeGlow}`,
                }}
              >
                <div
                  className="absolute w-2.5 h-2.5 rounded-full top-[3px] left-[3px] transition-transform duration-150"
                  style={{
                    background:
                      era === '2077'
                        ? '#22D3EE'
                        : mood === 'annoyed'
                        ? '#E44235'
                        : visual.eyeGlow,
                    transform: `translate(${pupilShiftX}px, ${pupilShiftY}px) scale(${pupilScale})`,
                  }}
                >
                  <div className="w-1 h-1 rounded-full bg-slate-950 m-[3px]" />
                  <div className="absolute top-[1px] right-[1px] w-[3px] h-[3px] rounded-full bg-white" />
                </div>
                <div
                  className="absolute inset-x-0 top-0 bg-[#1B1714] transition-all duration-200"
                  style={{
                    height: `${eyelidHeight}%`,
                    background:
                      era === '2010' ? '#0284C7' : era === '2077' ? '#0B2538' : '#1E1915',
                  }}
                />
              </div>

              {/* Right Eye + Monocle / Scanner */}
              <div className="relative">
                <div
                  className="relative w-4 h-4 rounded-full bg-[#090B0F] overflow-hidden border border-slate-700/70"
                  style={{
                    boxShadow: `0 0 8px ${era === '2077' ? '#FF3D9A' : visual.eyeGlow}`,
                  }}
                >
                  <div
                    className="absolute w-2.5 h-2.5 rounded-full top-[3px] left-[3px] transition-transform duration-150"
                    style={{
                      background:
                        era === '2077'
                          ? '#FF3D9A'
                          : mood === 'annoyed'
                          ? '#E44235'
                          : visual.eyeGlow,
                      transform: `translate(${pupilShiftX}px, ${pupilShiftY}px) scale(${pupilScale})`,
                    }}
                  >
                    <div className="w-1 h-1 rounded-full bg-slate-950 m-[3px]" />
                    <div className="absolute top-[1px] right-[1px] w-[3px] h-[3px] rounded-full bg-white" />
                  </div>
                  <div
                    className="absolute inset-x-0 top-0 transition-all duration-200"
                    style={{
                      height: `${mood === 'smug' ? 22 : eyelidHeight}%`,
                      background:
                        era === '2010' ? '#0284C7' : era === '2077' ? '#0B2538' : '#1E1915',
                    }}
                  />
                </div>

                {/* Gold monocle / cyan scanner ring */}
                {!bouncerCostume && (
                  <div
                    className="pointer-events-none absolute -inset-[2px] rounded-full transition-transform duration-200"
                    style={{
                      border:
                        era === '2077'
                          ? '1.5px solid #22D3EE'
                          : era === '2010'
                          ? '1.5px solid #BAE6FD'
                          : '1.5px solid #D4AF37',
                      boxShadow:
                        era === '2077'
                          ? '0 0 8px rgba(34,211,238,0.85)'
                          : '0 1px 2px rgba(0,0,0,0.6)',
                      transform: `rotate(${monocleTilt}deg)`,
                    }}
                  >
                    <div
                      className="absolute -bottom-3 -right-[1px] w-[1px] h-3"
                      style={{
                        background:
                          era === '2077'
                            ? '#22D3EE'
                            : era === '2010'
                            ? '#7DD3FC'
                            : '#D4AF37',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Polarized Bouncer Sunglasses (lifts when entry granted!) */}
            {bouncerCostume && (
              <div
                style={{
                  transform: `translateZ(28px) translateY(${sunglassesLifted ? -12 : 0}px) rotate(${
                    sunglassesLifted ? -8 : 0
                  }deg)`,
                  transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="absolute left-2.5 right-2.5 top-[18px] flex items-center justify-center gap-0.5 pointer-events-none"
              >
                <div className="w-5 h-3.5 rounded-b-md bg-gradient-to-br from-slate-700 via-slate-950 to-black border border-slate-500 shadow-md relative overflow-hidden">
                  <div className="absolute -top-1 left-0.5 w-2 h-5 bg-white/20 rotate-25" />
                </div>
                <div className="w-1.5 h-0.5 bg-slate-400" />
                <div className="w-5 h-3.5 rounded-b-md bg-gradient-to-br from-slate-700 via-slate-950 to-black border border-slate-500 shadow-md relative overflow-hidden">
                  <div className="absolute -top-1 left-0.5 w-2 h-5 bg-white/20 rotate-25" />
                </div>
              </div>
            )}

            {/* Layer 5 (translateZ(30px)): Expressive articulated eyebrows */}
            <div
              style={{ transform: 'translateZ(30px)' }}
              className="absolute left-3.5 right-3.5 top-4 flex items-center justify-between px-0.5 pointer-events-none"
            >
              <div
                className="w-4 h-[2.5px] rounded-full transition-transform duration-200"
                style={{
                  ...leftBrowStyle,
                  background:
                    era === '2077' ? '#22D3EE' : era === '2010' ? '#F0F9FF' : '#E8D6B5',
                }}
              />
              <div
                className="w-4 h-[2.5px] rounded-full transition-transform duration-200"
                style={{
                  ...rightBrowStyle,
                  background:
                    era === '2077' ? '#22D3EE' : era === '2010' ? '#F0F9FF' : '#E8D6B5',
                }}
              />
            </div>

            {/* Layer 6 (translateZ(34px)): Sculpted bronze beak, smug smirk, and crimson bowtie / bouncer blazer */}
            <div
              style={{ transform: 'translateZ(34px)' }}
              className="absolute inset-x-0 bottom-0 flex flex-col items-center pointer-events-none"
            >
              {/* Beak + conditional golden smug smirk */}
              <div className="relative mb-1.5">
                <div
                  className="w-3.5 h-3"
                  style={{
                    background:
                      era === '2077'
                        ? 'linear-gradient(180deg, #67E8F9 0%, #0891B2 100%)'
                        : 'linear-gradient(180deg, #E8B878 0%, #8F602A 100%)',
                    clipPath: 'polygon(50% 100%, 0% 0%, 100% 0%)',
                  }}
                />
                {mood === 'smug' && (
                  <div
                    className="w-2.5 h-1.5 border-b-2 border-r-2 rounded-br-full absolute -right-2.5 top-0.5"
                    style={{ borderColor: '#FDE68A' }}
                  />
                )}
              </div>

              {bouncerCostume ? (
                /* Bouncer blazer, white collar, crimson tie & gold SEC badge */
                <div className="w-12 h-5 rounded-t-sm bg-[#0F172A] border-t border-slate-700 relative flex justify-center overflow-hidden shadow-md">
                  {/* White shirt collar */}
                  <div
                    className="w-5 h-3 bg-white"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                  />
                  {/* Crimson tie */}
                  <div
                    className="w-2 h-4 bg-[#DC2626] absolute top-1"
                    style={{ clipPath: 'polygon(20% 0, 80% 0, 100% 80%, 50% 100%, 0 80%)' }}
                  />
                  {/* Gold SEC shield badge */}
                  <div className="absolute right-1 top-1.5 px-0.5 rounded-[2px] bg-[#EAB308] text-[#111318] font-black text-[5px] leading-tight tracking-tighter border border-yellow-200">
                    SEC
                  </div>
                </div>
              ) : (
                /* Crimson bowtie with champagne knot */
                <div className="relative flex items-center justify-center mb-0.5">
                  <div
                    className="w-3 h-2.5 bg-[#B91C1C]"
                    style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                  />
                  <div className="w-2 h-2 rounded-full bg-[#E8D6B5] border border-[#8F704B] -mx-0.5 z-10" />
                  <div
                    className="w-3 h-2.5 bg-[#B91C1C]"
                    style={{ clipPath: 'polygon(100% 0, 0 50%, 100% 100%)' }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const MascotWidget: React.FC = () => {
  const {
    era,
    mood,
    bubble,
    dismissBubble,
    touchGuideActive,
    toggleTouchGuide,
    reducedMotion,
    triggerCategory,
  } = useMascot();

  const identity = ERA_IDENTITIES[era];
  const moodVisual = MOOD_VISUALS[mood];

  return (
    <div
      data-mascot-control="true"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 no-print"
    >
      {/* Speech Bubble — single clean priority slot, stacked vertically above Barnaby */}
      {bubble && (
        <div
          key={bubble.id}
          role="status"
          aria-live="polite"
          className={`w-[260px] sm:w-[290px] rounded-2xl bg-[#10141D]/95 backdrop-blur-md border p-3.5 shadow-2xl text-left ${
            reducedMotion ? '' : 'barnaby-bubble-in'
          }`}
          style={{
            borderColor: moodVisual.ringColor,
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-800/80">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E8D6B5] truncate">
              {bubble.header}
            </span>
            <button
              type="button"
              onClick={dismissBubble}
              aria-label="Dismiss Barnaby message"
              className="p-0.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{bubble.message}</p>
        </div>
      )}

      {/* Controls Row: Touch Guide Toggle (?) + Interactive 3D Barnaby */}
      <div className="flex items-end gap-2.5">
        <button
          type="button"
          data-barnaby-preserve="true"
          onClick={toggleTouchGuide}
          aria-pressed={touchGuideActive}
          aria-label="Toggle Touch Guide explanations"
          title="Touch Guide: tap hinted elements for instant explanations"
          className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            touchGuideActive
              ? 'bg-cyan-500 text-slate-950 border-cyan-300'
              : 'bg-[#121620] text-slate-300 border-slate-700 hover:text-white hover:border-cyan-400/60'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        <button
          type="button"
          data-barnaby-preserve="true"
          onClick={() => triggerCategory('welcome', { force: true })}
          aria-label={`${identity.name}, mood ${moodVisual.label}. Click for greeting.`}
          className="relative rounded-full p-1 bg-[#0B0D12]/90 border border-slate-800/90 shadow-2xl cursor-pointer transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <BarnabyHead
            era={era}
            mood={mood}
            size={64}
            reducedMotion={reducedMotion}
            trackMouse={!reducedMotion}
          />
        </button>
      </div>
    </div>
  );
};
