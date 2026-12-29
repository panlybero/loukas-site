import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ConciergeTriggerPayload, PageId, SiteConfig } from '../content/schema';
import { resolveAsset } from '../lib/assets';

interface HomePageProps {
  site: SiteConfig;
  onNavigate: (page: PageId) => void;
  onOpenConcierge: (payload?: ConciergeTriggerPayload) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ site, onNavigate, onOpenConcierge }) => (
  <main>
    <section className="max-w-5xl mx-auto px-6 md:px-12 pt-14 md:pt-20 pb-10 md:pb-12 text-center space-y-3">
      <p className="text-[10.5px] uppercase tracking-[0.3em] text-[#C69C76]">{site.brand.region}</p>
      <h1 className="font-playfair text-4xl sm:text-5xl md:text-[56px] font-normal leading-[1.1] text-[#F5EFE6]">
        {site.home.headline}{' '}
        <em className="italic font-normal text-[#DFC3A5]">{site.home.headlineAccent}</em>
      </h1>
    </section>

    <section className="max-w-6xl mx-auto px-6 md:px-12 pb-20 md:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <article
          onClick={() => onNavigate('private-chef')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('private-chef');
            }
          }}
          className="group relative border border-[#2F2B25] bg-[#211E1A] hover:border-[#C69C76]/60 transition-colors duration-300 flex flex-col overflow-hidden cursor-pointer"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-[#181613]">
            <img
              src={resolveAsset(site.heroImages.privateChef)}
              alt={site.home.privateChefCard.imageAlt}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover opacity-85 group-hover:scale-[1.03] group-hover:opacity-95 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#211E1A] via-transparent to-black/20" />
            <span className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.24em] text-[#E8DFD1]/90 bg-[#1B1916]/65 backdrop-blur-sm px-3 py-1">
              {site.home.privateChefCard.badge}
            </span>
          </div>

          <div className="p-8 flex items-end justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="font-playfair text-3xl sm:text-4xl font-normal text-[#F5EFE6]">
                {site.home.privateChefCard.title}
              </h2>
              <p className="text-sm text-[#A8A094]">{site.home.privateChefCard.description}</p>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0 text-[#D2AE8A] group-hover:translate-x-1 transition-transform mb-1" />
          </div>
        </article>

        <article
          onClick={() => onNavigate('catering')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigate('catering');
            }
          }}
          className="group relative border border-[#2F2B25] bg-[#211E1A] hover:border-[#C69C76]/60 transition-colors duration-300 flex flex-col overflow-hidden cursor-pointer"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-[#181613]">
            <img
              src={resolveAsset(site.heroImages.catering)}
              alt={site.home.cateringCard.imageAlt}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover opacity-85 group-hover:scale-[1.03] group-hover:opacity-95 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#211E1A] via-transparent to-black/20" />
            <span className="absolute top-4 left-4 text-[10px] uppercase tracking-[0.24em] text-[#E8DFD1]/90 bg-[#1B1916]/65 backdrop-blur-sm px-3 py-1">
              {site.home.cateringCard.badge}
            </span>
          </div>

          <div className="p-8 flex items-end justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="font-playfair text-3xl sm:text-4xl font-normal text-[#F5EFE6]">
                {site.home.cateringCard.title}
              </h2>
              <p className="text-sm text-[#A8A094]">{site.home.cateringCard.description}</p>
            </div>
            <ArrowRight className="w-5 h-5 shrink-0 text-[#D2AE8A] group-hover:translate-x-1 transition-transform mb-1" />
          </div>
        </article>
      </div>

      <div className="mt-8 text-center">
        <p className="text-xs text-[#9C9488]">
          {site.home.combinePromptLead}{' '}
          <button
            type="button"
            onClick={() => onOpenConcierge({ prompt: site.home.combineConciergePrompt })}
            className="text-[#D2AE8A] border-b border-[#D2AE8A]/45 pb-0.5 hover:border-[#D2AE8A] ml-1 cursor-pointer"
          >
            {site.home.combinePromptCta}
          </button>
        </p>
      </div>
    </section>

    <section className="border-t border-[#2C2822] bg-[#211E1A]/50 py-20 px-6">
      <div className="max-w-xl mx-auto text-center space-y-4">
        <p className="text-[10px] uppercase tracking-[0.28em] text-[#C69C76]">
          {site.philosophy.eyebrow}
        </p>
        <p className="font-playfair text-3xl sm:text-4xl font-normal italic leading-[1.3] text-[#F5EFE6]">
          “{site.philosophy.lead}”
        </p>
      </div>
    </section>
  </main>
);
