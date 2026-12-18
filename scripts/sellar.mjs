import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// Solo se ejecuta en la máquina donde se editan los textos.
const original = new URL('../private/capsula.json', import.meta.url);
const { usuario, contrasena, carta, notas } = JSON.parse(readFileSync(original, 'utf8'));
if (!usuario?.trim() || !contrasena || !carta?.parrafos?.length ||
    ![1, 2, 3, 4, 5, 6].every(id => notas?.[id]?.trim())) {
  throw new Error('Revisa el usuario, la contraseña, la carta y las seis notas.');
}

const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 600_000;
const key = pbkdf2Sync(JSON.stringify([usuario.trim().toLowerCase(), contrasena]), salt, iterations, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const data = Buffer.concat([
  cipher.update(JSON.stringify({ carta, notas }), 'utf8'),
  cipher.final(),
  cipher.getAuthTag(),
]);
const sealed = { iterations, salt: salt.toString('base64'), iv: iv.toString('base64'), data: data.toString('base64') };
writeFileSync(new URL('../src/data/recuerdos.json', import.meta.url), JSON.stringify(sealed) + '\n');
console.log('Carta y seis notas cifradas.');
