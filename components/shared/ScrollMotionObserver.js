'use client';

import { Suspense, useEffect } from 'react';
import { usePathname } from 'next/navigation';

function ScrollMotionObserverInner() {
  const pathname = usePathname();

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll('[data-anim]'));
    if (!targets.length) return;

    let lastScrollY = window.scrollY;
    let hasScrolled = false;
    let observer = null;

    const show = (el) => el.classList.add('is-visible');
    const hide = (el) => el.classList.remove('is-visible');

    const handleScroll = () => {
      const currentY = window.scrollY;
      const isDown = currentY >= lastScrollY;
      hasScrolled = true;

      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.9 && rect.bottom > 0;

        if (inView && isDown) {
          show(el);
        } else if (!inView) {
          hide(el);
        }
      });

      lastScrollY = currentY;
    };

    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (!hasScrolled) return;
          const currentY = window.scrollY;
          const isDown = currentY >= lastScrollY;
          lastScrollY = currentY;

          entries.forEach((entry) => {
            if (entry.isIntersecting && isDown) {
              show(entry.target);
            } else if (!entry.isIntersecting) {
              hide(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      targets.forEach((el) => observer.observe(el));
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}

export default function ScrollMotionObserver() {
  return (
    <Suspense fallback={null}>
      <ScrollMotionObserverInner />
    </Suspense>
  );
}