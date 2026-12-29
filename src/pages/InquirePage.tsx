import React from 'react';
import type {
  ConciergeTriggerPayload,
  EventBrief,
  SampleMenu,
  SiteConfig,
  SubmittedInquiry,
} from '../content/schema';
import { DirectInquiryForm } from '../components/inquiry/DirectInquiryForm';

interface InquirePageProps {
  site: SiteConfig;
  menus: SampleMenu[];
  onSubmitDirectInquiry: (
    brief: EventBrief,
    notes?: string,
    website?: string,
  ) => Promise<SubmittedInquiry>;
  onOpenConcierge: (payload?: ConciergeTriggerPayload) => void;
}

export const InquirePage: React.FC<InquirePageProps> = ({
  site,
  menus,
  onSubmitDirectInquiry,
  onOpenConcierge,
}) => (
  <main className="max-w-3xl mx-auto px-6 py-16 md:py-24 space-y-10">
    <div className="text-center space-y-2">
      <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#C69C76]">
        {site.inquirePage.eyebrow}
      </p>
      <h1 className="font-playfair text-5xl font-normal text-[#F5EFE6]">
        {site.inquirePage.headline}
      </h1>
    </div>
    <DirectInquiryForm
      site={site}
      menus={menus}
      onSubmitDirectInquiry={onSubmitDirectInquiry}
      onOpenConcierge={(prompt) => onOpenConcierge({ prompt })}
    />
  </main>
);
