import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { SampleMenu } from '../../content/schema';
import { resolveAsset } from '../../lib/assets';

interface DishPreviewModalProps {
  menu: SampleMenu | null;
  courseIndex: number;
  onChangeIndex: (idx: number) => void;
  onClose: () => void;
  onCustomize?: (menu: SampleMenu, courseName: string) => void;
}

export const DishPreviewModal: React.FC<DishPreviewModalProps> = ({
  menu,
  courseIndex,
  onChangeIndex,
  onClose,
  onCustomize,
}) => {
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onChangeIndex((courseIndex + 1) % menu.courses.length);
      else if (e.key === 'ArrowLeft')
        onChangeIndex((courseIndex - 1 + menu.courses.length) % menu.courses.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu, courseIndex, onChangeIndex, onClose]);

  if (!menu) return null;
  const course = menu.courses[courseIndex];
  if (!course) return null;

  const photoSrc = resolveAsset(course.image || menu.heroImage);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${course.name} preview`}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-0 sm:p-6 animate-bubble-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-[520px] max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl bg-[#1F1D19] text-[#F2ECE2] border border-[#342F28]"
      >
        <div className="relative bg-black/20 aspect-[4/3] shrink-0 overflow-hidden">
          <img src={photoSrc} alt={course.name} decoding="async" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dish preview"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/45 text-white backdrop-blur-sm flex items-center justify-center hover:bg-black/65 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {menu.courses.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((courseIndex - 1 + menu.courses.length) % menu.courses.length)}
                aria-label="Previous dish"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white backdrop-blur-sm flex items-center justify-center hover:bg-black/65 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((courseIndex + 1) % menu.courses.length)}
                aria-label="Next dish"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white backdrop-blur-sm flex items-center justify-center hover:bg-black/65 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        <div className="p-6 overflow-y-auto space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#D2AE8A]">
              {menu.name} · {course.course}
            </p>
            <span className="text-[10.5px] text-[#A69E91]">
              {courseIndex + 1} / {menu.courses.length}
            </span>
          </div>

          <h3 className="font-playfair text-3xl font-normal leading-tight text-[#F5EFE6]">
            {course.name}
          </h3>
          <p className="text-sm leading-relaxed text-[#A69E91]">{course.description}</p>

          {course.swapIdeas && course.swapIdeas.length > 0 && (
            <p className="text-xs italic pt-2 border-t border-[#2E2A24] text-[#A69E91]">
              Flexible swaps: {course.swapIdeas.join(' · ')}
            </p>
          )}

          <div className="pt-4 border-t border-[#2E2A24] flex items-center justify-between gap-3 pb-[env(safe-area-inset-bottom)]">
            <span className="text-[11px] text-[#A69E91]">
              {course.dietary?.join(' · ') || 'Customizable on request'}
            </span>
            {onCustomize && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCustomize(menu, course.name);
                }}
                className="text-xs uppercase tracking-[0.18em] border-b border-[#D2AE8A]/50 pb-0.5 cursor-pointer hover:opacity-75 text-[#D2AE8A]"
              >
                Ask About This Dish →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
