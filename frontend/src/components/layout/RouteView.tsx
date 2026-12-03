import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { readDraft, writeDraft } from '../../services/journey';

export default function RouteView({ children }: { children: ReactNode }) {
  const location = useLocation();
  const direction = useNavigationType();
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const y = direction === 'POP' ? readDraft(location.key, 'scroll', 0) : 0;
    const old = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const frame = requestAnimationFrame(() => {
      window.scrollTo(0, y);
      if (direction !== 'POP') {
        const heading = root.current?.querySelector('h1');
        heading?.setAttribute('tabindex', '-1');
        (heading ?? root.current)?.focus({ preventScroll: true });
      }
    });
    const remember = () => writeDraft(location.key, 'scroll', window.scrollY);
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', remember);
      window.history.scrollRestoration = old;
    };
  }, [location.key, direction]);
  const menu = ['/', '/search', '/gallery', '/scan'].includes(location.pathname);
  return <div ref={root} tabIndex={-1} className={`route-view ${direction === 'POP' ? 'route-back' : menu ? 'route-fade' : 'route-forward'}`}>{children}</div>;
}
