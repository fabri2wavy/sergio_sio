import sealed from './recuerdos.json';

export interface Capsule {
  carta: { saludo: string; parrafos: string[]; despedida: string };
  notas: Record<number, string>;
}

function bytes(base64: string) {
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
}

export async function openCapsule(user: string, password: string): Promise<Capsule> {
  const credentials = JSON.stringify([user.trim().toLowerCase(), password]);
  const keyMaterial = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(credentials), 'PBKDF2', false, ['deriveKey'],
  );
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(sealed.salt), iterations: sealed.iterations },
    keyMaterial, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
  );
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(sealed.iv) }, key, bytes(sealed.data));
  return JSON.parse(new TextDecoder().decode(plaintext));
}
