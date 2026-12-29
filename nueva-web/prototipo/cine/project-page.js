// Isolate the actual poster lettering, retaining antialiased edges and transparency.
const posterTitleCrops = {
  m: { reference: [905, 1280], rect: [510, 200, 358, 227], colour: [235, 184, 159], kind: 'salmon', components: 2 },
  ausencia: { reference: [999, 1414], rect: [96, 130, 808, 226], colour: [247, 244, 235], kind: 'cream' },
  jaen: { reference: [774, 1098], rect: [209, 66, 355, 418], colour: [240, 214, 108], kind: 'purple', repairJ: true }
};

async function extractPosterTitle(poster, crop) {
  const source = new Image();
  source.src = poster.src;
  await source.decode();
  const [rw, rh] = crop.reference;
  const [x, y, w, h] = crop.rect;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(source, x * source.naturalWidth / rw, y * source.naturalHeight / rh,
    w * source.naturalWidth / rw, h * source.naturalHeight / rh, 0, 0, w, h);
  const pixels = context.getImageData(0, 0, w, h);
  const data = pixels.data;
  const alpha = new Float32Array(w * h);
  const clamp = n => Math.max(0, Math.min(1, n));
  for (let i = 0; i < alpha.length; i++) {
    const j = i * 4;
    const r = data[j], g = data[j + 1], b = data[j + 2];
    let a = 0;
    if (crop.kind === 'salmon') {
      // The title is pale peach, unlike the dark photographic background.
      a = Math.min(clamp((r - 145) / 75), clamp((g - 100) / 70),
        clamp((b - 85) / 60), clamp((r - b - 20) / 35));
    } else if (crop.kind === 'cream') {
      const l = .2126 * r + .7152 * g + .0722 * b;
      a = clamp((l - 135) / 96) * clamp((65 - (Math.max(r, g, b) - Math.min(r, g, b))) / 35);
    } else {
      // Keep the poster's purple lettering, recoloured to its yellow accent
      // for contrast against the dark film background.
      a = clamp((140 - g) / 95) * clamp((b - g - 6) / 24);
      const px = i % w + x, py = Math.floor(i / w) + y;
      if (py > 436 && (px < 260 || px > 385)) a = 0;
      // Below the join, the poster contains hair and a fascinator, not clean lettering.
      if (crop.repairJ && py >= 454) a = 0;
    }
    alpha[i] = a;
  }

  // Reject isolated texture and background specks, preserving letter contours.
  const visited = new Uint8Array(alpha.length);
  const components = [];
  for (let i = 0; i < alpha.length; i++) {
    if (visited[i] || alpha[i] < .45) continue;
    const stack = [i], component = [];
    visited[i] = 1;
    while (stack.length) {
      const p = stack.pop();
      component.push(p);
      const px = p % w, py = Math.floor(p / w);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = px + dx, ny = py + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const q = ny * w + nx;
          if (!visited[q] && alpha[q] >= .45) {
            visited[q] = 1;
            stack.push(q);
          }
        }
      }
    }
    if (component.length >= 9) components.push(component);
  }
  components.sort((a, b) => b.length - a.length);
  const keep = new Uint8Array(alpha.length);
  const selected = crop.components ? components.slice(0, crop.components) : components;
  if (!selected.length) throw new Error('Poster lettering unavailable');
  for (const component of selected) {
    for (const p of component) {
      const px = p % w, py = Math.floor(p / w);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = px + dx, ny = py + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) keep[ny * w + nx] = 1;
        }
      }
    }
  }
  let left = w, top = h, right = 0, bottom = 0;
  for (let i = 0; i < alpha.length; i++) {
    const j = i * 4;
    const a = keep[i] ? Math.round(alpha[i] * 255) : 0;
    data[j] = crop.colour[0]; data[j + 1] = crop.colour[1]; data[j + 2] = crop.colour[2]; data[j + 3] = a;
    if (a > 20) {
      const px = i % w, py = Math.floor(i / w);
      left = Math.min(left, px); top = Math.min(top, py);
      right = Math.max(right, px); bottom = Math.max(bottom, py);
    }
  }
  if (right <= left || bottom <= top) throw new Error('Empty poster title');
  context.putImageData(pixels, 0, 0);
  if (crop.repairJ) {
    // Restore only the obscured lower curl of the capital J. Coordinates are
    // in the original poster's 774 x 1098 reference space.
    context.save();
    context.translate(-x, -y);
    context.beginPath();
    context.rect(260, 453.5, 85, 32);
    context.clip();
    context.fillStyle = 'rgb(' + crop.colour.join(',') + ')';
    context.beginPath();
    context.moveTo(275.6, 441);
    context.bezierCurveTo(271.6, 454.8, 278.5, 466.6, 291.8, 470.6);
    context.bezierCurveTo(309.8, 476.3, 328.9, 461.0, 339.0, 433.0);
    context.lineTo(327.9, 431.0);
    context.bezierCurveTo(322.5, 450.5, 312.4, 461.7, 300.5, 464.0);
    context.bezierCurveTo(290.2, 466.1, 281.0, 456.4, 283.0, 441.0);
    context.closePath();
    context.fill();
    context.restore();
    // Include the restored descender in the tight title bounds.
    bottom = Math.max(bottom, 475 - y);
  }
  const result = document.createElement('canvas');
  result.width = right - left + 5; result.height = bottom - top + 5;
  result.getContext('2d').drawImage(canvas, 2 - left, 2 - top);
  return result.toDataURL('image/png');
}

const id = document.documentElement.dataset.projectId || new URLSearchParams(location.search).get('id');
const project = projects.find(item => item.id === id);

if (project) {
  if (!document.documentElement.dataset.projectId) {
    const destination = new URL(project.slug + '/', location.href);
    destination.search = location.search;
    destination.searchParams.delete('id');
    destination.hash = location.hash;
    location.replace(destination.href);
  }
  const assets = '../assets/cine/';
  const detail = document.querySelector('.project-detail');
  const heading = detail.querySelector('h1');
  const [credits, description] = detail.querySelectorAll('p');
  document.title = project.title + ' · Órdago Films';
  heading.textContent = project.title;
  heading.setAttribute('data-title-art', project.id);
  const poster = projectPoster(project);
  poster.alt = 'Cartel de ' + project.title;

  const page = detail.closest('.project-page');
  page.classList.add('project-immersive');
  if (project.titleArt) {
    const title = document.createElement('img');
    title.src = assets + project.titleArt;
    title.alt = project.title;
    heading.replaceChildren(title);
  }
  if (posterTitleCrops[project.id]) {
    extractPosterTitle(poster, posterTitleCrops[project.id]).then(src => {
      const title = document.createElement('img');
      title.src = src;
      title.alt = project.title;
      heading.replaceChildren(title);
    }).catch(() => { /* Keep the readable text or previous title if extraction fails. */ });
  }

  if (project.frames) {
    const backdrop = document.createElement('div');
    backdrop.className = 'project-background';
    backdrop.setAttribute('aria-hidden', 'true');
    page.prepend(backdrop);
    const layers = [document.createElement('img'), document.createElement('img')];
    for (const image of layers) {
      image.alt = '';
      backdrop.append(image);
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let currentLayer = 0;
    let currentFrame = 0;
    let loading = false;
    layers[0].src = assets + project.frames[0];
    layers[0].classList.add('visible');
    const toggle = document.querySelector('.project-motion');
    let paused = false;
    let slideshow;
    const updateSlideshow = () => {
      clearInterval(slideshow);
      toggle.hidden = motion.matches || project.frames.length < 2;
      toggle.textContent = paused ? 'Reanudar fondo' : 'Pausar fondo';
      if (toggle.hidden || paused || document.hidden) return;
      slideshow = setInterval(async () => {
        if (loading) return;
        loading = true;
        const nextLayer = 1 - currentLayer;
        const nextFrame = (currentFrame + 1) % project.frames.length;
        const next = layers[nextLayer];
        next.src = assets + project.frames[nextFrame];
        try {
          await next.decode();
          if (motion.matches || paused || document.hidden) return;
          next.classList.add('visible');
          layers[currentLayer].classList.remove('visible');
          currentLayer = nextLayer;
          currentFrame = nextFrame;
        } catch {
          // Keep the current frame visible if the next image cannot be loaded.
        } finally {
          loading = false;
        }
      }, 6500);
    };
    toggle.addEventListener('click', () => {
      paused = !paused;
      updateSlideshow();
    });
    motion.addEventListener('change', updateSlideshow);
    document.addEventListener('visibilitychange', updateSlideshow);
    updateSlideshow();
  }

  if (project.teaserStill) {
    const still = document.createElement('img');
    still.className = 'project-still';
    still.src = assets + project.teaserStill;
    still.alt = 'Fotograma de ' + project.title;
    still.decoding = 'async';
    detail.append(still);
  } else {
    detail.append(poster);
  }

  const metadata = [project.year, project.duration, project.genre, project.directors && 'Dirección: ' + project.directors].filter(Boolean);
  if (metadata.length) {
    credits.textContent = metadata.join(' · ');
    credits.hidden = false;
  }
  if (project.producers) {
    const producers = document.createElement('p');
    producers.textContent = 'Una coproducción de ' + project.producers;
    credits.after(producers);
  }
  if (project.cast) {
    const cast = document.createElement('p');
    cast.textContent = 'Cast: ' + project.cast;
    credits.after(cast);
  }
  if (project.status) {
    const status = document.createElement('p');
    status.textContent = 'Estado: ' + project.status;
    credits.after(status);
  }
  if (project.description) {
    description.textContent = project.description;
    description.hidden = false;
  }
}
