const projects = [
  {
    id: 'vigilia', slug: 'vigilia', title: 'Vigilia', poster: 'vigilia-v3.webp', titleArt: 'vigilia-titulo.svg',
    description: 'Invierno de 1891, dos guardias civiles siguen el rastro de un hombre desaparecido en el bosque. Extraños dibujos, llantos fantasmales y visiones de otra vida arrastrarán a uno de los agentes hacia un misterioso pueblo donde tendrá que enfrentarse a su verdadero pasado.',
    cast: 'José Luis Hijón, Milo Taboada, Lidia Moreno',
    directors: 'Ivan Dimitrov', year: 2027, genre: 'Thriller - drama de época - terror', status: 'En pre-producción',
    producers: 'Aparat Films · PuroCuento Films · La Palomitera · Sunflower Pictures · Órdago Films',
    frames: ['vigilia-frame.webp', 'vigilia-detalle.webp'], teaserStill: 'vigilia-detalle.webp',
  },
  {
    id: 'tonos', slug: 'tonos', title: 'Tonos', poster: 'tonos.jpg', titleArt: 'tonos-titulo.webp',
    description: 'Athenea, una mujer con pavor a hablar y una sensibilidad musical especial se muda a Londres. Cuando más vulnerable se siente, su mejor amigo de la infancia reaparece y, sin querer, vuelve a hablar por ella, obligándola a elegir entre el silencio de siempre y reclamar su voz.',
    cast: 'Julio Peña, Coro Benavent, Adriana Cabrera, Sergio García',
    directors: 'Coro Benavent', year: 2027, genre: 'Comedia dramática', status: 'En post-producción',
    frames: ['tonos-frame.webp', 'tonos-detalle.webp', 'tonos-fondo.webp'],
    teaserStill: 'tonos-teaser.webp', producers: 'Garo Films · Skyeangel Productions · CANADA · La Mala Fama · Órdago Films',
  },
  {
    id: 'm', slug: 'm', title: 'M.', poster: 'm-cartel-20261222-hq.webp',
    description: 'Marina tiene un trabajo que le gusta y una vida estable con Javi. Al quedarse embarazada, revive el dolor de haber perdido a su madre a los quince años. ¿De verdad quiere ser madre? ¿Y si la historia se repite?',
    year: 2026, duration: '16 min', directors: 'Paula Cruz', status: 'En distribución',
    cast: 'Carmen Orellana, Antonio Dechent, Ángel Benítez y Beatriz Peña',
    producers: 'Aquí y Allí Films, La Mirada Oblicua, EFD Studios y Órdago Films',
    frames: ['m-main.webp?v=2'], teaserStill: 'm-2.webp?v=2',
  },
  {
    id: 'jaen', slug: 'quien-se-casa-en-julio-en-jaen', title: '¿Quién se casa en julio en Jaén?', poster: 'jaen.jpg',
    description: 'Dos amigas de ciudad viajan a un pequeño pueblo de Jaén para asistir a una boda. Durante el trayecto, un posible embarazo y una infidelidad desatan una serie de tensiones y reproches que pondrán a prueba su amistad antes de llegar al altar.',
    titleArt: 'jaen-titulo.svg', year: 2026, duration: '11 min', genre: 'Comedia', status: 'En distribución (MMS)',
    cast: 'Alba Tojeiro, Delia Postigo',
    directors: 'Anna Caritg', producers: 'Anna Caritg · Órdago Films · EYDDOS',
    frames: ['jaen-frame.webp', 'jaen-detalle.webp'], teaserStill: 'jaen-teaser.webp',
  },
  {
    id: 'ausencia', slug: 'ausencia', title: 'Ausencia', poster: 'ausencia-cartel.webp',
    description: 'Felisa acaba de enviudar y lo único que quiere es recuperar, poco a poco, su espacio y su calma. Un día sin previo aviso llega a su casa un robot idéntico a su difunto marido: su hija lo ha contratado para ayudarla con el duelo.',
    year: 2025, duration: '10 min', genre: 'Drama', directors: 'Bruno Rodríguez',
    cast: 'Magdalena Jiménez y Julio Orden',
    frames: ['ausencia-2.webp', 'ausencia-3.webp', 'ausencia-4.webp'], teaserStill: 'ausencia-1.webp',
  },
  {
    id: 'ana', slug: 'ana', title: 'ANA', poster: 'ana-ordago.jpg', titleArt: 'ana-titulo.svg', year: 2025, duration: '11 min', genre: 'Documental',
    directors: 'Andrés Gese y Mario Martín',
    description: 'Ana Robisco es una joven de 24 años que trabaja de au pair en Italia. Después de una adolescencia difícil, le ha surgido la oportunidad de mandar su mensaje a través de la música.',
    frames: ['ana-fondo.jpg'],
  },
];

function projectPoster(project) {
  const image = document.createElement('img');
  image.src = '../assets/cine/' + project.poster;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  return image;
}
