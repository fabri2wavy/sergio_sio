import { execFileSync } from 'node:child_process';
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

// Se ejecuta en la computadora que guarda los originales, nunca durante el build.
const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'private', 'Fotos del cofre');
const output = join(root, 'media', 'cofre');
const { usuario, contrasena } = JSON.parse(readFileSync(join(root, 'private', 'capsula.json'), 'utf8'));
const files = readdirSync(source, { withFileTypes: true })
  .filter(entry => entry.isFile() && /\.(jpe?g|webp|png)$/i.test(entry.name))
  .map(entry => entry.name)
  .sort((a, b) => parse(a).name.localeCompare(parse(b).name, 'es', { numeric: true }));
if (!files.length || !usuario?.trim() || !contrasena) {
  throw new Error('Revisa las fotos del cofre y las credenciales de la cápsula.');
}

const salt = randomBytes(16);
const iterations = 600_000;
const key = pbkdf2Sync(JSON.stringify([usuario.trim().toLowerCase(), contrasena]), salt, iterations, 32, 'sha256');
let before = 0, after = 0;
// Preparamos el conjunto completo antes de reemplazar la galería anterior.
const pictures = new Map();
for (const [index, name] of files.entries()) {
  const file = join(source, name);
  const id = String(index + 1).padStart(2, '0');
  const image = execFileSync('ffmpeg', [
    '-nostdin', '-v', 'error', '-i', file, '-frames:v', '1', '-map_metadata', '-1',
    '-vf', "scale='min(1440,iw)':'min(1440,ih)':force_original_aspect_ratio=decrease:flags=lanczos",
    '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', '-f', 'webp', 'pipe:1',
  ], { windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  if (image.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Fallo al convertir la foto ' + id);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(id));
  const data = Buffer.concat([iv, cipher.update(image), cipher.final(), cipher.getAuthTag()]);
  pictures.set(id + '.bin', data);
  before += statSync(file).size;
  after += data.length;
}

mkdirSync(output, { recursive: true });
for (const [name, data] of pictures) writeFileSync(join(output, name), data);
for (const name of readdirSync(output)) {
  if (/^\d+\.bin$/.test(name) && !pictures.has(name)) unlinkSync(join(output, name));
}
const manifest = { count: pictures.size, iterations, salt: salt.toString('base64') };
writeFileSync(join(root, 'src', 'data', 'cofre.json'), JSON.stringify(manifest) + '\n');
console.log(pictures.size, 'fotos cifradas.', before, 'bytes originales,', after, 'bytes para la web.');
