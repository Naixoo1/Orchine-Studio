'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useStudioStore } from '@/store/useStudioStore';
import { ArrowUpRight } from 'lucide-react';

export function FeatureQuickNav() {
  const openBag = useStudioStore((state) => state.openBag);
  const activePassportData = useStudioStore((state) => state.activePassportData);
  const hydratePassports = useStudioStore((state) => state.hydratePassports);
  const cart = useStudioStore((state) => state.cart);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    hydratePassports();
  }, [hydratePassports]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full max-w-7xl mx-auto px-6 md:px-12 py-10 z-20">
      <div className="border-t border-b border-neutral-800 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-md text-left">
          <h3 className="text-2xl sm:text-3xl font-serif text-white">
            Atelier Directory
          </h3>
          <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
            Jump directly to the 3D scarf showcase, natural dye formulations, editorial lookbook, or creators directory.
          </p>
        </div>

        {/* Clean Horizontal Text Links — No Icon Box Cards or Centered Fluff */}
        <nav
          aria-label="Studio Quick Navigation"
          className="flex flex-wrap items-center gap-2.5"
        >
          <Link
            href="/store"
            className="px-4 py-2 rounded-lg bg-white text-[#121214] hover:bg-neutral-200 text-xs font-semibold inline-flex items-center space-x-1.5 transition-colors"
          >
            <span>3D Interactive Store</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => scrollTo('collection')}
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors cursor-pointer"
          >
            Collection
          </button>

          <button
            type="button"
            onClick={() => scrollTo('craft')}
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors cursor-pointer"
          >
            Craft Lab
          </button>

          <button
            type="button"
            onClick={() => scrollTo('lookbook')}
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors cursor-pointer"
          >
            Editorial Lookbook
          </button>

          <Link
            href="/about"
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors"
          >
            Creators (11.2)
          </Link>

          <Link
            href="/passport"
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors"
          >
            3D Signature Card{activePassportData?.batchNumber ? ` ${activePassportData.batchNumber}` : ''}
          </Link>

          <button
            type="button"
            onClick={openBag}
            className="px-4 py-2 rounded-lg bg-[#1A1A1D] hover:bg-[#242428] text-neutral-200 border border-neutral-800 text-xs transition-colors cursor-pointer tabular-nums"
          >
            Bag ({totalItems})
          </button>
        </nav>
      </div>
    </section>
  );
}
