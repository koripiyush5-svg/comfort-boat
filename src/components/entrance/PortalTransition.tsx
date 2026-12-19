'use client';

import React, { forwardRef } from 'react';

/**
 * Soft pearl-white and blush-pink light veil that sweeps across the viewport
 * as the camera passes through the floral oval portal into the wedding seating planner.
 */
export const PortalTransition = forwardRef<HTMLDivElement>(function PortalTransition(_, ref) {
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-40 opacity-0"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(255,255,255,1) 0%, rgba(255,244,248,0.98) 42%, rgba(252,228,236,0.95) 100%)',
      }}
      aria-hidden="true"
    />
  );
});
