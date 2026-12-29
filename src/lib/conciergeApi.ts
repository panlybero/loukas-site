import type { EventBrief, SubmittedInquiry } from '../content/schema';

const DEFAULT_API_BASE_URL = 'https://loukas-site-backend-1064111493675.us-central1.run.app';

export function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined) || DEFAULT_API_BASE_URL;
  return raw.replace(/\/+$/, '');
}

export interface WireMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChecklistState {
  completedCount: number;
  totalRequired: number;
  missingReadable: string[];
  readyForConfirmation: boolean;
}

export interface StreamHandlers {
  onStatus?: (label: string) => void;
  onToken?: (chunk: string) => void;
  onBriefUpdate?: (patch: Partial<EventBrief>, checklist?: ChecklistState) => void;
  onQuoteSubmitted?: (inquiry: SubmittedInquiry) => void;
}

export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let warmUpStarted = false;

/**
 * Fire-and-forget health ping on page load to wake the Cloud Run backend
 * before the visitor opens the Menu Host chat drawer.
 */
export function warmUpConciergeBackend(): void {
  if (warmUpStarted || typeof window === 'undefined') return;
  warmUpStarted = true;
  fetch(`${getApiBaseUrl()}/api/health`, {
    method: 'GET',
    cache: 'no-store',
  }).catch(() => {
    // Allow a later retry if the initial ping fails offline/transiently
    warmUpStarted = false;
  });
}

export async function streamConciergeMessage(
  params: {
    sessionId: string;
    messages: WireMessage[];
    currentMessage: string;
    currentBrief: EventBrief;
    submittedRefId?: string | null;
  },
  handlers: StreamHandlers,
  signal?: AbortSignal,
): Promise<{ success: boolean; text?: string; error?: string; aborted?: boolean }> {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/chat/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal,
    });

    if (res.status === 429) {
      return {
        success: false,
        error: 'You have sent several messages in a row—please pause a moment before sending another.',
      };
    }

    if (!res.ok || !res.body) {
      return { success: false, error: `Menu Host is temporarily unavailable (${res.status}).` };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalText = '';
    let streamError: string | undefined;

    const handleBlock = (block: string) => {
      const dataLines = block
        .split('\n')
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trimStart());
      if (!dataLines.length) return;

      try {
        const ev = JSON.parse(dataLines.join('\n')) as {
          type: string;
          label?: string;
          text?: string;
          brief?: Partial<EventBrief>;
          checklist?: ChecklistState;
          inquiry?: SubmittedInquiry;
          error?: string;
        };
        if (ev.type === 'status' && ev.label) {
          handlers.onStatus?.(ev.label);
        } else if (ev.type === 'token' && ev.text) {
          finalText += ev.text;
          handlers.onToken?.(ev.text);
        } else if (ev.type === 'brief_update' && ev.brief) {
          handlers.onBriefUpdate?.(ev.brief, ev.checklist);
        } else if (ev.type === 'quote_submitted' && ev.inquiry) {
          handlers.onQuoteSubmitted?.(ev.inquiry);
        } else if (ev.type === 'done' && ev.text) {
          finalText = ev.text;
        } else if (ev.type === 'error') {
          streamError = ev.error || 'Menu Host hit a brief hiccup. Please try again.';
        }
      } catch {
        // Ignore malformed SSE chunks
      }
    };

    const drainBuffer = () => {
      buffer = buffer.replace(/\r\n/g, '\n');
      let sep = buffer.indexOf('\n\n');
      while (sep !== -1) {
        const block = buffer.slice(0, sep).trim();
        buffer = buffer.slice(sep + 2);
        if (block) handleBlock(block);
        sep = buffer.indexOf('\n\n');
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      drainBuffer();
    }
    buffer += decoder.decode();
    drainBuffer();
    if (buffer.trim()) handleBlock(buffer.trim());

    if (streamError && !finalText) {
      return { success: false, error: streamError };
    }
    return { success: true, text: finalText };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { success: false, aborted: true };
    }
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Unable to connect to Menu Host.',
    };
  }
}

export async function submitInquiryRequest(payload: {
  sessionId?: string;
  brief: EventBrief;
  summary: string;
  transcript?: WireMessage[];
  website?: string;
}): Promise<SubmittedInquiry> {
  const res = await fetch(`${getApiBaseUrl()}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = `Failed to submit inquiry (${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) detail = data.detail;
    } catch {
      // ignore non-json error bodies
    }
    throw new ApiRequestError(res.status, detail);
  }
  return (await res.json()) as SubmittedInquiry;
}

export function buildWhatsAppLink(
  brandName: string,
  phoneRaw: string,
  brief: EventBrief,
  refId?: string,
): string {
  const lines = [
    `Hello ${brandName} Kitchen${refId ? ` (Ref: ${refId})` : ''},`,
    brief.eventType ? `Occasion: ${brief.eventType}` : null,
    brief.date ? `Date: ${brief.date}` : null,
    brief.location ? `Location: ${brief.location}` : null,
    brief.guestCount ? `Guests: ${brief.guestCount}` : null,
    brief.baseMenu ? `Menu Direction: ${brief.baseMenu}` : null,
    brief.dietaryRequirements?.length ? `Dietary Notes: ${brief.dietaryRequirements.join(', ')}` : null,
    brief.customizations?.length ? `Customizations: ${brief.customizations.join('; ')}` : null,
    brief.addOns?.length ? `Add-ons: ${brief.addOns.join(', ')}` : null,
    brief.clientName ? `Host: ${brief.clientName}` : null,
    brief.clientEmail ? `Email: ${brief.clientEmail}` : null,
  ].filter(Boolean);
  return `https://wa.me/${phoneRaw}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoLink(
  brandName: string,
  email: string,
  brief: EventBrief,
  refId?: string,
): string {
  const subject = `Private Dining Inquiry${brief.baseMenu ? ` — ${brief.baseMenu}` : ''}${refId ? ` [${refId}]` : ''}`;
  const lines = [
    `Hello ${brandName} Culinary Team,`,
    '',
    'I would like to request a bespoke proposal for the following event:',
    '',
    brief.eventType ? `• Occasion: ${brief.eventType}` : null,
    brief.date ? `• Target Date: ${brief.date}` : null,
    brief.location ? `• Location / Venue: ${brief.location}` : null,
    brief.guestCount ? `• Guest Count: ${brief.guestCount}` : null,
    brief.baseMenu ? `• Menu Inspiration: ${brief.baseMenu}` : null,
    brief.dietaryRequirements?.length ? `• Dietary Notes: ${brief.dietaryRequirements.join(', ')}` : null,
    brief.customizations?.length ? `• Requested Customizations: ${brief.customizations.join('; ')}` : null,
    brief.addOns?.length ? `• Add-ons: ${brief.addOns.join(', ')}` : null,
    brief.additionalNotes ? `• Additional Notes: ${brief.additionalNotes}` : null,
    '',
    brief.clientName ? `Name: ${brief.clientName}` : null,
    brief.clientPhone ? `Phone: ${brief.clientPhone}` : null,
  ].filter((x) => x !== null);
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}
