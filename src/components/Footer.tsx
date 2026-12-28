import React, { useCallback, useState } from 'react';
import { Check, Copy, Mail, Phone, Tag } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { BrandLogo, TextSwap, useToast } from '../lib/motion';
import { OfferClaimForm } from './OfferClaimForm';

interface FooterProps {
  route: 'home' | 'offer';
  onNavigateHome: (sectionId?: string) => void;
  onOpenOffer: () => void;
}

export const Footer = React.memo(function Footer({
  route,
  onNavigateHome,
  onOpenOffer,
}: FooterProps) {
  const { showToast } = useToast();
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyValue = useCallback(
    async (value: string, label: string, setter: (v: boolean) => void) => {
      try {
        await navigator.clipboard.writeText(value);
        setter(true);
        showToast({ text: `Copied ${label}: ${value}`, tone: 'success' });
        window.setTimeout(() => setter(false), 2000);
      } catch {
        showToast({ text: `${label}: ${value}`, tone: 'info' });
      }
    },
    [showToast]
  );

  return (
    <>
      {/* First-Visit Offer Strip (only on home route) */}
      {route === 'home' && (
        <section
          id="offer-strip"
          aria-label="First-Visit Offer"
          className="w-full py-14 sm:py-16 scroll-mt-16"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div
              className="rounded-2xl p-6 sm:p-8 lg:p-10 shadow-hue"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div className="mb-6 max-w-[600px]">
                <div
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] mb-2"
                  style={{ color: 'var(--accent)' }}
                >
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>First-Visit Offer</span>
                </div>
                <h2
                  className="font-display font-bold text-[24px] sm:text-[32px] leading-[1.12] tracking-[-0.025em]"
                  style={{ color: 'var(--ink)' }}
                >
                  $25 off your first service
                </h2>
                <p
                  className="mt-2 text-sm leading-snug"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Valid on visits of $120 or more — we email your code in seconds
                </p>
              </div>

              <OfferClaimForm campaignSource="Website Offer" compact />
            </div>
          </div>
        </section>
      )}

      {/* Clean Dark Footer with generous bottom padding so FAQ Bot never covers links */}
      <footer
        className="w-full pt-14 pb-24 sm:pb-16"
        style={{
          backgroundColor: 'var(--deep)',
          color: 'var(--ink-on-deep)',
        }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10"
            style={{ borderBottom: '1px solid var(--divider-on-deep)' }}
          >
            <div className="md:col-span-5">
              <BrandLogo light />
              <p
                className="mt-4 text-sm leading-relaxed max-w-[360px]"
                style={{ color: 'var(--ink-muted-on-deep)' }}
              >
                Dependable oil changes, brakes, diagnostics and routine care
              </p>
              <p
                className="mt-3 text-xs font-medium tabular-nums"
                style={{ color: 'var(--ink-muted-on-deep)' }}
              >
                {BUSINESS.hoursFull}
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-display font-semibold text-sm text-white mb-4">
                Navigate
              </h3>
              <ul
                className="space-y-2.5 text-sm"
                style={{ color: 'var(--ink-muted-on-deep)' }}
              >
                <li>
                  <a
                    href="#quote"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('quote');
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    Book Service
                  </a>
                </li>
                <li>
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('services');
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    Services
                  </a>
                </li>
                <li>
                  <a
                    href="#offer-strip"
                    onClick={(e) => {
                      e.preventDefault();
                      if (route === 'home') {
                        onNavigateHome('offer-strip');
                      } else {
                        onOpenOffer();
                      }
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    $25 Offer
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-display font-semibold text-sm text-white mb-4">
                Contact the Shop
              </h3>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    copyValue(BUSINESS.phone, 'phone', setCopiedPhone)
                  }
                  className="btn-tactile w-full sm:w-auto flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-left"
                  style={{
                    backgroundColor: 'var(--deep-elevated)',
                    color: '#FFFFFF',
                  }}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Phone
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--primary-soft)' }}
                      aria-hidden="true"
                    />
                    <span className="font-num truncate">{BUSINESS.phone}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-xs shrink-0"
                    style={{
                      color: copiedPhone ? '#8FD4B6' : 'var(--ink-muted-on-deep)',
                    }}
                  >
                    {copiedPhone ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <TextSwap
                      active={copiedPhone}
                      idleText="Copy"
                      activeText="Copied"
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    copyValue(BUSINESS.email, 'email', setCopiedEmail)
                  }
                  className="btn-tactile w-full sm:w-auto flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-left"
                  style={{
                    backgroundColor: 'var(--deep-elevated)',
                    color: '#FFFFFF',
                  }}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Mail
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--primary-soft)' }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{BUSINESS.email}</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-xs shrink-0"
                    style={{
                      color: copiedEmail ? '#8FD4B6' : 'var(--ink-muted-on-deep)',
                    }}
                  >
                    {copiedEmail ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <TextSwap
                      active={copiedEmail}
                      idleText="Copy"
                      activeText="Copied"
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div
            className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-medium"
            style={{ color: 'var(--ink-muted-on-deep)' }}
          >
            <span>
              © {new Date().getFullYear()} {BUSINESS.name}
            </span>
            <span>Pay at pickup — nothing charged online today</span>
          </div>
        </div>
      </footer>
    </>
  );
});
