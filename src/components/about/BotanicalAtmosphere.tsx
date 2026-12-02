'use client';

import React from 'react';
import { BotanicalThemeSlug } from '@/data/team';

interface BotanicalAtmosphereProps {
  activeTheme?: BotanicalThemeSlug | null;
}

/**
 * Clean neutral background for the About page — zero purple gradients, blurred orbs, or animated particles.
 */
export function BotanicalAtmosphere({ activeTheme: _activeTheme }: BotanicalAtmosphereProps) {
  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 bg-[#121214]"
      aria-hidden="true"
    />
  );
}
