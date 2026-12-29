import React from 'react';
import type { GalleryCatalog, SiteConfig } from '../content/schema';
import { GalleryGrid } from '../components/gallery/GalleryGrid';

interface GalleryPageProps {
  site: SiteConfig;
  gallery: GalleryCatalog;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ site, gallery }) => (
  <main className="max-w-6xl mx-auto px-6 md:px-12 py-16 md:py-24 space-y-12">
    <div className="text-center space-y-4">
      <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#C69C76]">
        {site.galleryPage.eyebrow}
      </p>
      <h1 className="font-playfair text-5xl font-normal text-[#F5EFE6]">
        {site.galleryPage.headline}
      </h1>
    </div>

    <GalleryGrid categories={gallery.categories} photos={gallery.photos} />
  </main>
);
