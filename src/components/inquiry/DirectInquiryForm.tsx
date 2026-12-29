import React, { useState } from 'react';
import { AlertTriangle, Check, MessageSquare, Send } from 'lucide-react';
import type { EventBrief, SampleMenu, SiteConfig, SubmittedInquiry } from '../../content/schema';
import { ApiRequestError, buildMailtoLink, buildWhatsAppLink } from '../../lib/conciergeApi';

interface DirectInquiryFormProps {
  site: SiteConfig;
  menus: SampleMenu[];
  onSubmitDirectInquiry: (
    brief: EventBrief,
    notes?: string,
    website?: string,
  ) => Promise<SubmittedInquiry>;
  onOpenConcierge: (prompt?: string) => void;
}

const INPUT_CLS =
  'w-full bg-[#221F1B] border border-[#342F29] text-[#F2ECE2] placeholder-[#7B7367] px-4 py-3 text-sm focus:outline-none focus:border-[#C69C76] transition-colors';
const LABEL_CLS = 'block text-[10.5px] uppercase tracking-[0.2em] text-[#A2998D] mb-2';

export const DirectInquiryForm: React.FC<DirectInquiryFormProps> = ({
  site,
  menus,
  onSubmitDirectInquiry,
  onOpenConcierge,
}) => {
  const makeInitialForm = () => ({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    eventType: site.inquirePage.occasionTypes[0] || 'Intimate Multi-Course Dinner',
    date: '',
    location: '',
    guestCount: '8',
    baseMenu: menus[0]?.name || 'Completely Bespoke Menu',
    dietary: '',
    notes: '',
    website: '', // Invisible honeypot field for automated bots
  });

  const [form, setForm] = useState(makeInitialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedInquiry | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim() || !form.clientEmail.trim()) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const brief: EventBrief = {
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        eventType: form.eventType,
        date: form.date || undefined,
        location: form.location.trim() || undefined,
        guestCount: form.guestCount || undefined,
        baseMenu: form.baseMenu,
        dietaryRequirements: form.dietary
          ? form.dietary
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
        additionalNotes: form.notes.trim() || undefined,
      };
      const res = await onSubmitDirectInquiry(brief, form.notes.trim(), form.website);
      setSubmitted(res);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 429) {
        setSubmitError('Too many requests from this device right now. Please wait a bit or message us on WhatsApp.');
      } else if (err instanceof ApiRequestError && err.status === 400) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          `We couldn't reach our kitchen inbox just now. Please try again or reach us directly at ${site.brand.email}.`,
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const emailFailed = submitted.emailDelivered === false;
    const waUrl = buildWhatsAppLink(
      site.brand.name,
      site.brand.phoneRaw,
      submitted.brief,
      submitted.id,
    );
    const mailUrl = buildMailtoLink(site.brand.name, site.brand.email, submitted.brief, submitted.id);

    return (
      <div className="border border-[#C69C76]/40 bg-[#221F1B] p-8 md:p-10">
        <div className="flex items-center gap-3 mb-4">
          <span
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              emailFailed ? 'bg-amber-500/15 text-amber-400' : 'bg-[#C69C76]/15 text-[#C69C76]'
            }`}
          >
            {emailFailed ? <AlertTriangle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C69C76]">
              Proposal Brief Received · {submitted.id}
            </p>
            <h3 className="text-xl font-medium text-[#F2ECE2]">
              {emailFailed ? 'Please confirm via WhatsApp or Email' : 'Our kitchen has your event brief'}
            </h3>
          </div>
        </div>
        <p className="text-sm leading-relaxed mb-6 text-[#B5ADA0]">
          {emailFailed
            ? 'Your brief was recorded, but our automated email notification hit a temporary snag. Tap WhatsApp or Email below to send your pre-filled brief straight to our kitchen:'
            : 'Your request has been sent straight to our kitchen team and we typically respond within 24 hours with a tailored seasonal menu proposal. Want immediate confirmation? Send your formatted brief directly via WhatsApp or email:'}
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded-full bg-[#E8DFD1] text-[#1B1916] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#D2AE8A] transition-colors"
          >
            Forward via WhatsApp
          </a>
          <a
            href={mailUrl}
            className="px-6 py-2.5 rounded-full border border-[#3A342C] text-[#F2ECE2] text-xs uppercase tracking-[0.18em] hover:border-[#C69C76] transition-colors"
          >
            Open in Email
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(null);
              setForm(makeInitialForm());
            }}
            className="px-4 py-2.5 text-xs underline underline-offset-4 cursor-pointer text-[#9A9285]"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot field — hidden from humans, traps automated spam bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="inq-website">Website</label>
        <input
          id="inq-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
      </div>

      <div className="p-5 border border-[#322D27] bg-[#211E1A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
        <div className="text-xs">
          <span className="font-medium text-[#D2AE8A]">Prefer chat?</span>{' '}
          <span className="text-[#B8B0A3]">Let Menu Host draft your brief.</span>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenConcierge('Help me customize a menu and prepare a quote request for my upcoming event.')
          }
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2 border border-[#C69C76]/60 text-[#D2AE8A] text-[11px] uppercase tracking-[0.16em] hover:bg-[#E8DFD1] hover:text-[#1B1916] transition-colors cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Open Menu Host
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inq-name" className={LABEL_CLS}>
            Your Name *
          </label>
          <input
            id="inq-name"
            required
            type="text"
            placeholder="Elena Papadopoulou"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="inq-email" className={LABEL_CLS}>
            Email Address *
          </label>
          <input
            id="inq-email"
            required
            type="email"
            placeholder="elena@example.com"
            value={form.clientEmail}
            onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="inq-phone" className={LABEL_CLS}>
            Phone / WhatsApp
          </label>
          <input
            id="inq-phone"
            type="tel"
            placeholder="+30 69..."
            value={form.clientPhone}
            onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="inq-date" className={LABEL_CLS}>
            Target Date
          </label>
          <input
            id="inq-date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={`${INPUT_CLS} [color-scheme:dark]`}
          />
        </div>
        <div>
          <label htmlFor="inq-guests" className={LABEL_CLS}>
            Guest Count
          </label>
          <input
            id="inq-guests"
            type="number"
            min={2}
            max={200}
            value={form.guestCount}
            onChange={(e) => setForm({ ...form, guestCount: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inq-occasion" className={LABEL_CLS}>
            Occasion Type
          </label>
          <select
            id="inq-occasion"
            value={form.eventType}
            onChange={(e) => setForm({ ...form, eventType: e.target.value })}
            className={INPUT_CLS}
          >
            {site.inquirePage.occasionTypes.map((occ) => (
              <option key={occ}>{occ}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="inq-menu" className={LABEL_CLS}>
            Starting Menu Inspiration
          </label>
          <select
            id="inq-menu"
            value={form.baseMenu}
            onChange={(e) => setForm({ ...form, baseMenu: e.target.value })}
            className={INPUT_CLS}
          >
            <optgroup label="Private Chef Dining (Seated)">
              {menus
                .filter((m) => m.serviceTrack === 'private-chef')
                .map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.category})
                  </option>
                ))}
            </optgroup>
            <optgroup label="Bespoke Catering (Receptions & Boards)">
              {menus
                .filter((m) => m.serviceTrack === 'catering')
                .map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.category})
                  </option>
                ))}
            </optgroup>
            <option value="Combined Catering + Private Chef">Combined Catering + Private Chef</option>
            <option value="Completely Bespoke Menu">Completely Bespoke Menu</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="inq-location" className={LABEL_CLS}>
            Location / Island / Neighborhood
          </label>
          <input
            id="inq-location"
            type="text"
            placeholder="Vouliagmeni, Mykonos, Kolonaki..."
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
        <div>
          <label htmlFor="inq-dietary" className={LABEL_CLS}>
            Dietary Requirements (comma-separated)
          </label>
          <input
            id="inq-dietary"
            type="text"
            placeholder="2 gluten-free, 1 pescatarian..."
            value={form.dietary}
            onChange={(e) => setForm({ ...form, dietary: e.target.value })}
            className={INPUT_CLS}
          />
        </div>
      </div>

      <div>
        <label htmlFor="inq-notes" className={LABEL_CLS}>
          Course Swaps, Wine Notes &amp; Event Details
        </label>
        <textarea
          id="inq-notes"
          rows={4}
          placeholder="Tell us about your kitchen setup, service timing, favorite flavors, or any add-on canapés..."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      {submitError && <p className="text-xs text-amber-400">{submitError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-[#E8DFD1] text-[#1B1916] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#D2AE8A] disabled:opacity-50 transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {submitting ? 'Sending Brief…' : 'Request Tailored Proposal'}
      </button>
    </form>
  );
};
