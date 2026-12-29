import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { SampleMenu } from '../../content/schema';
import { getThumbSrc, resolveAsset } from '../../lib/assets';

interface MenuSpotlightProps {
  eyebrow: string;
  menus: SampleMenu[];
  activeMenuIdx: number;
  onSelectMenu: (idx: number) => void;
  ctaPrefix: string;
  onPreviewDish: (menu: SampleMenu, index: number) => void;
  onCustomizeMenu: (menu: SampleMenu) => void;
}

export const MenuSpotlight: React.FC<MenuSpotlightProps> = ({
  eyebrow,
  menus,
  activeMenuIdx,
  onSelectMenu,
  ctaPrefix,
  onPreviewDish,
  onCustomizeMenu,
}) => {
  const activeMenu = menus[activeMenuIdx] ?? menus[0];
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    if (!activeMenu) return;
    setSpotlightIdx(0);
    activeMenu.courses.forEach((c) => {
      const url = resolveAsset(c.image || activeMenu.heroImage);
      if (!url) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, [activeMenu]);

  if (!activeMenu) return null;

  const spotlightCourse = activeMenu.courses[spotlightIdx] ?? activeMenu.courses[0];
  const spotlightSrc = resolveAsset(spotlightCourse?.image || activeMenu.heroImage);

  return (
    <section className="bg-[#211E1A] border-b border-[#2E2A24] py-20 md:py-24 px-6 md:px-10">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="text-center space-y-6">
          <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#C69C76]">{eyebrow}</p>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {menus.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMenu(idx)}
                className={`font-playfair text-xl sm:text-2xl pb-1 border-b transition-colors cursor-pointer ${
                  idx === activeMenuIdx
                    ? 'text-[#F5EFE6] border-[#C69C76]'
                    : 'text-[#877F73] border-transparent hover:text-[#DFD7CA]'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>

          <p className="text-sm italic text-[#A8A094] max-w-md mx-auto">{activeMenu.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-1.5">
            {activeMenu.courses.map((c, idx) => {
              const isActive = idx === spotlightIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setSpotlightIdx(idx)}
                  onFocus={() => setSpotlightIdx(idx)}
                  onClick={() => {
                    setSpotlightIdx(idx);
                    onPreviewDish(activeMenu, idx);
                  }}
                  className={`group w-full flex items-center gap-4 p-2.5 rounded-xl text-left border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#292520] border-[#C69C76]/50'
                      : 'bg-transparent border-transparent hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="w-20 sm:w-24 aspect-[4/3] shrink-0 overflow-hidden bg-[#181613]">
                    <img
                      src={getThumbSrc(c.image || activeMenu.heroImage)}
                      alt={c.name}
                      decoding="async"
                      className={`w-full h-full object-cover transition-transform duration-500 ${
                        isActive ? 'scale-[1.04]' : 'opacity-80 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <span className="block text-[10px] uppercase tracking-[0.22em] text-[#C69C76]">
                      {c.course}
                    </span>
                    <h3 className="font-playfair text-xl font-normal text-[#F5EFE6] leading-snug">
                      {c.name}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-28">
            <button
              type="button"
              onClick={() => onPreviewDish(activeMenu, spotlightIdx)}
              className="group w-full text-left space-y-4 cursor-pointer"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#181613]">
                <img
                  key={spotlightSrc}
                  src={spotlightSrc}
                  alt={spotlightCourse.name}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover animate-bubble-in group-hover:scale-[1.02] transition-transform duration-700"
                />
              </div>
              <div className="space-y-1.5 px-0.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[10.5px] uppercase tracking-[0.24em] text-[#C69C76]">
                    {spotlightCourse.course}
                    {spotlightCourse.dietary?.[0] ? ` · ${spotlightCourse.dietary[0]}` : ''}
                  </span>
                  <span className="text-[10.5px] text-[#8E867B]">
                    {spotlightIdx + 1} / {activeMenu.courses.length}
                  </span>
                </div>
                <h4 className="font-playfair text-3xl font-normal text-[#F5EFE6]">
                  {spotlightCourse.name}
                </h4>
                <p className="text-sm leading-[1.75] text-[#B2AA9E]">{spotlightCourse.description}</p>
                {spotlightCourse.swapIdeas?.[0] && (
                  <p className="text-xs italic text-[#8E867B] pt-0.5">
                    Swap: {spotlightCourse.swapIdeas[0]}
                  </p>
                )}
              </div>
            </button>
          </div>
        </div>

        <div className="pt-4 text-center">
          <button
            type="button"
            onClick={() => onCustomizeMenu(activeMenu)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#D2AE8A] border-b border-[#D2AE8A]/50 pb-1 hover:border-[#D2AE8A] cursor-pointer"
          >
            {ctaPrefix} {activeMenu.name} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
