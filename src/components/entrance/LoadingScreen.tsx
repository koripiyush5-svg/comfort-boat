'use client';

import React from 'react';

interface LoadingScreenProps {
  progress: number; // 0..100
  visible: boolean;
}

export function LoadingScreen({ progress, visible }: LoadingScreenProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFFFF] transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      {/* Subtle blush ambient halo */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(252,228,236,0.55) 0%, rgba(255,255,255,0) 62%)',
        }}
      />

      <div className="relative flex flex-col items-center">
        {/* Delicate animated faceted pink heart SVG loader */}
        <div className="relative mb-7 animate-pulse-soft animate-heart-glow">
          <svg
            width="64"
            height="60"
            viewBox="0 0 64 60"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="heartLoaderGrad" x1="10" y1="6" x2="54" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFE1EC" />
                <stop offset="48%" stopColor="#F48FB1" />
                <stop offset="100%" stopColor="#D61F5B" />
              </linearGradient>
              <linearGradient id="heartFacet" x1="32" y1="8" x2="32" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#E8799B" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path
              d="M32 54.5C32 54.5 6 38.2 6 19.6C6 11.4 12.4 5 20.4 5C25.2 5 29.4 7.4 32 11.2C34.6 7.4 38.8 5 43.6 5C51.6 5 58 11.4 58 19.6C58 38.2 32 54.5 32 54.5Z"
              fill="url(#heartLoaderGrad)"
              stroke="#E8799B"
              strokeWidth="1"
            />
            {/* Delicate geometric facet lines */}
            <path
              d="M32 11.2L20 22L32 54.5L44 22L32 11.2Z"
              fill="url(#heartFacet)"
            />
            <path
              d="M6 19.6L20 22L44 22L58 19.6M20 5L20 22M44 5L44 22M20 22L32 34L44 22"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="0.8"
            />
          </svg>
        </div>

        {/* Minimal brand wordmark */}
        <p className="font-condensed font-extralight uppercase tracking-[0.42em] text-[13px] text-plum/80 mb-4 pl-[0.42em]">
          Comfort Boat
        </p>

        {/* Fine champagne-rose progress line */}
        <div className="relative w-44 h-[1.5px] bg-blush overflow-hidden rounded-full">
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-champagne via-rose to-raspberry transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        </div>

        <p className="mt-3 text-[11px] tracking-[0.26em] text-plum/50 font-light tabular-nums">
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
}
