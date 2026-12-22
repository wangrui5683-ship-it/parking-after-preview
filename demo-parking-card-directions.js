(() => {
  const glyph = `<svg class="tp-site-icon tp-site-icon_directions" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="m22 2-7 20-4-9-9-4Z" fill="none" stroke="currentColor" stroke-width="1.67" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
  </svg>`;
  for (const route of document.querySelectorAll('[data-parking-card-directions]')) {
    route.insertAdjacentHTML('afterbegin', glyph);
  }
  for (const save of document.querySelectorAll('.tp-services-lot .tp-services-lot__actions > .tp-services-lot__save')) {
    const card = save.closest('.tp-services-lot');
    const name = card.querySelector('.tp-services-lot__name').textContent.trim();
    const links = [...save.parentElement.querySelectorAll('a')];
    const route = links.find(link => link.hasAttribute('data-route') || link.textContent.trim().toLowerCase() === 'navigate') || document.createElement('a');
    if (card.classList.contains('lc')) {
      route.href = '#results';
      route.dataset.route = '1';
    } else if (!route.href || route.getAttribute('href').startsWith('#')) {
      const params = new URLSearchParams({d:name});
      if (card.dataset.lat && card.dataset.lon) {
        params.set('dlat', card.dataset.lat);
        params.set('dlng', card.dataset.lon);
      }
      route.href = 'https://truckerpath.com/truck-route-planner/result?' + params;
      route.target = '_blank';
      route.rel = 'noopener';
    }
    route.className = save.className.replace('tp-services-lot__save', 'parking-card-directions').replace(/\bsave\b/g, '');
    route.title = 'Navigate to ' + name;
    route.setAttribute('aria-label', route.title);
    route.innerHTML = glyph;
    save.before(route);
  }
})();
