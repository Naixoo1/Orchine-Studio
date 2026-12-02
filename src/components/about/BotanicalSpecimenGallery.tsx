'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BOTANICAL_THEMES, BotanicalThemeSlug } from '@/data/team';
import { Eye, ZoomIn, Sparkles, Layers, Maximize2 } from 'lucide-react';

interface SpecimenSlide {
  slug: BotanicalThemeSlug;
  plateNo: string;
  scientificName: string;
  commonName: string;
  family: string;
  image: string;
  dyeColors: string[];
  elementalRole: string;
}

const SPECIMENS: SpecimenSlide[] = [
  {
    slug: 'indigo',
    plateNo: 'HERBARIUM PLATE I',
    scientificName: 'Indigofera tinctoria',
    commonName: 'Fermented Indigo',
    family: 'Fabaceae',
    image: '/botanicals/indigo-leaves.webp',
    dyeColors: ['#38BDF8', '#2563EB', '#1E3A8A', '#0F172A'],
    elementalRole: 'Living Vat Reduction',
  },
  {
    slug: 'eucalyptus',
    plateNo: 'HERBARIUM PLATE II',
    scientificName: 'Eucalyptus cinerea',
    commonName: 'Silver Dollar Eucalyptus',
    family: 'Myrtaceae',
    image: '/botanicals/eucalyptus-leaves.webp',
    dyeColors: ['#A7F3D0', '#34D399', '#059669', '#F59E0B'],
    elementalRole: 'Solar Steam Halos',
  },
  {
    slug: 'fern',
    plateNo: 'HERBARIUM PLATE III',
    scientificName: 'Polystichum munitum',
    commonName: 'Forest Sword Fern',
    family: 'Dryopteridaceae',
    image: '/botanicals/sword-fern.webp',
    dyeColors: ['#6EE7B7', '#10B981', '#047857', '#064E3B'],
    elementalRole: 'Chlorophyll Vein Resists',
  },
  {
    slug: 'oak',
    plateNo: 'HERBARIUM PLATE IV',
    scientificName: 'Quercus robur & Gallotannins',
    commonName: 'Iron Oak Gall',
    family: 'Fagaceae',
    image: '/botanicals/oak-gall.webp',
    dyeColors: ['#FDE68A', '#F59E0B', '#B45309', '#1F2937'],
    elementalRole: 'Mineral Iron Mordanting',
  },
];

export function BotanicalSpecimenGallery() {
  const [activeSpecimen, setActiveSpecimen] = useState<BotanicalThemeSlug | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  return (
    <section className="w-full mb-16 relative z-10">
      {/* Visual Section Header */}
      <div className="mb-8 border-b border-white/10 pb-4">
        <h2 className="text-2xl sm:text-4xl font-serif text-[#FFF2B1] tracking-tight">
          The Botanical Source Herbarium
        </h2>
      </div>

      {/* 4-Column Visual Herbarium Specimen Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SPECIMENS.map((item) => {
          const theme = BOTANICAL_THEMES[item.slug];
          const isSelected = activeSpecimen === item.slug;

          return (
            <div
              key={item.slug}
              onClick={() => setActiveSpecimen(isSelected ? null : item.slug)}
              className={`rounded-xl bg-[#18181A] border p-4 sm:p-5 relative overflow-hidden group cursor-pointer transition-colors flex flex-col justify-between ${
                isSelected
                  ? 'border-white'
                  : 'border-neutral-800 hover:border-neutral-600'
              }`}
            >
              {/* Top Plate Meta */}
              <div className="flex items-center justify-between text-xs mb-3 border-b border-neutral-800 pb-2.5">
                <span className="text-white font-medium">{item.commonName}</span>
                <span className="text-neutral-400">{item.family}</span>
              </div>

              {/* Dominant Photographic Specimen Window */}
              <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-[#101012] border border-neutral-800 my-1">
                <Image
                  src={item.image}
                  alt={item.scientificName}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover w-full h-full"
                />

                {/* Corner Quick Inspect Trigger */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomedImage(item.image);
                  }}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-black/75 border border-neutral-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20"
                  title="Inspect Botanical Macro Specimen"
                  aria-label={`View macro image for ${item.scientificName}`}
                >
                  <Maximize2 className="w-3.5 h-3.5 text-white" />
                </button>
              </div>

              {/* Scientific Nomenclature & Natural Dye Swatch Spectrum */}
              <div className="mt-3 pt-2 space-y-2">
                <div>
                  <h3 className="font-serif italic text-base text-white font-medium leading-tight">
                    {item.scientificName}
                  </h3>
                  <span className="text-xs text-neutral-400 block mt-0.5">
                    {item.elementalRole}
                  </span>
                </div>

                {/* Natural Botanical Dye Color Yield Swatches */}
                <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
                  <span className="text-xs text-neutral-500">
                    Pigment Tones
                  </span>
                  <div className="flex items-center space-x-1">
                    {item.dyeColors.map((color, idx) => (
                      <span
                        key={idx}
                        className="w-3 h-3 rounded-full border border-neutral-700"
                        style={{ backgroundColor: color }}
                        title={`Extracted Botanical Pigment ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal for Macro Botanical Inspection */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div className="relative max-w-4xl max-h-[85vh] w-full h-full flex flex-col items-center justify-center">
            <div className="relative w-full h-full rounded-xl overflow-hidden border border-neutral-700">
              <Image
                src={zoomedImage}
                alt="Botanical Macro Specimen"
                fill
                className="object-contain p-2"
              />
            </div>
            <button
              onClick={() => setZoomedImage(null)}
              className="mt-4 px-5 py-2 rounded-lg bg-[#1C1C20] hover:bg-[#2A2A2E] border border-neutral-700 text-white text-xs cursor-pointer transition-colors"
            >
              Close Specimen
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
