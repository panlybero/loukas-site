import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type {
  GalleryPhoto,
  ProcessStep,
  SampleMenu,
  ServicePillar,
} from '../../content/schema';
import { getThumbSrc, resolveAsset } from '../../lib/assets';

export type PeekTarget =
  | { kind: 'menu'; item: SampleMenu }
  | { kind: 'dish'; item: GalleryPhoto }
  | { kind: 'service'; item: ServicePillar };

interface ConciergePeekModalProps {
  target: PeekTarget | null;
  processSteps: ProcessStep[];
  onClose: () => void;
  onQuickMessage: (text: string) => void;
}

export const ConciergePeekModal: React.FC<ConciergePeekModalProps> = ({
  target,
  processSteps,
  onClose,
  onQuickMessage,
}) => {
  const [expandedCourseIdx, setExpandedCourseIdx] = useState<number | null>(null);

  useEffect(() => {
    setExpandedCourseIdx(null);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [target, onClose]);

  if (!target) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Preview detail"
      className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-5 animate-bubble-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[460px] max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden bg-[#1F1D19] text-[#F2ECE2] border border-[#342F28]"
      >
        <div className="shrink-0 px-5 pt-3 pb-3 border-b border-[#2E2A24] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#D2AE8A]">
              {target.kind === 'menu'
                ? `${target.item.category} · ${target.item.courseCountLabel}`
                : target.kind === 'dish'
                  ? `From Our Kitchen · ${target.item.category}`
                  : `Service ${target.item.index}`}
            </p>
            <h3 className="font-playfair text-2xl font-normal leading-tight truncate mt-0.5">
              {target.kind === 'menu' ? target.item.name : target.item.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 rounded-full shrink-0 transition-colors cursor-pointer text-[#A69E91] hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain concierge-scroll">
          {target.kind === 'menu' && (
            <div>
              <div className="aspect-[16/9] overflow-hidden bg-black/20">
                <img
                  src={resolveAsset(target.item.heroImage)}
                  alt={target.item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-5">
                <p className="text-sm italic leading-relaxed text-[#A69E91]">{target.item.subtitle}</p>

                <div className="space-y-4">
                  <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#A69E91]">
                    Tap any dish to preview its plate
                  </p>
                  {target.item.courses.map((c, idx) => {
                    const isExpanded = expandedCourseIdx === idx;
                    return (
                      <div key={c.id} className="pb-3.5 border-b border-[#2E2A24] last:border-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setExpandedCourseIdx(isExpanded ? null : idx)}
                          className="w-full text-left group cursor-pointer flex items-center gap-3.5"
                        >
                          {c.image && !isExpanded && (
                            <img
                              src={getThumbSrc(c.image)}
                              alt={c.name}
                              decoding="async"
                              className="w-16 h-12 rounded-lg object-cover shrink-0 bg-black/20 group-hover:opacity-90 transition-opacity"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D2AE8A]">
                                {c.course}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#A69E91]">
                                {isExpanded ? 'Hide photo' : c.dietary?.[0] || 'Enlarge'}
                              </span>
                            </div>
                            <h4 className="font-playfair text-lg font-normal mt-0.5 leading-tight group-hover:opacity-75 transition-opacity">
                              {c.name}
                            </h4>
                            <p className="text-xs leading-relaxed mt-0.5 text-[#A69E91] line-clamp-2">
                              {c.description}
                            </p>
                          </div>
                        </button>

                        {isExpanded && c.image && (
                          <div className="mt-3 overflow-hidden rounded-xl bg-black/20 animate-bubble-in">
                            <img
                              src={resolveAsset(c.image)}
                              alt={c.name}
                              loading="lazy"
                              decoding="async"
                              className="w-full aspect-[4/3] object-cover"
                            />
                          </div>
                        )}

                        {c.swapIdeas && c.swapIdeas.length > 0 && (
                          <p className="text-[11px] italic mt-1 opacity-75">
                            Flexible swaps: {c.swapIdeas.join(' · ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] pt-2 border-t border-[#2E2A24] text-[#A69E91]">
                  Ideal for: {target.item.idealFor}
                </p>
              </div>
            </div>
          )}

          {target.kind === 'dish' && (
            <div>
              <div className="bg-black/20 overflow-hidden">
                <img
                  src={resolveAsset(target.item.src)}
                  alt={target.item.title}
                  className="w-full max-h-[46dvh] object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <p className="text-sm leading-relaxed">{target.item.subtitle}</p>
                <p className="text-[11px] text-[#A69E91]">
                  All plates can be adapted to seasonal availability and dietary preferences.
                </p>
              </div>
            </div>
          )}

          {target.kind === 'service' && (
            <div>
              <div className="aspect-[16/9] overflow-hidden bg-black/20">
                <img
                  src={resolveAsset(target.item.image)}
                  alt={target.item.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-5">
                <p className="text-sm leading-relaxed">{target.item.summary}</p>
                <ul className="space-y-2 text-xs">
                  {target.item.details.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D2AE8A]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-[#2E2A24] space-y-2.5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#D2AE8A]">
                    Included From Prep to Reset
                  </p>
                  <div className="grid grid-cols-1 gap-2 text-xs">
                    {processSteps.map((step) => (
                      <div key={step.number} className="flex gap-2.5">
                        <span className="font-medium shrink-0 text-[#D2AE8A]">{step.number}</span>
                        <div>
                          <span className="font-medium">{step.title}</span>
                          <span className="ml-1.5 text-[#A69E91]">— {step.description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-[#2E2A24] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-[0.16em] cursor-pointer text-[#A69E91] hover:text-[#F2ECE2]"
          >
            Back to Chat
          </button>

          {target.kind === 'menu' && (
            <button
              type="button"
              onClick={() => {
                const name = target.item.name;
                onClose();
                onQuickMessage(`Let's use ${name} as our starting menu.`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors bg-[#E8DFD1] text-[#1B1916] hover:bg-[#D2AE8A]"
            >
              Use This Menu <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {target.kind === 'dish' && (
            <button
              type="button"
              onClick={() => {
                const title = target.item.title;
                onClose();
                onQuickMessage(`Can we include ${title} in our menu?`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors bg-[#E8DFD1] text-[#1B1916] hover:bg-[#D2AE8A]"
            >
              Include This Dish <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {target.kind === 'service' && (
            <button
              type="button"
              onClick={() => {
                const title = target.item.title;
                onClose();
                onQuickMessage(`We're interested in ${title} for our event.`);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors bg-[#E8DFD1] text-[#1B1916] hover:bg-[#D2AE8A]"
            >
              Select Service <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
