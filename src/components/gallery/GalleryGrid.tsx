import React, { useState } from 'react';
import type { GalleryPhoto } from '../../content/schema';
import { resolveAsset } from '../../lib/assets';

interface GalleryGridProps {
  categories: string[];
  photos: GalleryPhoto[];
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({ categories, photos }) => {
  const [activeCategory, setActiveCategory] = useState<string>(categories[0] || 'All');

  const filtered =
    activeCategory === 'All' ? photos : photos.filter((photo) => photo.category === activeCategory);

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap justify-center gap-6">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`text-[11px] uppercase tracking-[0.2em] pb-1 border-b transition-colors cursor-pointer ${
              activeCategory === cat
                ? 'text-[#D2AE8A] border-[#D2AE8A]'
                : 'text-[#8C8478] border-transparent hover:text-[#F2ECE2]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((photo) => (
          <figure key={photo.id} className="space-y-2.5">
            <div className="overflow-hidden aspect-[4/3] bg-[#24201C]">
              <img
                src={resolveAsset(photo.src)}
                alt={photo.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="space-y-0.5">
              <h3 className="font-playfair text-lg font-normal text-[#F2ECE2]">{photo.title}</h3>
              <p className="text-xs text-[#9B9387] leading-relaxed">{photo.subtitle}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};
