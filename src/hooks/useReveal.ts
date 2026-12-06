import { useEffect } from 'react';

/** Fades in [data-reveal] elements as they scroll into view. Content stays visible without JS. */
export function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.state = 'shown';
        observer.unobserve(entry.target);
      }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.dataset.state = 'hidden';
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
}
