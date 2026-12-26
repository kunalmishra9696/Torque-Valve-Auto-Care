import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Droplets,
  FileCheck2,
  Gauge,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
  AlertTriangle,
} from 'lucide-react';
import brakeCaliperImg from '../assets/brake-caliper.jpg';
import engineOilImg from '../assets/engine-oil.jpg';
import shopDeskImg from '../assets/shop-desk.jpg';
import { BUSINESS, SERVICES, formatMoney } from '../config/business';
import { INLINE_FAQS } from '../data/faqs';
import { Reveal, SmartImage } from '../lib/motion';

const PAIN_POINTS = [
  {
    title: 'No surprise bills',
    body: 'See the full price before drop-off',
    icon: AlertTriangle,
  },
  {
    title: 'Plain English',
    body: 'Photos show what needs fixing and why',
    icon: FileCheck2,
  },
  {
    title: 'Fast quotes',
    body: 'Skip the phone wait and get prices now',
    icon: Clock,
  },
] as const;

const DIAGNOSTIC_STEPS = [
  {
    num: '01',
    title: 'Check & Scan',
    body: 'We scan warning lights and measure brakes, tires and fluids',
  },
  {
    num: '02',
    title: 'Photo Report',
    body: 'You get real photos showing what is fine and what needs work',
  },
  {
    num: '03',
    title: 'Exact Written Price',
    body: 'One clear total you approve before any work starts',
  },
  {
    num: '04',
    title: 'Test Drive',
    body: 'We verify smooth stops and no warning lights before pickup',
  },
] as const;

const GUARANTEES = [
  {
    title: 'No online payment today',
    detail: 'Reserve a window with no card or deposit',
  },
  {
    title: 'Written price before work starts',
    detail: 'You review and approve every line item first',
  },
  {
    title: 'Upfront vehicle-size pricing',
    detail: 'Sedan +$0, Crossover +$35, Truck or Van +$65',
  },
] as const;

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'oil-filter': Droplets,
  'brake-service': Wrench,
  diagnostic: ScanLine,
  'tune-up': SlidersHorizontal,
};

interface EditorialSectionsProps {
  onSelectService: (serviceId: string) => void;
  onJumpToQuote: () => void;
}

export const EditorialSections = React.memo(function EditorialSections({
  onSelectService,
  onJumpToQuote,
}: EditorialSectionsProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(INLINE_FAQS[0].id);
  const [activeStep, setActiveStep] = useState<number>(0);

  const featuredService = SERVICES.find((s) => s.featured) ?? SERVICES[1];
  const secondaryServices = SERVICES.filter((s) => s.id !== featuredService.id);

  // Burnt Rust progress track ratio for 4 steps (0 -> 0, 1 -> 1/3, 2 -> 2/3, 3 -> 1)
  const trackRatio = activeStep / (DIAGNOSTIC_STEPS.length - 1);

  return (
    <>
      {/* 4. Problem-Aware Pain Mirror Strip */}
      <section
        aria-label="Why drivers choose us"
        className="w-full py-12 sm:py-16 lg:py-18"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
              <div className="lg:col-span-4">
                <p
                  className="text-xs font-semibold tracking-[0.06em] uppercase mb-2"
                  style={{ color: 'var(--primary)' }}
                >
                  Why drivers switch
                </p>
                <h2
                  className="font-display font-bold text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.025em]"
                  style={{ color: 'var(--ink)' }}
                >
                  Straight answers instead of guesswork
                </h2>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                {PAIN_POINTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl p-5 flex flex-col gap-3"
                      style={{ backgroundColor: 'var(--surface)' }}
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--surface-card)',
                          color: 'var(--accent)',
                        }}
                        aria-hidden="true"
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h3
                          className="font-display font-semibold text-[16px] leading-snug"
                          style={{ color: 'var(--ink)' }}
                        >
                          {item.title}
                        </h3>
                        <p
                          className="mt-1 text-sm leading-snug"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {item.body}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Asymmetric Services Grid (1 bold deep-teal feature card + 2x2 grid) */}
      <section
        id="services"
        aria-label="Core Services"
        className="w-full py-14 sm:py-20 lg:py-24 scroll-mt-16"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-[620px]">
                <p
                  className="text-xs font-semibold tracking-[0.06em] uppercase mb-2"
                  style={{ color: 'var(--primary)' }}
                >
                  Core Services
                </p>
                <h2
                  className="font-display font-bold text-[28px] sm:text-[38px] leading-[1.1] tracking-[-0.025em]"
                  style={{ color: 'var(--ink)' }}
                >
                  Four core services priced upfront
                </h2>
              </div>
              <p
                className="text-sm sm:text-[15px] max-w-[320px] leading-snug"
                style={{ color: 'var(--ink-muted)' }}
              >
                Tap any card to load it in the quote estimator
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Deep-teal Featured Service Card (Brake Pad & Rotor Service) */}
            <Reveal className="lg:col-span-5 flex">
              <button
                type="button"
                onClick={() => onSelectService(featuredService.id)}
                className="group w-full text-left rounded-2xl overflow-hidden flex flex-col justify-between shadow-hue-lg btn-tactile"
                style={{
                  backgroundColor: 'var(--deep)',
                  color: 'var(--ink-on-deep)',
                }}
              >
                <div>
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    <SmartImage
                      src={brakeCaliperImg}
                      alt="Technician inspecting a steel disc brake rotor in the shop bay"
                      width={880}
                      height={657}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(26,34,34,0) 40%, rgba(26,34,34,0.88) 100%)',
                      }}
                    />
                  </div>

                  <div className="p-6 sm:p-7 -mt-6 relative z-10">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {featuredService.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap"
                          style={{
                            backgroundColor: 'rgba(245, 247, 246, 0.12)',
                            color: '#E3ECEB',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-display font-bold text-[24px] sm:text-[26px] leading-tight text-white">
                      {featuredService.name}
                    </h3>
                    <p
                      className="mt-2 text-sm sm:text-[15px] leading-snug"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      {featuredService.summary}
                    </p>
                    <ul className="mt-5 space-y-2 text-sm" style={{ color: '#E3ECEB' }}>
                      {featuredService.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <ShieldCheck
                            className="w-4 h-4 mt-0.5 shrink-0"
                            style={{ color: 'var(--primary-soft)' }}
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div
                  className="px-6 sm:px-7 py-5 flex items-center justify-between gap-4"
                  style={{ borderTop: '1px solid var(--divider-on-deep)' }}
                >
                  <div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Starts at
                    </div>
                    <div className="font-num font-bold text-[26px] leading-none text-white mt-1">
                      {formatMoney(featuredService.price)}
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }}
                  >
                    <span>Estimate This</span>
                    <ArrowRight className="w-4 h-4 arrow-nudge" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </Reveal>

            {/* Right 2x2 Grid: 3 other services + Engine oil visual bay highlight */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryServices.map((service, i) => {
                const Icon = SERVICE_ICONS[service.id] ?? Gauge;
                return (
                  <Reveal key={service.id} delay={i * 55} className="flex">
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="group w-full text-left rounded-2xl p-6 flex flex-col justify-between shadow-hue btn-tactile"
                      style={{ backgroundColor: 'var(--surface-card)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#FCFDFD';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--surface-card)';
                      }}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: 'var(--primary-wash)',
                              color: 'var(--primary)',
                            }}
                            aria-hidden="true"
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="text-right">
                            <div
                              className="text-xs font-medium"
                              style={{ color: 'var(--ink-muted)' }}
                            >
                              from
                            </div>
                            <div
                              className="font-num font-bold text-[22px] leading-none"
                              style={{ color: 'var(--ink)' }}
                            >
                              {formatMoney(service.price)}
                            </div>
                          </div>
                        </div>

                        <h3
                          className="font-display font-bold text-[19px] leading-snug"
                          style={{ color: 'var(--ink)' }}
                        >
                          {service.name}
                        </h3>
                        <p
                          className="mt-2 text-sm leading-snug"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {service.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {service.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap"
                              style={{
                                backgroundColor: 'var(--surface)',
                                color: 'var(--ink-muted)',
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div
                        className="mt-5 pt-4 flex items-center justify-between text-sm font-medium"
                        style={{ borderTop: '1px solid var(--divider)' }}
                      >
                        <span style={{ color: 'var(--ink-muted)' }}>
                          {service.duration}
                        </span>
                        <span
                          className="inline-flex items-center gap-1.5 font-semibold"
                          style={{ color: 'var(--primary)' }}
                        >
                          <span className="link-draw">Select</span>
                          <ArrowRight className="w-4 h-4 arrow-nudge" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  </Reveal>
                );
              })}

              {/* Visual 4th slot in 2x2: Engine oil photo card */}
              <Reveal delay={165} className="flex">
                <div
                  className="w-full rounded-2xl overflow-hidden flex flex-col justify-between shadow-hue"
                  style={{ backgroundColor: 'var(--surface-card)' }}
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    <SmartImage
                      src={engineOilImg}
                      alt="Clean synthetic motor oil pouring smoothly into a car engine"
                      width={880}
                      height={657}
                      wrapperClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div
                        className="text-xs font-medium"
                        style={{ color: 'var(--primary)' }}
                      >
                        Easy Add-Ons
                      </div>
                      <div
                        className="font-display font-semibold text-[15px] mt-0.5 truncate"
                        style={{ color: 'var(--ink)' }}
                      >
                        5 optional extras available
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onJumpToQuote}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 group"
                      style={{ color: 'var(--accent)' }}
                    >
                      <span>Add-ons</span>
                      <ArrowRight className="w-4 h-4 arrow-nudge" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Interactive 4-Step Track — The 38-Point RoadReady Diagnostic */}
      <section
        id="process"
        aria-label="The 38-Point RoadReady Diagnostic"
        className="w-full py-16 sm:py-20 lg:py-24 scroll-mt-16"
        style={{ backgroundColor: 'var(--deep)', color: 'var(--ink-on-deep)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="max-w-[660px] mb-12 sm:mb-14">
              <p
                className="text-xs font-semibold tracking-[0.06em] uppercase mb-2"
                style={{ color: 'var(--primary-soft)' }}
              >
                How every visit runs
              </p>
              <h2 className="font-display font-bold text-[28px] sm:text-[38px] leading-[1.1] tracking-[-0.025em] text-white">
                The 38-Point RoadReady Diagnostic
              </h2>
              <p
                className="mt-3 text-[15px] sm:text-[16px] leading-snug"
                style={{ color: 'var(--ink-muted-on-deep)' }}
              >
                Hover or tap any step to trace your car from drop-off to pickup
              </p>
            </div>
          </Reveal>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-6">
            {/* Base connecting track bar behind 01–04 */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[23px] left-[24px] right-[24px] h-[2px] rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--divider-on-deep)' }}
            >
              {/* Animated Burnt Rust fill line gliding smoothly to hovered/active step */}
              <div
                className="h-full w-full origin-left"
                style={{
                  backgroundColor: 'var(--accent)',
                  transform: `scaleX(${trackRatio})`,
                  transition: 'transform 320ms cubic-bezier(0.2, 0.9, 0.3, 1.15)',
                }}
              />
            </div>

            {DIAGNOSTIC_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              const isPassed = idx < activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  onMouseEnter={() => setActiveStep(idx)}
                  onFocus={() => setActiveStep(idx)}
                  onClick={() => setActiveStep(idx)}
                  aria-pressed={isActive}
                  className="group text-left relative rounded-2xl p-2 -m-2 focus-visible:outline-offset-4 transition-opacity duration-200"
                  style={{
                    opacity: isActive ? 1 : isPassed ? 0.85 : 0.62,
                  }}
                >
                  <div className="flex items-center gap-3 mb-5">
                    <span
                      className="relative z-10 w-12 h-12 rounded-full inline-flex items-center justify-center font-num font-bold text-sm shrink-0"
                      style={{
                        backgroundColor: isActive
                          ? 'var(--accent)'
                          : isPassed
                            ? 'var(--primary)'
                            : 'var(--deep-soft)',
                        color: '#FFFFFF',
                        transform: isActive ? 'scale(1.08)' : 'scale(1)',
                        boxShadow: isActive
                          ? '0 8px 22px -6px rgba(201, 74, 19, 0.55)'
                          : 'none',
                        transition:
                          'transform 280ms cubic-bezier(0.2, 0.9, 0.3, 1.15), background-color 240ms ease, box-shadow 240ms ease',
                      }}
                    >
                      {step.num}
                    </span>
                    {idx < DIAGNOSTIC_STEPS.length - 1 && (
                      <ArrowRight
                        className="hidden lg:block w-4 h-4 ml-auto transition-transform duration-200"
                        style={{
                          color: isActive ? 'var(--accent)' : 'var(--ink-muted-on-deep)',
                          transform: isActive ? 'translateX(4px)' : 'translateX(0)',
                          opacity: isActive ? 1 : 0.45,
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <h3
                    className="font-display font-semibold text-[19px] mb-1.5 transition-colors duration-200"
                    style={{ color: isActive ? '#FFFFFF' : 'var(--ink-on-deep)' }}
                  >
                    {step.title}
                  </h3>
                  <p
                    className="text-sm leading-snug"
                    style={{
                      color: isActive
                        ? '#E5EEED'
                        : 'var(--ink-muted-on-deep)',
                    }}
                  >
                    {step.body}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Factual Trust Strip + Split Shop Photo / Smooth Accordion FAQ */}
      <section
        aria-label="Guarantees and Quick Answers"
        className="w-full py-14 sm:py-20 lg:py-24"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          {/* Factual Trust Strip ONLY (Zero fake reviews/stars/avatars) */}
          <Reveal>
            <div
              className="rounded-2xl p-6 sm:p-8 mb-14 lg:mb-16 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              {GUARANTEES.map((g) => (
                <div key={g.title} className="flex items-start gap-3.5">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      backgroundColor: 'var(--surface-card)',
                      color: 'var(--primary)',
                    }}
                    aria-hidden="true"
                  >
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3
                      className="font-display font-semibold text-[15px] leading-snug"
                      style={{ color: 'var(--ink)' }}
                    >
                      {g.title}
                    </h3>
                    <p
                      className="mt-1 text-sm leading-snug"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {g.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Split Shop Photo / Smooth Accordion FAQ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <Reveal className="lg:col-span-5 flex flex-col">
              <div
                className="rounded-2xl overflow-hidden shadow-hue flex-1 flex flex-col"
                style={{ backgroundColor: 'var(--surface-card)' }}
              >
                <SmartImage
                  src={shopDeskImg}
                  alt="Clean auto repair shop oak service desk with key tray and sunlit repair bay behind glass"
                  width={880}
                  height={657}
                  wrapperClassName="w-full aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[320px]"
                  className="w-full h-full object-cover"
                />
                <div className="p-5 sm:p-6">
                  <p
                    className="text-sm font-semibold tabular-nums"
                    style={{ color: 'var(--ink)' }}
                  >
                    Open {BUSINESS.hours}
                  </p>
                  <p
                    className="mt-1 text-xs sm:text-sm"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    Confirm your preferred window below before driving in
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={60} className="lg:col-span-7 flex flex-col justify-center">
              <div className="mb-6">
                <p
                  className="text-xs font-semibold tracking-[0.06em] uppercase mb-2"
                  style={{ color: 'var(--primary)' }}
                >
                  Quick answers
                </p>
                <h2
                  className="font-display font-bold text-[26px] sm:text-[34px] leading-[1.12] tracking-[-0.025em]"
                  style={{ color: 'var(--ink)' }}
                >
                  Straight answers before you book
                </h2>
              </div>

              <div
                className="rounded-2xl overflow-hidden shadow-hue divide-y"
                style={{
                  backgroundColor: 'var(--surface-card)',
                  borderColor: 'var(--divider)',
                }}
              >
                {INLINE_FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      style={{ borderColor: 'var(--divider)' }}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        className="w-full px-5 sm:px-6 py-4.5 text-left flex items-center justify-between gap-4 transition-colors hover:bg-[var(--bg)]"
                      >
                        <span
                          className="font-display font-semibold text-[15px] sm:text-[16px] leading-snug"
                          style={{ color: 'var(--ink)' }}
                        >
                          {faq.question}
                        </span>
                        <ChevronDown
                          className="w-4.5 h-4.5 shrink-0"
                          style={{
                            color: isOpen ? 'var(--accent)' : 'var(--ink-muted)',
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition:
                              'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), color 200ms ease',
                          }}
                          aria-hidden="true"
                        />
                      </button>

                      {/* Smooth GPU-friendly grid-template-rows drawer */}
                      <div
                        className="accordion-drawer"
                        data-open={isOpen ? 'true' : 'false'}
                        aria-hidden={!isOpen}
                      >
                        <div className="accordion-drawer-inner">
                          <div
                            className="px-5 sm:px-6 pb-5 pt-0.5 text-sm sm:text-[15px] leading-relaxed"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
});
