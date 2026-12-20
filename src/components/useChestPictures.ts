import { useCallback, useEffect, useRef, useState } from 'react';
import { pictureCount, type Capsule } from '../data/openCapsule';

// undefined mientras se carga, null si se puede reintentar y una URL al estar lista.
type Pictures = Record<number, string | null | undefined>;

export function useChestPictures(index: number, loadPicture: Capsule['loadPicture']) {
  const [pictures, setPictures] = useState<Pictures>({});
  const requests = useRef(new Map<number, AbortController>());

  const prepare = useCallback(async (i: number) => {
    if (i < 0 || i >= pictureCount || requests.current.has(i)) return;
    const request = new AbortController();
    requests.current.set(i, request);
    const { signal } = request;
    try {
      const blob = await loadPicture(i, signal);
      if (signal.aborted) return;
      const url = URL.createObjectURL(blob);
      signal.addEventListener('abort', () => URL.revokeObjectURL(url), { once: true });
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      if (!signal.aborted) setPictures(prev => ({ ...prev, [i]: url }));
    } catch {
      if (!signal.aborted) setPictures(prev => ({ ...prev, [i]: null }));
    }
  }, [loadPicture]);

  useEffect(() => {
    const active = requests.current;
    return () => {
      for (const request of active.values()) request.abort();
      active.clear();
    };
  }, [loadPicture]);

  useEffect(() => {
    // La apertura muestra tres fotos. Después conservamos solo dos a cada lado.
    for (const [i, request] of requests.current) {
      if (Math.abs(i - index) <= 2) continue;
      request.abort();
      requests.current.delete(i);
      setPictures(prev => ({ ...prev, [i]: undefined }));
    }
    for (const i of [index, index + 1, index - 1, index + 2, index - 2]) prepare(i);
  }, [index, prepare]);

  function retry() {
    requests.current.get(index)?.abort();
    requests.current.delete(index);
    setPictures(prev => ({ ...prev, [index]: undefined }));
    prepare(index);
  }

  return { pictures, retry };
}
