'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { LoadingScreen } from './LoadingScreen';
import { HeroTypography } from './HeroTypography';
import { PortalTransition } from './PortalTransition';
import { LuxuryCursor } from './LuxuryCursor';
import { CRYSTAL_TINT_CONFIG, type CrystalTint } from '@/lib/crystalTints';
import { ambientAudio } from '@/lib/ambientAudio';
import type { EntranceTimelineRefs } from './EntranceScene';

gsap.registerPlugin(ScrollTrigger);

const EntranceScene = dynamic(
  () => import('./EntranceScene').then((m) => m.EntranceScene),
  { ssr: false }
);

interface EntranceExperienceProps {
  onEntered: () => void;
}

const CHAPTERS = [
  { id: 'hero', label: '01', target: 0 },
  { id: 'gathering', label: '02', target: 0.36 },
  { id: 'harmony', label: '03', target: 0.68 },
  { id: 'portal', label: '04', target: 1.0 },
];

export function EntranceExperience({ onEntered }: EntranceExperienceProps) {
  const [loadProgress, setLoadProgress] = useState(12);
  const [sceneReady, setSceneReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [heartTint, setHeartTint] = useState<CrystalTint>('rose');
  const [scrollUi, setScrollUi] = useState(0); // throttled 0..1 for HUD & glass narrative cards

  const heroRef = useRef<HTMLDivElement>(null);
  const transitionVeilRef = useRef<HTMLDivElement>(null);
  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const transitionStartedRef = useRef(false);
  const enteredRef = useRef(false);

  // Smooth elastic scroll progress refs (ValenTime zero-fatigue scroll interpolation)
  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const isAutoFlyingRef = useRef(false);

  // Shared mutable animation refs driven per frame (zero React re-renders!)
  const introProgress = useRef(0);
  const fogReveal = useRef(0);
  const portalReveal = useRef(0);
  const heartReveal = useRef(0);
  const petalsReveal = useRef(0);
  const heartGlow = useRef(0);
  const heartDissolve = useRef(0);
  const petalSwirl = useRef(0);
  const transitionProgress = useRef(0);

  const timelineRefs: EntranceTimelineRefs = {
    introProgress,
    fogReveal,
    portalReveal,
    heartReveal,
    petalsReveal,
    heartGlow,
    heartDissolve,
    petalSwirl,
    transitionProgress,
  };

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('resize', check);
      mq.removeEventListener('change', onMq);
      ambientAudio.toggle(false);
    };
  }, []);

  // Real progress ramp tied to fonts, images & WebGL scene ready
  useEffect(() => {
    let fontsLoaded = false;
    let imagesLoaded = false;

    const updateProgress = () => {
      const base = 18;
      const f = fontsLoaded ? 26 : 6;
      const im = imagesLoaded ? 20 : 6;
      const sc = sceneReady ? 36 : 8;
      setLoadProgress((prev) => Math.max(prev, base + f + im + sc));
    };

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsLoaded = true;
        updateProgress();
      });
    } else {
      fontsLoaded = true;
    }

    const preloadUrls = ['/images/wedding-stage.jpg', '/images/floral-corner.jpg'];
    let loadedCount = 0;
    preloadUrls.forEach((url) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        loadedCount++;
        if (loadedCount === preloadUrls.length) {
          imagesLoaded = true;
          updateProgress();
        }
      };
      img.src = url;
    });

    const safetyTimer = setTimeout(() => {
      setSceneReady(true);
      setLoadProgress(100);
    }, 3200);

    updateProgress();
    return () => clearTimeout(safetyTimer);
  }, [sceneReady]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
    setLoadProgress(100);
  }, []);

  const finishEntry = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    onEntered();
  }, [onEntered]);

  // Smooth elastic RAF loop synchronizing scroll progress with 3D spline, typography fade, heart dissolve & veil
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let lastUiUpdate = 0;

    const tick = (now: number) => {
      if (!isAutoFlyingRef.current) {
        currentScrollRef.current += (targetScrollRef.current - currentScrollRef.current) * 0.068;
      }
      const p = Math.max(0, Math.min(1, currentScrollRef.current));

      transitionProgress.current = p;

      // Scroll-mapped visual choreography (bidirectional when scrolling!)
      heartGlow.current = Math.max(0, Math.min(1, (p - 0.15) / 0.6));
      petalSwirl.current = Math.max(0, Math.min(1, (p - 0.18) / 0.65));
      heartDissolve.current = Math.max(0, Math.min(1, (p - 0.72) / 0.25));

      // Fade hero typography gracefully as user begins traveling along the curved path
      if (heroRef.current && introComplete) {
        const heroFade = Math.max(0, 1 - p / 0.22);
        const letterEls = heroRef.current.querySelectorAll('.hero-letter, .comfort-script-container, .hero-cta');
        letterEls.forEach((el) => {
          const htmlEl = el as HTMLElement;
          htmlEl.style.opacity = String(heroFade);
          htmlEl.style.transform =
            htmlEl.classList.contains('comfort-script-container')
              ? `translateY(calc(-54% - ${p * 80}px)) rotate(-17deg)`
              : htmlEl.classList.contains('hero-cta')
                ? `translate(-50%, ${p * 30}px)`
                : `translateY(${-p * 110}px)`;
        });
      }

      // Soft pearl-blush veil peaks from 0.80 -> 0.99
      if (transitionVeilRef.current && !isAutoFlyingRef.current) {
        const veilAlpha = Math.max(0, Math.min(1, (p - 0.78) / 0.2));
        transitionVeilRef.current.style.opacity = String(veilAlpha);
      }

      // Complete entry seamlessly when user scrolls all the way through the portal
      if (p >= 0.985 && !transitionStartedRef.current && !showLoader) {
        transitionStartedRef.current = true;
        finishEntry();
      }

      // Throttled UI state update (~20fps) for chapter dots & glass cards
      if (now - lastUiUpdate > 45) {
        lastUiUpdate = now;
        setScrollUi(p);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [finishEntry, introComplete, reducedMotion, showLoader]);

  // Trigger the full smooth 2.4s portal flight when clicking ENTER PLANNER or Skip Intro
  const triggerPortalTransition = useCallback(() => {
    if (transitionStartedRef.current) return;
    transitionStartedRef.current = true;
    isAutoFlyingRef.current = true;
    setIsTransitioning(true);
    setShowLoader(false);
    ambientAudio.playCrystalChime();

    if (introTlRef.current) {
      introTlRef.current.pause();
    }

    if (reducedMotion) {
      finishEntry();
      return;
    }

    const hero = heroRef.current;
    const veil = transitionVeilRef.current;
    const proxy = { p: currentScrollRef.current };

    const tl = gsap.timeline({
      onComplete: finishEntry,
    });

    if (hero) {
      tl.to(
        hero.querySelectorAll('.hero-letter, .comfort-script-container, .hero-cta'),
        { opacity: 0, y: -22, duration: 0.55, stagger: 0.03, ease: 'power2.in' },
        0
      );
    }

    tl.to(
      proxy,
      {
        p: 1,
        duration: 2.25,
        ease: 'power2.inOut',
        onUpdate: () => {
          currentScrollRef.current = proxy.p;
          targetScrollRef.current = proxy.p;
          setScrollUi(proxy.p);
        },
      },
      0
    );

    if (veil) {
      tl.to(veil, { opacity: 1, duration: 0.78, ease: 'power2.inOut' }, 1.5);
    }
  }, [finishEntry, reducedMotion]);

  // Jump cleanly to any scroll storytelling chapter dot
  const jumpToChapter = (target: number) => {
    if (transitionStartedRef.current) return;
    if (target >= 0.99) {
      triggerPortalTransition();
      return;
    }
    if (!introComplete && introTlRef.current) {
      introTlRef.current.progress(1);
      setIntroComplete(true);
    }
    ambientAudio.playCrystalChime();
    targetScrollRef.current = target;
  };

  // Run the 0 - 6s+ cinematic entrance timeline once assets & scene are ready
  useEffect(() => {
    if (!sceneReady || transitionStartedRef.current) return;

    const hero = heroRef.current;

    if (reducedMotion) {
      setShowLoader(false);
      introProgress.current = 1;
      fogReveal.current = 1;
      portalReveal.current = 1;
      heartReveal.current = 1;
      petalsReveal.current = 1;
      if (hero) {
        gsap.set(hero.querySelectorAll('.hero-letter, .hero-cta'), { opacity: 1, y: 0 });
        gsap.set(hero.querySelector('.comfort-reveal-rect'), { attr: { width: 460 } });
        gsap.set(hero.querySelector('.comfort-mask-glow'), { opacity: 0.85 });
      }
      setIntroComplete(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIntroComplete(true);
      },
    });
    introTlRef.current = tl;

    tl.call(() => setShowLoader(false), undefined, 0.9);
    tl.to(fogReveal, { current: 1, duration: 1.85, ease: 'power2.out' }, 0.95);
    tl.to(introProgress, { current: 1, duration: 2.35, ease: 'power2.out' }, 0.95);

    tl.to(portalReveal, { current: 1, duration: 1.5, ease: 'power3.out' }, 2.35);
    tl.to(heartReveal, { current: 1, duration: 1.45, ease: 'back.out(1.25)' }, 2.7);
    tl.to(petalsReveal, { current: 1, duration: 1.2, ease: 'power1.out' }, 2.8);

    if (hero) {
      const letters = hero.querySelectorAll('.hero-letter-b, .hero-letter-a, .hero-letter-t');
      const revealRect = hero.querySelector('.comfort-reveal-rect');
      const maskGlow = hero.querySelector('.comfort-mask-glow');
      const cta = hero.querySelector('.hero-cta');

      tl.fromTo(
        letters,
        { opacity: 0, y: 28, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.95, stagger: 0.16, ease: 'power3.out' },
        3.95
      );

      if (revealRect) {
        tl.to(revealRect, { attr: { width: 460 }, duration: 1.35, ease: 'power2.inOut' }, 4.5);
      }

      if (maskGlow) {
        tl.to(maskGlow, { opacity: 0.88, duration: 0.7, ease: 'power1.out' }, 4.65);
      }

      if (cta) {
        tl.fromTo(cta, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }, 5.6);
      }
    }

    return () => {
      tl.kill();
    };
  }, [sceneReady, reducedMotion]);

  // Smooth bidirectional wheel & touch scrolling drives the ValenTime spline journey
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (showLoader || transitionStartedRef.current || isAutoFlyingRef.current) return;
      // If user starts scrolling during intro, settle intro instantaneously so scrolling feels responsive
      if (!introComplete && Math.abs(e.deltaY) > 10 && introTlRef.current) {
        introTlRef.current.progress(1);
        setIntroComplete(true);
      }
      targetScrollRef.current = Math.max(
        0,
        Math.min(1, targetScrollRef.current + e.deltaY * 0.00058)
      );
    };

    let lastTouchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => {
      lastTouchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (showLoader || transitionStartedRef.current || isAutoFlyingRef.current || lastTouchY === null) return;
      const y = e.touches[0]?.clientY ?? lastTouchY;
      const dy = lastTouchY - y;
      lastTouchY = y;
      if (!introComplete && Math.abs(dy) > 8 && introTlRef.current) {
        introTlRef.current.progress(1);
        setIntroComplete(true);
      }
      targetScrollRef.current = Math.max(
        0,
        Math.min(1, targetScrollRef.current + dy * 0.0022)
      );
    };
    const onTouchEnd = () => {
      lastTouchY = null;
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [introComplete, showLoader]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    ambientAudio.toggle(next);
    if (next) ambientAudio.playCrystalChime();
  };

  const handleSelectTint = (tint: CrystalTint) => {
    setHeartTint(tint);
    ambientAudio.playCrystalChime();
  };

  // Smooth visibility curves for Noomo ValenTime-style glassmorphic narrative cards
  const chapter1Opacity = Math.max(0, 1 - Math.abs(scrollUi - 0.36) / 0.16);
  const chapter2Opacity = Math.max(0, 1 - Math.abs(scrollUi - 0.68) / 0.15);

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden bg-[#f9e6ee] md:cursor-none">
      {/* Custom floating magnetic halo cursor (desktop) */}
      <LuxuryCursor />

      {/* Fullscreen Three.js 3D world */}
      <EntranceScene
        timeline={timelineRefs}
        heartTint={heartTint}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onSceneReady={handleSceneReady}
      />

      {/* Soft atmospheric bloom edge tint matching reference */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 42%, rgba(248,187,208,0.16) 100%)',
        }}
      />

      {/* Minimal top-left ambient audio toggle (Noomo signature) */}
      {!showLoader && (
        <button
          type="button"
          onClick={toggleSound}
          className="fixed top-6 left-6 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/45 hover:bg-white/75 backdrop-blur-md border border-white/70 text-[10px] uppercase tracking-[0.22em] text-plum/80 transition-all shadow-sm"
          aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
        >
          {soundOn ? (
            <Volume2 className="w-3.5 h-3.5 text-raspberry" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-plum/60" />
          )}
          <span className="hidden sm:inline">{soundOn ? 'Sound On' : 'Sound'}</span>
        </button>
      )}

      {/* Hero Typography: B [3D OVAL FRAME] A T + handwritten "comfort" + ENTER PLANNER */}
      <HeroTypography
        ref={heroRef}
        onEnter={triggerPortalTransition}
        onSkip={triggerPortalTransition}
        showSkip={!isTransitioning && !showLoader && scrollUi < 0.9}
      />

      {/* Chapter I Floating Glassmorphic Card (Noomo ValenTime spatial storytelling) */}
      {chapter1Opacity > 0.02 && (
        <div
          className="pointer-events-none fixed left-6 sm:left-14 top-1/2 z-20 max-w-[300px] sm:max-w-[340px] rounded-2xl bg-white/42 backdrop-blur-md border border-white/75 p-5 sm:p-6 shadow-[0_20px_50px_rgba(69,20,45,0.08)] transition-transform duration-150"
          style={{
            opacity: chapter1Opacity,
            transform: `translateY(calc(-50% + ${(0.36 - scrollUi) * 140}px))`,
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-raspberry mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" /> Chapter I · The Gathering
          </p>
          <h2 className="font-serif italic text-2xl sm:text-3xl text-plum leading-snug mb-2">
            Every timeless celebration begins with who sits beside you.
          </h2>
          <p className="text-xs leading-relaxed text-plum/70">
            Glide through the courtyard to craft harmonious tables, warm winter zones, and accessible paths for every cherished guest.
          </p>
        </div>
      )}

      {/* Chapter II Floating Glassmorphic Card */}
      {chapter2Opacity > 0.02 && (
        <div
          className="pointer-events-none fixed right-12 sm:right-20 top-1/2 z-20 max-w-[290px] sm:max-w-[330px] rounded-2xl bg-white/42 backdrop-blur-md border border-white/75 p-5 sm:p-6 shadow-[0_20px_50px_rgba(69,20,45,0.08)] transition-transform duration-150"
          style={{
            opacity: chapter2Opacity,
            transform: `translateY(calc(-50% + ${(0.68 - scrollUi) * 140}px))`,
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-raspberry mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" /> Chapter II · Effortless Harmony
          </p>
          <h2 className="font-serif italic text-2xl sm:text-3xl text-plum leading-snug mb-2">
            Scroll forward to step inside the venue.
          </h2>
          <p className="text-xs leading-relaxed text-plum/70">
            Intelligent conflict detection, one-click auto seating, and an interactive 2D &amp; 3D floral stage await beyond the frame.
          </p>
        </div>
      )}

      {/* Right-edge delicate vertical scroll progress rail (ValenTime signature navigation) */}
      {!showLoader && !isTransitioning && (
        <div className="fixed right-4 sm:right-7 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-3">
          {CHAPTERS.map((ch, idx) => {
            const nextTarget = CHAPTERS[idx + 1]?.target ?? 1.2;
            const active = scrollUi >= ch.target - 0.14 && scrollUi < nextTarget - 0.14;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(ch.target)}
                className="group flex items-center gap-2 py-0.5 focus:outline-none"
                aria-label={`Jump to section ${ch.label}`}
              >
                <span
                  className={`hidden sm:inline text-[9px] tracking-[0.22em] transition-opacity ${
                    active ? 'text-plum opacity-90' : 'text-plum/40 opacity-0 group-hover:opacity-80'
                  }`}
                >
                  {ch.label}
                </span>
                <span
                  className={`rounded-full transition-all duration-300 ${
                    active
                      ? 'w-2 h-2 bg-raspberry shadow-[0_0_10px_rgba(214,31,91,0.55)]'
                      : 'w-1.5 h-1.5 bg-plum/30 group-hover:bg-rose'
                  }`}
                />
              </button>
            );
          })}
          {/* Fine vertical progress bar */}
          <div className="relative w-[1px] h-16 bg-plum/15 rounded-full overflow-hidden mt-1">
            <div
              className="w-full bg-gradient-to-b from-champagne via-rose to-raspberry rounded-full transition-all duration-150"
              style={{ height: `${Math.max(8, scrollUi * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Discrete bottom-left Interactive Crystal Heart Tint Swatches (ValenTime interactive heart nod) */}
      {!showLoader && !isTransitioning && scrollUi < 0.72 && (
        <div className="hidden sm:flex fixed bottom-7 left-7 z-30 items-center gap-2 px-3 py-2 rounded-full bg-white/45 backdrop-blur-md border border-white/70 shadow-sm">
          <span className="text-[9px] uppercase tracking-[0.22em] text-plum/60 mr-1">
            Crystal
          </span>
          {(Object.keys(CRYSTAL_TINT_CONFIG) as CrystalTint[]).map((key) => {
            const cfg = CRYSTAL_TINT_CONFIG[key];
            const active = heartTint === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectTint(key)}
                title={cfg.label}
                aria-label={`Set crystal heart to ${cfg.label}`}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  active
                    ? 'scale-125 border-plum/70 shadow-[0_0_8px_rgba(214,31,91,0.35)]'
                    : 'border-white/90 hover:scale-110'
                }`}
                style={{ backgroundColor: cfg.swatch }}
              />
            );
          })}
        </div>
      )}

      {/* Pearl-white & blush transition veil */}
      <PortalTransition ref={transitionVeilRef} />

      {/* Initial pearl-white heart loading screen */}
      <LoadingScreen progress={loadProgress} visible={showLoader} />
    </div>
  );
}
