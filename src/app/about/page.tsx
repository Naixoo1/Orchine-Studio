'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { StudioHeader } from '@/components/layout/StudioHeader';
import { BotanicalAtmosphere } from '@/components/about/BotanicalAtmosphere';
import { ClassEmblemCenter } from '@/components/about/ClassEmblemCenter';
import { ThemedProfileCard } from '@/components/about/ThemedProfileCard';
import { ConstellationVines } from '@/components/about/ConstellationVines';
import { BotanicalSpecimenGallery } from '@/components/about/BotanicalSpecimenGallery';
import { TEAM_MEMBERS, BotanicalThemeSlug } from '@/data/team';
import { ArrowLeft } from 'lucide-react';

export default function AboutUsPage() {
  const router = useRouter();
  const [activeTheme, setActiveTheme] = useState<BotanicalThemeSlug | null>(null);

  // Split into left 2 profiles and right 2 profiles around the central class emblem
  const leftProfiles = [TEAM_MEMBERS[0], TEAM_MEMBERS[1]]; // Indigo, Eucalyptus
  const rightProfiles = [TEAM_MEMBERS[2], TEAM_MEMBERS[3]]; // Fern, Oak

  return (
    <main className="min-h-dvh w-full flex flex-col justify-between bg-[#121214] text-[#F5F3EF] select-none relative overflow-x-hidden">
      {/* 1. Atelier Top Header (Synchronized across all pages) */}
      <StudioHeader variant="solid" />

      {/* 2. Neutral Backdrop */}
      <BotanicalAtmosphere activeTheme={activeTheme} />

      {/* 3. Main Page Content Container */}
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10 w-full relative z-10">
        
        {/* Navigation Breadcrumb / Return Trigger */}
        <div className="flex items-center justify-between mb-8 sm:mb-10 border-b border-neutral-800 pb-4">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-xs font-sans text-neutral-400 hover:text-white transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Return to Atelier</span>
          </button>
        </div>

        {/* Left-Aligned Page Title & Editorial Introduction */}
        <div className="text-left max-w-3xl mb-10 sm:mb-14">
          <h1 className="font-serif text-3xl sm:text-5xl text-white leading-tight mb-3">
            Imprinted by Nature,{' '}
            <span className="italic font-light text-neutral-300">Engineered by Us</span>
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-neutral-400 font-sans leading-relaxed max-w-2xl">
            Meet the four creators of Cohort 11.2 behind Orchiné Studio — combining natural botanical eco-printing with interactive 3D presentation and AI guidance.
          </p>
        </div>

        {/* 4. The 2×2 Radial Constellation Surrounding Central Class Logo */}
        <div className="relative mb-16">
          {/* SVG Animated Vine Connector Canvas (Visible on Desktop) */}
          <ConstellationVines activeTheme={activeTheme} />

          {/* Responsive 3-Column Radial Constellation Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            
            {/* Left Wing: 2 Profile Cards (Member 1: Indigo & Member 2: Eucalyptus) */}
            <div className="lg:col-span-4 space-y-8 flex flex-col order-2 lg:order-1">
              {leftProfiles.map((member) => (
                <ThemedProfileCard
                  key={member.id}
                  member={member}
                  isFocused={activeTheme === member.themeSlug}
                  onHover={(slug) => setActiveTheme(slug)}
                />
              ))}
            </div>

            {/* Center Wing: The Grand Procedural Class Emblem (11.2 - YOSUKA) */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center order-1 lg:order-2 my-4 lg:my-0">
              <ClassEmblemCenter
                activeTheme={activeTheme}
                onHoverTheme={(slug) => setActiveTheme(slug as BotanicalThemeSlug | null)}
              />
            </div>

            {/* Right Wing: 2 Profile Cards (Member 3: Sword Fern & Member 4: Iron Oak) */}
            <div className="lg:col-span-4 space-y-8 flex flex-col order-3">
              {rightProfiles.map((member) => (
                <ThemedProfileCard
                  key={member.id}
                  member={member}
                  isFocused={activeTheme === member.themeSlug}
                  onHover={(slug) => setActiveTheme(slug)}
                />
              ))}
            </div>

          </div>
        </div>

        {/* 5. Living Plantation Reference Herbarium Gallery (Visual Details, No Essay Text) */}
        <BotanicalSpecimenGallery />
      </div>
    </main>
  );
}
