'use client';

import React from 'react';

interface StudentProfile {
  name: string;
  no: string;
  role: string;
}

const TEAM_PROFILES: StudentProfile[] = [
  { name: 'Alvaro Febryan A.', no: '02', role: 'Lead Dev' },
  { name: 'Marvell Leonard R.', no: '15', role: 'Web Designer' },
  { name: 'Cecilia Leticya', no: '05', role: 'Ecoprint Maker' },
  { name: 'Naomi Felicya A.', no: '17', role: 'Ecoprint Maker' },
];

export function StaticCohortBanner() {
  return (
    <div className="w-full bg-[#18181A] border-b border-neutral-800 py-2 px-4 sm:px-8 select-none z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs">
        {TEAM_PROFILES.map((student) => (
          <div key={student.no} className="flex items-center space-x-1.5">
            <span className="text-neutral-200 font-medium">{student.name}</span>
            <span className="text-neutral-400 font-mono text-[11px]">({student.no})</span>
            <span className="text-neutral-400">· {student.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
