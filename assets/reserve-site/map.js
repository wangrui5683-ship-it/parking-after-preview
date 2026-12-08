// The local preview uses the project's Leaflet base map with the landing page's own lot pins.
(() => {
  const host = document.querySelector('[data-services-map]');
  const canvas = host?.querySelector('[data-services-map-canvas]');
  if (!canvas || !window.L) return;
  const map = L.map(canvas, {scrollWheelZoom: false, zoomControl: false})
    .setView([Number(host.dataset.mapLat), Number(host.dataset.mapLon)], Number(host.dataset.mapZoom));
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(map);
  L.control.zoom({position:'topright'}).addTo(map);
  const group = L.layerGroup().addTo(map);
  const markers = new Map();
  let previousView;
  function drawLots() {
    group.clearLayers();
    markers.clear();
    for (const row of document.querySelectorAll('[data-services-row][data-lat][data-lon]')) {
      if (!row.dataset.lat || !row.dataset.lon) continue;
      const coords = [Number(row.dataset.lat), Number(row.dataset.lon)];
      if (!coords.every(Number.isFinite)) continue;
      const id = row.dataset.servicesRow;
      const kind = row.dataset.parkingKind;
      const type = kind === 'full' || kind === 'free' ? kind : 'reservable';
      const icon = L.icon({
        iconUrl: 'assets/reserve-site/assets/services/truck-landing/map/pin-' + type + '.svg',
        iconSize:[32,40], iconAnchor:[16,40]
      });
      const marker = L.marker(coords, {icon, title:row.dataset.name}).addTo(group);
      marker.on('click', () => document.dispatchEvent(new CustomEvent('tp-services-pin-pick', {cancelable:true, detail:{id}})));
      markers.set(id,marker);
    }
    if (host.dataset.mapRadius && host.dataset.mapLat && host.dataset.mapLon)
      map.setView([Number(host.dataset.mapLat), Number(host.dataset.mapLon)], 8);
  }
  document.addEventListener('tp-services-query', drawLots);
  document.addEventListener('tp-services-view-save', () => { previousView = [map.getCenter(), map.getZoom()]; });
  document.addEventListener('tp-services-view-restore', () => { if (previousView) map.setView(...previousView); });
  document.addEventListener('tp-services-row-zoom', ({detail}) => {
    const marker = markers.get(String(detail.id));
    if (marker) map.setView(marker.getLatLng(), detail.zoom);
  });
  document.addEventListener('tp-services-row-hover', ({detail}) => {
    markers.get(String(detail.id))?.setZIndexOffset(detail.on ? 1000 : 0);
  });
  new ResizeObserver(() => map.invalidateSize()).observe(canvas);
  drawLots();
})();
