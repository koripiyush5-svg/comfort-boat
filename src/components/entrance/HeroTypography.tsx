'use client';

import React, { forwardRef } from 'react';

interface HeroTypographyProps {
  onEnter: () => void;
  onSkip: () => void;
  showSkip: boolean;
}

/**
 * Matches the primary visual reference closely:
 *   B  [3D OVAL FLORAL FRAME]  A  T
 * With enormous ultra-thin condensed deep plum (#45142D) uppercase lettering,
 * and flowing raspberry-pink handwritten calligraphy "comfort" sweeping diagonally
 * across the letter B (NO duplicate letter O).
 */
export const HeroTypography = forwardRef<HTMLDivElement, HeroTypographyProps>(
  function HeroTypography({ onEnter, onSkip, showSkip }, ref) {
    return (
      <div
        ref={ref}
        className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center select-none"
      >
        {/* Minimal Skip button (top right) */}
        {showSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="pointer-events-auto fixed top-6 right-7 z-30 text-[11px] uppercase tracking-[0.28em] text-plum/65 hover:text-plum transition-colors border-b border-plum/20 hover:border-plum/60 pb-0.5 font-light"
          >
            Skip Intro
          </button>
        )}

        {/* Center hero typography grid aligned precisely around the 3D oval frame */}
        <div
          className="relative w-full max-w-[1440px] flex items-center justify-center px-2 sm:px-6"
          style={{ height: 'min(64vh, 520px)' }}
        >
          {/* Left Side: Enormous ultra-thin condensed 'B' + diagonal raspberry calligraphy 'comfort' */}
          <div className="hero-letter-wrap relative flex items-center justify-end flex-1 pr-[1.5vw] sm:pr-[2.2vw] md:pr-[2.8vw]">
            <div className="relative inline-block">
              <div className="hero-letter hero-letter-b will-change-transform opacity-0">
                <span
                  className="block font-condensed font-thin uppercase text-plum leading-[0.76] tracking-[-0.02em]"
                  style={{
                    fontSize: 'clamp(135px, 28vw, 415px)',
                    transform: 'scaleX(0.66)',
                    transformOrigin: 'right center',
                    textShadow: '0 2px 18px rgba(255,255,255,0.35)',
                  }}
                >
                  B
                </span>
              </div>

              {/* Flowing handwritten raspberry-pink "comfort" crossing diagonally over B */}
              <div
                className="comfort-script-container pointer-events-none absolute z-10"
                style={{
                  left: 'clamp(-62px, -11vw, -12px)',
                  top: '50%',
                  width: 'clamp(155px, 29vw, 415px)',
                  transform: 'translateY(-54%) rotate(-17deg)',
                }}
              >
                {/* Soft feathered pearl glow right where script crosses the B vertical stem */}
                <div
                  className="comfort-mask-glow absolute inset-x-[18%] top-[28%] h-[42%] rounded-full opacity-0"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(255,244,248,0.68) 0%, rgba(255,244,248,0) 72%)',
                  }}
                />
                <svg
                  viewBox="0 0 460 155"
                  className="w-full h-auto overflow-visible"
                  aria-label="comfort"
                >
                  <defs>
                    <clipPath id="comfortRevealClip">
                      <rect
                        className="comfort-reveal-rect"
                        x="0"
                        y="0"
                        width="0"
                        height="155"
                      />
                    </clipPath>
                    <linearGradient id="comfortInk" x1="0" y1="0" x2="460" y2="30" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#D61F5B" />
                      <stop offset="55%" stopColor="#E11D5A" />
                      <stop offset="100%" stopColor="#C9184F" />
                    </linearGradient>
                  </defs>

                  <g clipPath="url(#comfortRevealClip)">
                    {/* Delicate sweeping calligraphic lead-in flourish matching reference */}
                    <path
                      d="M 14 114 C 12 72, 46 38, 92 48"
                      stroke="url(#comfortInk)"
                      strokeWidth="3.1"
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.92"
                    />
                    <text
                      x="58"
                      y="108"
                      fill="url(#comfortInk)"
                      style={{
                        fontFamily: 'var(--font-pinyon-script), "Pinyon Script", cursive',
                        fontSize: '122px',
                        fontWeight: 400,
                        letterSpacing: '0.01em',
                        filter: 'drop-shadow(0 2px 10px rgba(255, 240, 245, 0.55))',
                      }}
                    >
                      comfort
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* Center spacer strictly reserved for the 3D Oval Floral Frame + Crystal Heart (NO letter O!) */}
          <div
            className="shrink-0"
            style={{ width: 'clamp(145px, 26vw, 390px)' }}
            aria-hidden="true"
          />

          {/* Right Side: Enormous ultra-thin condensed 'A' and 'T' */}
          <div className="hero-letter-wrap flex items-center justify-start flex-1 pl-[1.5vw] sm:pl-[2.2vw] md:pl-[2.8vw]">
            <div className="flex items-center">
              <div className="hero-letter hero-letter-a will-change-transform opacity-0">
                <span
                  className="block font-condensed font-thin uppercase text-plum leading-[0.76]"
                  style={{
                    fontSize: 'clamp(135px, 28vw, 415px)',
                    transform: 'scaleX(0.66)',
                    transformOrigin: 'left center',
                    textShadow: '0 2px 18px rgba(255,255,255,0.35)',
                  }}
                >
                  A
                </span>
              </div>
              <div
                className="hero-letter hero-letter-t will-change-transform opacity-0"
                style={{ marginLeft: 'clamp(-36px, -4.6vw, -10px)' }}
              >
                <span
                  className="block font-condensed font-thin uppercase text-plum leading-[0.76]"
                  style={{
                    fontSize: 'clamp(135px, 28vw, 415px)',
                    transform: 'scaleX(0.66)',
                    transformOrigin: 'left center',
                    textShadow: '0 2px 18px rgba(255,255,255,0.35)',
                  }}
                >
                  T
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom minimal ENTER PLANNER button + animated downward arrow */}
        <div className="hero-cta fixed bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 flex flex-col items-center opacity-0 z-30">
          <button
            type="button"
            onClick={onEnter}
            className="pointer-events-auto group flex flex-col items-center gap-2.5 px-6 py-2 focus:outline-none"
          >
            <span className="font-sans font-normal uppercase tracking-[0.42em] text-[12px] sm:text-[13px] text-plum/90 group-hover:text-raspberry transition-colors duration-300 pl-[0.42em]">
              Enter Planner
            </span>
            <span className="text-[9px] uppercase tracking-[0.28em] text-plum/45 -mt-1.5 pl-[0.28em]">
              Scroll or Click
            </span>
            <svg
              width="20"
              height="24"
              viewBox="0 0 20 24"
              fill="none"
              className="text-plum/85 group-hover:text-raspberry transition-colors duration-300 animate-gentle-bounce"
            >
              <path
                d="M10 2V21M10 21L3.5 14.5M10 21L16.5 14.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    );
  }
);
