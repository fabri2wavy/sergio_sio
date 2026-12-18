import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, RotateCw, X } from 'lucide-react';
import { photos, numberOf } from '../data/photos';
import type { Capsule } from '../data/openCapsule';
import { usePhotos } from './usePhotos';
import { Star } from './Ornaments';

function PhotoViewer({ start, dismiss }: { start: number; dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { index, photo, move, swipe } = usePhotos(start);

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog className="viewer" ref={dialog} aria-label="Foto completa" onCancel={dismiss}
      onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
      <button aria-label="Cerrar foto" className="round close" onClick={dismiss}><X /></button>
      <figure {...swipe}>
        <img key={photo.id} src={photo.src} alt={photo.alt} draggable={false} />
        <figcaption aria-live="polite">
          <button className="round" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>
          <span><small>{numberOf(index)} / {numberOf(photos.length - 1)}</small>{photo.caption}</span>
          <button className="round" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight /></button>
        </figcaption>
      </figure>
    </dialog>
  );
}

function Polaroid({ index, note, expand }: { index: number; note: string; expand: () => void }) {
  const photo = photos[index];
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="polaroid" style={{ rotate: (flipped ? 0 : photo.tilt) + 'deg' }}>
      <button className="flip" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? `Volver a la foto ${photo.id}` : `Leer nota ${photo.id}, ${photo.caption}`}
        aria-describedby={flipped ? 'nota-' + photo.id : undefined}>
        <span className="paper-front" aria-hidden={flipped}>
          <span className="print">
            <img src={photo.src} loading="lazy" alt={photo.alt} style={{ objectPosition: photo.position }} />
          </span>
          <span className="print-title">{photo.caption} <RotateCw /></span>
        </span>
        <span className="paper-back" aria-hidden={!flipped}>
          <span className="eyebrow"><Star /> Recuerdo {numberOf(index)}</span>
          <span id={'nota-' + photo.id} className="note">{note}</span>
          <span className="flip-hint"><RotateCw /> Volver a la foto</span>
        </span>
      </button>
      {!flipped && (
        <button className="round expand" onClick={expand} aria-label={`Ampliar foto ${photo.id}`} aria-haspopup="dialog">
          <Expand />
        </button>
      )}
    </div>
  );
}

export function PolaroidGallery({ notes }: { notes: Capsule['notas'] }) {
  const [viewing, setViewing] = useState<number | null>(null);
  return (
    <section id="fotos" className="gallery" aria-labelledby="album-title">
      <div className="eyebrow">Álbum de fotos</div>
      <h2 id="album-title">Instantes que se quedan conmigo</h2>
      <p>Toca cada foto para leer lo que escribí al dorso.</p>
      <div className="prints">
        {photos.map((photo, index) => (
          <Polaroid key={photo.id} index={index} note={notes[photo.id]} expand={() => setViewing(index)} />
        ))}
      </div>
      {viewing !== null && <PhotoViewer start={viewing} dismiss={() => setViewing(null)} />}
    </section>
  );
}
