import sealed from './recuerdos.json';
import chest from './cofre.json';
import { numberOf } from './photos';

export interface Capsule {
  carta: { saludo: string; parrafos: string[]; despedida: string };
  notas: Record<number, string>;
  loadPicture: (index: number, signal: AbortSignal) => Promise<Blob>;
}

export const pictureCount = chest.count;

function bytes(base64: string) {
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
}

function deriveKey(material: CryptoKey, { salt, iterations }: { salt: string; iterations: number }) {
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations },
    material, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
  );
}

export async function openCapsule(user: string, password: string): Promise<Capsule> {
  const credentials = JSON.stringify([user.trim().toLowerCase(), password]);
  const keyMaterial = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(credentials), 'PBKDF2', false, ['deriveKey'],
  );
  const key = await deriveKey(keyMaterial, sealed);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(sealed.iv) }, key, bytes(sealed.data));
  // Una clave por sesión, derivada solo cuando se abre el cofre por primera vez.
  let chestKey: Promise<CryptoKey> | undefined;
  async function loadPicture(index: number, signal: AbortSignal) {
    const id = numberOf(index);
    const url = new URL(`../../media/cofre/${id}.bin`, import.meta.url);
    const [photoKey, response] = await Promise.all([
      chestKey ??= deriveKey(keyMaterial, chest),
      fetch(url, { signal }),
    ]);
    if (!response.ok) throw new Error('No se pudo descargar la foto ' + id);
    const data = new Uint8Array(await response.arrayBuffer());
    const image = await crypto.subtle.decrypt({
      name: 'AES-GCM', iv: data.subarray(0, 12), additionalData: new TextEncoder().encode(id),
    }, photoKey, data.subarray(12));
    return new Blob([image], { type: 'image/webp' });
  }
  return { ...JSON.parse(new TextDecoder().decode(plaintext)), loadPicture };
}
