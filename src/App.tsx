import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { SERVICES } from './config/business';
import { Header } from './components/Header';
import { HeroAndStrip } from './components/HeroAndStrip';
import { EditorialSections } from './components/EditorialSections';
import { QuoteEstimator } from './components/QuoteEstimator';
import { Footer } from './components/Footer';
import { FaqBot } from './components/FaqBot';
import { ToastProvider } from './lib/motion';

const OfferPage = lazy(() => import('./components/OfferPage'));

function getInitialRoute(): 'home' | 'offer' {
  if (typeof window === 'undefined') return 'home';
  return window.location.pathname.replace(/\/+$/, '') === '/offer'
    ? 'offer'
    : 'home';
}

export default function App() {
  const [route, setRoute] = useState<'home' | 'offer'>(getInitialRoute);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    SERVICES[0].id
  );
  const [highlightPulse, setHighlightPulse] = useState(0);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (route !== 'home') {
        window.history.pushState({}, '', sectionId ? `/#${sectionId}` : '/');
        setRoute('home');
        window.setTimeout(() => scrollToSection(sectionId), 90);
      } else {
        scrollToSection(sectionId);
      }
    },
    [route, scrollToSection]
  );

  const handleOpenOffer = useCallback(() => {
    if (route !== 'offer') {
      window.history.pushState({}, '', '/offer');
      setRoute('offer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route]);

  const handleSelectServiceAndJump = useCallback(
    (serviceId: string) => {
      setSelectedServiceId(serviceId);
      setHighlightPulse((p) => p + 1);
      handleNavigateHome('quote');
    },
    [handleNavigateHome]
  );

  const handleJumpToQuote = useCallback(() => {
    handleNavigateHome('quote');
  }, [handleNavigateHome]);

  const handleJumpToOffer = useCallback(() => {
    if (route === 'home') {
      scrollToSection('offer-strip');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [route, scrollToSection]);

  return (
    <ToastProvider>
      <div
        className="min-h-screen w-full flex flex-col"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
      >
        <Header route={route} onNavigateHome={handleNavigateHome} />

        <main className="flex-1 w-full">
          {route === 'offer' ? (
            <Suspense
              fallback={
                <div
                  className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-10 py-20"
                  aria-busy="true"
                >
                  <div className="h-96 rounded-2xl img-shimmer" />
                </div>
              }
            >
              <OfferPage onBackHome={handleNavigateHome} />
            </Suspense>
          ) : (
            <div className="w-full animate-slide-left">
              <HeroAndStrip
                onSelectService={handleSelectServiceAndJump}
                onJumpToQuote={handleJumpToQuote}
                onJumpToOffer={handleJumpToOffer}
              />

              <EditorialSections
                onSelectService={handleSelectServiceAndJump}
                onJumpToQuote={handleJumpToQuote}
              />

              <QuoteEstimator
                selectedServiceId={selectedServiceId}
                onChangeServiceId={setSelectedServiceId}
                highlightPulse={highlightPulse}
              />
            </div>
          )}
        </main>

        <Footer
          route={route}
          onNavigateHome={handleNavigateHome}
          onOpenOffer={handleOpenOffer}
        />

        <FaqBot
          onJumpToQuote={handleJumpToQuote}
          onJumpToOffer={handleJumpToOffer}
        />
      </div>
    </ToastProvider>
  );
}
