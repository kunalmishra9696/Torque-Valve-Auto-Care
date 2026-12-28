import React, { useMemo } from 'react';
import { ArrowLeft, Mail, ShieldCheck, Tag } from 'lucide-react';
import shopDeskImg from '../assets/shop-desk.jpg';
import { BUSINESS, normalizeCampaignSource } from '../config/business';
import { SmartImage } from '../lib/motion';
import { OfferClaimForm } from './OfferClaimForm';

interface OfferPageProps {
  onBackHome: (sectionId?: string) => void;
}

export default function OfferPage({ onBackHome }: OfferPageProps) {
  const campaignSource = useMemo(() => {
    if (typeof window === 'undefined') return 'Website Offer';
    const params = new URLSearchParams(window.location.search);
    return normalizeCampaignSource(params.get('src'));
  }, []);

  return (
    <section
      aria-label="$25 Off First Service"
      className="w-full py-12 sm:py-16 lg:py-20 animate-slide-right"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      <div className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => onBackHome()}
          className="inline-flex items-center gap-1.5 text-sm font-medium link-draw mb-8"
          style={{ color: 'var(--primary)' }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Services</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div
              className="rounded-2xl overflow-hidden shadow-hue flex-1 flex flex-col"
              style={{
                backgroundColor: 'var(--deep)',
                color: 'var(--ink-on-deep)',
              }}
            >
              <SmartImage
                src={shopDeskImg}
                alt="Clean auto repair shop oak service desk and sunlit repair bay"
                width={880}
                height={657}
                eager
                wrapperClassName="w-full aspect-[4/3]"
                className="w-full h-full object-cover"
              />
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
                <div>
                  <div
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] mb-2.5"
                    style={{ color: 'var(--primary-soft)' }}
                  >
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>First-Visit Offer</span>
                  </div>
                  <h1 className="font-display font-bold text-[28px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-white">
                    $25 off your first service
                  </h1>
                  <p
                    className="mt-3 text-sm leading-relaxed"
                    style={{ color: 'var(--ink-muted-on-deep)' }}
                  >
                    Valid on visits of $120 or more at {BUSINESS.name} — we email
                    your code in seconds
                  </p>
                </div>

                <div
                  className="pt-4 space-y-2.5 text-xs font-medium"
                  style={{
                    borderTop: '1px solid var(--divider-on-deep)',
                    color: 'var(--ink-muted-on-deep)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Mail
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--primary-soft)' }}
                      aria-hidden="true"
                    />
                    <span>Sent straight to your inbox</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--primary-soft)' }}
                      aria-hidden="true"
                    />
                    <span>Pay at pickup — nothing charged online today</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <div
              className="rounded-2xl p-6 sm:p-8 shadow-hue"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-[0.06em] mb-1.5"
                style={{ color: 'var(--primary)' }}
              >
                First-Visit Offer
              </p>
              <h2
                className="font-display font-bold text-[22px] sm:text-[26px] mb-2"
                style={{ color: 'var(--ink)' }}
              >
                Where should we send your code?
              </h2>
              <p
                className="text-sm mb-6 leading-snug"
                style={{ color: 'var(--ink-muted)' }}
              >
                Valid on visits of $120 or more — we email your code in seconds
              </p>

              <OfferClaimForm campaignSource={campaignSource} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
