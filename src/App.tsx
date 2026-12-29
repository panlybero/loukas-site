import React, { useCallback, useEffect, useState } from 'react';
import {
  allMenus,
  botConfig,
  galleryCatalog,
  getMenusByTrack,
  getOccasionsByTrack,
  siteConfig,
} from './content';
import type {
  ConciergeTriggerPayload,
  EventBrief,
  PageId,
  SampleMenu,
  SubmittedInquiry,
} from './content/schema';
import { submitInquiryRequest } from './lib/conciergeApi';
import { pushPageRoute, readPageFromLocation } from './lib/router';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { DishPreviewModal } from './components/menu/DishPreviewModal';
import { ConciergeDrawer } from './components/concierge/ConciergeDrawer';
import { HomePage } from './pages/HomePage';
import { PrivateChefPage } from './pages/PrivateChefPage';
import { CateringPage } from './pages/CateringPage';
import { GalleryPage } from './pages/GalleryPage';
import { InquirePage } from './pages/InquirePage';

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>(() => readPageFromLocation());
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState<ConciergeTriggerPayload | null>(null);
  const [dishPreview, setDishPreview] = useState<{ menu: SampleMenu; index: number } | null>(null);

  useEffect(() => {
    document.title = siteConfig.brand.seoTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', siteConfig.brand.seoDescription);
  }, []);

  useEffect(() => {
    const onPopState = () => setActivePage(readPageFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    pushPageRoute(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenConcierge = useCallback((payload?: ConciergeTriggerPayload) => {
    if (payload) setPendingPayload(payload);
    setConciergeOpen(true);
  }, []);

  const handleConsumePayload = useCallback(() => {
    setPendingPayload(null);
  }, []);

  const handleSubmitDirectInquiry = useCallback(
    async (brief: EventBrief, notes?: string): Promise<SubmittedInquiry> => {
      const summaryParts = [
        brief.eventType || 'Private Dining Inquiry',
        brief.guestCount ? `${brief.guestCount} guests` : null,
        brief.date || null,
        brief.location || null,
        brief.baseMenu ? `Base: ${brief.baseMenu}` : null,
      ].filter(Boolean);
      return submitInquiryRequest({
        brief,
        summary: summaryParts.join(' · ') + (notes ? ` — ${notes.slice(0, 60)}` : ''),
      });
    },
    [],
  );

  const privateChefMenus = getMenusByTrack('private-chef');
  const cateringMenus = getMenusByTrack('catering');
  const privateChefOccasions = getOccasionsByTrack('private-chef');
  const cateringOccasions = getOccasionsByTrack('catering');

  return (
    <div className="min-h-screen bg-[#1B1916] text-[#F2ECE2] font-jakarta font-light selection:bg-[#C69C76]/25 flex flex-col">
      <SiteHeader
        brandName={siteConfig.brand.name}
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenConcierge={() => handleOpenConcierge()}
      />

      <div className="flex-1">
        {activePage === 'home' && (
          <HomePage
            site={siteConfig}
            onNavigate={handleNavigate}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {activePage === 'private-chef' && (
          <PrivateChefPage
            site={siteConfig}
            menus={privateChefMenus}
            occasions={privateChefOccasions}
            onNavigate={handleNavigate}
            onPreviewDish={(menu, index) => setDishPreview({ menu, index })}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {activePage === 'catering' && (
          <CateringPage
            site={siteConfig}
            menus={cateringMenus}
            occasions={cateringOccasions}
            onNavigate={handleNavigate}
            onPreviewDish={(menu, index) => setDishPreview({ menu, index })}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {activePage === 'gallery' && (
          <GalleryPage site={siteConfig} gallery={galleryCatalog} />
        )}

        {activePage === 'inquire' && (
          <InquirePage
            site={siteConfig}
            menus={allMenus}
            onSubmitDirectInquiry={handleSubmitDirectInquiry}
            onOpenConcierge={handleOpenConcierge}
          />
        )}
      </div>

      <SiteFooter brand={siteConfig.brand} />

      <DishPreviewModal
        menu={dishPreview?.menu ?? null}
        courseIndex={dishPreview?.index ?? 0}
        onChangeIndex={(index) => setDishPreview((p) => (p ? { ...p, index } : null))}
        onClose={() => setDishPreview(null)}
        onCustomize={(m, dishName) =>
          handleOpenConcierge({
            menuId: m.id,
            prompt: `I'd like to ask about ${dishName} from ${m.name} (${m.serviceTrack === 'catering' ? 'Catering' : 'Private Chef'}).`,
          })
        }
      />

      <ConciergeDrawer
        site={siteConfig}
        bot={botConfig}
        menus={allMenus}
        gallery={galleryCatalog.photos}
        isOpen={conciergeOpen}
        pendingPayload={pendingPayload}
        onConsumePayload={handleConsumePayload}
        onOpenChange={setConciergeOpen}
      />
    </div>
  );
};

export default App;
