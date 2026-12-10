// Use the same outlined directions glyph as the POI detail header.
(() => {
  const glyph = '<svg class="tp-site-icon tp-site-icon_directions tp-site-icon_size-sm" viewBox="0 -960 960 960" aria-hidden="true" focusable="false"><path fill="currentColor" d="M320-360h80v-120h140v100l140-140-140-140v100H360q-17 0-28.5 11.5T320-520v160ZM480-80q-15 0-29.5-6T424-104L104-424q-12-12-18-26.5T80-480q0-15 6-29.5t18-26.5l320-320q12-12 26.5-18t29.5-6q15 0 29.5 6t26.5 18l320 320q12 12 18 26.5t6 29.5q0 15-6 29.5T856-424L536-104q-12 12-26.5 18T480-80ZM320-320l160 160 320-320-320-320-320 320 160 160Zm160-160Z"/></svg>';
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
