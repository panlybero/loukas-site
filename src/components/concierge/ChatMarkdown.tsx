import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import type { SampleMenu } from '../../content/schema';

interface ChatMarkdownProps {
  text: string;
  menus: SampleMenu[];
  onPeekMenu: (menu: SampleMenu) => void;
}

const CHIP_CLS =
  'inline-flex items-center gap-1 align-baseline px-1.5 py-[1px] mx-[1px] rounded-md bg-[#C69C76]/15 text-[#E8CFAF] border border-[#C69C76]/35 hover:bg-[#C69C76]/25 transition-colors font-medium text-[13.5px] leading-snug cursor-pointer';

export const ChatMarkdown: React.FC<ChatMarkdownProps> = ({ text, menus, onPeekMenu }) => {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const renderInline = (str: string) => {
    const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    const parts = str.split(tokenRegex);
    return parts.map((part, i) => {
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('menu:')) {
          const id = href.slice(5).trim();
          const menu = menus.find((m) => m.id === id);
          if (menu) {
            return (
              <button
                key={i}
                type="button"
                onClick={() => onPeekMenu(menu)}
                className={CHIP_CLS}
              >
                <UtensilsCrossed className="w-3 h-3 shrink-0 opacity-80" />
                <span>{label}</span>
              </button>
            );
          }
        }
        return (
          <strong key={i} className="font-medium">
            {label}
          </strong>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-[#FAF5EC]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const flushList = (keyBase: number) => {
    if (!listItems.length) return;
    elements.push(
      <ul key={`ul-${keyBase}`} className="list-disc pl-4 space-y-1 my-1.5">
        {listItems.map((li, idx) => (
          <li key={idx} className="leading-[1.48]">
            {renderInline(li)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^\d+\.\s+/.test(line)) {
      listItems.push(line.replace(/^\d+\.\s+/, ''));
    } else {
      flushList(idx);
      elements.push(
        <p key={`p-${idx}`} className="leading-[1.52] my-1 first:mt-0 last:mb-0">
          {renderInline(line)}
        </p>,
      );
    }
  });
  flushList(lines.length);

  return <div className="text-[14.5px]">{elements}</div>;
};
