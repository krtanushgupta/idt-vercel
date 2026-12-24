import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ERA_IDENTITIES,
  MOOD_VISUALS,
  MascotCategory,
  MascotEra,
  MascotMood,
  pickDialogue,
} from '../data/mascotDialogue';

export type BubbleSource =
  | 'commentary'
  | 'recommendation'
  | 'roast'
  | 'assist'
  | 'game_assist';

export interface ActiveBubble {
  id: number;
  source: BubbleSource;
  priority: number;
  header: string;
  message: string;
  hintKey?: string;
}

const SOURCE_PRIORITY: Record<BubbleSource, number> = {
  game_assist: 5,
  assist: 4,
  roast: 3,
  recommendation: 2,
  commentary: 1,
};

const FEEDBACK_STORAGE_KEY = 'skillgap_barnaby_feedback_v1';
const ERA_STORAGE_KEY = 'skillgap_barnaby_era_v1';
const VALID_ERAS: MascotEra[] = ['NOW', '1999', '2010', '2077'];

function loadSavedEra(): MascotEra {
  try {
    const saved = localStorage.getItem(ERA_STORAGE_KEY);
    if (saved && VALID_ERAS.includes(saved as MascotEra)) {
      return saved as MascotEra;
    }
  } catch {
    // ignore storage errors
  }
  return 'NOW';
}

interface MascotContextValue {
  era: MascotEra;
  setEra: (era: MascotEra) => void;
  mood: MascotMood;
  baselineMood: MascotMood;
  bubble: ActiveBubble | null;
  dismissBubble: () => void;
  touchGuideActive: boolean;
  toggleTouchGuide: () => void;
  reducedMotion: boolean;
  feedbackRatings: number[];
  feedbackAverage: number;
  addFeedbackRating: (rating: number) => void;
  triggerCategory: (category: MascotCategory, opts?: { force?: boolean; customMood?: MascotMood; overrideMs?: number }) => void;
  showBubble: (opts: {
    source: BubbleSource;
    message: string;
    durationMs?: number;
    headerOverride?: string;
    hintKey?: string;
  }) => boolean;
  setMoodOverride: (mood: MascotMood, durationMs: number) => void;
  clearMoodOverride: () => void;
  recommendSection: (sectionId: string, message: string) => void;
  isBouncerOpen: boolean;
  setIsBouncerOpen: (open: boolean) => void;
}

const MascotContext = createContext<MascotContextValue | null>(null);

function computeBaselineMood(ratings: number[]): MascotMood {
  if (ratings.length === 0) return 'neutral';
  const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
  if (avg >= 4.0) return 'happy';
  if (avg >= 3.0) return 'neutral';
  return 'sad';
}

export const MascotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [era, setEraState] = useState<MascotEra>(() => loadSavedEra());
  const [feedbackRatings, setFeedbackRatings] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      if (!raw) return [4, 5, 4];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number' && n >= 1 && n <= 5) : [4, 5, 4];
    } catch {
      return [4, 5, 4];
    }
  });

  const baselineMood = useMemo(() => computeBaselineMood(feedbackRatings), [feedbackRatings]);
  const feedbackAverage = useMemo(() => {
    if (feedbackRatings.length === 0) return 0;
    return Number((feedbackRatings.reduce((a, b) => a + b, 0) / feedbackRatings.length).toFixed(1));
  }, [feedbackRatings]);

  const [mood, setMood] = useState<MascotMood>(baselineMood);
  const [bubble, setBubble] = useState<ActiveBubble | null>(null);
  const [touchGuideActive, setTouchGuideActive] = useState(false);
  const [isBouncerOpen, setIsBouncerOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Refs for timers, priority, cooldowns, and anti-repeat memory
  const eraRef = useRef<MascotEra>(era);
  const moodRef = useRef<MascotMood>(mood);
  const baselineMoodRef = useRef<MascotMood>(baselineMood);
  const bubbleRef = useRef<ActiveBubble | null>(bubble);
  const overrideUntilRef = useRef<number>(0);
  const protectedOverrideRef = useRef<boolean>(false); // true for annoyed | missed_you | smug
  const overrideTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const activeHintElRef = useRef<HTMLElement | null>(null);
  const lastCommentaryAtRef = useRef<number>(0);
  const lastInputAtRef = useRef<number>(0);
  const lastGlobalLineRef = useRef<string>('');
  const lastCategoryLineRef = useRef<Record<string, string>>({});
  const recentHintsRef = useRef<Map<string, number>>(new Map());
  const shownSectionsRef = useRef<Set<string>>(new Set());
  const sectionTimersRef = useRef<Map<string, number>>(new Map());
  const scrollBottomShownRef = useRef<boolean>(false);
  const bubbleIdCounterRef = useRef<number>(1);
  const touchGuideRef = useRef<boolean>(false);

  eraRef.current = era;
  moodRef.current = mood;
  baselineMoodRef.current = baselineMood;
  bubbleRef.current = bubble;
  touchGuideRef.current = touchGuideActive;

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Sync active Time Machine era to document root for global theming + persist
  useEffect(() => {
    document.documentElement.setAttribute('data-era', era);
    try {
      localStorage.setItem(ERA_STORAGE_KEY, era);
    } catch {
      // ignore storage errors
    }
  }, [era]);

  const clearMoodOverride = useCallback(() => {
    if (overrideTimerRef.current) {
      window.clearTimeout(overrideTimerRef.current);
      overrideTimerRef.current = null;
    }
    overrideUntilRef.current = 0;
    protectedOverrideRef.current = false;
    setMood(baselineMoodRef.current);
  }, []);

  const setMoodOverride = useCallback((nextMood: MascotMood, durationMs: number) => {
    if (overrideTimerRef.current) {
      window.clearTimeout(overrideTimerRef.current);
      overrideTimerRef.current = null;
    }
    setMood(nextMood);
    moodRef.current = nextMood;
    overrideUntilRef.current = Date.now() + durationMs;
    protectedOverrideRef.current =
      nextMood === 'annoyed' || nextMood === 'missed_you' || nextMood === 'smug';

    overrideTimerRef.current = window.setTimeout(() => {
      overrideUntilRef.current = 0;
      protectedOverrideRef.current = false;
      setMood(baselineMoodRef.current);
    }, durationMs);
  }, []);

  // Sync baseline mood when feedback changes, NEVER interrupting annoyed | missed_you | smug
  useEffect(() => {
    const hasProtectedOverride =
      protectedOverrideRef.current && Date.now() < overrideUntilRef.current;
    if (!hasProtectedOverride && moodRef.current !== 'bored') {
      setMood(baselineMood);
    }
  }, [baselineMood]);

  const getHeader = useCallback((source: BubbleSource, activeMood: MascotMood, activeEra: MascotEra): string => {
    const name = ERA_IDENTITIES[activeEra].name;
    if (source === 'game_assist') return `${name} · Game Guide`;
    if (source === 'assist') return `${name} · Contextual Guide`;
    if (source === 'recommendation') return `${name} · Recommendation`;
    return `${name} · ${MOOD_VISUALS[activeMood].label}`;
  }, []);

  const showBubble = useCallback(
    (opts: {
      source: BubbleSource;
      message: string;
      durationMs?: number;
      headerOverride?: string;
      hintKey?: string;
    }): boolean => {
      const priority = SOURCE_PRIORITY[opts.source];
      const current = bubbleRef.current;
      if (current && priority < current.priority) {
        return false;
      }

      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
        bubbleTimerRef.current = null;
      }

      const defaultDuration =
        opts.source === 'game_assist' || opts.source === 'assist'
          ? 5600
          : opts.source === 'recommendation'
          ? 4500
          : opts.source === 'roast'
          ? 5200
          : 4600;
      const duration = opts.durationMs ?? defaultDuration;

      const next: ActiveBubble = {
        id: bubbleIdCounterRef.current++,
        source: opts.source,
        priority,
        header: opts.headerOverride ?? getHeader(opts.source, moodRef.current, eraRef.current),
        message: opts.message,
        hintKey: opts.hintKey,
      };
      setBubble(next);
      bubbleRef.current = next;

      bubbleTimerRef.current = window.setTimeout(() => {
        setBubble(null);
        bubbleRef.current = null;
      }, duration);

      return true;
    },
    [getHeader]
  );

  const dismissBubble = useCallback(() => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    if (hintTimerRef.current) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    activeHintElRef.current = null;
    setBubble(null);
    bubbleRef.current = null;
  }, []);

  const triggerCategory = useCallback(
    (
      category: MascotCategory,
      opts?: { force?: boolean; customMood?: MascotMood; overrideMs?: number }
    ) => {
      const now = Date.now();
      const cooldown = opts?.force ? 1200 : 3000;
      if (now - lastCommentaryAtRef.current < cooldown) {
        return;
      }

      let activeMood = moodRef.current;
      if (opts?.customMood && opts?.overrideMs) {
        setMoodOverride(opts.customMood, opts.overrideMs);
        activeMood = opts.customMood;
      }

      const line = pickDialogue(
        category,
        activeMood,
        eraRef.current,
        lastGlobalLineRef.current,
        lastCategoryLineRef.current[category]
      );

      const shown = showBubble({
        source: 'commentary',
        message: line,
        durationMs: category === 'bored' ? 5200 : 4400,
        headerOverride:
          category === 'eraChange' && eraRef.current === '1999'
            ? 'Barnaby.exe · Dial-up era'
            : category === 'eraChange' && eraRef.current === '2010'
            ? 'BarnabyHD · Glossy mode'
            : category === 'eraChange' && eraRef.current === '2077'
            ? 'BARNABY-X77 · Neural link'
            : undefined,
      });

      if (shown) {
        lastCommentaryAtRef.current = now;
        lastGlobalLineRef.current = line;
        lastCategoryLineRef.current[category] = line;
      }
    },
    [setMoodOverride, showBubble]
  );

  // Switch Time Machine era WITHOUT resetting timers or active moods
  const setEra = useCallback(
    (nextEra: MascotEra) => {
      if (nextEra === eraRef.current) return;
      eraRef.current = nextEra;
      setEraState(nextEra);
      const line = pickDialogue(
        'eraChange',
        moodRef.current,
        nextEra,
        lastGlobalLineRef.current,
        lastCategoryLineRef.current.eraChange
      );
      lastCommentaryAtRef.current = Date.now();
      lastGlobalLineRef.current = line;
      lastCategoryLineRef.current.eraChange = line;
      const eraHeader =
        nextEra === '1999'
          ? 'Barnaby.exe · Dial-up era'
          : nextEra === '2010'
          ? 'BarnabyHD · Glossy mode'
          : nextEra === '2077'
          ? 'BARNABY-X77 · Neural link'
          : `${ERA_IDENTITIES[nextEra].name} · ${MOOD_VISUALS[moodRef.current].label}`;
      showBubble({
        source: 'commentary',
        message: line,
        durationMs: 4600,
        headerOverride: eraHeader,
      });
    },
    [showBubble]
  );

  const addFeedbackRating = useCallback(
    (rating: number) => {
      const clamped = Math.max(1, Math.min(5, Math.round(rating)));
      setFeedbackRatings((prev) => {
        const next = [...prev.slice(-24), clamped];
        try {
          localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        const newBaseline = computeBaselineMood(next);
        baselineMoodRef.current = newBaseline;
        const hasProtected =
          protectedOverrideRef.current && Date.now() < overrideUntilRef.current;
        if (!hasProtected) {
          setMood(newBaseline);
          moodRef.current = newBaseline;
        }
        const line = pickDialogue(
          'feedbackMood',
          newBaseline,
          eraRef.current,
          lastGlobalLineRef.current,
          lastCategoryLineRef.current.feedbackMood
        );
        lastCommentaryAtRef.current = Date.now();
        lastGlobalLineRef.current = line;
        lastCategoryLineRef.current.feedbackMood = line;
        showBubble({
          source: 'commentary',
          message: line,
          durationMs: 4800,
        });
        return next;
      });
    },
    [showBubble]
  );

  const toggleTouchGuide = useCallback(() => {
    setTouchGuideActive((prev) => {
      const next = !prev;
      showBubble({
        source: 'assist',
        message: next
          ? 'Touch Guide ON: tap any highlighted control or section to see what it does.'
          : 'Touch Guide OFF: hover or focus any control for 2.1s for contextual tips.',
        durationMs: 4200,
      });
      return next;
    });
  }, [showBubble]);

  const recommendSection = useCallback(
    (sectionId: string, message: string) => {
      if (shownSectionsRef.current.has(sectionId)) return;
      if (sectionTimersRef.current.has(sectionId)) return;

      const t = window.setTimeout(() => {
        sectionTimersRef.current.delete(sectionId);
        if (shownSectionsRef.current.has(sectionId)) return;
        shownSectionsRef.current.add(sectionId);
        showBubble({
          source: 'recommendation',
          message,
          durationMs: 4500,
        });
      }, 600);
      sectionTimersRef.current.set(sectionId, t);
    },
    [showBubble]
  );

  // Welcome greeting shortly after load
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (!bubbleRef.current) {
        triggerCategory('welcome', { force: true });
      }
    }, 900);
    return () => window.clearTimeout(t);
  }, [triggerCategory]);

  // Global activity, idle 15s boredom, visibilitychange, copy, scrollBottom, input, contextual hints
  useEffect(() => {
    const resetIdleTimer = () => {
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
      // If previously bored, recover to baseline (unless protected override active)
      if (moodRef.current === 'bored') {
        setMood(baselineMoodRef.current);
        moodRef.current = baselineMoodRef.current;
      }

      idleTimerRef.current = window.setTimeout(() => {
        const hasProtected =
          protectedOverrideRef.current && Date.now() < overrideUntilRef.current;
        if (hasProtected) return;
        setMood('bored');
        moodRef.current = 'bored';
        triggerCategory('bored', { force: true });
      }, 15000);
    };

    const scheduleHint = (el: HTMLElement, instant = false) => {
      const hint = el.getAttribute('data-mascot-hint');
      if (!hint) return;
      if (activeHintElRef.current === el && !instant) return;

      if (hintTimerRef.current) {
        window.clearTimeout(hintTimerRef.current);
        hintTimerRef.current = null;
      }
      activeHintElRef.current = el;

      const trigger = () => {
        const now = Date.now();
        const lastShown = recentHintsRef.current.get(hint) ?? 0;
        if (!instant && now - lastShown < 9000) return;
        recentHintsRef.current.set(hint, now);
        showBubble({
          source: 'assist',
          message: hint,
          durationMs: 5600,
          hintKey: hint,
        });
      };

      if (instant) {
        trigger();
      } else {
        hintTimerRef.current = window.setTimeout(trigger, 2100);
      }
    };

    const cancelHint = (el?: HTMLElement) => {
      if (!el || activeHintElRef.current === el) {
        if (hintTimerRef.current) {
          window.clearTimeout(hintTimerRef.current);
          hintTimerRef.current = null;
        }
        activeHintElRef.current = null;
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-mascot-hint]') as HTMLElement | null;
      if (target) {
        scheduleHint(target, false);
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-mascot-hint]') as HTMLElement | null;
      if (!target) return;
      const related = e.relatedTarget as Node | null;
      if (related && target.contains(related)) return;
      cancelHint(target);
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-mascot-hint]') as HTMLElement | null;
      if (target) {
        scheduleHint(target, false);
      }
    };

    const onFocusOut = (e: FocusEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-mascot-hint]') as HTMLElement | null;
      if (target) {
        cancelHint(target);
      }
    };

    const onClick = (e: MouseEvent) => {
      resetIdleTimer();
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Skip clicks on mascot controls themselves
      if (target.closest('[data-mascot-control]')) return;

      // Touch Guide mode gives instant explanation
      if (touchGuideRef.current) {
        const hinted = target.closest('[data-mascot-hint]') as HTMLElement | null;
        if (hinted) {
          scheduleHint(hinted, true);
          return;
        }
      }

      if (target.closest('button, a')) {
        triggerCategory('click');
      }
    };

    const onInput = () => {
      resetIdleTimer();
      const now = Date.now();
      if (now - lastInputAtRef.current >= 4500) {
        lastInputAtRef.current = now;
        triggerCategory('input');
      }
    };

    const onCopyOrDblClick = () => {
      resetIdleTimer();
      triggerCategory('copy', { force: true });
    };

    const onScroll = () => {
      resetIdleTimer();
      const docHeight = document.documentElement.scrollHeight;
      const viewportBottom = window.scrollY + window.innerHeight;
      if (docHeight - viewportBottom < 110 && !scrollBottomShownRef.current) {
        scrollBottomShownRef.current = true;
        triggerCategory('scrollBottom', { force: true });
      } else if (docHeight - viewportBottom > 350) {
        scrollBottomShownRef.current = false;
      }
    };

    let leftTabAt = 0;
    const onVisibilityChange = () => {
      if (document.hidden) {
        leftTabAt = Date.now();
      } else if (leftTabAt > 0 && Date.now() - leftTabAt >= 1500) {
        leftTabAt = 0;
        triggerCategory('missed_you', {
          force: true,
          customMood: 'missed_you',
          overrideMs: 9000,
        });
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = ['mousemove', 'touchstart', 'keydown'];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('click', onClick, true);
    document.addEventListener('input', onInput, true);
    document.addEventListener('copy', onCopyOrDblClick);
    document.addEventListener('dblclick', onCopyOrDblClick);
    document.addEventListener('mouseover', onMouseOver, true);
    document.addEventListener('mouseout', onMouseOut, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('visibilitychange', onVisibilityChange);

    resetIdleTimer();

    return () => {
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('input', onInput, true);
      document.removeEventListener('copy', onCopyOrDblClick);
      document.removeEventListener('dblclick', onCopyOrDblClick);
      document.removeEventListener('mouseover', onMouseOver, true);
      document.removeEventListener('mouseout', onMouseOut, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
      if (overrideTimerRef.current) window.clearTimeout(overrideTimerRef.current);
      sectionTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [showBubble, triggerCategory]);

  const value: MascotContextValue = {
    era,
    setEra,
    mood,
    baselineMood,
    bubble,
    dismissBubble,
    touchGuideActive,
    toggleTouchGuide,
    reducedMotion,
    feedbackRatings,
    feedbackAverage,
    addFeedbackRating,
    triggerCategory,
    showBubble,
    setMoodOverride,
    clearMoodOverride,
    recommendSection,
    isBouncerOpen,
    setIsBouncerOpen,
  };

  return <MascotContext.Provider value={value}>{children}</MascotContext.Provider>;
};

export function useMascot(): MascotContextValue {
  const ctx = useContext(MascotContext);
  if (!ctx) {
    throw new Error('useMascot must be used inside MascotProvider');
  }
  return ctx;
}
