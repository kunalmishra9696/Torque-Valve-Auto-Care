import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../lib/motion';

interface HeaderProps {
  route: 'home' | 'offer';
  onNavigateHome: (sectionId?: string) => void;
}

export const Header = React.memo(function Header({
  route,
  onNavigateHome,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 24);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  return (
    <>
      <div
        className="scroll-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
      />
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled ? 'h-14 shadow-hue' : 'h-16'
        }`}
        style={{
          backgroundColor: scrolled
            ? 'rgba(245, 247, 246, 0.94)'
            : 'rgba(245, 247, 246, 0.88)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: scrolled
            ? '1px solid var(--divider)'
            : '1px solid transparent',
        }}
      >
        <div className="w-full max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="max-w-[190px] sm:max-w-none truncate shrink-0"
            aria-label="Torque & Valve Auto Care home"
          >
            <BrandLogo />
          </a>

          <button
            type="button"
            onClick={() => onNavigateHome('quote')}
            className="btn-tactile rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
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
            Get Quote
          </button>
        </div>
      </header>
    </>
  );
});
