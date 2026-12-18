import { type ReactNode, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LockKeyhole, Pause, Play, Sparkles } from 'lucide-react';
import { photos, numberOf } from '../data/photos';
import type { Capsule } from '../data/openCapsule';
import { HeartOrbit, Signature, Star } from './Ornaments';
import { LoginDialog } from './LoginDialog';
import { usePhotos } from './usePhotos';

const slideDuration = 5500;
const lightPoints = [[9, 37], [19, 64], [31, 21], [77, 69], [88, 31], [94, 62], [64, 84], [26, 78]];

interface CoverProps {
  music: ReactNode;
  onEnter: (content: Capsule) => void;
}

export function LoadingScreen({ music, onEnter }: CoverProps) {
  const [login, setLogin] = useState(false);
  const reduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const { index, photo, move, setIndex, swipe } = usePhotos(0, !login);

  useEffect(() => {
    if (paused || login) return;
    const timer = window.setTimeout(() => move(1), slideDuration);
    return () => window.clearTimeout(timer);
  }, [paused, login, index, move]);

  return (
    <main className="cover">
      <div className="ambience" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.img src={photo.src} alt="" key={photo.id} initial={{ opacity: 0 }}
            animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.3 }} />
        </AnimatePresence>
        {lightPoints.map(([x, y], n) => (
          <i key={x} style={{ left: x + '%', top: y + '%', animationDelay: -n * 0.9 + 's' }} />
        ))}
      </div>
      <header className="masthead">
        <h1><HeartOrbit /><span>Cápsula de recuerdos</span></h1>
        <div className="actions">
          {music}
          <button className="enter" aria-haspopup="dialog" onClick={() => setLogin(true)}>
            <LockKeyhole /> Ingresar
          </button>
        </div>
      </header>

      <section className="showcase" aria-label="Fotos de la cápsula" aria-roledescription="carrusel">
        <div className="frame" {...swipe}>
          <div className="glints"><Star /><Star /><Star /></div>
          <div className="picture">
            <AnimatePresence initial={false}>
              <motion.div className="slide" key={photo.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.35 : 0.85, ease: 'easeInOut' }}>
                <img src={photo.src} style={{ objectPosition: photo.position, transformOrigin: photo.position,
                  animationPlayState: paused || login ? 'paused' : 'running' }}
                  alt={photo.alt} draggable={false} />
              </motion.div>
            </AnimatePresence>
            <div className="caption" aria-live={paused ? 'polite' : 'off'}>
              <div className="eyebrow">Recuerdo {numberOf(index)} <span /></div>
              <h2 key={photo.id}>{photo.caption}</h2>
            </div>
          </div>
        </div>
        <div className="navigation">
          <button className="round prev" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>
          <div className="markers">
            {photos.map((item, i) => (
              <button key={item.id} aria-label={`Ver recuerdo ${item.id}`} aria-current={index === i}
                onClick={() => setIndex(i)}><span /></button>
            ))}
            <button className="pause" onClick={() => setPaused(!paused)}
              aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}>
              {paused ? <Play /> : <Pause />}
            </button>
          </div>
          <button className="round next" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight /></button>
        </div>
      </section>

      <footer className="cover-footer">
        <p className="quote" key={photo.id}><Sparkles aria-hidden="true" /><span>“{photo.quote}”</span></p>
        <div className="loader" aria-hidden="true">
          <div><span className="spinner spin" />Loading...</div>
          <div className="track" />
        </div>
        <Signature />
      </footer>
      {login && <LoginDialog onDismiss={() => setLogin(false)} onEnter={onEnter} />}
    </main>
  );
}
