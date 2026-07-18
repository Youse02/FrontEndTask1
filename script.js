(function(){

  const photos = [
    { src:"images/mountains-1.svg", title:"Alpine Peaks",   category:"mountains" },
    { src:"images/mountains-2.svg", title:"Sunset Ridge",   category:"mountains" },
    { src:"images/ocean-1.svg",     title:"Calm Bay",       category:"ocean" },
    { src:"images/ocean-2.svg",     title:"Tide Pools",     category:"ocean" },
    { src:"images/forest-1.svg",    title:"Pine Grove",     category:"forest" },
    { src:"images/forest-2.svg",    title:"Autumn Trail",   category:"forest" },
    { src:"images/desert-1.svg",    title:"Dune Fields",    category:"desert" },
    { src:"images/desert-2.svg",    title:"Canyon Glow",    category:"desert" }
  ];

  const galleryEl = document.getElementById('gallery');
  const filtersEl = document.getElementById('filters');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbMeta = document.getElementById('lb-meta');
  const lbCounter = document.getElementById('lb-counter');

  let activeCategory = 'all';
  let visibleIndexes = [];
  let currentPos = 0;

  function renderGallery(){
    galleryEl.innerHTML = '';
    photos.forEach((photo, idx) => {
      const card = document.createElement('div');
      card.className = 'gallery-item';
      card.dataset.category = photo.category;
      card.dataset.index = idx;

      card.innerHTML = `
        <div class="thumb-wrap">
          <img src="${photo.src}" alt="${photo.title}" loading="lazy">
          <div class="thumb-overlay"><span class="icon">&#128269;</span></div>
        </div>
        <div class="caption">
          <p class="title">${photo.title}</p>
          <span class="tag">${photo.category}</span>
        </div>
      `;

      card.addEventListener('click', () => openLightbox(idx));
      galleryEl.appendChild(card);
    });
  }

  function applyFilter(category){
    activeCategory = category;
    document.querySelectorAll('.gallery-item').forEach(item => {
      const match = category === 'all' || item.dataset.category === category;
      item.classList.toggle('hidden', !match);
    });
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === category);
    });
  }

  function getVisibleIndexes(){
    return photos
      .map((p, i) => ({ p, i }))
      .filter(({p}) => activeCategory === 'all' || p.category === activeCategory)
      .map(({i}) => i);
  }

  function openLightbox(photoIndex){
    visibleIndexes = getVisibleIndexes();
    currentPos = visibleIndexes.indexOf(photoIndex);
    if (currentPos === -1) currentPos = 0;
    renderLightboxImage();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox(){
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function renderLightboxImage(){
    const photo = photos[visibleIndexes[currentPos]];
    lbImg.classList.remove('show');
    setTimeout(() => {
      lbImg.src = photo.src;
      lbImg.alt = photo.title;
      lbTitle.textContent = photo.title;
      lbMeta.textContent = photo.category;
      lbCounter.textContent = (currentPos + 1) + " / " + visibleIndexes.length;
      requestAnimationFrame(() => lbImg.classList.add('show'));
    }, 120);
  }

  function showNext(){
    currentPos = (currentPos + 1) % visibleIndexes.length;
    renderLightboxImage();
  }

  function showPrev(){
    currentPos = (currentPos - 1 + visibleIndexes.length) % visibleIndexes.length;
    renderLightboxImage();
  }

  // filter chip clicks
  filtersEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    applyFilter(chip.dataset.filter);
  });

  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-next').addEventListener('click', showNext);
  document.getElementById('lb-prev').addEventListener('click', showPrev);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });

  renderGallery();
  applyFilter('all');
})();
