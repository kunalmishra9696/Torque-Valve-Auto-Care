import React from 'react';
import { ArrowRight, Tag } from 'lucide-react';
import heroWorkshopImg from '../assets/hero-workshop.jpg';
import { SERVICES, formatMoney } from '../config/business';
import { MagneticButton, SmartImage } from '../lib/motion';

interface HeroAndStripProps {
  onSelectService: (serviceId: string) => void;
  onJumpToQuote: () => void;
  onJumpToOffer: () => void;
}

export const HeroAndStrip = React.memo(function HeroAndStrip({
  onSelectService,
  onJumpToQuote,
  onJumpToOffer,
}: HeroAndStripProps) {
  return (
    <>
      {/* Full-bleed Atmospheric Hero */}
      <section
        aria-label="Hero"
        className="relative w-full overflow-hidden"
        style={{
          backgroundColor: 'var(--deep)',
          isolation: 'isolate',
        }}
      >
        <div className="flex flex-col lg:block relative w-full">
          {/* Image container */}
          <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:absolute lg:inset-0 lg:h-full">
            <SmartImage
              src={heroWorkshopImg}
              alt="Clean modern independent auto repair bay with sedan on hydraulic lift"
              width={1400}
              height={781}
              eager
              fetchPriority="high"
              wrapperClassName="w-full h-full"
              className="w-full h-full object-cover object-[70%_42%] lg:object-[72%_44%]"
            />
            {/* Mobile 5-stop eased bottom scrim */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 pointer-events-none"
              style={{ background: 'var(--hero-scrim-bottom)' }}
            />
            {/* Desktop 5-stop eased left-to-right scrim */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-0 pointer-events-none"
              style={{ background: 'var(--hero-scrim-desktop)' }}
            />
          </div>

          {/* Copy Foreground */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-10 lg:pt-28 lg:pb-28">
            <div className="max-w-[760px]">
              <h1
                className="font-display font-bold tracking-[-0.03em] leading-[1.08] text-[clamp(2rem,4.2vw,3.65rem)]"
                style={{ color: 'var(--ink-on-deep)' }}
              >
                <span className="whitespace-nowrap">Reliable auto repair</span>
                <br />
                <span
                  className="inline-block px-2.5 -mx-1 rounded-md whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(201, 74, 19, 0.28)',
                    color: '#FFFFFF',
                  }}
                >
                  done right
                </span>
              </h1>

              <p
                className="mt-4 lg:mt-5 text-[15px] sm:text-[17px] leading-[1.55] font-medium max-w-[540px]"
                style={{ color: 'var(--ink-muted-on-deep)' }}
              >
                Oil changes, brakes, diagnostics and routine service for everyday drivers
              </p>

              <div className="mt-6 lg:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <MagneticButton
                  type="button"
                  onClick={onJumpToQuote}
                  className="group min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0 shadow-hue-lg"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: '#FFFFFF',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent)';
                  }}
                >
                  <span>Book a Service</span>
                  <ArrowRight className="w-4 h-4 arrow-nudge" aria-hidden="true" />
                </MagneticButton>

                <button
                  type="button"
                  onClick={onJumpToOffer}
                  className="btn-tactile min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-medium whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'rgba(245, 247, 246, 0.1)',
                    color: 'var(--ink-on-deep)',
                    border: '1px solid rgba(245, 247, 246, 0.22)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(245, 247, 246, 0.16)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(245, 247, 246, 0.1)';
                  }}
                >
                  <Tag className="w-4 h-4" aria-hidden="true" />
                  <span>$25 Off First Visit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flush Starting-Price Service Bar inside top of next section band */}
      <section
        aria-label="Starting prices"
        className="w-full pt-6 sm:pt-8 pb-2"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div
            className="rounded-2xl overflow-hidden shadow-hue"
            style={{ backgroundColor: 'var(--deep-elevated)' }}
          >
            <div
              className="grid grid-cols-2 lg:grid-cols-4"
              style={{ borderColor: 'var(--divider-on-deep)' }}
            >
              {SERVICES.map((service, idx) => (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onSelectService(service.id)}
                  className={`group text-left px-4 sm:px-5 py-4 lg:py-5 transition-colors duration-150 flex items-center justify-between gap-2 sm:gap-4 btn-tactile ${
                    idx % 2 === 1 ? 'border-l' : ''
                  } ${idx >= 2 ? 'border-t lg:border-t-0 lg:border-l' : ''}`}
                  style={{
                    borderColor: 'var(--divider-on-deep)',
                    color: 'var(--ink-on-deep)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--deep-soft)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="text-xs font-medium mb-1 tabular-nums"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      From{' '}
                      <span className="font-num font-semibold text-white">
                        {formatMoney(service.price)}
                      </span>{' '}
                      · {service.duration}
                    </div>
                    <div className="font-display font-semibold text-[14px] sm:text-[15px] leading-snug text-white truncate">
                      {service.shortName}
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 arrow-nudge opacity-70 group-hover:opacity-100 hidden sm:block"
                    style={{ color: 'var(--primary-soft)' }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
});
