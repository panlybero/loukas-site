import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageId } from '../../content/schema';

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'House' },
  { id: 'private-chef', label: 'Private Chef' },
  { id: 'catering', label: 'Catering' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'inquire', label: 'Inquire' },
];

interface SiteHeaderProps {
  brandName: string;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenConcierge: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  brandName,
  activePage,
  onNavigate,
  onOpenConcierge,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleGo = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-[#1B1916]/94 backdrop-blur-sm border-b border-[#2C2822]">
      <div className="max-w-6xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <button type="button" onClick={() => handleGo('home')} className="cursor-pointer">
          <span className="font-playfair text-2xl tracking-[0.28em] font-normal text-[#F5EFE6]">
            {brandName}
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleGo(item.id)}
              className={`text-[11px] uppercase tracking-[0.22em] transition-colors cursor-pointer ${
                activePage === item.id ? 'text-[#D2AE8A]' : 'text-[#9B9387] hover:text-[#F2ECE2]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenConcierge}
            className="text-[11px] uppercase tracking-[0.22em] text-[#D2AE8A] border-b border-[#D2AE8A]/50 pb-0.5 hover:border-[#D2AE8A] cursor-pointer"
          >
            Menu Host
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 text-[#F2ECE2] cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#2C2822] bg-[#1B1916] px-6 py-5 space-y-3 text-center">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleGo(item.id)}
              className={`block w-full py-1.5 text-xs uppercase tracking-[0.22em] cursor-pointer ${
                activePage === item.id ? 'text-[#D2AE8A]' : 'text-[#9B9387]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenConcierge();
            }}
            className="inline-block mt-1 py-1.5 text-xs uppercase tracking-[0.22em] text-[#D2AE8A] border-b border-[#D2AE8A]/50 cursor-pointer"
          >
            Menu Host
          </button>
        </div>
      )}
    </header>
  );
};
