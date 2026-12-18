import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Las licencias acompañan al HTML incluso al copiarlo fuera de la carpeta de entrega.
const notices: Plugin = {
  name: 'licencias',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const html = bundle['index.html'];
      const deps = bundle['licenses.md'];
      if (html?.type !== 'asset' || deps?.type !== 'asset') return;
      const fonts = ['@fontsource/oooh-baby', '@fontsource-variable/plus-jakarta-sans', '@fontsource-variable/cormorant-garamond'];
      const licenses = [deps.source, ...fonts.map(name => readFileSync(`node_modules/${name}/LICENSE`, 'utf8'))];
      html.source += '\n<!--\n' + licenses.join('\n\n').replaceAll('-->', '-- >') + '\n-->\n';
      delete bundle['licenses.md'];
    },
  },
};

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    notices,
    mode === 'portable' && viteSingleFile({ outputFileName: 'Para Sio.html' }),
  ],
  base: './',
  build: {
    outDir: mode === 'portable' ? 'entrega' : 'dist',
    license: { fileName: 'licenses.md' },
  },
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private/**', '**/WhatsApp*/**'],
    },
  },
}));
