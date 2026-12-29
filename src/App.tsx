import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { buildBriefSummary } from './lib/brief';
import { submitInquiryRequest, warmUpConciergeBackend } from './lib/conciergeApi';
import { pushPageRoute, readPageFromLocation } from './lib/router';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { DishPreviewModal } from './components/menu/DishPreviewModal';
import { ConciergeDrawer } from './components/concierge/ConciergeDrawer';
import { HomePage } from './pages/HomePage';
import { ServiceTrackPage } from './pages/ServiceTrackPage';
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
    warmUpConciergeBackend();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setDishPreview(null);
      setActivePage(readPageFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((page: PageId) => {
    setDishPreview(null);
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
    async (brief: EventBrief, notes?: string, website?: string): Promise<SubmittedInquiry> => {
      return submitInquiryRequest({
        brief,
        summary: buildBriefSummary(brief, notes),
        website,
      });
    },
    [],
  );

  const privateChefMenus = useMemo(() => getMenusByTrack('private-chef'), []);
  const cateringMenus = useMemo(() => getMenusByTrack('catering'), []);
  const privateChefOccasions = useMemo(() => getOccasionsByTrack('private-chef'), []);
  const cateringOccasions = useMemo(() => getOccasionsByTrack('catering'), []);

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
          <ServiceTrackPage
            track="private-chef"
            copy={siteConfig.privateChefPage}
            heroImage={siteConfig.heroImages.privateChef}
            heroAlt={siteConfig.home.privateChefCard.imageAlt}
            menus={privateChefMenus}
            occasions={privateChefOccasions}
            processSteps={siteConfig.process.privateChef}
            crossLinkTarget="catering"
            onNavigate={handleNavigate}
            onPreviewDish={(menu, index) => setDishPreview({ menu, index })}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {activePage === 'catering' && (
          <ServiceTrackPage
            track="catering"
            copy={siteConfig.cateringPage}
            heroImage={siteConfig.heroImages.catering}
            heroAlt={siteConfig.home.cateringCard.imageAlt}
            menus={cateringMenus}
            occasions={cateringOccasions}
            processSteps={siteConfig.process.catering}
            crossLinkTarget="private-chef"
            onNavigate={handleNavigate}
            onPreviewDish={(menu, index) => setDishPreview({ menu, index })}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {activePage === 'gallery' && <GalleryPage site={siteConfig} gallery={galleryCatalog} />}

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
        isOpen={conciergeOpen}
        pendingPayload={pendingPayload}
        onConsumePayload={handleConsumePayload}
        onOpenChange={setConciergeOpen}
      />
    </div>
  );
};

export default App;
