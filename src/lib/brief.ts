import type { EventBrief } from '../content/schema';

export function mergeBrief(prev: EventBrief, patch: Partial<EventBrief>): EventBrief {
  const dedupe = (a?: string[], b?: string[]) => {
    const out = new Set<string>();
    (a ?? []).forEach((x) => x && out.add(x));
    (b ?? []).forEach((x) => x && out.add(x));
    return Array.from(out);
  };
  return {
    ...prev,
    ...patch,
    customizations: patch.customizations
      ? dedupe(prev.customizations, patch.customizations)
      : prev.customizations,
    dietaryRequirements: patch.dietaryRequirements
      ? dedupe(prev.dietaryRequirements, patch.dietaryRequirements)
      : prev.dietaryRequirements,
    addOns: patch.addOns ? dedupe(prev.addOns, patch.addOns) : prev.addOns,
  };
}

export function countBriefFields(b: EventBrief): number {
  let n = 0;
  if (b.eventType) n += 1;
  if (b.date) n += 1;
  if (b.location) n += 1;
  if (b.guestCount) n += 1;
  if (b.baseMenu) n += 1;
  if (b.dietaryRequirements?.length) n += 1;
  if (b.customizations?.length) n += 1;
  if (b.addOns?.length) n += 1;
  return n;
}

export function briefPreviewLine(b: EventBrief): string {
  const parts = [
    b.baseMenu,
    b.guestCount ? `${b.guestCount} guests` : null,
    b.date,
    b.location,
  ].filter(Boolean);
  return parts.join(' · ') || 'Draft menu brief';
}

export function buildBriefSummary(brief: EventBrief, notes?: string): string {
  const parts = [
    brief.eventType || 'Private Culinary Event',
    brief.guestCount ? `${brief.guestCount} guests` : null,
    brief.date || null,
    brief.location || null,
    brief.baseMenu ? `Base: ${brief.baseMenu}` : null,
  ].filter(Boolean);
  const cleanNote = notes ? notes.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 60) : '';
  return parts.join(' · ') + (cleanNote ? ` — ${cleanNote}` : '');
}
