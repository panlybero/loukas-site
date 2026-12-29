import React from 'react';
import { AlertTriangle, Check, Mail, MessageCircle, Send } from 'lucide-react';
import type { EventBrief, SiteConfig, SubmittedInquiry } from '../../content/schema';
import { buildMailtoLink, buildWhatsAppLink } from '../../lib/conciergeApi';

interface BriefReviewSheetProps {
  brand: SiteConfig['brand'];
  brief: EventBrief;
  submittedQuote: SubmittedInquiry | null;
  submittingQuote: boolean;
  contactError: string;
  onChangeBrief: (updater: (prev: EventBrief) => EventBrief) => void;
  onSubmit: () => void;
  onBackToChat: () => void;
}

export const BriefReviewSheet: React.FC<BriefReviewSheetProps> = ({
  brand,
  brief,
  submittedQuote,
  submittingQuote,
  contactError,
  onChangeBrief,
  onSubmit,
  onBackToChat,
}) => {
  if (submittedQuote) {
    const emailFailed = submittedQuote.emailDelivered === false;
    return (
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 space-y-5 concierge-scroll">
        <div className="space-y-5 pt-2">
          <div className="flex items-center gap-3">
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                emailFailed ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {emailFailed ? <AlertTriangle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            </span>
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#D2AE8A]">
                Reference · {submittedQuote.id}
              </p>
              <h3 className="text-lg font-medium">
                {emailFailed ? 'Please confirm via WhatsApp or Email' : 'Sent to our kitchen'}
              </h3>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#BDB5A8]">
            {emailFailed
              ? 'We logged your brief, but our automated email notification hit a temporary snag. Please tap WhatsApp or Email below so our team sees it immediately:'
              : 'Your customized menu brief has been emailed to our culinary team. You can also keep or forward a copy via WhatsApp or email:'}
          </p>

          <div className="flex flex-col gap-2.5">
            <a
              href={buildWhatsAppLink(brand.name, brand.phoneRaw, submittedQuote.brief, submittedQuote.id)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-xl bg-[#1F8A52] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#197444]"
            >
              <MessageCircle className="w-4 h-4" />
              Forward on WhatsApp
            </a>
            <a
              href={buildMailtoLink(brand.name, brand.email, submittedQuote.brief, submittedQuote.id)}
              className="w-full py-3 px-4 rounded-xl border border-[#3A352E] text-[#F2ECE2] text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/5"
            >
              <Mail className="w-4 h-4" />
              Open Email Draft
            </a>
          </div>

          <button
            type="button"
            onClick={onBackToChat}
            className="text-xs underline underline-offset-4 cursor-pointer text-[#A69E91]"
          >
            Back to conversation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-5 space-y-5 concierge-scroll">
      <div className="space-y-2.5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#D2AE8A]">Captured From Chat</p>
        <div className="rounded-2xl p-4 space-y-2.5 text-sm border bg-[#221F1B] border-[#312D26]">
          {brief.baseMenu && (
            <div className="flex justify-between gap-4">
              <span className="opacity-60">Menu</span>
              <span className="font-medium text-right">{brief.baseMenu}</span>
            </div>
          )}
          {brief.eventType && (
            <div className="flex justify-between gap-4">
              <span className="opacity-60">Occasion</span>
              <span className="text-right">{brief.eventType}</span>
            </div>
          )}
          {brief.guestCount && (
            <div className="flex justify-between gap-4">
              <span className="opacity-60">Guests</span>
              <span className="text-right">{brief.guestCount}</span>
            </div>
          )}
          {brief.date && (
            <div className="flex justify-between gap-4">
              <span className="opacity-60">Date</span>
              <span className="text-right">{brief.date}</span>
            </div>
          )}
          {brief.location && (
            <div className="flex justify-between gap-4">
              <span className="opacity-60">Location</span>
              <span className="text-right">{brief.location}</span>
            </div>
          )}
          {brief.dietaryRequirements && brief.dietaryRequirements.length > 0 && (
            <div className="pt-2 border-t border-white/10">
              <span className="opacity-60 block text-xs mb-1">Dietary Notes</span>
              <span>{brief.dietaryRequirements.join(', ')}</span>
            </div>
          )}
          {brief.customizations && brief.customizations.length > 0 && (
            <div className="pt-2 border-t border-white/10">
              <span className="opacity-60 block text-xs mb-1">Customizations</span>
              <ul className="list-disc pl-4 space-y-0.5 text-[13px]">
                {brief.customizations.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          {brief.addOns && brief.addOns.length > 0 && (
            <div className="pt-2 border-t border-white/10">
              <span className="opacity-60 block text-xs mb-1">Add-Ons</span>
              <span>{brief.addOns.join(', ')}</span>
            </div>
          )}
          {brief.additionalNotes && (
            <div className="pt-2 border-t border-white/10">
              <span className="opacity-60 block text-xs mb-1">Notes</span>
              <span className="text-[13px]">{brief.additionalNotes}</span>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#D2AE8A]">Your Contact</p>
        <input
          type="text"
          aria-label="Your name"
          placeholder="Your name *"
          value={brief.clientName || ''}
          onChange={(e) => onChangeBrief((p) => ({ ...p, clientName: e.target.value }))}
          className="w-full px-3.5 py-3 rounded-xl text-base sm:text-sm border bg-[#221F1B] border-[#343029] text-[#F2ECE2] focus:outline-none focus:border-[#C69C76]"
        />
        <input
          type="email"
          aria-label="Email address"
          placeholder="Email address"
          value={brief.clientEmail || ''}
          onChange={(e) => onChangeBrief((p) => ({ ...p, clientEmail: e.target.value }))}
          className="w-full px-3.5 py-3 rounded-xl text-base sm:text-sm border bg-[#221F1B] border-[#343029] text-[#F2ECE2] focus:outline-none focus:border-[#C69C76]"
        />
        <input
          type="tel"
          aria-label="Phone or WhatsApp number"
          placeholder="Phone / WhatsApp (optional if email given)"
          value={brief.clientPhone || ''}
          onChange={(e) => onChangeBrief((p) => ({ ...p, clientPhone: e.target.value }))}
          className="w-full px-3.5 py-3 rounded-xl text-base sm:text-sm border bg-[#221F1B] border-[#343029] text-[#F2ECE2] focus:outline-none focus:border-[#C69C76]"
        />
        {contactError && <p className="text-xs text-amber-400">{contactError}</p>}
      </div>

      <button
        type="button"
        disabled={submittingQuote}
        onClick={onSubmit}
        className="w-full py-3.5 px-4 rounded-xl text-xs uppercase tracking-[0.18em] font-medium flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer disabled:opacity-50 bg-[#E8DFD1] text-[#1B1916] hover:bg-[#D2AE8A]"
      >
        <Send className="w-4 h-4" />
        {submittingQuote ? 'Sending…' : 'Send Quote Request to Kitchen'}
      </button>
    </div>
  );
};
