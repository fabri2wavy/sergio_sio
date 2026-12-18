import { useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { LoadingScreen } from './components/LoadingScreen';
import { Album } from './components/Album';
import type { Capsule } from './data/openCapsule';
import musicUrl from '../media/cancion.mp3';

export default function App() {
  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const mutedByUser = useRef(false);

  function play() {
    const player = audio.current;
    if (!player) return;
    setAudioFailed(false);
    player.volume = 0.25;
    player.play().catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError') setAudioFailed(true);
    });
  }

  function toggleMusic() {
    mutedByUser.current = !audio.current?.paused;
    if (mutedByUser.current) audio.current?.pause();
    else play();
  }

  function enter(content: Capsule) {
    setCapsule(content);
    if (!mutedByUser.current && audio.current?.paused) play();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function exit() {
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setCapsule(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const music = (
    <div className="audio">
      <button className="round" onClick={toggleMusic}
        aria-label={playing ? 'Pausar música' : 'Reproducir música'} aria-pressed={playing}>
        {playing ? <Volume2 /> : <VolumeX />}
      </button>
      {audioFailed && <span role="status">No se pudo reproducir la música.</span>}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <audio ref={audio} src={musicUrl} loop preload="none"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {capsule
        ? <Album content={capsule} music={music} onExit={exit} />
        : <LoadingScreen music={music} onEnter={enter} />}
    </MotionConfig>
  );
}
