import { useEffect, useState } from 'react';

export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--progress', String(max > 0 ? window.scrollY / max : 0));
      setScrolled(window.scrollY > 350);
      const line = window.innerHeight * 0.32;
      const atBottom = window.scrollY >= max - 2;
      const current = atBottom
        ? ids[ids.length - 1]
        : [...ids].reverse().find((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive(current ?? null);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);

  return { active, scrolled };
}
