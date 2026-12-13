
const DATA_URL = 'galleries.json';

async function loadGalleries() {
  const r = await fetch(DATA_URL);
  if (!r.ok) throw new Error('Impossibile leggere galleries.json');
  return r.json();
}

function escapeHTML(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function galleryUrl(id) {
  return `gallery.html?g=${encodeURIComponent(id)}`;
}

async function renderHome() {
  const host = document.getElementById('gallery-list');
  if (!host) return;

  document.title = 'FILIPPO MARCOLLI — Fotografia';

  const categories = [
    {
      id: 'concerti',
      title: 'Concerti',
      subtitle: 'Live music · Backstage · Festival',
      cover: 'images/concerti/jax/01.webp'
    },
    {
      id: 'eventi',
      title: 'Still Life & Extra',
      subtitle: 'Product · Creative · Personal Projects',
      cover: 'images/demo-evento/01.svg'
    },
    {
      id: 'sport',
      title: 'Sport',
      subtitle: 'Azione · Competizione · Emozioni',
      cover: 'images/sport/pallavolo/05.webp'
    }
  ];

  const count = document.getElementById('gallery-count');
  if (count) count.textContent = '03 CATEGORIE';

  host.innerHTML = categories.map(c => `
    <article class="gallery-card">
      <a class="gallery-cover" href="category.html?c=${c.id}">
        <img src="${c.cover}" alt="${c.title}" loading="lazy">
        <span class="cover-cta">Esplora categoria <span class="cover-arrow">↗</span></span>
      </a>
      <h2>${c.title}</h2>
      <p>${c.subtitle}</p>
    </article>
  `).join('');
}

async function renderGallery() {
  const grid = document.getElementById('photo-grid');
  if (!grid) return;

  try {
    const data = await loadGalleries();
    const id = new URLSearchParams(location.search).get('g');
    const g = data.galleries.find(x => x.id === id);

    if (!g) {
      document.getElementById('gallery-title').textContent = 'Galleria non trovata';
      grid.innerHTML = '<p class="empty-state">Torna all’archivio e scegli una galleria.</p>';
      return;
    }

    const photos = Array.isArray(g.photos) ? g.photos : [];
    const videos = Array.isArray(g.videos) ? g.videos : [];

    // Foto e video diventano un'unica sequenza.
    const items = [
      ...photos.map(item => ({ ...item, type: 'photo' })),
      ...videos.map(item => ({ ...item, type: 'video' }))
    ];

    document.title = `${g.title} — Filippo Marcolli`;
    document.getElementById('gallery-title').textContent = g.title;
    document.getElementById('gallery-category').textContent =
      g.category || 'GALLERIA FOTOGRAFICA';
    document.getElementById('gallery-description').textContent =
      g.description || g.subtitle || '';

    const count = document.getElementById('photo-count');

    count.textContent = [
      photos.length ? `${String(photos.length).padStart(2, '0')} FOTOGRAFIE` : '',
      videos.length ? `${String(videos.length).padStart(2, '0')} VIDEO` : ''
    ].filter(Boolean).join(' · ');

    grid.innerHTML = items.map((item, i) => {
      if (item.type === 'video') {
        return `
          <div class="photo-tile video-tile" role="button" tabindex="0"
            data-index="${i}" aria-label="Riproduci video ${i + 1}">

            <video
              class="video-thumbnail"
              data-src="${escapeHTML(item.src)}"
              muted
              playsinline
              preload="none"
              aria-hidden="true">
            </video>

            <span class="photo-overlay video-overlay">Riproduci video</span>
            <span class="video-badge">VIDEO</span>
          </div>
        `;
      }

      return `
        <div class="photo-tile" role="button" tabindex="0"
          data-index="${i}" aria-label="Visualizza foto ${i + 1}">
          <img src="${escapeHTML(item.src)}"
            alt="${escapeHTML(item.alt || item.caption || g.title)}"
            loading="lazy">
          <span class="photo-overlay">Visualizza foto</span>
        </div>
      `;
    }).join('') || '<p class="empty-state">Questa galleria è ancora vuota.</p>';

    setupVideoThumbnails(grid);
    setupLightbox(items);

  } catch (e) {
    console.error('Errore caricamento galleria:', e);
    grid.innerHTML = '<p class="empty-state">Errore nel caricamento della galleria.</p>';
  }
}

// Genera automaticamente la copertina usando il fotogramma centrale del video.
function setupVideoThumbnails(grid) {
  const thumbnails = grid.querySelectorAll('.video-thumbnail');

  thumbnails.forEach(video => {
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    video.addEventListener('loadedmetadata', () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      // Cerca il fotogramma esattamente a metà video.
      video.currentTime = video.duration / 2;

    }, { once: true });

    video.addEventListener('seeked', () => {
      if (!video.videoWidth || !video.videoHeight) return;

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');

      if (!context) return;

      context.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
      );

      try {
        // Trasforma il fotogramma in un'immagine JPEG.
        const image = document.createElement('img');

        image.src = canvas.toDataURL('image/jpeg', 0.88);
        image.alt = 'Anteprima render 3D';
        image.className = 'video-thumbnail';
        image.loading = 'lazy';

        // Sostituisce il video con la sua copertina.
        video.replaceWith(image);

        // Libera le risorse del video temporaneo.
        video.pause();
        video.removeAttribute('src');
        video.load();

      } catch (error) {
        console.warn('Impossibile creare anteprima video:', error);
      }

    }, { once: true });

    video.addEventListener('error', () => {
      console.warn('Errore caricamento anteprima:', video.dataset.src);
    }, { once: true });

    video.src = video.dataset.src;
    video.load();
  });
}

function setupLightbox(items) {
  const box = document.getElementById('lightbox');
  const img = document.getElementById('lightbox-image');
  const caption = document.getElementById('lightbox-caption');
  const counter = document.getElementById('lightbox-index');
  const figure = box.querySelector('figure');

  // Il player viene creato qui: non serve modificare gallery.html.
  let player = document.getElementById('lightbox-video');

  if (!player) {
    player = document.createElement('video');
    player.id = 'lightbox-video';
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.setAttribute('aria-label', 'Riproduzione video');

    figure.insertBefore(player, figure.querySelector('figcaption'));
  }

  let current = 0;

  function show(i) {
    if (!items.length) return;

    current = (i + items.length) % items.length;
    const item = items[current];

    if (item.type === 'video') {
      img.style.display = 'none';
      img.removeAttribute('src');

      player.style.display = 'block';
      player.pause();
      player.src = item.src;
      player.load();

      const playPromise = player.play();
      if (playPromise) playPromise.catch(() => {});

    } else {
      player.pause();
      player.removeAttribute('src');
      player.load();
      player.style.display = 'none';

      img.style.display = 'block';
      img.src = item.src;
      img.alt = item.alt || item.caption || '';
    }

    caption.textContent = item.caption || (
      item.type === 'video' ? 'Render 3D' : ''
    );

    counter.textContent =
      `${String(current + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  }

  function open(i) {
    show(i);
    box.classList.add('open');
    box.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('lightbox-close').focus();
  }

  function close() {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    player.pause();
  }

  document.querySelectorAll('.photo-tile').forEach(tile => {
    const action = () => open(Number(tile.dataset.index));

    tile.addEventListener('click', action);

    tile.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        action();
      }
    });
  });

  document.getElementById('lightbox-close').addEventListener('click', close);

  document.getElementById('lightbox-prev').addEventListener('click', () => {
    show(current - 1);
  });

  document.getElementById('lightbox-next').addEventListener('click', () => {
    show(current + 1);
  });

  box.addEventListener('click', e => {
    if (e.target === box) close();
  });

  document.addEventListener('keydown', e => {
    if (!box.classList.contains('open')) return;

    if (e.key === 'Escape') close();

    // Evita di cambiare video/foto mentre si usano i controlli del player.
    if (e.target === player) return;

    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  let startX = 0;

  box.addEventListener('touchstart', e => {
    startX = e.changedTouches[0].screenX;
  }, { passive: true });

  box.addEventListener('touchend', e => {
    if (e.target.closest('video')) return;

    const dx = e.changedTouches[0].screenX - startX;

    if (Math.abs(dx) > 50) {
      show(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
}

async function renderCategory() {
  const host = document.getElementById('category-galleries');
  if (!host) return;

  try {
    const data = await loadGalleries();
    const id = new URLSearchParams(location.search).get('c');

    const categories = {
      concerti: {
        title: 'Concerti',
        description: 'Live music, backstage e reportage dal palco.'
      },
      eventi: {
        title: 'Eventi',
        description: 'Persone, occasioni e momenti da ricordare.'
      },
      sport: {
        title: 'Sport',
        description: 'Azione, competizione ed emozioni.'
      }
    };

    const category = categories[id];

    if (!category) {
      document.getElementById('category-title').textContent = 'Categoria non trovata';
      return;
    }

    const galleries = data.galleries.filter(
      g => (g.category || '').toLowerCase() === id
    );

    document.title = `${category.title} — Filippo Marcolli`;

    document.getElementById('category-title').textContent = category.title;

    document.getElementById('category-label').textContent =
      'PORTFOLIO / ' + category.title.toUpperCase();

    document.getElementById('category-description').textContent =
      category.description;

    document.getElementById('category-count').textContent =
      `${String(galleries.length).padStart(2, '0')} GALLERIE`;

    host.innerHTML = galleries.map(g => {
      const cover = g.cover || g.photos?.[0]?.src;

      const imageStyle = g.id === 'john-de-leo'
        ? 'object-position: center 15%;'
        : g.id === 'articolo-31'
          ? 'object-position: center 35%;'
          : g.id === 'ritratto'
            ? 'object-position: center 65%;'
            : 'object-position: center center;';

      const photoCount = g.photos?.length || 0;
      const videoCount = g.videos?.length || 0;

      return `
        <article class="gallery-card">
          <a class="gallery-cover" href="${galleryUrl(g.id)}">
            ${cover
              ? `<img
                  src="${escapeHTML(cover)}"
                  alt="${escapeHTML(g.title)}"
                  loading="lazy"
                  style="${imageStyle}"
                >`
              : `<div class="cover-placeholder">${escapeHTML(g.title)}</div>`}

            <span class="cover-cta">Apri galleria <span class="cover-arrow">↗</span></span>
          </a>

          <h2>${escapeHTML(g.title)}</h2>

          <p>${escapeHTML(g.subtitle || '')} · ${photoCount} fotografie${videoCount ? ` · ${videoCount} video` : ''}</p>
        </article>`;
    }).join('') || '<p class="empty-state">Le gallerie arriveranno presto.</p>';

  } catch (e) {
    console.error('Errore caricamento categorie:', e);
    host.innerHTML = '<p class="empty-state">Errore nel caricamento delle gallerie.</p>';
  }
}

renderHome();
renderGallery();
renderCategory();
