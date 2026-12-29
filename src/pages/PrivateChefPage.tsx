import React, { useState } from 'react';
import type {
  ConciergeTriggerPayload,
  OccasionFormat,
  PageId,
  SampleMenu,
  SiteConfig,
} from '../content/schema';
import { resolveAsset } from '../lib/assets';
import { MenuSpotlight } from '../components/menu/MenuSpotlight';
import { OccasionsAndProcess } from '../components/menu/OccasionsAndProcess';

interface PrivateChefPageProps {
  site: SiteConfig;
  menus: SampleMenu[];
  occasions: OccasionFormat[];
  onNavigate: (page: PageId) => void;
  onPreviewDish: (menu: SampleMenu, index: number) => void;
  onOpenConcierge: (payload?: ConciergeTriggerPayload) => void;
}

export const PrivateChefPage: React.FC<PrivateChefPageProps> = ({
  site,
  menus,
  occasions,
  onNavigate,
  onPreviewDish,
  onOpenConcierge,
}) => {
  const [activeMenuIdx, setActiveMenuIdx] = useState(0);
  const copy = site.privateChefPage;

  return (
    <main>
      <section className="relative overflow-hidden border-b border-[#2C2822]">
        <div className="absolute inset-0 bg-[#1B1916]">
          <img
            src={resolveAsset(site.heroImages.privateChef)}
            alt={site.home.privateChefCard.imageAlt}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1916] via-[#1B1916]/65 to-[#1B1916]/40" />
        </div>

        <div className="relative max-w-2xl mx-auto px-6 py-20 md:py-28 text-center space-y-5">
          <p className="text-[10.5px] uppercase tracking-[0.3em] text-[#D2AE8A]">{copy.eyebrow}</p>
          <h1 className="font-playfair text-4xl sm:text-5xl md:text-[54px] font-normal leading-[1.12] text-[#F5EFE6]">
            {copy.headline} <em className="italic text-[#DFC3A5]">{copy.headlineAccent}</em>
          </h1>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onOpenConcierge({ prompt: copy.conciergePrompt })}
              className="px-7 py-3 rounded-full bg-[#E8DFD1] text-[#1B1916] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#D2AE8A] transition-colors cursor-pointer"
            >
              {copy.ctaLabel}
            </button>
          </div>
        </div>
      </section>

      <MenuSpotlight
        eyebrow={copy.menuEyebrow}
        menus={menus}
        activeMenuIdx={activeMenuIdx}
        onSelectMenu={setActiveMenuIdx}
        ctaPrefix={copy.menuCtaPrefix}
        onPreviewDish={onPreviewDish}
        onCustomizeMenu={(menu) =>
          onOpenConcierge({
            menuId: menu.id,
            prompt: `We'd like to book Private Chef Dining starting from ${menu.name}.`,
          })
        }
      />

      <OccasionsAndProcess
        occasions={occasions}
        steps={site.process.privateChef}
        crossLinkLead={copy.crossLinkLead}
        crossLinkCta={copy.crossLinkCta}
        onCrossLink={() => onNavigate('catering')}
      />
    </main>
  );
};
