import React, { useCallback, useState } from 'react';
import { ArrowRight, Check, Copy, Mail, Phone, Tag } from 'lucide-react';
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
      {/* Integrated Offer Capture Strip (only on home route) */}
      {route === 'home' && (
        <section
          id="offer-strip"
          aria-label="Claim $25 Off First Service"
          className="w-full py-14 sm:py-16 scroll-mt-16"
          style={{ backgroundColor: 'var(--bg)' }}
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div
              className="rounded-2xl p-6 sm:p-8 lg:p-10 shadow-hue"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div className="max-w-[600px]">
                  <div
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] mb-2"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Welcome Offer</span>
                  </div>
                  <h2
                    className="font-display font-bold text-[24px] sm:text-[32px] leading-[1.12] tracking-[-0.025em]"
                    style={{ color: 'var(--ink)' }}
                  >
                    $25 off your first service ($120+)
                  </h2>
                  <p
                    className="mt-2 text-sm leading-snug"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Get your one-time code by email
                  </p>
                </div>

                <a
                  href="/offer"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenOffer();
                  }}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 link-draw self-start md:self-auto"
                  style={{ color: 'var(--primary)' }}
                >
                  <span>Open /offer page</span>
                  <ArrowRight className="w-4 h-4 arrow-nudge" aria-hidden="true" />
                </a>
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
                Independent auto repair &amp; maintenance with clear written pricing
                and photo inspections before work begins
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
                    href="#process"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('process');
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    38-Point Diagnostic
                  </a>
                </li>
                <li>
                  <a
                    href="#quote"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateHome('quote');
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    Quote Estimator
                  </a>
                </li>
                <li>
                  <a
                    href="/offer"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenOffer();
                    }}
                    className="hover:text-white transition-colors link-draw"
                  >
                    $25 Welcome Offer
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-display font-semibold text-sm text-white mb-4">
                Direct Desk (Tap to Copy)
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
            <span>No online payment today</span>
          </div>
        </div>
      </footer>
    </>
  );
});
