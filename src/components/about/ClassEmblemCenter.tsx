'use client';

import React from 'react';
import Image from 'next/image';
import { CLASS_INFO } from '@/data/team';

interface ClassEmblemCenterProps {
  activeTheme: string | null;
  onHoverTheme?: (theme: string | null) => void;
}

export function ClassEmblemCenter({
  activeTheme: _activeTheme,
  onHoverTheme: _onHoverTheme,
}: ClassEmblemCenterProps) {
  return (
    <div className="relative flex flex-col items-center justify-center p-2 sm:p-4 z-20">
      <div className="relative w-full max-w-[340px] sm:max-w-[380px] rounded-2xl bg-[#18181A] border border-neutral-800 p-6 sm:p-7 flex flex-col items-start text-left">
        <div className="flex items-center space-x-4 mb-4">
          <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
            <Image
              src={CLASS_INFO.badgeUrl}
              alt={CLASS_INFO.className}
              width={80}
              height={80}
              priority
              className="block w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="text-xs text-neutral-400 block">{CLASS_INFO.year}</span>
            <h2 className="font-serif text-3xl text-white font-medium">
              {CLASS_INFO.className}
            </h2>
            <h3 className="font-sans text-xs text-neutral-300 font-medium">
              {CLASS_INFO.school}
            </h3>
          </div>
        </div>

        <p className="font-serif italic text-sm text-neutral-200 mb-3 leading-relaxed">
          &ldquo;{CLASS_INFO.motto}&rdquo;
        </p>

        <p className="text-xs text-neutral-400 leading-relaxed">
          {CLASS_INFO.description}
        </p>
      </div>
    </div>
  );
}
