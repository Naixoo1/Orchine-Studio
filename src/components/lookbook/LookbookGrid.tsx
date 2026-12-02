'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { SCARF_LIST } from '@/data/scarves';

export function LookbookGrid() {
  const [selectedVersions, setSelectedVersions] = useState<Record<string, number>>({});

  return (
    <section id="lookbook" className="relative w-full max-w-7xl mx-auto px-6 md:px-12 py-16 z-20">
      {/* Editorial Section Header — Left-Aligned, No Tiny Pill Above Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b border-neutral-800 pb-5 gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-serif text-white tracking-tight">
            Editorial Lookbook
          </h2>
        </div>
        <p className="text-xs md:text-sm text-neutral-400 max-w-md font-light leading-relaxed">
          Dokumentasi 4 desain scarf beserta rincian komponen bunga dan dedaunan alami pada setiap kain.
        </p>
      </div>

      {/* 4 Clean Neutral Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
        {SCARF_LIST.map((item, idx) => {
          const vIdx = selectedVersions[item.id] ?? 0;
          const activeImg = item.lookbookImages[vIdx] || item.photoUrl;

          return (
            <article
              key={item.id}
              className="group relative rounded-xl p-4 flex flex-col justify-between overflow-hidden bg-[#18181A] border border-neutral-800 hover:border-neutral-600 transition-colors"
            >
              <div>
                {/* Scarf Photography Frame */}
                <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden mb-2.5 bg-[#101012] border border-neutral-800">
                  <Image
                    src={activeImg}
                    alt={`${item.name} lookbook ${vIdx + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover object-top"
                  />
                </div>

                {/* 1 / 2 / 3 Lookbook Version Thumbnails */}
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {item.lookbookImages.slice(0, 3).map((imgUrl, thumbIdx) => (
                    <button
                      key={imgUrl}
                      onClick={() =>
                        setSelectedVersions((prev) => ({ ...prev, [item.id]: thumbIdx }))
                      }
                      className={`relative aspect-[4/5] rounded-md overflow-hidden border transition-colors cursor-pointer bg-[#101012] ${
                        vIdx === thumbIdx
                          ? 'border-white'
                          : 'border-neutral-800 opacity-65 hover:opacity-100 hover:border-neutral-600'
                      }`}
                      aria-label={`${item.name} lookbook version ${thumbIdx + 1}`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${item.name} thumbnail ${thumbIdx + 1}`}
                        fill
                        sizes="100px"
                        className="object-cover object-top"
                      />
                    </button>
                  ))}
                </div>

                {/* Title & Philosophy */}
                <div className="flex items-baseline justify-between mb-0.5">
                  <h3 className="text-lg font-medium text-white leading-snug">
                    {item.name}
                  </h3>
                  <span className="text-xs text-neutral-500">
                    0{idx + 1}
                  </span>
                </div>

                <span className="text-xs text-neutral-400 mb-2 block truncate">
                  {item.subtitle}
                </span>

                <p className="text-xs text-neutral-300 font-normal leading-relaxed mb-3">
                  {item.philosophy}
                </p>
              </div>

              {/* Botanical Components Box */}
              <div className="flex-1 flex flex-col justify-between">
                <div className="rounded-lg bg-[#121214] border border-neutral-800/90 p-3 flex-1">
                  <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-neutral-800">
                    <span className="text-xs font-medium text-neutral-200">
                      Komponen Botani
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      {item.botanicals.length} bahan
                    </span>
                  </div>

                  <ol className="space-y-1.5">
                    {item.botanicals.map((bot, botIdx) => (
                      <li
                        key={bot.name}
                        className="text-[11px] leading-[1.38] text-neutral-300 flex items-start gap-1.5"
                      >
                        <span className="text-[11px] text-neutral-500 min-w-[14px]">
                          {botIdx + 1}.
                        </span>
                        <p className="min-w-0">
                          <span className="font-medium text-white">{bot.name}:</span>{' '}
                          <span className="text-neutral-400">
                            {bot.shortNote || bot.hueContribution}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-3 pt-2.5 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                  <span>{item.material}</span>
                  <span>{item.weave}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
