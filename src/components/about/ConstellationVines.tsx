'use client';

import React from 'react';
import { BotanicalThemeSlug } from '@/data/team';

interface ConstellationVinesProps {
  activeTheme: BotanicalThemeSlug | null;
}

export function ConstellationVines({ activeTheme: _activeTheme }: ConstellationVinesProps) {
  return (
    <div
      className="hidden lg:block absolute inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg className="w-full h-full" viewBox="0 0 1200 800" fill="none" preserveAspectRatio="none">
        <path d="M 520 400 C 430 360, 320 300, 240 220" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />
        <path d="M 520 420 C 430 460, 320 520, 240 600" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />
        <path d="M 680 400 C 770 360, 880 300, 960 220" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />
        <path d="M 680 420 C 770 460, 880 520, 960 600" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}
