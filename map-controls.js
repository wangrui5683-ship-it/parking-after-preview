// Shared by the Parking results, booking map and Leaflet lot search.
function mountParkingMapControls(map, zoom) {
  const toolbar = document.createElement('div');
  toolbar.className = 'parking-map-controls';
  toolbar.setAttribute('role', 'group');
  toolbar.setAttribute('aria-label', 'Map controls');

  function button(icon, label) {
    const control = document.createElement('button');
    control.type = 'button';
    control.title = label;
    control.setAttribute('aria-label', label);
    control.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><use href="assets/map-controls.svg#'+icon+'"/></svg>';
    return control;
  }

  const fullscreen = button('maximize-2', 'Enter fullscreen');
  const group = document.createElement('div');
  group.className = 'parking-map-zoom';
  const plus = button('plus', 'Zoom in');
  const minus = button('minus', 'Zoom out');
  group.append(plus, minus);
  toolbar.append(fullscreen, group);
  map.append(toolbar);

  function syncFullscreen() {
    const expanded = document.fullscreenElement === map || map.classList.contains('map-expanded');
    const label = expanded ? 'Exit fullscreen' : 'Enter fullscreen';
    fullscreen.setAttribute('aria-label', label);
    fullscreen.title = label;
    fullscreen.querySelector('use').setAttribute('href', 'assets/map-controls.svg#'+(expanded ? 'minimize-2' : 'maximize-2'));
  }
  fullscreen.onclick = async () => {
    if (document.fullscreenElement === map) await document.exitFullscreen();
    else if (map.classList.contains('map-expanded')) map.classList.remove('map-expanded');
    else {
      try { await map.requestFullscreen(); }
      catch { map.classList.add('map-expanded'); }
    }
    syncFullscreen();
  };
  document.addEventListener('fullscreenchange', syncFullscreen);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && map.classList.contains('map-expanded')) {
      map.classList.remove('map-expanded');
      syncFullscreen();
      fullscreen.focus();
    }
  });

  function syncZoom() {
    plus.disabled = zoom.value() >= zoom.max();
    minus.disabled = zoom.value() <= zoom.min();
  }
  plus.onclick = () => { zoom.step(1); syncZoom(); };
  minus.onclick = () => { zoom.step(-1); syncZoom(); };
  syncZoom();
  return syncZoom;
}
