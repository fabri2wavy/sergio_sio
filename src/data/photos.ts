export const photos = [
  {
    id: 1, caption: 'Cuando conocí a tu papá', position: '35% 0%', tilt: -2.2,
    alt: 'Los dos sonriendo en la calle de noche',
    quote: 'Hay instantes que se quedan para siempre.',
  },
  {
    id: 2, caption: 'De camino a casa', position: '20% 0%', tilt: 1.7,
    alt: 'Una foto juntos en la acera, camino a casa',
    quote: 'Si pudiera, haría un poquito más largo el camino a tu casa.',
  },
  {
    id: 3, caption: 'Tú y mi familia', position: '50% 40%', tilt: -1.3,
    alt: 'Abrazados frente a un espejo de marco dorado',
    quote: 'Y cuando llegaste, se fue todo el ruido.',
  },
  {
    id: 4, caption: 'Nuestra graduación', position: '50% 35%', tilt: 1.8,
    alt: 'Juntos con las bandas azules y amarillas de graduación',
    quote: 'Todavía pienso en esas palabras que escribiste en mi polera.',
  },
  {
    id: 5, caption: 'Flores para ti', position: '50% 31%', tilt: -1.8,
    alt: 'Nuestras manos y un ramo de rosas rojas y girasoles',
    quote: 'Me faltaron un montón de flores por darte.',
  },
  {
    id: 6, caption: 'Cinco minutos contigo', position: '24% 0%', tilt: 1.5,
    alt: 'Una tarde en el pasto con rosas y un regalo entre las manos',
    quote: 'Con verte cinco minutos ya me arreglabas el día.',
  },
].map(photo => ({ ...photo, src: new URL(`../../media/photos/${photo.id}.jpeg`, import.meta.url).href }));

export const numberOf = (index: number) => String(index + 1).padStart(2, '0');
