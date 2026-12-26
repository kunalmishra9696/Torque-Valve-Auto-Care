export interface InlineFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const INLINE_FAQS: readonly InlineFaqItem[] = [
  {
    id: 'exact-price',
    question: 'Is the quote total really what I pay at pickup?',
    answer:
      'Yes for the service you select. You get a clear written price and photos before any work starts.',
  },
  {
    id: 'online-payment',
    question: 'Do I pay anything online today?',
    answer:
      'No card needed today. You only pay after the job is done and your car is ready.',
  },
  {
    id: 'vehicle-tiers',
    question: 'Why do SUVs and trucks cost a little more?',
    answer:
      'Bigger vehicles take more oil and heavier parts. We show that difference upfront (+$0, +$35, or +$65).',
  },
  {
    id: 'same-day',
    question: 'Can my car be ready the same day?',
    answer:
      'Most oil changes take 45 minutes, scans take 60 minutes, and brake jobs finish in about 90 minutes.',
  },
  {
    id: 'offer-delivery',
    question: 'How does the $25 off offer work?',
    answer:
      'Enter your email below and we send your one-time code privately. Paste it into the quote box to see your savings right away.',
  },
] as const;

export interface BotFaqEntry {
  q: string;
  a: string;
}

export interface BotFaqCategory {
  id: string;
  label: string;
  shortLabel: string;
  items: readonly BotFaqEntry[];
}

/**
 * 5 Categories x 5 Concise Tap-Only Q&As (25 total)
 * Zero AI calls, zero free-text typing.
 */
export const BOT_FAQ_CATEGORIES: readonly BotFaqCategory[] = [
  {
    id: 'pricing',
    label: 'Pricing & Estimates',
    shortLabel: 'Pricing',
    items: [
      {
        q: 'How is my quote total calculated?',
        a: 'Base price equals service plus vehicle size. Plan discounts (10% Annual or 15% Fleet) apply to that base, then add-ons and any valid promo code adjust the total.',
      },
      {
        q: 'Are taxes included in the estimator?',
        a: 'The estimator covers labor and standard parts. Any required local tax or disposal fee appears clearly on your written quote before work begins.',
      },
      {
        q: 'Is any payment due online?',
        a: 'No. We never ask for a card online. You pay in person after your car is finished.',
      },
      {
        q: 'How do Annual & Fleet plans discount?',
        a: 'Annual Care takes 10% off the service and vehicle base. Fleet / Multi-Visit takes 15% off the base. Add-ons stay at flat prices.',
      },
      {
        q: 'Can you review another shop quote?',
        a: 'Yes. Bring a recent written quote and we will compare parts and work side by side before giving our firm price.',
      },
    ],
  },
  {
    id: 'services',
    label: 'Services & Time',
    shortLabel: 'Services',
    items: [
      {
        q: 'How long does an oil change take?',
        a: 'About 45 minutes. Includes up to 5 quarts of synthetic oil, a new oil filter, and a quick tire and fluid check.',
      },
      {
        q: 'What does brake service include?',
        a: 'Quiet long-life brake pads, new brake rotors, and fresh hardware and lube for one front or rear set.',
      },
      {
        q: 'What is the 38-Point Check Engine Scan?',
        a: 'We scan warning lights and check brakes, tires, fluids, belts, and battery health, then share clear photos.',
      },
      {
        q: 'What does the Tune-Up cover?',
        a: 'A mileage-based check of belts, hoses, battery, air filters, and key fluids to keep your car running smoothly.',
      },
      {
        q: 'Can I add extra checks to my visit?',
        a: 'Yes. Pick Tire Rotation (+$45), Air Filters (+$55), Brake Fluid Flush (+$95), Battery Test (+$30), or A/C Check (+$49) inside the estimator.',
      },
    ],
  },
  {
    id: 'promos',
    label: 'Promo Codes & $25 Off',
    shortLabel: 'Promos',
    items: [
      {
        q: 'How do I get $25 off my first service?',
        a: 'Use the Welcome Offer strip or /offer page. We email your one-time code privately instead of showing it on screen.',
      },
      {
        q: 'What is the minimum for $25 off?',
        a: 'It applies to qualifying first visits of $120 or more. Exact details and expiry are sent right in your email.',
      },
      {
        q: 'Where do I enter my promo code?',
        a: 'Type or paste it into the Promo Code box inside the quote summary and click Apply to see your new total live.',
      },
      {
        q: 'Why did my promo code show an error?',
        a: 'It may be expired, already used, paused, or below the minimum total. The exact reason appears right below the box.',
      },
      {
        q: 'Does adding my birthday send spam?',
        a: 'No. Birthday (MM-DD) is optional for a birthday perk, and the email checkbox starts unchecked. Unsubscribe anytime.',
      },
    ],
  },
  {
    id: 'warranty',
    label: 'Warranty & Process',
    shortLabel: 'Process',
    items: [
      {
        q: 'What is the 38-Point RoadReady check?',
        a: 'Four clear steps: Check & Scan, Photo Report, Exact Written Price, and Test Drive before hand-off.',
      },
      {
        q: 'Will you call before doing extra work?',
        a: 'Always. Every extra recommendation includes photos and a separate price so you decide yes, later, or no.',
      },
      {
        q: 'What kind of parts do you use?',
        a: 'Quality factory-matched oil, filters, quiet brake pads, and coated rotors built for your exact car.',
      },
      {
        q: 'Do you test drive cars after repairs?',
        a: 'Yes. After brake, scan, or tune-up work we confirm quiet stops, smooth feel, and no warning lights.',
      },
      {
        q: 'Can I save my quote reference?',
        a: 'Every submitted quote gives you a TVA- reference ID with one-tap copy for easy check-in.',
      },
    ],
  },
  {
    id: 'hours',
    label: 'Hours & Contact',
    shortLabel: 'Hours',
    items: [
      {
        q: 'What are your shop hours?',
        a: 'Monday through Friday 7:30 AM – 6:00 PM, Saturday 8:00 AM – 2:00 PM, and closed Sundays.',
      },
      {
        q: 'Do you offer early morning drop-off?',
        a: 'Yes. Choose Weekday Early Drop-Off (7:30 AM – 9:00 AM) when reserving your quote.',
      },
      {
        q: 'How can I call or email directly?',
        a: 'Call +1 512-555-0149 or email hello@torquevalve-demo.example during shop hours. Both are tap-to-copy in the footer.',
      },
      {
        q: 'Do you service most car brands?',
        a: 'Yes, most domestic, Asian, and common European sedans, SUVs, trucks, and vans. Add your car year and model in notes.',
      },
      {
        q: 'How quickly do you confirm my window?',
        a: 'We follow up by phone or email during shop hours to lock in your drop-off time.',
      },
    ],
  },
] as const;
