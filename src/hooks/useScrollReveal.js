import { useEffect } from 'react';

/**
 * Bidirectional scroll-reveal observer: toggles `.visto` on `.rv` elements
 * whenever they enter or leave the viewport (scrolling up or down).
 */
export function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          e.target.classList.toggle('visto', e.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );

    const targets = document.querySelectorAll('.rv');
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}

