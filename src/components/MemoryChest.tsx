import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, KeyRound, LoaderCircle, MoveHorizontal, X } from 'lucide-react';
import { pictureCount, type Capsule } from '../data/openCapsule';
import { numberOf } from '../data/photos';
import { Divider, HeartOrbit, Star } from './Ornaments';
import { useChestPictures } from './useChestPictures';
import '../chest.css';

interface ChestProps {
  loadPicture: Capsule['loadPicture'];
  music: ReactNode;
}

// Las 25 vistas del modelo, de izquierda a derecha en una cuadrícula de 5 × 5.
const lidFrames = Array.from({ length: 25 }, (_, i) => ({
  backgroundPosition: `${(i % 5) * 25}% ${Math.floor(i / 5) * 25}%`,
  easing: 'steps(1, end)',
}));

function ChestAnimation({ origin, closing, done }: { origin: DOMRect; closing: boolean; done: () => void }) {
  const sprite = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = sprite.current!;
    if (closing) {
      const returnToChest = el.animate([
        { opacity: 0, transform: 'translateY(25%) scale(.7)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 380, easing: 'ease-out' });
      const shut = el.animate(lidFrames, { duration: 590, delay: 400, direction: 'reverse', fill: 'both' });
      shut.onfinish = done;
      return () => {
        shut.onfinish = null;
        shut.cancel();
        returnToChest.cancel();
      };
    }
    const box = el.getBoundingClientRect();
    const dx = origin.x + origin.width / 2 - box.x - box.width / 2;
    const dy = origin.y + origin.height / 2 - box.y - box.height / 2;
    const rise = reduced ? 0 : 440;
    const lift = el.animate([
      { transform: `translate(${dx}px,${dy}px) scale(${origin.width / box.width})` },
      { transform: 'scale(1.04)', offset: 0.68 },
      { transform: 'scale(.96) rotate(-3deg)', offset: 0.86 },
      { transform: 'none' },
    ], { duration: rise, easing: 'ease-out' });
    const open = el.animate(lidFrames, { duration: reduced ? 550 : 830, delay: rise, fill: 'forwards' });
    const away = el.animate([
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: reduced ? 'none' : 'translateY(42%) scale(.76)' },
    ], { delay: reduced ? 680 : 1420, duration: reduced ? 180 : 480, fill: 'forwards' });
    away.onfinish = done;
    return () => {
      away.onfinish = null;
      [lift, open, away].forEach(animation => animation.cancel());
    };
  }, [origin, closing, reduced, done]);

  return (
    <div className="unlocking" aria-hidden="true">
      <div className="chest-sprite" ref={sprite} />
      <span className="treasure-light" />
      {!closing && Array.from({ length: 16 }, (_, i) => (
        <span className="spark-trail" key={i} style={{ rotate: (i * 22.5) + 'deg' }}>
          <Star />
        </span>
      ))}
    </div>
  );
}

function ChestGallery({ origin, loadPicture, music, close }: ChestProps & { origin: DOMRect; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<'opening' | 'revealed' | 'closing'>('opening');
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const { pictures, retry } = useChestPictures(index, loadPicture);
  const last = pictureCount - 1;
  const current = pictures[index];
  const finish = useCallback(() => setPhase('revealed'), []);
  const ready = phase === 'revealed';

  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.focus({ preventScroll: true });
    return () => el.close();
  }, []);

  function move(step: number) {
    if (!ready || index + step < 0 || index + step > last) return;
    setDirection(step);
    setIndex(index + step);
  }

  return (
    <dialog ref={dialog} className={`treasure-view ${phase}`}
      aria-label="El cofre de recuerdos" onCancel={close} onKeyDown={e => {
        if (e.key === 'ArrowLeft') move(-1);
        if (e.key === 'ArrowRight') move(1);
      }}>
      <div className="treasure-haze" aria-hidden="true">
        {current && <img key={index} src={current} alt="" />}
      </div>
      <header className="treasure-bar">
        <span><HeartOrbit /> Nuestro cofre</span>
        <div className="actions">
          {music}
          <button className="round" type="button" aria-label="Cerrar el cofre" onClick={close}><X /></button>
        </div>
      </header>
      {!ready && <ChestAnimation origin={origin} closing={phase === 'closing'} done={phase === 'closing' ? close : finish} />}
      <div className="treasure-deck" aria-hidden={!ready}>
        <div className="photo-reveal">
          {phase === 'opening' && [pictures[1], pictures[2]].map((src, i) => src && (
            <span key={src} className={`fan-card ${i === 0 ? 'fan-left' : 'fan-right'}`} aria-hidden="true">
              <img src={src} alt="" />
            </span>
          ))}
          {ready && current === undefined && <LoaderCircle className="spin" role="status" aria-label="Cargando foto" />}
          {ready && current === null && (
            <button type="button" className="solid" onClick={retry}>Volver a cargar la foto</button>
          )}
          <AnimatePresence initial={false} custom={direction}>
            {current && <motion.figure key={index} className="treasure-card" custom={direction}
              variants={{
                arrive: (d: number) => ({ x: reduced ? 0 : d * 60, rotate: reduced ? 0 : d * 4, opacity: 0 }),
                leave: (d: number) => ({ x: reduced ? 0 : d * -320, rotate: reduced ? 0 : d * -13, opacity: 0 }),
              }}
              initial={ready ? 'arrive' : false} animate={{ x: 0, rotate: 0, opacity: 1 }} exit="leave"
              transition={{ duration: reduced ? .12 : .32, ease: 'easeOut' }}
              drag={ready ? 'x' : false} dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: index < last ? .8 : .14, right: index > 0 ? .8 : .14 }}
              dragMomentum={false} onDragEnd={(_, { offset, velocity }) => {
                if (Math.abs(offset.x) > 45 || (Math.abs(offset.x) > 12 && Math.abs(velocity.x) > 420)) {
                  move(offset.x < 0 ? 1 : -1);
                }
              }}>
              <img src={current} alt={`Foto ${index + 1} del cofre`} draggable={false} />
            </motion.figure>}
          </AnimatePresence>
        </div>
      </div>
      <footer className="treasure-nav">
        <div className="treasure-controls">
          <button className="round" aria-label="Foto anterior" disabled={!ready || index === 0}
            onClick={() => move(-1)}><ChevronLeft /></button>
          <div aria-live="polite" aria-atomic="true">
            <span>{numberOf(index)} <i>/</i> {numberOf(last)}</span>
            <div className="treasure-progress"><span style={{ width: (index + 1) / pictureCount * 100 + '%' }} /></div>
          </div>
          <button className="round" aria-label="Foto siguiente" disabled={!ready || index === last}
            onClick={() => move(1)}><ChevronRight /></button>
        </div>
        {index === last
          ? <button className="treasure-end" onClick={() => reduced ? close() : setPhase('closing')}>
              <Star /> Volver a guardar las fotos
            </button>
          : <p><MoveHorizontal /> Desliza para ver más</p>}
      </footer>
    </dialog>
  );
}

export function MemoryChest({ loadPicture, music }: ChestProps) {
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const chest = useRef<HTMLSpanElement>(null);
  if (!pictureCount) return null;
  return (
    <section id="cofre" className="keepsake" aria-label="Cofre de recuerdos">
      <Divider />
      <button type="button" className="open-chest" aria-haspopup="dialog"
        onClick={() => setOrigin(chest.current!.getBoundingClientRect())}>
        <span className="chest-display" aria-hidden="true">
          <span className="chest-sprite" ref={chest} />
          <Star /><Star /><Star /><Star /><Star />
        </span>
        <span className="solid"><KeyRound /> Abrir el cofre</span>
      </button>
      {origin && <ChestGallery loadPicture={loadPicture} music={music} origin={origin} close={() => setOrigin(null)} />}
    </section>
  );
}
