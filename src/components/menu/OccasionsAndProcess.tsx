import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { OccasionFormat, ProcessStep } from '../../content/schema';

interface OccasionsAndProcessProps {
  occasions: OccasionFormat[];
  steps: ProcessStep[];
  crossLinkLead: string;
  crossLinkCta: string;
  onCrossLink: () => void;
}

export const OccasionsAndProcess: React.FC<OccasionsAndProcessProps> = ({
  occasions,
  steps,
  crossLinkLead,
  crossLinkCta,
  onCrossLink,
}) => {
  const stepCols =
    steps.length >= 5
      ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5'
      : 'grid-cols-2 md:grid-cols-4';

  return (
    <section className="max-w-5xl mx-auto px-6 md:px-12 py-16 space-y-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {occasions.map((occ) => (
          <div key={occ.id} className="space-y-1.5 border-t border-[#2E2A24] pt-5">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C69C76]">{occ.guestRange}</p>
            <h3 className="font-playfair text-2xl font-normal text-[#F5EFE6]">{occ.title}</h3>
          </div>
        ))}
      </div>

      <div className={`grid ${stepCols} gap-6 text-center border-t border-[#2E2A24] pt-12`}>
        {steps.map((s) => (
          <div key={s.number} className="space-y-1.5">
            <p className="font-playfair text-2xl text-[#C69C76]">{s.number}</p>
            <h3 className="text-[11px] uppercase tracking-[0.16em] text-[#F2ECE2]">{s.title}</h3>
          </div>
        ))}
      </div>

      <div className="border-t border-[#2E2A24] pt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <span className="text-[#9E968A]">{crossLinkLead}</span>
        <button
          type="button"
          onClick={onCrossLink}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#D2AE8A] border-b border-[#D2AE8A]/50 pb-1 hover:border-[#D2AE8A] cursor-pointer"
        >
          {crossLinkCta} <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
