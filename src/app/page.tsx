'use client';

import React, { useState } from 'react';
import { EntranceExperience } from '@/components/entrance/EntranceExperience';
import { WeddingPlanner } from '@/components/planner/WeddingPlanner';

export default function HomePage() {
  const [entered, setEntered] = useState(false);
  const [revealPlanner, setRevealPlanner] = useState(false);
  const [entranceKey, setEntranceKey] = useState(0);

  const handleEntered = () => {
    setEntered(true);
    // Gentle frame handoff so planner fades softly out of the pearl-white veil
    requestAnimationFrame(() => {
      setRevealPlanner(true);
    });
  };

  const handleReplay = () => {
    setRevealPlanner(false);
    setEntered(false);
    setEntranceKey((k) => k + 1);
  };

  return (
    <>
      {!entered && (
        <EntranceExperience key={entranceKey} onEntered={handleEntered} />
      )}

      {entered && (
        <div
          className={`transition-opacity duration-700 ease-out ${
            revealPlanner ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <WeddingPlanner onReplayEntrance={handleReplay} />
        </div>
      )}
    </>
  );
}
