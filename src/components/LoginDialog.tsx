import { type FormEvent, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, LoaderCircle, X } from 'lucide-react';
import { openCapsule, type Capsule } from '../data/openCapsule';
import { HeartOrbit } from './Ornaments';

interface LoginProps {
  onEnter: (content: Capsule) => void;
  onDismiss: () => void;
}

export function LoginDialog({ onEnter, onDismiss }: LoginProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    element.querySelector('input')?.focus();
    return () => element.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!window.crypto?.subtle) {
      setError('Abre la cápsula en una página HTTPS o en localhost.');
      return;
    }
    const form = new FormData(event.currentTarget);
    setError('');
    setBusy(true);
    try {
      const content = await openCapsule(String(form.get('user')), String(form.get('password')));
      if (dialog.current?.open) onEnter(content);
    } catch {
      setError('El usuario o la contraseña no coinciden. Inténtalo de nuevo.');
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="login" aria-labelledby="login-title" onCancel={onDismiss}
      onClick={event => { if (event.target === event.currentTarget) onDismiss(); }}>
      <div className="login-paper">
        <button className="close round" aria-label="Volver a la portada" onClick={onDismiss}><X /></button>
        <HeartOrbit />
        <h2 id="login-title">Para Sio</h2>
        <p>Ingresa para abrir tu cápsula.</p>
        <form onSubmit={submit} onInput={() => setError('')}>
          <label htmlFor="user">Usuario</label>
          <input id="user" name="user" autoComplete="username" autoCapitalize="none"
            spellCheck={false} placeholder="Tu usuario" required />
          <label htmlFor="password">Contraseña</label>
          <div className="password">
            <input id="password" name="password" type={visible ? 'text' : 'password'}
              autoComplete="current-password" placeholder="Tu contraseña" required />
            <button type="button" onClick={() => setVisible(!visible)}
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="submit" className="solid" disabled={busy}>
            {busy ? <>Abriendo… <LoaderCircle className="spin" /></> : <>Ingresar <ArrowRight /></>}
          </button>
        </form>
      </div>
    </dialog>
  );
}
