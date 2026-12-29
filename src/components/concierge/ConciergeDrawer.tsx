import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronRight,
  ClipboardList,
  MessageCircle,
  RotateCcw,
  Square,
  X,
} from 'lucide-react';
import type {
  BotConfig,
  ConciergeTriggerPayload,
  EventBrief,
  SampleMenu,
  SiteConfig,
  SubmittedInquiry,
} from '../../content/schema';
import {
  briefPreviewLine,
  buildBriefSummary,
  countBriefFields,
  mergeBrief,
} from '../../lib/brief';
import {
  buildWhatsAppLink,
  streamConciergeMessage,
  submitInquiryRequest,
  type ChecklistState,
  type WireMessage,
} from '../../lib/conciergeApi';
import { BriefReviewSheet } from './BriefReviewSheet';
import { ChatMarkdown } from './ChatMarkdown';
import { ConciergePeekModal } from './ConciergePeekModal';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
  timestamp: Date;
}

interface ConciergeDrawerProps {
  site: SiteConfig;
  bot: BotConfig;
  menus: SampleMenu[];
  isOpen: boolean;
  pendingPayload: ConciergeTriggerPayload | null;
  onConsumePayload: () => void;
  onOpenChange: (open: boolean) => void;
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ConciergeDrawer: React.FC<ConciergeDrawerProps> = ({
  site,
  bot,
  menus,
  isOpen,
  pendingPayload,
  onConsumePayload,
  onOpenChange,
}) => {
  const [sessionId] = useState(() => `web-${Math.random().toString(36).slice(2, 10)}`);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [brief, setBrief] = useState<EventBrief>({});
  const [checklist, setChecklist] = useState<ChecklistState | null>(null);
  const [showBriefSheet, setShowBriefSheet] = useState(false);
  const [peekMenu, setPeekMenu] = useState<SampleMenu | null>(null);
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<SubmittedInquiry | null>(null);
  const [contactError, setContactError] = useState('');

  const [vpRect, setVpRect] = useState<{ top: number; height: number | null; keyboardOpen: boolean }>({
    top: 0,
    height: null,
    keyboardOpen: false,
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const messagesRef = useRef<ChatTurn[]>(messages);
  messagesRef.current = messages;
  const briefRef = useRef<EventBrief>(brief);
  briefRef.current = brief;
  const submittedRef = useRef<SubmittedInquiry | null>(submittedQuote);
  submittedRef.current = submittedQuote;

  const scrollToBottom = useCallback((instant = false) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (instant) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, []);

  const handleChatScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 80;
  };

  // Abort any active stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Body scroll lock with instant scroll restoration (avoids smooth-scroll jump on close)
  useEffect(() => {
    if (!isOpen) return;
    const savedScrollY = window.scrollY;
    const prev = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      overflow: document.body.style.overflow,
      width: document.body.style.width,
    };

    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.position = prev.position;
      document.body.style.top = prev.top;
      document.body.style.left = prev.left;
      document.body.style.right = prev.right;
      document.body.style.width = prev.width;
      document.body.style.overflow = prev.overflow;
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setVpRect({ top: 0, height: null, keyboardOpen: false });
      return;
    }

    const vv = window.visualViewport;
    if (!vv) return;

    let baselineHeight = Math.max(window.innerHeight, vv.height);
    let prevHeight = Math.round(vv.height);

    const syncViewport = () => {
      const nextHeight = Math.round(vv.height);
      const nextTop = Math.max(0, Math.round(vv.offsetTop));
      if (nextHeight > baselineHeight) baselineHeight = nextHeight;
      const keyboardOpen = baselineHeight - nextHeight > 110;
      const shrank = nextHeight < prevHeight;
      prevHeight = nextHeight;
      setVpRect({ top: nextTop, height: nextHeight, keyboardOpen });

      if ((keyboardOpen || shrank) && stickToBottomRef.current) {
        requestAnimationFrame(() => scrollToBottom(true));
      }
    };

    const onOrientation = () => {
      baselineHeight = window.innerHeight;
      syncViewport();
    };

    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);
    window.addEventListener('orientationchange', onOrientation);
    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
      window.removeEventListener('orientationchange', onOrientation);
    };
  }, [isOpen, scrollToBottom]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!isOpen || !el || typeof ResizeObserver === 'undefined') return;
    let lastH = el.clientHeight;
    const ro = new ResizeObserver(() => {
      const h = el.clientHeight;
      if (h !== lastH && stickToBottomRef.current) {
        el.scrollTop = el.scrollHeight;
      }
      lastH = h;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen, showBriefSheet]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [inputText]);

  const sendQuery = useCallback(
    async (rawQuery: string, briefOverride?: EventBrief) => {
      const trimmed = rawQuery.trim();
      if (!trimmed || isLoading) return;

      const reqId = ++requestIdRef.current;
      const effectiveBrief = briefOverride ?? briefRef.current;

      const priorWire: WireMessage[] = messagesRef.current
        .filter((m) => m.text.trim().length > 0)
        .map((m) => ({ role: m.role, content: m.text }));

      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
        timestamp: new Date(),
      };
      const botId = `a-${Date.now() + 1}`;
      const botTurn: ChatTurn = {
        id: botId,
        role: 'assistant',
        text: '',
        isStreaming: true,
        timestamp: new Date(),
      };

      stickToBottomRef.current = true;
      setShowBriefSheet(false);
      setMessages((prev) => [...prev, userTurn, botTurn]);
      setInputText('');
      setIsLoading(true);
      setLiveStatus('typing…');

      requestAnimationFrame(() => scrollToBottom(false));

      const controller = new AbortController();
      abortRef.current = controller;

      const res = await streamConciergeMessage(
        {
          sessionId,
          messages: priorWire,
          currentMessage: trimmed,
          currentBrief: effectiveBrief,
          submittedRefId: submittedRef.current?.id ?? null,
        },
        {
          onStatus: (label) => {
            if (requestIdRef.current === reqId) {
              setLiveStatus(label.toLowerCase().replace(/\.+$/, '…'));
            }
          },
          onToken: (chunk) => {
            if (requestIdRef.current === reqId) {
              setMessages((prev) =>
                prev.map((m) => (m.id === botId ? { ...m, text: m.text + chunk } : m)),
              );
            }
          },
          onBriefUpdate: (patch, nextChecklist) => {
            if (requestIdRef.current === reqId) {
              setBrief((prev) => mergeBrief(prev, patch));
              if (nextChecklist) setChecklist(nextChecklist);
            }
          },
          onQuoteSubmitted: (inquiry) => {
            if (requestIdRef.current === reqId) {
              setSubmittedQuote(inquiry);
            }
          },
        },
        controller.signal,
      );

      // Ignore stale responses if conversation was reset or superseded
      if (requestIdRef.current !== reqId) return;

      if (res.aborted) {
        setMessages((prev) =>
          prev
            .map((m) => (m.id === botId ? { ...m, isStreaming: false } : m))
            .filter((m) => !(m.id === botId && !m.text.trim())),
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  text: res.success
                    ? m.text || res.text || 'How else can we tailor your menu?'
                    : m.text || res.error || 'Connection interrupted. Please try again.',
                  isStreaming: false,
                }
              : m,
          ),
        );
      }
      setIsLoading(false);
      setLiveStatus(null);
      abortRef.current = null;
    },
    [isLoading, scrollToBottom, sessionId],
  );

  useEffect(() => {
    if (stickToBottomRef.current) {
      requestAnimationFrame(() => scrollToBottom(isLoading));
    }
  }, [messages, isLoading, submittedQuote, scrollToBottom]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!isOpen);
      } else if (e.key === 'Escape' && isOpen) {
        if (showBriefSheet) {
          setShowBriefSheet(false);
        } else {
          onOpenChange(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onOpenChange, showBriefSheet]);

  // Contextual trigger from menu CTAs (computes nextBrief synchronously so first turn includes baseMenu)
  useEffect(() => {
    if (!isOpen || !pendingPayload || isLoading) return;
    let nextBrief = briefRef.current;
    if (pendingPayload.menuId) {
      const menu = menus.find((m) => m.id === pendingPayload.menuId);
      if (menu) {
        nextBrief = mergeBrief(nextBrief, { baseMenu: menu.name });
        setBrief(nextBrief);
      }
    }
    if (pendingPayload.prompt) {
      void sendQuery(pendingPayload.prompt, nextBrief);
    }
    onConsumePayload();
  }, [isOpen, pendingPayload, isLoading, menus, onConsumePayload, sendQuery]);

  useEffect(() => {
    if (isOpen && !showBriefSheet && window.innerWidth >= 768) {
      const t = setTimeout(() => inputRef.current?.focus(), 160);
      return () => clearTimeout(t);
    }
  }, [isOpen, showBriefSheet]);

  const handleClear = () => {
    requestIdRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setBrief({});
    setChecklist(null);
    setShowBriefSheet(false);
    setSubmittedQuote(null);
    setContactError('');
    setLiveStatus(null);
    setIsLoading(false);
  };

  const handleSendQuote = async () => {
    const name = brief.clientName?.trim();
    const email = brief.clientEmail?.trim();
    const phone = brief.clientPhone?.trim();

    if (!name || (!email && !phone)) {
      setContactError('Add your name and either an email address or WhatsApp number so our kitchen can reply.');
      return;
    }
    if (email && !SIMPLE_EMAIL_RE.test(email)) {
      setContactError('Please enter a valid email address.');
      return;
    }

    setContactError('');
    setSubmittingQuote(true);
    try {
      const transcript: WireMessage[] = messages
        .filter((m) => m.text.trim())
        .map((m) => ({ role: m.role, content: m.text }));
      const cleanedBrief: EventBrief = {
        ...brief,
        clientName: name,
        clientEmail: email || undefined,
        clientPhone: phone || undefined,
      };
      const created = await submitInquiryRequest({
        sessionId,
        brief: cleanedBrief,
        summary: buildBriefSummary(cleanedBrief),
        transcript,
      });
      setSubmittedQuote(created);
    } catch {
      setContactError('Could not send right now — please try again or use WhatsApp/Email directly.');
    } finally {
      setSubmittingQuote(false);
    }
  };

  const briefCount = countBriefFields(brief);
  const progressPct = submittedQuote
    ? 100
    : checklist
      ? Math.round((checklist.completedCount / checklist.totalRequired) * 100)
      : Math.min(90, Math.round((briefCount / 7) * 100));

  const drawerInlineStyle: React.CSSProperties =
    isOpen && vpRect.height
      ? { top: `${vpRect.top}px`, height: `${vpRect.height}px` }
      : { top: 0, height: '100dvh' };

  return (
    <>
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Open AI Menu Host"
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:right-5 z-40 h-10 sm:h-11 inline-flex items-center gap-2 px-4 sm:px-5 rounded-full text-[11px] uppercase tracking-[0.18em] font-medium transition-all duration-200 active:scale-95 cursor-pointer bg-[#25221D] text-[#F2ECE2] border border-[#C69C76]/45 hover:border-[#C69C76] shadow-[0_8px_24px_rgba(0,0,0,0.45)] ${
          isOpen ? 'opacity-0 pointer-events-none translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span>Menu Host</span>
        {briefCount > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold bg-[#C69C76] text-[#1B1916]">
            {briefCount}
          </span>
        )}
      </button>

      <div
        onClick={() => onOpenChange(false)}
        className={`fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="AI Menu Host"
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
        style={drawerInlineStyle}
        className={`fixed right-0 z-50 w-full sm:max-w-[420px] flex flex-col shadow-2xl transition-transform duration-300 ease-out overscroll-none bg-[#181613] text-[#F2ECE2] sm:border-l sm:border-[#2C2822] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <header className="shrink-0 px-3 sm:px-4 h-14 flex items-center justify-between border-b select-none bg-[#1F1D19] border-[#2C2822]">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => (showBriefSheet ? setShowBriefSheet(false) : onOpenChange(false))}
              aria-label={showBriefSheet ? 'Back to chat' : 'Close chat'}
              className={`p-2 -ml-1 rounded-full transition-colors active:scale-95 cursor-pointer text-[#CFC7BA] hover:bg-white/10 ${
                showBriefSheet ? 'inline-flex' : 'inline-flex sm:hidden'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="relative shrink-0">
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-playfair text-base font-medium bg-[#2E2922] text-[#DFC3A5]">
                {site.brand.monogram}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#1F1D19]" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[14.5px] font-medium leading-tight truncate">
                {showBriefSheet ? 'Quote Brief' : `${site.brand.name} · Menu Host`}
              </h2>
              <p
                className={`text-[11px] leading-tight truncate transition-colors ${
                  liveStatus ? 'text-[#D2AE8A]' : 'text-[#9F978A]'
                }`}
              >
                {showBriefSheet ? 'Review details & send to kitchen' : liveStatus || 'Online'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {messages.length > 0 && !showBriefSheet && (
              <button
                type="button"
                onClick={handleClear}
                title="Start new conversation"
                className="p-2 rounded-full transition-colors active:scale-95 cursor-pointer text-[#9E968A] hover:bg-white/10"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close Menu Host"
              className="hidden sm:inline-flex p-2 rounded-full transition-colors cursor-pointer text-[#9E968A] hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {!showBriefSheet && (briefCount > 0 || submittedQuote) && (
          <button
            type="button"
            onClick={() => setShowBriefSheet(true)}
            className="relative shrink-0 px-4 py-2 border-b flex items-center justify-between gap-2 text-left transition-colors cursor-pointer bg-[#221F1B] border-[#2E2A24] hover:bg-[#292520]"
          >
            <div className="flex items-center gap-2 min-w-0">
              {submittedQuote ? (
                <Check className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
              ) : (
                <ClipboardList className="w-3.5 h-3.5 shrink-0 text-[#D2AE8A]" />
              )}
              <span className="text-xs font-medium truncate">
                {submittedQuote
                  ? `Sent to Kitchen (${submittedQuote.id})`
                  : `${checklist ? `${checklist.completedCount}/${checklist.totalRequired} · ` : ''}${briefPreviewLine(brief)}`}
              </span>
            </div>
            <span className="shrink-0 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#D2AE8A]">
              {submittedQuote ? 'View' : 'Review'}
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
            <span
              className={`absolute bottom-0 left-0 h-[1.5px] transition-all duration-300 ${
                submittedQuote ? 'bg-emerald-500' : 'bg-[#C69C76]'
              }`}
              style={{ width: `${progressPct}%`, opacity: 0.45 }}
            />
          </button>
        )}

        {showBriefSheet ? (
          <BriefReviewSheet
            brand={site.brand}
            brief={brief}
            submittedQuote={submittedQuote}
            submittingQuote={submittingQuote}
            contactError={contactError}
            onChangeBrief={setBrief}
            onSubmit={handleSendQuote}
            onBackToChat={() => setShowBriefSheet(false)}
          />
        ) : (
          <>
            <div
              ref={scrollContainerRef}
              onScroll={handleChatScroll}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-3.5 space-y-2 concierge-scroll"
            >
              <div className="flex justify-start animate-bubble-in">
                <div className="max-w-[84%] px-3.5 py-2.5 rounded-[18px] rounded-tl-[5px] bg-[#25221D] text-[#EFE9DF] border border-[#312D26]">
                  <p className="text-[14.5px] leading-[1.48]">
                    Welcome to <strong>{site.brand.name}</strong>. {bot.welcomeMessage}
                  </p>
                </div>
              </div>

              {messages.length === 0 && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[10.5px] uppercase tracking-[0.16em] pl-1 text-[#877F73]">
                    Quick starters
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {site.conciergePrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuery(prompt)}
                        className="w-fit max-w-[92%] text-left px-3.5 py-2 rounded-2xl text-[13px] leading-snug border transition-colors active:scale-[0.99] cursor-pointer bg-[#211E1A] border-[#302B24] text-[#DFD8CB] hover:border-[#C69C76]/60"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end animate-bubble-in">
                    <div className="max-w-[82%] px-3.5 py-2 rounded-[18px] rounded-br-[5px] bg-[#DAC7B0] text-[#1B1916]">
                      <p className="text-[14.5px] leading-[1.46] whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                      <span className="block text-[10px] opacity-60 text-right mt-0.5 select-none">
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex justify-start animate-bubble-in">
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-[18px] rounded-bl-[5px] bg-[#25221D] text-[#EFE9DF] border border-[#312D26]">
                      {msg.text ? (
                        <>
                          <ChatMarkdown text={msg.text} menus={menus} onPeekMenu={setPeekMenu} />
                          {!msg.isStreaming && (
                            <span className="block text-[10px] opacity-45 text-right mt-0.5 select-none">
                              {formatTime(msg.timestamp)}
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5 py-1.5 px-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-typing-dot [animation-delay:0ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-typing-dot [animation-delay:180ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-typing-dot [animation-delay:360ms]" />
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}

              {!isLoading && submittedQuote && (
                <div className="pt-1 flex justify-start animate-bubble-in">
                  <div className="w-full max-w-[86%] rounded-2xl p-3.5 border space-y-2.5 bg-[#20251F] border-emerald-500/30 text-[#EFE9DF]">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 bg-emerald-500/20 text-emerald-300">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="text-xs font-semibold">
                        Sent to Kitchen · {submittedQuote.id}
                      </span>
                    </div>
                    <p className="text-xs opacity-75 leading-snug">{submittedQuote.summary}</p>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setShowBriefSheet(true)}
                        className="px-3 py-1 rounded-full text-[11px] font-medium border border-white/15 hover:bg-white/10 cursor-pointer"
                      >
                        View Brief
                      </button>
                      <a
                        href={buildWhatsAppLink(
                          site.brand.name,
                          site.brand.phoneRaw,
                          submittedQuote.brief,
                          submittedQuote.id,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#1F8A52] text-white hover:bg-[#197444] inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" />
                        WhatsApp Copy
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                paddingBottom: vpRect.keyboardOpen
                  ? '8px'
                  : 'max(10px, env(safe-area-inset-bottom))',
              }}
              className="shrink-0 px-3 pt-2 border-t bg-[#1F1D19] border-[#2C2822]"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuery(inputText);
                }}
                className="flex items-end gap-1.5 pl-3.5 pr-1.5 py-1.5 rounded-[24px] border transition-colors bg-[#26231E] border-[#353029] focus-within:border-[#C69C76]/70"
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  maxLength={1000}
                  enterKeyHint="send"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onFocus={() => {
                    if (stickToBottomRef.current) {
                      setTimeout(() => scrollToBottom(true), 120);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void sendQuery(inputText);
                    }
                  }}
                  placeholder="Message…"
                  className="flex-1 resize-none bg-transparent py-1.5 text-base sm:text-[14.5px] leading-snug focus:outline-none max-h-[112px] text-[#F2ECE2] placeholder-[#827A6E]"
                />
                {isLoading ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="Stop"
                    className="w-8 h-8 mb-0.5 shrink-0 rounded-full bg-red-500/15 text-red-500 flex items-center justify-center hover:bg-red-500/25 active:scale-95 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    aria-label="Send message"
                    className="w-8 h-8 mb-0.5 shrink-0 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:opacity-25 bg-[#E8DFD1] text-[#1B1916] hover:bg-[#D2AE8A]"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                )}
              </form>
            </div>
          </>
        )}
      </aside>

      <ConciergePeekModal
        menu={peekMenu}
        onClose={() => setPeekMenu(null)}
        onQuickMessage={(text) => void sendQuery(text)}
      />
    </>
  );
};
