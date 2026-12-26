import React, { useCallback, useState } from 'react';
import { AlertCircle, MailCheck } from 'lucide-react';
import { claimCouponApi } from '../config/business';
import {
  AnimatedCheck,
  MagneticButton,
  useToast,
} from '../lib/motion';

interface OfferClaimFormProps {
  campaignSource: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export const OfferClaimForm = React.memo(function OfferClaimForm({
  campaignSource,
  compact = false,
}: OfferClaimFormProps) {
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  // Must start UNCHECKED
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'ok'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [confirmation, setConfirmation] = useState<{
    emailedTo: string;
    expiresOn?: string;
    message?: string;
  } | null>(null);

  const idPrefix = compact ? 'strip-offer' : 'page-offer';

  const handleDobChange = useCallback((raw: string) => {
    // Softly guide MM-DD format while keeping editing forgiving
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setDob(`${digits.slice(0, 2)}-${digits.slice(2)}`);
    } else {
      setDob(digits);
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (status === 'submitting') return;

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
      if (dob.trim() && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(dob.trim())) {
        missing.dob = true;
      }

      if (Object.keys(missing).length > 0) {
        setInvalidFields(missing);
        setErrorMsg(
          missing.dob
            ? 'Enter birthday as MM-DD (for example, 08-24) or leave it blank.'
            : 'Please enter your full name, a valid phone number, and email address.'
        );
        setShakeKey((k) => k + 1);
        return;
      }

      setInvalidFields({});
      setErrorMsg('');
      setStatus('submitting');

      try {
        const res = await claimCouponApi({
          campaignSource,
          fullName,
          phone,
          email,
          dob,
          marketingConsent,
          website_url: honeypot,
        });

        if (res.status === 'ok') {
          setConfirmation({
            emailedTo: res.emailedTo || email.trim(),
            expiresOn: res.expiresOn,
            message: res.message,
          });
          setStatus('ok');
          showToast({
            text: 'Offer request received — check your email inbox.',
            tone: 'success',
          });
        } else {
          setStatus('idle');
          setErrorMsg(
            res.message || 'We could not send your offer right now. Please try again.'
          );
          setShakeKey((k) => k + 1);
        }
      } catch (err) {
        setStatus('idle');
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Network error while claiming offer. Please try again.'
        );
        setShakeKey((k) => k + 1);
      }
    },
    [campaignSource, dob, email, fullName, honeypot, marketingConsent, phone, showToast, status]
  );

  if (status === 'ok' && confirmation) {
    return (
      <div
        role="status"
        className="rounded-2xl p-6 animate-slide-right"
        style={{
          backgroundColor: 'var(--surface-card)',
          boxShadow: 'var(--shadow-hue)',
        }}
      >
        <div className="flex items-start gap-3.5">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--primary-wash)',
              color: 'var(--primary)',
            }}
            aria-hidden="true"
          >
            <MailCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3
              className="font-display font-bold text-[19px]"
              style={{ color: 'var(--ink)' }}
            >
              Check your inbox
            </h3>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: 'var(--ink-muted)' }}
            >
              Your private $25 off welcome offer has been sent to{' '}
              <strong style={{ color: 'var(--ink)' }}>
                {confirmation.emailedTo}
              </strong>
              .
              {confirmation.expiresOn ? (
                <>
                  {' '}
                  Valid through{' '}
                  <strong className="font-num" style={{ color: 'var(--ink)' }}>
                    {confirmation.expiresOn}
                  </strong>
                  .
                </>
              ) : null}{' '}
              Paste the code from that email into the Quote Estimator when you are ready.
            </p>
            {confirmation.message && (
              <p
                className="mt-2 text-xs font-medium"
                style={{ color: 'var(--primary)' }}
              >
                {confirmation.message}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      key={shakeKey}
      className={shakeKey > 0 && errorMsg ? 'animate-shake' : ''}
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
        <label htmlFor={`${idPrefix}-website`}>Website URL</label>
        <input
          id={`${idPrefix}-website`}
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div
        className={`grid gap-3.5 ${
          compact ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        <div>
          <label
            htmlFor={`${idPrefix}-name`}
            className="block text-xs font-semibold mb-1.5"
            style={{ color: 'var(--ink)' }}
          >
            Full Name *
          </label>
          <input
            id={`${idPrefix}-name`}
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
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm"
            style={{
              backgroundColor: 'var(--surface-card)',
              color: 'var(--ink)',
              boxShadow: invalidFields.fullName
                ? 'inset 0 0 0 1.5px var(--accent)'
                : 'inset 0 0 0 1px var(--divider)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-phone`}
            className="block text-xs font-semibold mb-1.5"
            style={{ color: 'var(--ink)' }}
          >
            Phone *
          </label>
          <input
            id={`${idPrefix}-phone`}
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
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm"
            style={{
              backgroundColor: 'var(--surface-card)',
              color: 'var(--ink)',
              boxShadow: invalidFields.phone
                ? 'inset 0 0 0 1.5px var(--accent)'
                : 'inset 0 0 0 1px var(--divider)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-xs font-semibold mb-1.5"
            style={{ color: 'var(--ink)' }}
          >
            Email *
          </label>
          <input
            id={`${idPrefix}-email`}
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
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm"
            style={{
              backgroundColor: 'var(--surface-card)',
              color: 'var(--ink)',
              boxShadow: invalidFields.email
                ? 'inset 0 0 0 1.5px var(--accent)'
                : 'inset 0 0 0 1px var(--divider)',
            }}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-dob`}
            className="block text-xs font-semibold mb-1.5"
            style={{ color: 'var(--ink)' }}
          >
            Birthday MM-DD{' '}
            <span className="font-normal" style={{ color: 'var(--ink-muted)' }}>
              (optional perk)
            </span>
          </label>
          <input
            id={`${idPrefix}-dob`}
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={dob}
            onChange={(e) => {
              handleDobChange(e.target.value);
              if (invalidFields.dob) {
                setInvalidFields((p) => ({ ...p, dob: false }));
              }
            }}
            placeholder="MM-DD"
            className="w-full min-h-[44px] rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-num"
            style={{
              backgroundColor: 'var(--surface-card)',
              color: 'var(--ink)',
              boxShadow: invalidFields.dob
                ? 'inset 0 0 0 1.5px var(--accent)'
                : 'inset 0 0 0 1px var(--divider)',
            }}
          />
        </div>
      </div>

      {/* UNCHECKED marketing consent checkbox with exact required copy */}
      <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <label
          htmlFor={`${idPrefix}-consent`}
          className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-snug max-w-[680px] select-none cursor-pointer"
          style={{ color: 'var(--ink-muted)' }}
        >
          <input
            id={`${idPrefix}-consent`}
            type="checkbox"
            checked={marketingConsent}
            onChange={(e) => setMarketingConsent(e.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className="mt-0.5 w-4.5 h-4.5 rounded flex items-center justify-center shrink-0 transition-colors"
            style={{
              backgroundColor: marketingConsent
                ? 'var(--primary)'
                : 'var(--surface-card)',
              color: '#FFFFFF',
              boxShadow: marketingConsent
                ? 'none'
                : 'inset 0 0 0 1.5px hsla(176, 18%, 22%, 0.3)',
            }}
          >
            <AnimatedCheck checked={marketingConsent} size={12} />
          </span>
          <span>
            Send me occasional care tips, offer reminders, birthday &amp; seasonal emails
            (unsubscribe anytime).
          </span>
        </label>

        <MagneticButton
          type="submit"
          disabled={status === 'submitting'}
          className="relative overflow-hidden min-h-[46px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 shadow-hue"
          style={{
            backgroundColor: 'var(--accent)',
            color: '#FFFFFF',
          }}
          onMouseEnter={(e) => {
            if (status !== 'submitting') {
              e.currentTarget.style.backgroundColor = 'var(--accent-hover)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--accent)';
          }}
        >
          {status === 'submitting' && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/3 bg-white/25 progress-sweep"
            />
          )}
          <span className="relative z-10">
            {status === 'submitting' ? 'Sending Offer…' : 'Email My $25 Offer'}
          </span>
        </MagneticButton>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 text-xs sm:text-sm font-medium rounded-xl px-3.5 py-2.5"
          style={{
            backgroundColor: 'var(--accent-wash)',
            color: 'var(--accent-ink)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}
    </form>
  );
});
