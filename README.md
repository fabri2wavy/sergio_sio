# Para Sio

Cápsula de recuerdos en React, TypeScript y Vite. La portada muestra las seis fotos y permite escuchar la canción. Al ingresar se abre la carta y el álbum. Toca una Polaroid para girarla o usa el botón de ampliación para ver la imagen completa.

## Abrir y compartir

- Abre **`entrega/Para Sio.html`** con Chrome. Funciona sin conexión y contiene la música, las fotos, las fuentes y los textos cifrados.
- Para alojar la web, usa el contenido de **`dist/`** en un sitio HTTPS. El navegador necesita acceso a Web Crypto para abrir la carta.
- Las fotos, los títulos, las frases de portada y la música son visibles antes de ingresar. Comparte el archivo solo con las personas que quieras que los vean.
- **Guarda `private/capsula.json` en privado.** Contiene el usuario, la contraseña, la carta y las notas originales. La aplicación no guarda la sesión. Al salir o recargar hay que volver a ingresar.

## Editar

1. Para cambiar el usuario, la contraseña, la carta o una nota, edita `private/capsula.json` en la copia de trabajo. Cada número de `notas` corresponde al mismo número de foto.
2. Ejecuta `npm run sellar` para regenerar `src/data/recuerdos.json`. El cifrado usa AES-GCM y deriva la clave de las credenciales mediante PBKDF2. El usuario admite mayúsculas y minúsculas. La contraseña se compara tal como se escribe.
3. Genera las versiones que vayas a usar con `npm run build` y `npm run portable`. Las copias anteriores conservan la contraseña anterior.

Las fotos están en `media/photos/1.jpeg` a `6.jpeg`. Los títulos, frases cortas y encuadres están en `src/data/photos.ts`. Para cambiar la música, reemplaza `media/cancion.mp3`.

## Desarrollo local

Usa Node.js 22.12 o posterior y npm. En una instalación nueva, ejecuta `npm ci`. La aplicación se puede ejecutar y compilar con el contenido ya cifrado aunque no tengas la carpeta privada.

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Abre el servidor local de desarrollo. |
| `npm run build` | Comprueba TypeScript y genera la web en `dist/`. |
| `npm run preview` | Sirve la web compilada en localhost. |
| `npm run portable` | Genera el archivo autónomo en `entrega/`. |
