import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Check, Undo2, AlertCircle, Info, X, Wrench } from 'lucide-react';
import { BUSINESS } from '../config/business';

/* -------------------------------------------------------
 * Brand SVG Wordmark (minimal geometric valve/gear mark)
 * ------------------------------------------------------- */
export const BrandLogo = React.memo(function BrandLogo({
  light = false,
  className = '',
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill={light ? 'rgba(245,247,246,0.1)' : 'var(--deep)'}
        />
        <circle
          cx="16"
          cy="16"
          r="7.75"
          stroke="#F5F7F6"
          strokeWidth="2.1"
        />
        <path
          d="M16 4.75V8M16 24V27.25M4.75 16H8M24 16H27.25M8.2 8.2L10.5 10.5M21.5 21.5L23.8 23.8M23.8 8.2L21.5 10.5M10.5 21.5L8.2 23.8"
          stroke="#F5F7F6"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="16" cy="16" r="2.8" fill="var(--accent)" />
      </svg>
      <span
        className="font-display font-bold tracking-[-0.025em] text-[15px] sm:text-[16px] whitespace-nowrap truncate"
        style={{ color: light ? 'var(--ink-on-deep)' : 'var(--ink)' }}
      >
        {BUSINESS.shortMark}
      </span>
    </span>
  );
});

/* -------------------------------------------------------
 * Shared single IntersectionObserver for reveal-item nodes
 * ------------------------------------------------------- */
let sharedObserver: IntersectionObserver | null = null;
const observerCallbacks = new Map<Element, () => void>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cb = observerCallbacks.get(entry.target);
            if (cb) {
              cb();
              observerCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );
  }
  return sharedObserver;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setVisible(true);
      return;
    }

    observerCallbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      observerCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------
 * Rolling Number Counter (rAF ~280ms ease-out + pop scale)
 * ------------------------------------------------------- */
export const RollingNumber = React.memo(function RollingNumber({
  value,
  decimals = 0,
  prefix = '$',
  className = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const [popKey, setPopKey] = useState(0);
  const fromRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = fromRef.current;
    if (Math.abs(startVal - value) < 0.005) {
      setDisplay(value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    setPopKey((k) => k + 1);
    const duration = 280;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startVal + (value - startVal) * eased;
      setDisplay(next);
      fromRef.current = next;
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        fromRef.current = value;
        setDisplay(value);
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.abs(display - Math.round(display)) > 0.005 && decimals === -1
        ? display.toFixed(2)
        : Math.round(display).toString();

  return (
    <span key={popKey} className={`inline-block font-num animate-num-pop ${className}`}>
      {prefix}
      {formatted}
    </span>
  );
});

/* -------------------------------------------------------
 * Signature Flourish D: Magnetic Button (max 5px, fine hover only)
 * ------------------------------------------------------- */
interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

export function MagneticButton({
  children,
  className = '',
  strength = 5,
  onMouseMove,
  onMouseLeave,
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    canHoverRef.current =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (canHoverRef.current && ref.current && !props.disabled) {
      const rect = ref.current.getBoundingClientRect();
      const x = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * strength;
      const y = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * strength;
      const clampedX = Math.max(-5, Math.min(5, x));
      const clampedY = Math.max(-5, Math.min(5, y));
      ref.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)';
    }
    onMouseLeave?.(e);
  };

  return (
    <button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`btn-tactile ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------
 * Signature Flourish M: Vertical Kinetic Text Swap
 * ------------------------------------------------------- */
export function TextSwap({
  active,
  idleText,
  activeText,
}: {
  active: boolean;
  idleText: string;
  activeText: string;
}) {
  return (
    <span className="text-swap-wrap">
      <span
        className="text-swap-item"
        style={{
          transform: active ? 'translateY(-110%)' : 'translateY(0%)',
          opacity: active ? 0 : 1,
        }}
        aria-hidden={active}
      >
        {idleText}
      </span>
      <span
        className="text-swap-item"
        style={{
          transform: active ? 'translateY(0%)' : 'translateY(110%)',
          opacity: active ? 1 : 0,
        }}
        aria-hidden={!active}
      >
        {activeText}
      </span>
    </span>
  );
}

/* -------------------------------------------------------
 * Animated Check SVG (stroke-dashoffset draw)
 * ------------------------------------------------------- */
export function AnimatedCheck({
  checked,
  size = 14,
  strokeWidth = 2.6,
  className = '',
}: {
  checked: boolean;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={`check-draw ${checked ? 'is-checked' : ''} ${className}`}
    >
      <path
        d="M3.5 9.5L7.2 13.2L14.5 5.2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------
 * SmartImage: organic shimmer skeleton + smooth fade-in + fallback
 * ------------------------------------------------------- */
export const SmartImage = React.memo(function SmartImage({
  src,
  alt,
  width,
  height,
  className = '',
  wrapperClassName = '',
  eager = false,
  fetchPriority,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div className={`relative overflow-hidden ${wrapperClassName}`}>
      {!loaded && !errored && (
        <div
          className="absolute inset-0 img-shimmer"
          aria-hidden="true"
        />
      )}
      {errored ? (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center"
          style={{
            background:
              'linear-gradient(135deg, var(--deep) 0%, var(--primary) 100%)',
            color: 'var(--ink-on-deep)',
          }}
          role="img"
          aria-label={alt}
        >
          <Wrench className="w-7 h-7 opacity-80" aria-hidden="true" />
          <span className="text-xs font-medium opacity-85">{BUSINESS.name}</span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={fetchPriority}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`transition-opacity duration-500 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
});

/* -------------------------------------------------------
 * Signature Flourish L: Hold-to-Confirm Reset Button (700ms)
 * ------------------------------------------------------- */
export function HoldToResetButton({
  onConfirm,
  label = 'Hold to Reset Quote',
  disabled = false,
  className = '',
}: {
  onConfirm: () => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const DURATION = 700;

  const stopHold = useCallback((resetVisual = true) => {
    setHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startRef.current = null;
    if (resetVisual) {
      setProgress(0);
    }
  }, []);

  const beginHold = useCallback(() => {
    if (disabled) return;
    completedRef.current = false;
    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      if (startRef.current === null) return;
      const elapsed = now - startRef.current;
      const next = Math.min(1, elapsed / DURATION);
      setProgress(next);
      if (next >= 1) {
        completedRef.current = true;
        stopHold(true);
        onConfirm();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [disabled, onConfirm, stopHold]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        beginHold();
      }}
      onPointerUp={() => stopHold(true)}
      onPointerLeave={() => stopHold(true)}
      onPointerCancel={() => stopHold(true)}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          beginHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          stopHold(true);
        }
      }}
      aria-label={`${label}. Press and hold for under a second to reset all selections.`}
      className={`relative overflow-hidden select-none rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 btn-tactile disabled:opacity-45 ${className}`}
      style={{
        backgroundColor: 'var(--surface-card)',
        color: 'var(--ink-muted)',
        boxShadow: 'inset 0 0 0 1px hsla(176, 18%, 22%, 0.16)',
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left pointer-events-none"
        style={{
          backgroundColor: 'var(--accent-wash)',
          transform: `scaleX(${progress})`,
          transition: holding ? 'none' : 'transform 220ms var(--ease-out-smooth)',
        }}
      />
      <span
        className="relative z-10 inline-flex items-center gap-1.5"
        style={{ color: holding ? 'var(--accent-ink)' : 'var(--ink-muted)' }}
      >
        {holding ? 'Keep holding…' : label}
      </span>
    </button>
  );
}

/* -------------------------------------------------------
 * Animated Spring Toast + Undo System (Core Physics #10)
 * ------------------------------------------------------- */
export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'info' | 'success' | 'error';
  onUndo?: () => void;
  undoLabel?: string;
}

interface ToastContextValue {
  showToast: (opts: Omit<ToastMessage, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timerMap = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    const t = timerMap.current.get(id);
    if (t) {
      window.clearTimeout(t);
      timerMap.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (opts: Omit<ToastMessage, 'id'>) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, ...opts }]);
      const duration = opts.onUndo ? 5200 : 3200;
      const timer = window.setTimeout(() => dismiss(id), duration);
      timerMap.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(() => {
    return () => {
      timerMap.current.forEach((t) => window.clearTimeout(t));
      timerMap.current.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-20 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-50 flex flex-col gap-2 pointer-events-none max-w-[400px]"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-hue-lg"
            style={{
              backgroundColor: 'var(--deep)',
              color: 'var(--ink-on-deep)',
            }}
          >
            <span className="shrink-0" aria-hidden="true">
              {toast.tone === 'success' ? (
                <Check className="w-4 h-4" style={{ color: '#8FD4B6' }} />
              ) : toast.tone === 'error' ? (
                <AlertCircle className="w-4 h-4" style={{ color: '#FF9E75' }} />
              ) : (
                <Info className="w-4 h-4" style={{ color: 'var(--primary-soft)' }} />
              )}
            </span>
            <span className="flex-1 min-w-0 leading-snug">{toast.text}</span>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismiss(toast.id);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 btn-tactile"
                style={{
                  backgroundColor: 'rgba(245, 247, 246, 0.14)',
                  color: '#F5F7F6',
                }}
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                {toast.undoLabel ?? 'Undo'}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded opacity-70 hover:opacity-100 transition-opacity shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
