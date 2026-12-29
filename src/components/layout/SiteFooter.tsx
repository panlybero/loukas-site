import React from 'react';
import type { SiteConfig } from '../../content/schema';

interface SiteFooterProps {
  brand: SiteConfig['brand'];
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ brand }) => (
  <footer className="border-t border-[#2C2822] mt-16">
    <div className="max-w-6xl mx-auto px-6 md:px-12 py-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E867B]">
      <span className="font-playfair text-lg tracking-[0.28em] text-[#F2ECE2]">{brand.name}</span>
      <span>{brand.region}</span>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <a href={`mailto:${brand.email}`} className="hover:text-[#D2AE8A] transition-colors">
          {brand.email}
        </a>
        <a href={`tel:+${brand.phoneRaw}`} className="hover:text-[#D2AE8A] transition-colors">
          {brand.phone}
        </a>
        <a
          href={brand.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#D2AE8A] transition-colors"
        >
          {brand.instagramHandle}
        </a>
      </div>
    </div>
  </footer>
);
