import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import {
  ADDONS,
  FREQUENCIES,
  PREFERRED_WINDOWS,
  SERVICES,
  VEHICLE_SIZES,
  calculateEstimate,
  formatMoney,
  generateOrderId,
  submitOrderApi,
  verifyCouponApi,
} from '../config/business';
import {
  AnimatedCheck,
  HoldToResetButton,
  MagneticButton,
  RollingNumber,
  TextSwap,
  useToast,
} from '../lib/motion';

interface AppliedCoupon {
  code: string;
  discountAmount: number;
  label: string;
}

interface QuoteEstimatorProps {
  selectedServiceId: string;
  onChangeServiceId: (id: string) => void;
  highlightPulse: number;
}

export const QuoteEstimator = React.memo(function QuoteEstimator({
  selectedServiceId,
  onChangeServiceId,
  highlightPulse,
}: QuoteEstimatorProps) {
  const { showToast } = useToast();

  // Estimator selections
  const [sizeId, setSizeId] = useState<string>(VEHICLE_SIZES[0].id);
  const [frequencyId, setFrequencyId] = useState<string>(FREQUENCIES[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [squashKey, setSquashKey] = useState(0);

  // Promo state (never hardcode any promo codes!)
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState<
    'idle' | 'loading' | 'valid' | 'error'
  >('idle');
  const [promoMessage, setPromoMessage] = useState('');
  const [promoShakeKey, setPromoShakeKey] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const promoReqIdRef = useRef(0);
  const promoInputRef = useRef<HTMLInputElement>(null);

  // Booking form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [preferredWindow, setPreferredWindow] = useState<string>(
    PREFERRED_WINDOWS[0]
  );
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');

  // Validation & submit state
  const [formError, setFormError] = useState('');
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [formShakeKey, setFormShakeKey] = useState(0);
  const [submitStatus, setSubmitStatus] = useState<
    'idle' | 'submitting' | 'success'
  >('idle');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    serviceType: string;
    serviceSize: string;
    frequency: string;
    finalTotal: number;
    discountAmount: number;
    preferredWindow: string;
    email: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Derived objects & locked math order
  const selectedService = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId]
  );
  const selectedSize = useMemo(
    () => VEHICLE_SIZES.find((v) => v.id === sizeId) ?? VEHICLE_SIZES[0],
    [sizeId]
  );
  const selectedFrequency = useMemo(
    () => FREQUENCIES.find((f) => f.id === frequencyId) ?? FREQUENCIES[0],
    [frequencyId]
  );

  const breakdown = useMemo(
    () =>
      calculateEstimate(
        selectedServiceId,
        sizeId,
        frequencyId,
        selectedAddons
      ),
    [selectedServiceId, sizeId, frequencyId, selectedAddons]
  );

  const couponDiscount = appliedCoupon
    ? Math.min(appliedCoupon.discountAmount, breakdown.originalTotal)
    : 0;
  const finalTotal = Math.max(0, breakdown.originalTotal - couponDiscount);

  const sizeIndex = Math.max(
    0,
    VEHICLE_SIZES.findIndex((v) => v.id === sizeId)
  );
  const freqIndex = Math.max(
    0,
    FREQUENCIES.findIndex((f) => f.id === frequencyId)
  );

  // Trigger micro-shake helper for promo
  const triggerPromoError = useCallback((msg: string) => {
    setPromoStatus('error');
    setPromoMessage(msg);
    setPromoShakeKey((k) => k + 1);
  }, []);

  // Re-verify applied coupon automatically when orderTotal changes
  const appliedCodeRef = useRef<string | null>(null);
  appliedCodeRef.current = appliedCoupon?.code ?? null;
  const lastVerifiedTotalRef = useRef<number | null>(null);

  useEffect(() => {
    const code = appliedCodeRef.current;
    if (!code) return;
    if (lastVerifiedTotalRef.current === breakdown.originalTotal) return;

    const reqId = ++promoReqIdRef.current;
    const timer = window.setTimeout(async () => {
      try {
        const res = await verifyCouponApi({
          couponCode: code,
          orderTotal: breakdown.originalTotal,
          email,
          phone,
          website_url: honeypot,
        });
        if (reqId !== promoReqIdRef.current) return;

        if (res.status === 'valid') {
          const amt = Number(res.discountAmount ?? res.discount ?? 0);
          const safeAmt = Number.isFinite(amt) ? Math.max(0, amt) : 0;
          lastVerifiedTotalRef.current = breakdown.originalTotal;
          setAppliedCoupon({
            code: res.couponCode ?? res.code ?? code,
            discountAmount: safeAmt,
            label:
              res.label ??
              res.discountLabel ??
              `${formatMoney(safeAmt)} Off`,
          });
          setPromoStatus('valid');
          setPromoMessage('');
        } else {
          lastVerifiedTotalRef.current = null;
          setAppliedCoupon(null);
          triggerPromoError(
            res.message ||
              'Promo code no longer qualifies for the updated estimate total.'
          );
        }
      } catch {
        if (reqId !== promoReqIdRef.current) return;
        // Keep current coupon visually if transient network blip during live resize
      }
    }, 320);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breakdown.originalTotal]);

  const handleApplyPromo = useCallback(async () => {
    const trimmed = promoInput.trim();
    if (!trimmed) {
      triggerPromoError('Enter a promo code first.');
      promoInputRef.current?.focus();
      return;
    }

    const reqId = ++promoReqIdRef.current;
    setPromoStatus('loading');
    setPromoMessage('');

    try {
      const res = await verifyCouponApi({
        couponCode: trimmed,
        orderTotal: breakdown.originalTotal,
        email,
        phone,
        website_url: honeypot,
      });

      if (reqId !== promoReqIdRef.current) return;

      if (res.status === 'valid') {
        const rawAmt = Number(res.discountAmount ?? res.discount ?? 0);
        const safeAmt = Number.isFinite(rawAmt) ? Math.max(0, rawAmt) : 0;
        const resolvedCode = res.couponCode ?? res.code ?? trimmed;
        const resolvedLabel =
          res.label ?? res.discountLabel ?? `${formatMoney(safeAmt)} Off`;

        lastVerifiedTotalRef.current = breakdown.originalTotal;
        setAppliedCoupon({
          code: resolvedCode,
          discountAmount: safeAmt,
          label: resolvedLabel,
        });
        setPromoInput(resolvedCode);
        setPromoStatus('valid');
        setPromoMessage('');
        showToast({
          text: `Promo applied — saved ${formatMoney(safeAmt, true)}.`,
          tone: 'success',
        });
      } else {
        lastVerifiedTotalRef.current = null;
        setAppliedCoupon(null);
        triggerPromoError(
          res.message || 'That promo code is invalid or expired.'
        );
      }
    } catch (err) {
      if (reqId !== promoReqIdRef.current) return;
      triggerPromoError(
        err instanceof Error
          ? err.message
          : 'Could not verify promo code right now.'
      );
    }
  }, [
    breakdown.originalTotal,
    email,
    honeypot,
    phone,
    promoInput,
    showToast,
    triggerPromoError,
  ]);

  const handleClearPromo = useCallback(() => {
    const prevCoupon = appliedCoupon;
    const prevInput = promoInput;
    promoReqIdRef.current += 1;
    lastVerifiedTotalRef.current = null;
    setAppliedCoupon(null);
    setPromoInput('');
    setPromoStatus('idle');
    setPromoMessage('');

    if (prevCoupon) {
      showToast({
        text: `Removed promo ${prevCoupon.code}`,
        tone: 'info',
        undoLabel: 'Undo',
        onUndo: () => {
          lastVerifiedTotalRef.current = breakdown.originalTotal;
          setAppliedCoupon(prevCoupon);
          setPromoInput(prevInput);
          setPromoStatus('valid');
          setPromoMessage('');
        },
      });
    }
  }, [appliedCoupon, breakdown.originalTotal, promoInput, showToast]);

  const handleToggleAddon = useCallback(
    (addonLabel: string, shortName: string) => {
      setSelectedAddons((prev) => {
        const idx = prev.indexOf(addonLabel);
        if (idx >= 0) {
          const next = prev.filter((l) => l !== addonLabel);
          showToast({
            text: `Removed ${shortName}`,
            tone: 'info',
            undoLabel: 'Undo',
            onUndo: () => {
              setSelectedAddons((curr) => {
                if (curr.includes(addonLabel)) return curr;
                const copy = [...curr];
                copy.splice(Math.min(idx, copy.length), 0, addonLabel);
                return copy;
              });
            },
          });
          return next;
        }
        return [...prev, addonLabel];
      });
    },
    [showToast]
  );

  const handleSelectFrequency = useCallback((id: string) => {
    setFrequencyId(id);
    setSquashKey((k) => k + 1);
  }, []);

  const handleResetAll = useCallback(() => {
    promoReqIdRef.current += 1;
    lastVerifiedTotalRef.current = null;
    onChangeServiceId(SERVICES[0].id);
    setSizeId(VEHICLE_SIZES[0].id);
    setFrequencyId(FREQUENCIES[0].id);
    setSelectedAddons([]);
    setPromoInput('');
    setPromoStatus('idle');
    setPromoMessage('');
    setAppliedCoupon(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setPreferredWindow(PREFERRED_WINDOWS[0]);
    setNotes('');
    setFormError('');
    setInvalidFields({});
    setSubmitStatus('idle');
    setConfirmedOrder(null);
    showToast({ text: 'Quote estimator reset to defaults.', tone: 'info' });
  }, [onChangeServiceId, showToast]);

  const handleSubmitQuote = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitStatus === 'submitting') return;

      const missing: Record<string, boolean> = {};
      if (!fullName.trim()) missing.fullName = true;
      if (!phone.trim() || phone.replace(/\D/g, '').length < 7)
        missing.phone = true;
      if (
        !email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        missing.email = true;
      }

      if (Object.keys(missing).length > 0) {
        setInvalidFields(missing);
        setFormError(
          'Please enter your full name, a valid phone number, and email address.'
        );
        setFormShakeKey((k) => k + 1);
        return;
      }

      setInvalidFields({});
      setFormError('');
      setSubmitStatus('submitting');

      const generatedId = generateOrderId();
      const couponToSend = appliedCoupon ? appliedCoupon.code : '';

      try {
        const res = await submitOrderApi({
          orderId: generatedId,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          serviceType: selectedService.name,
          serviceSize: selectedSize.label,
          frequency: selectedFrequency.label,
          addons: [...selectedAddons],
          basePrice: breakdown.servicePrice,
          originalTotal: breakdown.originalTotal,
          discountAmount: couponDiscount,
          estimatedTotal: finalTotal,
          preferredWindow,
          couponCode: couponToSend,
          notes: notes.trim(),
          website_url: honeypot,
        });

        if (res.status === 'ok') {
          setConfirmedOrder({
            orderId: res.orderId ?? generatedId,
            serviceType: selectedService.name,
            serviceSize: selectedSize.label,
            frequency: selectedFrequency.label,
            finalTotal,
            discountAmount: couponDiscount,
            preferredWindow,
            email: email.trim(),
          });
          setSubmitStatus('success');
          showToast({
            text: `Quote request ${res.orderId ?? generatedId} received.`,
            tone: 'success',
          });
        } else if (res.status === 'coupon_error') {
          // Keep ALL form data intact; clear/flag promo field with exact backend message
          lastVerifiedTotalRef.current = null;
          setAppliedCoupon(null);
          setSubmitStatus('idle');
          const msg =
            res.message ||
            'Your promo code could not be applied. Update or remove it to submit.';
          triggerPromoError(msg);
          setFormError(msg);
          promoInputRef.current?.focus();
          promoInputRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        } else {
          setSubmitStatus('idle');
          setFormError(
            res.message || 'We could not submit your quote. Please try again.'
          );
          setFormShakeKey((k) => k + 1);
        }
      } catch (err) {
        setSubmitStatus('idle');
        setFormError(
          err instanceof Error
            ? err.message
            : 'Network error while submitting. Please try again.'
        );
        setFormShakeKey((k) => k + 1);
      }
    },
    [
      address,
      appliedCoupon,
      breakdown.originalTotal,
      breakdown.servicePrice,
      couponDiscount,
      email,
      finalTotal,
      fullName,
      honeypot,
      notes,
      phone,
      preferredWindow,
      selectedAddons,
      selectedFrequency.label,
      selectedService.name,
      selectedSize.label,
      showToast,
      submitStatus,
      triggerPromoError,
    ]
  );

  const handleCopyRef = useCallback(async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.orderId);
      setCopiedRef(true);
      showToast({
        text: `Copied reference ${confirmedOrder.orderId}`,
        tone: 'success',
      });
      window.setTimeout(() => setCopiedRef(false), 2200);
    } catch {
      showToast({
        text: `Reference ID: ${confirmedOrder.orderId}`,
        tone: 'info',
      });
    }
  }, [confirmedOrder, showToast]);

  return (
    <section
      id="quote"
      aria-label="Smart Quote Estimator and Booking Form"
      className="w-full py-16 sm:py-20 lg:py-24 scroll-mt-16"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-[660px]">
            <p
              className="text-xs font-semibold tracking-[0.06em] uppercase mb-2.5"
              style={{ color: 'var(--primary)' }}
            >
              Book Online
            </p>
            <h2
              className="font-display font-bold text-[28px] sm:text-[38px] leading-[1.1] tracking-[-0.025em]"
              style={{ color: 'var(--ink)' }}
            >
              Estimate your service
            </h2>
            <p
              className="mt-2 text-sm sm:text-[15px]"
              style={{ color: 'var(--ink-muted)' }}
            >
              Pick your service and preferred drop-off window
            </p>
          </div>

          <HoldToResetButton onConfirm={handleResetAll} label="Hold to Clear" />
        </div>

        {/* Main 2-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Configurator + Contact Form */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* Step 1: Service Selection */}
            <div
              key={highlightPulse}
              className="rounded-2xl p-5 sm:p-7 shadow-hue"
              style={{ backgroundColor: 'var(--surface-card)' }}
            >
              <div className="flex items-baseline justify-between gap-2 mb-4">
                <h3
                  className="font-display font-semibold text-[18px]"
                  style={{ color: 'var(--ink)' }}
                >
                  1. Choose your service
                </h3>
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Base sedan rate shown
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {SERVICES.map((service) => {
                  const active = service.id === selectedServiceId;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => onChangeServiceId(service.id)}
                      aria-pressed={active}
                      className="btn-tactile text-left rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--deep)'
                          : 'var(--bg)',
                        color: active
                          ? 'var(--ink-on-deep)'
                          : 'var(--ink)',
                        boxShadow: active
                          ? '0 10px 24px -10px hsla(176, 22%, 12%, 0.28)'
                          : 'none',
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display font-semibold text-[15px] leading-snug">
                          {service.name}
                        </span>
                        <span
                          className="font-num font-bold text-[16px] shrink-0"
                          style={{
                            color: active ? '#FFFFFF' : 'var(--primary)',
                          }}
                        >
                          {formatMoney(service.price)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span
                          style={{
                            color: active
                              ? 'var(--ink-muted-on-deep)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          Est. {service.duration}
                        </span>
                        {active && (
                          <span
                            className="inline-flex items-center gap-1"
                            style={{ color: '#8FD4B6' }}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Selected
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Vehicle Size & Service Plan (Sliding Glide Tabs + Squash Toggle) */}
            <div
              className="rounded-2xl p-5 sm:p-7 shadow-hue space-y-6"
              style={{ backgroundColor: 'var(--surface-card)' }}
            >
              <div>
                <h3
                  className="font-display font-semibold text-[18px] mb-1"
                  style={{ color: 'var(--ink)' }}
                >
                  2. Vehicle size
                </h3>
                <p
                  className="text-xs sm:text-sm mb-3.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Covers oil volume, part size and lift time
                </p>

                {/* Sliding Tab Indicator Glide */}
                <div
                  role="radiogroup"
                  aria-label="Vehicle size"
                  className="relative grid grid-cols-1 sm:grid-cols-3 p-1 rounded-xl gap-1 sm:gap-0"
                  style={{ backgroundColor: 'var(--surface)' }}
                >
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-1 bottom-1 left-1 rounded-lg shadow-sm pointer-events-none"
                    style={{
                      width: 'calc((100% - 8px) / 3)',
                      backgroundColor: 'var(--surface-card)',
                      transform: `translateX(${sizeIndex * 100}%)`,
                      transition: 'transform 260ms var(--ease-spring)',
                    }}
                  />
                  {VEHICLE_SIZES.map((v) => {
                    const active = v.id === sizeId;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSizeId(v.id)}
                        className={`relative z-10 min-h-[48px] px-3 py-2 rounded-lg text-center flex sm:flex-col items-center justify-between sm:justify-center gap-0.5 btn-tactile ${
                          active ? 'bg-[var(--surface-card)] sm:bg-transparent shadow-sm sm:shadow-none' : 'bg-transparent'
                        }`}
                        style={{
                          color: active ? 'var(--ink)' : 'var(--ink-muted)',
                        }}
                      >
                        <span className="text-[13px] font-semibold leading-tight">
                          {v.label}
                        </span>
                        <span
                          className="font-num text-xs font-medium"
                          style={{
                            color: active
                              ? 'var(--primary)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          +{formatMoney(v.surcharge)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3
                  className="font-display font-semibold text-[18px] mb-1"
                  style={{ color: 'var(--ink)' }}
                >
                  3. Service plan frequency
                </h3>
                <p
                  className="text-xs sm:text-sm mb-3.5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Plan discounts apply to your service and vehicle base
                </p>

                {/* Frequency Plan Squash Toggle */}
                <div
                  role="radiogroup"
                  aria-label="Service plan frequency"
                  className="relative grid grid-cols-1 sm:grid-cols-3 p-1 rounded-xl gap-1 sm:gap-0"
                  style={{ backgroundColor: 'var(--surface)' }}
                >
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-1 bottom-1 left-1 rounded-lg shadow-sm pointer-events-none"
                    style={{
                      width: 'calc((100% - 8px) / 3)',
                      transform: `translateX(${freqIndex * 100}%)`,
                      transition: 'transform 260ms var(--ease-spring)',
                    }}
                  >
                    <div
                      key={squashKey}
                      className={`w-full h-full rounded-lg ${
                        squashKey > 0 ? 'animate-knob-squash' : ''
                      }`}
                      style={{ backgroundColor: 'var(--primary)' }}
                    />
                  </div>
                  {FREQUENCIES.map((f) => {
                    const active = f.id === frequencyId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectFrequency(f.id)}
                        className={`relative z-10 min-h-[48px] px-3 py-2 rounded-lg text-center flex sm:flex-col items-center justify-between sm:justify-center gap-0.5 btn-tactile ${
                          active ? 'bg-[var(--primary)] sm:bg-transparent' : 'bg-transparent'
                        }`}
                        style={{
                          color: active ? '#FFFFFF' : 'var(--ink-muted)',
                        }}
                      >
                        <span className="text-[13px] font-semibold leading-tight">
                          {f.label}
                        </span>
                        <span
                          className="font-num text-xs font-medium"
                          style={{
                            color: active
                              ? 'rgba(255,255,255,0.88)'
                              : 'var(--ink-muted)',
                          }}
                        >
                          {Math.round(f.discountPct * 100)}% off
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 4: Optional Add-Ons (SVG Checkboxes + Undo Toast) */}
            <div
              className="rounded-2xl p-5 sm:p-7 shadow-hue"
              style={{ backgroundColor: 'var(--surface-card)' }}
            >
              <div className="flex items-baseline justify-between gap-2 mb-4">
                <h3
                  className="font-display font-semibold text-[18px]"
                  style={{ color: 'var(--ink)' }}
                >
                  4. Optional add-ons
                </h3>
                <span
                  className="text-xs font-medium font-num"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {selectedAddons.length} selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.label);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() =>
                        handleToggleAddon(addon.label, addon.shortName)
                      }
                      className="btn-tactile text-left rounded-xl p-3.5 sm:p-4 flex items-start gap-3 transition-colors"
                      style={{
                        backgroundColor: checked
                          ? 'var(--primary-wash)'
                          : 'var(--bg)',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors"
                        style={{
                          backgroundColor: checked
                            ? 'var(--primary)'
                            : 'var(--surface-card)',
                          color: '#FFFFFF',
                          boxShadow: checked
                            ? 'none'
                            : 'inset 0 0 0 1.5px hsla(176, 18%, 22%, 0.25)',
                        }}
                      >
                        <AnimatedCheck checked={checked} size={13} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="flex items-baseline justify-between gap-2">
                          <span
                            className="font-semibold text-sm leading-snug"
                            style={{ color: 'var(--ink)' }}
                          >
                            {addon.shortName}
                          </span>
                          <span
                            className="font-num text-sm font-semibold shrink-0"
                            style={{ color: 'var(--primary)' }}
                          >
                            +{formatMoney(addon.price)}
                          </span>
                        </span>
                        <span
                          className="block text-xs mt-1 leading-snug"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          {addon.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 5: Contact & Preferred Window Form (or Confirmation Card) */}
            {submitStatus === 'success' && confirmedOrder ? (
              <div
                className="rounded-2xl p-6 sm:p-8 shadow-hue-lg animate-slide-right"
                style={{
                  backgroundColor: 'var(--deep)',
                  color: 'var(--ink-on-deep)',
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'rgba(143, 212, 182, 0.16)',
                      color: '#8FD4B6',
                    }}
                    aria-hidden="true"
                  >
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-xs font-semibold uppercase tracking-[0.06em]"
                      style={{ color: '#8FD4B6' }}
                    >
                      Appointment request received
                    </p>
                    <h3 className="font-display font-bold text-[24px] text-white mt-1">
                      We have your visit queued
                    </h3>
                    <p
                      className="mt-2 text-sm leading-relaxed"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      We will follow up at{' '}
                      <strong className="text-white font-medium">
                        {confirmedOrder.email}
                      </strong>{' '}
                      to confirm your drop-off for{' '}
                      <strong className="text-white font-medium">
                        {confirmedOrder.preferredWindow}
                      </strong>
                      . Pay at pickup — nothing charged online today.
                    </p>
                  </div>
                </div>

                <div
                  className="mt-6 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ backgroundColor: 'var(--deep-elevated)' }}
                >
                  <div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Your quote reference ID
                    </div>
                    <div className="font-num font-bold text-[24px] text-white tracking-wider mt-0.5">
                      {confirmedOrder.orderId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="btn-tactile min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: copiedRef
                        ? '#2B5B4B'
                        : 'var(--accent)',
                      color: '#FFFFFF',
                    }}
                  >
                    {copiedRef ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                    <TextSwap
                      active={copiedRef}
                      idleText="Copy Ref"
                      activeText="Copied"
                    />
                  </button>
                </div>

                <div
                  className="mt-5 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm"
                  style={{ borderTop: '1px solid var(--divider-on-deep)' }}
                >
                  <div>
                    <div
                      className="text-xs"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Service &amp; Size
                    </div>
                    <div className="text-white font-medium mt-0.5">
                      {confirmedOrder.serviceType}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      {confirmedOrder.serviceSize} · {confirmedOrder.frequency}
                    </div>
                  </div>
                  <div>
                    <div
                      className="text-xs"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Promo Savings
                    </div>
                    <div className="font-num text-white font-medium mt-0.5">
                      {confirmedOrder.discountAmount > 0
                        ? `-${formatMoney(confirmedOrder.discountAmount, true)}`
                        : '$0'}
                    </div>
                  </div>
                  <div>
                    <div
                      className="text-xs"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Estimated Total
                    </div>
                    <div className="font-num text-white font-bold text-[18px] mt-0.5">
                      {formatMoney(confirmedOrder.finalTotal, confirmedOrder.discountAmount > 0)}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="btn-tactile rounded-lg px-4 py-2.5 text-sm font-medium whitespace-nowrap"
                    style={{
                      backgroundColor: 'rgba(245,247,246,0.1)',
                      color: '#FFFFFF',
                    }}
                  >
                    Book Another Service
                  </button>
                </div>
              </div>
            ) : (
              <form
                id="quote-booking-form"
                onSubmit={handleSubmitQuote}
                noValidate
                className="rounded-2xl p-5 sm:p-7 shadow-hue"
                style={{ backgroundColor: 'var(--surface-card)' }}
              >
                {/* Hidden honeypot input */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-9999px',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                  }}
                >
                  <label htmlFor="quote-website-url">Website URL</label>
                  <input
                    id="quote-website-url"
                    type="text"
                    name="website_url"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <h3
                  className="font-display font-semibold text-[18px] mb-1"
                  style={{ color: 'var(--ink)' }}
                >
                  5. Reserve your preferred window
                </h3>
                <p
                  className="text-xs sm:text-sm mb-5"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Pick your service and preferred drop-off window — we will confirm by phone or email
                </p>

                <div
                  key={formShakeKey}
                  className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
                    formShakeKey > 0 && formError ? 'animate-shake' : ''
                  }`}
                >
                  <div>
                    <label
                      htmlFor="q-name"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Full Name *
                    </label>
                    <input
                      id="q-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (invalidFields.fullName) {
                          setInvalidFields((p) => ({ ...p, fullName: false }));
                        }
                      }}
                      placeholder="Your full name"
                      className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition-shadow"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: invalidFields.fullName
                          ? 'inset 0 0 0 1.5px var(--accent)'
                          : 'inset 0 0 0 1px var(--divider)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="q-phone"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Phone Number *
                    </label>
                    <input
                      id="q-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (invalidFields.phone) {
                          setInvalidFields((p) => ({ ...p, phone: false }));
                        }
                      }}
                      placeholder="(512) 555-0198"
                      className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition-shadow"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: invalidFields.phone
                          ? 'inset 0 0 0 1.5px var(--accent)'
                          : 'inset 0 0 0 1px var(--divider)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="q-email"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Email Address *
                    </label>
                    <input
                      id="q-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (invalidFields.email) {
                          setInvalidFields((p) => ({ ...p, email: false }));
                        }
                      }}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition-shadow"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: invalidFields.email
                          ? 'inset 0 0 0 1.5px var(--accent)'
                          : 'inset 0 0 0 1px var(--divider)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="q-window"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Preferred Window
                    </label>
                    <select
                      id="q-window"
                      value={preferredWindow}
                      onChange={(e) => setPreferredWindow(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: 'inset 0 0 0 1px var(--divider)',
                      }}
                    >
                      {PREFERRED_WINDOWS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="q-address"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Neighborhood / ZIP (Optional)
                    </label>
                    <input
                      id="q-address"
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Optional ZIP or area"
                      className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: 'inset 0 0 0 1px var(--divider)',
                      }}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="q-notes"
                      className="block text-xs font-semibold mb-1.5"
                      style={{ color: 'var(--ink)' }}
                    >
                      Vehicle Year / Make / Model &amp; Notes (Optional)
                    </label>
                    <textarea
                      id="q-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g., 2021 Honda CR-V — front brakes squeaking at low speed"
                      className="w-full rounded-xl px-3.5 py-2.5 text-base sm:text-sm resize-y"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--ink)',
                        boxShadow: 'inset 0 0 0 1px var(--divider)',
                      }}
                    />
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl px-3.5 py-3 text-sm font-medium flex items-start gap-2.5"
                    style={{
                      backgroundColor: 'var(--accent-wash)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <AlertCircle
                      className="w-4.5 h-4.5 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 lg:hidden">
                  <div className="text-xs flex items-center gap-2" style={{ color: 'var(--ink-muted)' }}>
                    <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} aria-hidden="true" />
                    <span>Pay at pickup — nothing charged online today</span>
                  </div>
                  <MagneticButton
                    type="submit"
                    disabled={submitStatus === 'submitting'}
                    className="relative overflow-hidden min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0 shadow-hue"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#FFFFFF',
                    }}
                  >
                    {submitStatus === 'submitting' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-1/3 bg-white/25 progress-sweep"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {submitStatus === 'submitting'
                        ? 'Sending Request…'
                        : `Request Appointment · ${formatMoney(finalTotal, couponDiscount > 0)}`}
                    </span>
                  </MagneticButton>
                </div>
              </form>
            )}
          </div>

          {/* RIGHT COLUMN: Sticky Live Summary + Promo Code */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
            <div
              className="rounded-2xl p-5 sm:p-6 shadow-hue-lg"
              style={{
                backgroundColor: 'var(--deep)',
                color: 'var(--ink-on-deep)',
              }}
            >
              <div className="flex items-center justify-between gap-2 pb-4" style={{ borderBottom: '1px solid var(--divider-on-deep)' }}>
                <div>
                  <div
                    className="text-xs font-medium"
                    style={{ color: 'var(--primary-soft)' }}
                  >
                    Your Service Summary
                  </div>
                  <div className="font-display font-bold text-[19px] text-white mt-0.5">
                    {selectedService.shortName}
                  </div>
                </div>
                <div
                  className="text-xs font-medium text-right"
                  style={{ color: 'var(--ink-muted-on-deep)' }}
                >
                  {selectedService.duration}
                </div>
              </div>

              {/* Itemized Breakdown (Locked Math Order) */}
              <dl className="py-4 space-y-2.5 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt style={{ color: 'var(--ink-muted-on-deep)' }}>
                    Service base
                  </dt>
                  <dd className="font-num font-medium text-white">
                    {formatMoney(breakdown.servicePrice)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3">
                  <dt
                    className="truncate"
                    style={{ color: 'var(--ink-muted-on-deep)' }}
                  >
                    {selectedSize.shortLabel}
                  </dt>
                  <dd className="font-num font-medium text-white shrink-0">
                    +{formatMoney(breakdown.sizeSurcharge)}
                  </dd>
                </div>

                <div
                  className="flex items-baseline justify-between gap-3 pt-2"
                  style={{ borderTop: '1px dashed var(--divider-on-deep)' }}
                >
                  <dt style={{ color: 'var(--ink-muted-on-deep)' }}>
                    Vehicle base subtotal
                  </dt>
                  <dd className="font-num font-medium text-white">
                    {formatMoney(breakdown.baseTotal)}
                  </dd>
                </div>

                {breakdown.frequencyDiscount > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt style={{ color: '#8FD4B6' }}>
                      {selectedFrequency.shortLabel} (
                      {Math.round(selectedFrequency.discountPct * 100)}% off)
                    </dt>
                    <dd
                      className="font-num font-semibold"
                      style={{ color: '#8FD4B6' }}
                    >
                      -{formatMoney(breakdown.frequencyDiscount)}
                    </dd>
                  </div>
                )}

                {selectedAddons.length > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt style={{ color: 'var(--ink-muted-on-deep)' }}>
                      Add-ons ({selectedAddons.length})
                    </dt>
                    <dd className="font-num font-medium text-white">
                      +{formatMoney(breakdown.addonsTotal)}
                    </dd>
                  </div>
                )}

                {appliedCoupon && couponDiscount > 0 && (
                  <div
                    className="flex items-center justify-between gap-2 pt-2"
                    style={{ borderTop: '1px dashed var(--divider-on-deep)' }}
                  >
                    <dt
                      className="inline-flex items-center gap-1.5 font-medium"
                      style={{ color: '#8FD4B6' }}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Promo {appliedCoupon.code}</span>
                    </dt>
                    <dd
                      className="font-num font-semibold"
                      style={{ color: '#8FD4B6' }}
                    >
                      -{formatMoney(couponDiscount, true)}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Promo Code Live Deduction Row (stacked flex-col sm:flex-row on mobile) */}
              <div
                className="py-4"
                style={{
                  borderTop: '1px solid var(--divider-on-deep)',
                  borderBottom: '1px solid var(--divider-on-deep)',
                }}
              >
                <label
                  htmlFor="promo-code-input"
                  className="flex items-center gap-1.5 text-xs font-medium mb-2"
                  style={{ color: 'var(--ink-muted-on-deep)' }}
                >
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Promo Code (optional)</span>
                </label>

                <div
                  key={promoShakeKey}
                  className={`flex flex-col sm:flex-row gap-2 ${
                    promoShakeKey > 0 && promoStatus === 'error'
                      ? 'animate-shake'
                      : ''
                  }`}
                >
                  <input
                    ref={promoInputRef}
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    disabled={promoStatus === 'loading'}
                    onChange={(e) => {
                      setPromoInput(e.target.value.toUpperCase());
                      if (promoStatus === 'error') {
                        setPromoStatus('idle');
                        setPromoMessage('');
                      }
                      if (appliedCoupon) {
                        lastVerifiedTotalRef.current = null;
                        setAppliedCoupon(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyPromo();
                      }
                    }}
                    placeholder="Enter code from email"
                    className="promo-input-dark flex-1 min-w-0 min-h-[44px] rounded-lg px-3 py-2 text-base sm:text-sm font-num uppercase tracking-wide placeholder:text-white/55"
                    style={{
                      backgroundColor: 'var(--deep-elevated)',
                      color: '#FFFFFF',
                      boxShadow:
                        promoStatus === 'error'
                          ? 'inset 0 0 0 1.5px #FF9E75'
                          : promoStatus === 'valid'
                            ? 'inset 0 0 0 1.5px #8FD4B6'
                            : 'inset 0 0 0 1px var(--divider-on-deep)',
                    }}
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleClearPromo}
                      className="btn-tactile min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: 'rgba(143, 212, 182, 0.16)',
                        color: '#8FD4B6',
                      }}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={promoStatus === 'loading'}
                      className="relative overflow-hidden btn-tactile min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor:
                          promoStatus === 'valid'
                            ? '#2B5B4B'
                            : 'var(--primary)',
                        color: '#FFFFFF',
                      }}
                    >
                      {promoStatus === 'loading' && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1/2 bg-white/25 progress-sweep"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {promoStatus === 'valid' && (
                          <AnimatedCheck checked size={14} />
                        )}
                        <TextSwap
                          active={promoStatus === 'valid'}
                          idleText={
                            promoStatus === 'loading' ? 'Checking…' : 'Apply'
                          }
                          activeText="Applied"
                        />
                      </span>
                    </button>
                  )}
                </div>

                {/* Live Savings Pill with words + checkmark icon */}
                {appliedCoupon && couponDiscount > 0 && (
                  <div
                    role="status"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold animate-toast-in"
                    style={{
                      backgroundColor: 'rgba(143, 212, 182, 0.16)',
                      color: '#8FD4B6',
                    }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Saved {formatMoney(couponDiscount, true)} ·{' '}
                      {appliedCoupon.label}
                    </span>
                  </div>
                )}

                {/* Error message in words + icon */}
                {promoStatus === 'error' && promoMessage && (
                  <div
                    role="alert"
                    className="mt-2.5 flex items-start gap-2 text-xs font-medium"
                    style={{ color: '#FFB08E' }}
                  >
                    <AlertCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{promoMessage}</span>
                  </div>
                )}
              </div>

              {/* Final Estimated Total */}
              <div className="pt-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: 'var(--ink-muted-on-deep)' }}
                    >
                      Estimated total
                    </div>
                    {appliedCoupon && couponDiscount > 0 && (
                      <div
                        className="font-num text-sm line-through mt-0.5"
                        style={{ color: 'var(--ink-muted-on-deep)' }}
                      >
                        {formatMoney(breakdown.originalTotal)}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <RollingNumber
                      value={finalTotal}
                      decimals={couponDiscount > 0 ? 2 : 0}
                      className="font-bold text-[36px] leading-none text-white"
                    />
                  </div>
                </div>

                {/* Desktop Submit Trigger linked to booking form */}
                {submitStatus !== 'success' && (
                  <div className="hidden lg:block mt-5">
                    <MagneticButton
                      type="submit"
                      form="quote-booking-form"
                      disabled={submitStatus === 'submitting'}
                      className="relative overflow-hidden w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[15px] font-semibold whitespace-nowrap shadow-hue-lg"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: '#FFFFFF',
                      }}
                      onMouseEnter={(e) => {
                        if (submitStatus !== 'submitting') {
                          e.currentTarget.style.backgroundColor =
                            'var(--accent-hover)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--accent)';
                      }}
                    >
                      {submitStatus === 'submitting' && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1/3 bg-white/25 progress-sweep"
                        />
                      )}
                      <span className="relative z-10">
                        {submitStatus === 'submitting'
                          ? 'Sending Request…'
                          : `Request Appointment · ${formatMoney(finalTotal, couponDiscount > 0)}`}
                      </span>
                    </MagneticButton>
                  </div>
                )}

                <div
                  className="mt-4 flex items-center gap-2 text-xs font-medium"
                  style={{ color: 'var(--ink-muted-on-deep)' }}
                >
                  <ShieldCheck
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--primary-soft)' }}
                    aria-hidden="true"
                  />
                  <span>Pay at pickup — nothing charged online today</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
});
