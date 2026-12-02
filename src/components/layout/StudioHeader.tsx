'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface StudioHeaderProps {
  variant?: 'solid' | 'transparent';
  centerLogo?: boolean;
}

export function StudioHeader({
  variant = 'solid',
  centerLogo = true,
}: StudioHeaderProps) {
  const pathname = usePathname();

  const brandLogo = (
    <Link href="/studio" className="flex items-center space-x-2 focus:outline-none" title="Orchiné Studio">
      <div className="relative h-9 sm:h-11 w-36 sm:w-52 flex items-center justify-center">
        <Image
          src="/brand/orchine-header-logo-transparent.png"
          alt="Orchiné Studio"
          width={420}
          height={195}
          loading="eager"
          className="block object-contain h-full w-auto"
        />
      </div>
    </Link>
  );

  return (
    <header
      className={`w-full z-40 transition-colors duration-200 ${
        variant === 'solid'
          ? 'bg-[#141416]/95 border-b border-neutral-800 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between">
        <div className={`flex items-center space-x-3 ${centerLogo ? 'flex-1' : ''}`}>
          <Image
            src="/brand/class-logo.png"
            alt="Class Logo"
            width={64}
            height={64}
            loading="eager"
            className="block w-11 h-11 sm:w-14 sm:h-14 object-contain flex-shrink-0"
          />
          {!centerLogo && brandLogo}
        </div>

        {centerLogo && (
          <div className="flex items-center justify-center shrink-0">
            {brandLogo}
          </div>
        )}

        <div className={`flex items-center justify-end space-x-3 ${centerLogo ? 'flex-1' : ''}`}>
          <Link
            href="/store"
            className={`p-1.5 rounded-lg transition-colors focus:outline-none flex items-center justify-center ${
              pathname === '/store' ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            aria-label="Open 3D Interactive Store"
            title="3D Store"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center">
              <Image
                src="/brand/3d-store-icon.png"
                alt="3D Store"
                width={40}
                height={40}
                loading="eager"
                className="block object-contain w-full h-full"
              />
            </div>
          </Link>

          <Link
            href="/about"
            className={`p-1.5 rounded-lg transition-colors focus:outline-none flex items-center justify-center ${
              pathname === '/about' ? 'bg-white/15' : 'hover:bg-white/10'
            }`}
            aria-label="Open About Us Team Details"
            title="About Us"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center">
              <Image
                src="/brand/orchid-flower-transparent.png"
                alt="About Us"
                width={48}
                height={43}
                loading="eager"
                className="block object-contain w-full h-full"
              />
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
