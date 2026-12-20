# Para Sio

Cápsula de recuerdos en React, TypeScript y Vite. La portada muestra seis fotos y permite escuchar la canción. Al ingresar se abren la carta, las seis Polaroids con sus notas y el cofre. La galería del cofre se recorre deslizando, con los botones o con las flechas del teclado.

## Abrir y compartir

- Abre **`entrega/Para Sio.html`** con Chrome. Funciona sin conexión y contiene la música, las fotos, las fuentes y los textos cifrados.
- Para alojar la web, usa el contenido de **`dist/`** en un sitio HTTPS. El navegador necesita acceso a Web Crypto para abrir la carta.
- Las seis fotos de portada, sus títulos, las frases y la música son públicos. La carta, las notas y las 60 fotos del cofre se publican cifradas. La aplicación no guarda la sesión. Al salir o recargar hay que volver a ingresar.
- **Mantén en privado la carpeta `private/`.** Contiene las credenciales, la carta, las notas y las fotos originales del cofre.

## Editar

1. Para cambiar el usuario, la contraseña, la carta o una nota, edita `private/capsula.json` en la copia de trabajo. Cada número de `notas` corresponde al mismo número de foto.
2. Ejecuta `npm run sellar` para regenerar `src/data/recuerdos.json`. El cifrado usa AES-GCM y deriva la clave de las credenciales mediante PBKDF2. El usuario admite mayúsculas y minúsculas. La contraseña se compara tal como se escribe.
3. Si cambiaste el usuario o la contraseña, ejecuta también `npm run cofre` para volver a cifrar las fotos con las nuevas credenciales.
4. Genera las versiones que vayas a usar con `npm run build` y `npm run portable`. Las copias anteriores conservan la contraseña anterior.

Las fotos están en `media/photos/1.jpeg` a `6.jpeg`. Los títulos, frases cortas y encuadres están en `src/data/photos.ts`. Para cambiar la música, reemplaza `media/cancion.mp3`.

## Cambiar las fotos del cofre

Coloca los originales JPEG, PNG o WebP en `private/Fotos del cofre/`. Se ordenan por nombre teniendo en cuenta los números. Puedes usar `01.jpg`, `02.jpg` y así sucesivamente. Si conservas los nombres de WhatsApp, la foto sin sufijo va antes de las que terminan en `(1)`, `(2)`, etc.

Ejecuta `npm run cofre` en la computadora con los originales y FFmpeg con soporte para libwebp. El script genera copias WebP de hasta 1440 píxeles por lado, sin recortes, y cifra cada una con AES-GCM. Sube juntos `media/cofre/` y `src/data/cofre.json`. Para compilar en Vercel basta con los archivos cifrados del repositorio.

La web descarga las primeras tres fotos al abrir el cofre y anticipa hasta dos a cada lado de la foto actual. El HTML sin conexión incluye todas las fotos cifradas.

## Desarrollo local

Usa Node.js 22.12 o posterior y npm. En una instalación nueva, ejecuta `npm ci`. La aplicación se puede ejecutar y compilar con el contenido ya cifrado aunque no tengas la carpeta privada.

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Abre el servidor local de desarrollo. |
| `npm run build` | Comprueba TypeScript y genera la web en `dist/`. |
| `npm run preview` | Sirve la web compilada en localhost. |
| `npm run cofre` | Prepara y cifra las fotos del cofre desde la carpeta privada. |
| `npm run portable` | Genera el archivo autónomo en `entrega/`. |
