export const BUSINESS = {
  name: 'Torque & Valve Auto Care',
  shortMark: 'TORQUE & VALVE',
  clientId: 'TORQUEVALVE',
  prefix: 'TVA',
  currency: '$',
  currencyCode: 'USD',
  phone: '+1 512-555-0149',
  phoneHref: 'tel:+15125550149',
  email: 'hello@torquevalve-demo.example',
  hours: 'Mon–Fri 7:30–6 · Sat 8–2',
  hoursFull: 'Mon–Fri 7:30 AM – 6:00 PM · Sat 8:00 AM – 2:00 PM',
  campaignId: 'QR_WELCOME',
  execUrl:
    'https://script.google.com/macros/s/AKfycbzE2idn1k2Syi7wbV1IIeDDlCVRliWPUDcnhLrWEYZk9b0WlgZ7iuSzSDK5l7CwNje0_Q/exec',
} as const;

export interface ServiceOption {
  id: string;
  name: string;
  shortName: string;
  price: number;
  duration: string;
  summary: string;
  tags: string[];
  includes: string[];
  featured?: boolean;
}

export const SERVICES: readonly ServiceOption[] = [
  {
    id: 'oil-filter',
    name: 'Full Synthetic Oil & Filter Service',
    shortName: 'Oil & Filter',
    price: 89,
    duration: '45 min',
    summary: 'Fresh synthetic oil, new filter and quick fluid check',
    tags: ['45 min', 'Synthetic oil', 'Photo check'],
    includes: [
      'Up to 5 qts synthetic oil',
      'New oil filter installed',
      'Tire pressure & fluid check',
    ],
  },
  {
    id: 'brake-service',
    name: 'Brake Pad & Rotor Service',
    shortName: 'Brakes & Rotors',
    price: 289,
    duration: '90 min',
    summary: 'Quiet new pads and rotors for smooth, confident stops',
    tags: ['90 min', 'Pads & rotors', 'Test drive'],
    includes: [
      'Quiet long-life brake pads',
      'New brake rotors',
      'Fresh hardware and lube',
    ],
    featured: true,
  },
  {
    id: 'diagnostic',
    name: '38-Point Diagnostic & Check Engine Scan',
    shortName: 'Check Engine Scan',
    price: 119,
    duration: '60 min',
    summary: 'Find out why a warning light is on with clear photos',
    tags: ['60 min', 'Engine scan', 'Brake & tire check'],
    includes: [
      'Check engine warning scan',
      'Clear photo inspection report',
      'Written price before work starts',
    ],
  },
  {
    id: 'tune-up',
    name: 'Scheduled Maintenance & Tune-Up',
    shortName: 'Tune-Up',
    price: 229,
    duration: '2 hrs',
    summary: 'Keep your car running smoothly at every mileage mark',
    tags: ['2 hrs', 'Filters & belts', 'Full tune-up'],
    includes: [
      'Mileage maintenance review',
      'Belts, hoses & battery check',
      'Air filter and fluid inspection',
    ],
  },
] as const;

export interface VehicleSizeOption {
  id: string;
  label: string;
  shortLabel: string;
  surcharge: number;
  note: string;
}

export const VEHICLE_SIZES: readonly VehicleSizeOption[] = [
  {
    id: 'sedan',
    label: 'Sedan / Compact Car',
    shortLabel: 'Sedan / Compact',
    surcharge: 0,
    note: 'Standard size',
  },
  {
    id: 'crossover',
    label: 'Crossover / Mid-Size SUV',
    shortLabel: 'Crossover / SUV',
    surcharge: 35,
    note: 'Extra oil & parts',
  },
  {
    id: 'truck',
    label: 'Truck / Full-Size SUV / Van',
    shortLabel: 'Truck / Full SUV',
    surcharge: 65,
    note: 'Larger parts & time',
  },
] as const;

export interface FrequencyOption {
  id: string;
  label: string;
  shortLabel: string;
  discountPct: number;
  note: string;
}

export const FREQUENCIES: readonly FrequencyOption[] = [
  {
    id: 'one-time',
    label: 'One-Time Service',
    shortLabel: 'One-Time',
    discountPct: 0,
    note: 'Pay per visit',
  },
  {
    id: 'annual',
    label: 'Annual Care Plan',
    shortLabel: 'Annual Plan',
    discountPct: 0.1,
    note: '10% off base',
  },
  {
    id: 'fleet',
    label: 'Fleet / Multi-Visit Plan',
    shortLabel: 'Fleet / Multi',
    discountPct: 0.15,
    note: '15% off base',
  },
] as const;

export interface AddonOption {
  id: string;
  label: string; // EXACT string required in payloads
  shortName: string;
  price: number;
  note: string;
}

export const ADDONS: readonly AddonOption[] = [
  {
    id: 'tire-rotation',
    label: 'Tire Rotation & Balance (+$45)',
    shortName: 'Tire Rotation & Balance',
    price: 45,
    note: 'Even tire wear and smoother ride',
  },
  {
    id: 'air-filters',
    label: 'Cabin & Engine Air Filter (+$55)',
    shortName: 'Cabin & Engine Air Filter',
    price: 55,
    note: 'Cleaner cabin and engine airflow',
  },
  {
    id: 'brake-fluid',
    label: 'Brake Fluid Flush (+$95)',
    shortName: 'Brake Fluid Flush',
    price: 95,
    note: 'Fresh fluid for firmer stopping',
  },
  {
    id: 'battery-test',
    label: 'Battery & Alternator Test (+$30)',
    shortName: 'Battery & Alternator Test',
    price: 30,
    note: 'Battery health and charging check',
  },
  {
    id: 'ac-check',
    label: 'A/C Performance Check (+$49)',
    shortName: 'A/C Performance Check',
    price: 49,
    note: 'Cooling and pressure check',
  },
] as const;

export const ADDON_LABELS: readonly string[] = ADDONS.map((a) => a.label);

export const PREFERRED_WINDOWS = [
  'Weekday Early Drop-Off (7:30 AM – 9:00 AM)',
  'Weekday Mid-Day (10:00 AM – 2:00 PM)',
  'Weekday Afternoon (2:00 PM – 5:30 PM)',
  'Saturday Morning (8:00 AM – 12:30 PM)',
] as const;

export interface PriceBreakdown {
  servicePrice: number;
  sizeSurcharge: number;
  baseTotal: number;
  frequencyDiscount: number;
  subtotalAfterFreq: number;
  addonsTotal: number;
  originalTotal: number;
}

/**
 * Locked Math Order:
 * baseTotal = service + size
 * frequencyDiscount = round(baseTotal * freqPct)
 * subtotalAfterFreq = baseTotal - frequencyDiscount
 * addonsTotal = sum(selectedAddons)
 * originalTotal = subtotalAfterFreq + addonsTotal
 */
export function calculateEstimate(
  serviceId: string,
  sizeId: string,
  frequencyId: string,
  selectedAddonLabels: readonly string[]
): PriceBreakdown {
  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
  const size = VEHICLE_SIZES.find((v) => v.id === sizeId) ?? VEHICLE_SIZES[0];
  const frequency = FREQUENCIES.find((f) => f.id === frequencyId) ?? FREQUENCIES[0];

  const servicePrice = service.price;
  const sizeSurcharge = size.surcharge;
  const baseTotal = servicePrice + sizeSurcharge;
  const frequencyDiscount = Math.round(baseTotal * frequency.discountPct);
  const subtotalAfterFreq = baseTotal - frequencyDiscount;

  const addonsTotal = selectedAddonLabels.reduce((sum, label) => {
    const found = ADDONS.find((a) => a.label === label);
    return sum + (found ? found.price : 0);
  }, 0);

  const originalTotal = subtotalAfterFreq + addonsTotal;

  return {
    servicePrice,
    sizeSurcharge,
    baseTotal,
    frequencyDiscount,
    subtotalAfterFreq,
    addonsTotal,
    originalTotal,
  };
}

export function formatMoney(amount: number, showCents = false): string {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (showCents || Math.abs(safe - Math.round(safe)) > 0.001) {
    return `$${safe.toFixed(2)}`;
  }
  return `$${Math.round(safe)}`;
}

export function generateOrderId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * chars.length);
    suffix += chars[idx];
  }
  return `${BUSINESS.prefix}-${suffix}`;
}

async function postToExec<T>(payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(BUSINESS.execUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}). Please try again.`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error('Received an unexpected response. Please try again.');
  }
}

export interface VerifyCouponResponse {
  status: 'valid' | 'invalid' | 'paused' | 'error';
  message?: string;
  discountAmount?: number;
  discount?: number;
  label?: string;
  discountLabel?: string;
  finalTotal?: number;
  couponCode?: string;
  code?: string;
}

export async function verifyCouponApi(params: {
  couponCode: string;
  orderTotal: number;
  email: string;
  phone: string;
  website_url?: string;
}): Promise<VerifyCouponResponse> {
  return postToExec<VerifyCouponResponse>({
    action: 'verify_coupon',
    couponCode: params.couponCode.trim(),
    orderTotal: params.orderTotal,
    email: params.email.trim(),
    phone: params.phone.trim(),
    website_url: params.website_url ?? '',
  });
}

export interface NewOrderPayload {
  orderId: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  serviceType: string;
  serviceSize: string;
  frequency: string;
  addons: string[];
  basePrice: number;
  originalTotal: number;
  discountAmount: number;
  estimatedTotal: number;
  preferredWindow: string;
  couponCode: string;
  notes: string;
  website_url?: string;
}

export interface NewOrderResponse {
  status: 'ok' | 'coupon_error' | 'error';
  message?: string;
  orderId?: string;
}

export async function submitOrderApi(payload: NewOrderPayload): Promise<NewOrderResponse> {
  return postToExec<NewOrderResponse>({
    action: 'new_order',
    ...payload,
    website_url: payload.website_url ?? '',
  });
}

export interface ClaimCouponPayload {
  campaignSource: string;
  fullName: string;
  phone: string;
  email: string;
  dob: string;
  marketingConsent: boolean;
  website_url?: string;
}

export interface ClaimCouponResponse {
  status: 'ok' | 'error' | 'duplicate' | 'paused';
  message?: string;
  emailedTo?: string;
  expiresOn?: string;
}

export async function claimCouponApi(payload: ClaimCouponPayload): Promise<ClaimCouponResponse> {
  return postToExec<ClaimCouponResponse>({
    action: 'claim_coupon',
    campaignId: BUSINESS.campaignId,
    campaignSource: payload.campaignSource,
    fullName: payload.fullName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    dob: payload.dob.trim(),
    marketingConsent: Boolean(payload.marketingConsent),
    website_url: payload.website_url ?? '',
  });
}

export function normalizeCampaignSource(srcParam: string | null): string {
  const cleaned = (srcParam ?? '').trim().toLowerCase();
  if (cleaned === 'counter') return 'counter';
  if (cleaned === 'keytag') return 'keytag';
  if (cleaned === 'flyer') return 'flyer';
  return 'Website Offer';
}
