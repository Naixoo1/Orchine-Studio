'use client';

import React from 'react';
import Link from 'next/link';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { StudioAtmosphere } from '@/components/layout/StudioAtmosphere';
import { StaticCohortBanner } from '@/components/layout/StaticCohortBanner';
import { HeroStage } from '@/components/hero/HeroStage';
import { CollectionSpotlight } from '@/components/collection/CollectionSpotlight';
import { FeatureQuickNav } from '@/components/navigation/FeatureQuickNav';
import { CraftLab } from '@/components/craft/CraftLab';
import { LookbookGrid } from '@/components/lookbook/LookbookGrid';
import { SlideOverBag } from '@/components/cart/SlideOverBag';
import { FloatingBagPill } from '@/components/motion/MotionPrimitives';

export default function StudioPage() {
  return (
    <main className="relative min-h-screen w-full flex flex-col bg-[#121214] text-[#F5F3EF] selection:bg-[#E6DFD3] selection:text-[#121214] overflow-x-hidden">
      <StudioAtmosphere />

      <StaticCohortBanner />

      <StudioHeader variant="solid" centerLogo />

      <HeroStage />

      <CollectionSpotlight />

      <FeatureQuickNav />

      <CraftLab />

      <LookbookGrid />

      <SlideOverBag />
      <FloatingBagPill />

      {/* Editorial Footer */}
      <footer className="w-full border-t border-neutral-800 bg-[#161618] py-16 px-6 md:px-12 z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start justify-between gap-12">
          <div className="max-w-md">
            <span className="font-serif text-2xl text-white block mb-3">
              Orchiné Studio
            </span>
            <p className="text-xs text-neutral-400 font-normal leading-relaxed">
              An atelier exploring direct botanical contact eco-printing on natural textiles. Each launch scarf carries authentic floral and leaf pigments shaped by steam and mineral water.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs text-neutral-400">
            <div>
              <span className="font-serif text-sm text-white block mb-3">
                Navigation
              </span>
              <ul className="space-y-2">
                <li>
                  <Link href="/" className="hover:text-white transition-colors">
                    Landing Page
                  </Link>
                </li>
                <li>
                  <Link href="/studio" className="hover:text-white transition-colors">
                    Studio Showcase
                  </Link>
                </li>
                <li>
                  <Link href="/store" className="hover:text-white transition-colors text-white font-medium">
                    3D Interactive Store
                  </Link>
                </li>
                <li>
                  <Link href="/lobby" className="hover:text-white transition-colors">
                    Orchéllia Lobby
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us (11.2)
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <span className="font-serif text-sm text-white block mb-3">
                Explore
              </span>
              <ul className="space-y-2">
                <li>
                  <a href="#collection" className="hover:text-white transition-colors">
                    Launch Editions
                  </a>
                </li>
                <li>
                  <a href="#craft" className="hover:text-white transition-colors">
                    Craft Lab
                  </a>
                </li>
                <li>
                  <a href="#lookbook" className="hover:text-white transition-colors">
                    Editorial Lookbook
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <span className="font-serif text-sm text-white block mb-3">
                Craft Note
              </span>
              <p className="text-[11px] leading-relaxed text-neutral-400">
                Natural floral and leaf imprints fixed with organic mordants.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-neutral-500">
          <span>&copy; {new Date().getFullYear()} Orchiné Studio. All rights reserved.</span>
          <span className="text-neutral-400 mt-2 sm:mt-0">
            Imprinted by Nature
          </span>
        </div>
      </footer>
    </main>
  );
}
