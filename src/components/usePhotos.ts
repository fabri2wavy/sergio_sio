import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { photos } from '../data/photos';

export function usePhotos(initial: number, enabled = true) {
  const [index, setIndex] = useState(initial);
  const start = useRef<{ clientX: number; clientY: number }>();
  const move = useCallback((step: number) => {
    setIndex(current => (current + step + photos.length) % photos.length);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, enabled]);

  const swipe = {
    onTouchStart(event: TouchEvent) {
      start.current = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    onTouchEnd(event: TouchEvent) {
      if (!start.current || !enabled) return;
      const x = event.changedTouches[0].clientX - start.current.clientX;
      const y = event.changedTouches[0].clientY - start.current.clientY;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5) move(x > 0 ? -1 : 1);
      start.current = undefined;
    },
  };
  return { index, photo: photos[index], setIndex, move, swipe };
}
