import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowUp, ChevronDown } from 'lucide-react';
import type { Capsule } from '../data/openCapsule';
import { Divider, HeartOrbit } from './Ornaments';
import { PolaroidGallery } from './PolaroidGallery';
import { MemoryChest } from './MemoryChest';
import { photos } from '../data/photos';

interface AlbumProps {
  music: ReactNode;
  content: Capsule;
  onExit: () => void;
}

export function Album({ music, content: { carta, notas }, onExit }: AlbumProps) {
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (location.hash === '#cofre') {
      document.getElementById('cofre')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    } else {
      title.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <main className="album">
      <header className="album-bar">
        <button className="exit" onClick={onExit} aria-label="Salir y cerrar sesión"><ArrowLeft />Salir</button>
        {music}
      </header>
      <section id="carta" className="letter-wrap" aria-labelledby="letter-title">
        <article className="letter">
          <div className="postage" aria-hidden="true">
            <svg viewBox="0 0 95 44" fill="none" stroke="currentColor" strokeWidth="1.1">
              {[6, 13, 20, 27].map(y => <path key={y} d={`M1 ${y}c25 14 42 -10 70 0`} />)}
            </svg>
            <HeartOrbit />
          </div>
          <div className="eyebrow">Una carta para ti</div>
          <h1 id="letter-title" tabIndex={-1} ref={title}>{carta.saludo}</h1>
          {carta.parrafos.map(p => <p key={p}>{p}</p>)}
          <p className="sign-off">{carta.despedida}</p>
          <Divider />
          <button className="solid" onClick={() => document.getElementById('fotos')?.scrollIntoView()}>
            Ver los recuerdos <ChevronDown />
          </button>
        </article>
      </section>
      <PolaroidGallery notes={notas} />
      <MemoryChest pictures={photos} music={music} />
      <button className="return" onClick={() => document.getElementById('carta')?.scrollIntoView()}>
        <ArrowUp /> Volver a la carta
      </button>
    </main>
  );
}
