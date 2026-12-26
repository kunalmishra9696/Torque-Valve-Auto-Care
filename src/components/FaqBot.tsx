import React, { useCallback, useState } from 'react';
import { ArrowLeft, MessageSquare, X } from 'lucide-react';
import { BOT_FAQ_CATEGORIES } from '../data/faqs';

interface FaqBotProps {
  onJumpToQuote: () => void;
  onJumpToOffer: () => void;
}

export const FaqBot = React.memo(function FaqBot({
  onJumpToQuote,
  onJumpToOffer,
}: FaqBotProps) {
  const [open, setOpen] = useState(false);
  const [catId, setCatId] = useState<string | null>(null);
  const [qIdx, setQIdx] = useState<number | null>(null);
  const [dir, setDir] = useState<'forward' | 'back'>('forward');
  const [stepKey, setStepKey] = useState(0);

  const activeCategory = catId
    ? BOT_FAQ_CATEGORIES.find((c) => c.id === catId) ?? null
    : null;
  const activeItem =
    activeCategory && qIdx !== null ? activeCategory.items[qIdx] ?? null : null;

  const goCategories = useCallback(() => {
    setDir('back');
    setStepKey((k) => k + 1);
    setCatId(null);
    setQIdx(null);
  }, []);

  const pickCategory = useCallback((id: string) => {
    setDir('forward');
    setStepKey((k) => k + 1);
    setCatId(id);
    setQIdx(null);
  }, []);

  const pickQuestion = useCallback((idx: number) => {
    setDir('forward');
    setStepKey((k) => k + 1);
    setQIdx(idx);
  }, []);

  const backToQuestions = useCallback(() => {
    setDir('back');
    setStepKey((k) => k + 1);
    setQIdx(null);
  }, []);

  const slideClass =
    dir === 'forward' ? 'animate-slide-right' : 'animate-slide-left';

  return (
    <>
      {/* Origin-aware drawer */}
      <div
        id="quick-faq-drawer"
        role="dialog"
        aria-label="Shop Quick FAQ"
        aria-hidden={!open}
        data-open={open ? 'true' : 'false'}
        className="bot-drawer fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-[360px] max-h-[68dvh] rounded-2xl overflow-hidden flex flex-col shadow-hue-lg"
        style={{
          backgroundColor: 'var(--surface-card)',
          color: 'var(--ink)',
          border: '1px solid var(--divider)',
        }}
      >
        {/* Header */}
        <div
          className="px-4 py-3.5 flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--deep)',
            color: 'var(--ink-on-deep)',
          }}
        >
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-white truncate">
              Quick Shop FAQ
            </div>
            <div
              className="text-[11px] font-medium truncate"
              style={{ color: 'var(--ink-muted-on-deep)' }}
            >
              25 tap-only answers · Zero typing
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close Quick FAQ"
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 btn-tactile"
            style={{
              backgroundColor: 'rgba(245,247,246,0.12)',
              color: '#FFFFFF',
            }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1">
          <div key={stepKey} className={slideClass}>
            {!activeCategory && (
              <div>
                <p
                  className="text-xs font-medium mb-3"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Tap a topic below for instant answers:
                </p>
                {/* Crisp 2x3 tap button grid */}
                <div className="grid grid-cols-2 gap-2">
                  {BOT_FAQ_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => pickCategory(cat.id)}
                      className="btn-tactile min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold text-left leading-tight transition-colors"
                      style={{
                        backgroundColor: 'var(--surface)',
                        color: 'var(--ink)',
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onJumpToQuote();
                    }}
                    className="btn-tactile min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold text-left leading-tight"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }}
                  >
                    Build Quote →
                  </button>
                </div>
              </div>
            )}

            {activeCategory && !activeItem && (
              <div>
                <button
                  type="button"
                  onClick={goCategories}
                  className="inline-flex items-center gap-1 text-xs font-semibold mb-3"
                  style={{ color: 'var(--primary)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>All topics</span>
                </button>
                <div
                  className="font-display font-bold text-sm mb-2.5"
                  style={{ color: 'var(--ink)' }}
                >
                  {activeCategory.label}
                </div>
                <div className="space-y-2">
                  {activeCategory.items.map((item, idx) => (
                    <button
                      key={item.q}
                      type="button"
                      onClick={() => pickQuestion(idx)}
                      className="btn-tactile w-full min-h-[40px] rounded-xl px-3.5 py-2.5 text-xs font-medium text-left leading-snug"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                      }}
                    >
                      {item.q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeCategory && activeItem && (
              <div>
                <button
                  type="button"
                  onClick={backToQuestions}
                  className="inline-flex items-center gap-1 text-xs font-semibold mb-3"
                  style={{ color: 'var(--primary)' }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to {activeCategory.shortLabel}</span>
                </button>
                <div
                  className="rounded-xl p-4"
                  style={{ backgroundColor: 'var(--bg)' }}
                >
                  <h4
                    className="font-display font-bold text-sm leading-snug mb-2"
                    style={{ color: 'var(--ink)' }}
                  >
                    {activeItem.q}
                  </h4>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {activeItem.a}
                  </p>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onJumpToQuote();
                    }}
                    className="btn-tactile min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }}
                  >
                    Get Instant Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onJumpToOffer();
                    }}
                    className="btn-tactile min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--surface)',
                      color: 'var(--ink)',
                    }}
                  >
                    Claim $25 Off
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating trigger button: fixed bottom-4 right-4 w-12 h-12 */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="quick-faq-drawer"
        aria-label={open ? 'Close Quick FAQ' : 'Open Quick FAQ'}
        className="btn-tactile fixed bottom-4 right-4 z-50 w-12 h-12 rounded-full flex items-center justify-center shadow-hue-lg"
        style={{
          backgroundColor: open ? 'var(--accent)' : 'var(--deep)',
          color: '#FFFFFF',
        }}
      >
        {open ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
});
