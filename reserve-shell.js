async function readParkingDevicePlace() {
  if (!navigator.geolocation) throw new Error('Geolocation unavailable');
  const {coords} = await new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {timeout:10000}));
  const lat = coords.latitude, lon = coords.longitude;
  let label;
  try {
    const response = await fetch('/services/reverse-geocode?' + new URLSearchParams({lat, lon}));
    if (response.ok) label = (await response.json()).label;
  } catch { /* Use coordinates when the reverse lookup is unavailable. */ }
  return {lat, lon, label:label || [lat.toFixed(3), lon.toFixed(3)].join(', ')};
}

function fillParkingDevicePlace(form, {lat, lon, label}) {
  const where = form.elements.where;
  where.value = label;
  where.dataset.deviceLocation = label;
  where.setAttribute('data-services-filled', 'place');
  form.elements.where_city.value = form.elements.where_state.value = '';
  form.elements.lat.value = lat;
  form.elements.lon.value = lon;
}

(() => {
  const frame = document.getElementById('reserve-flow');
  const form = document.querySelector('[data-tl-search]');
  const dateField=form.elements.checkin_date;
  const today=new Date();
  const localDate=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
  dateField.min=localDate; dateField.value=localDate;
  BookingUI.mountLandingDate(form.querySelector('[data-landing-date]'), dateField);
  const where = form.elements.where;
  const nearby = document.querySelector('[data-landing-nearby]');
  const locationStatus = document.querySelector('.landing-location-status');
  let locationRequest = 0;
  function resetLocation() {
    locationRequest++;
    delete where.dataset.deviceLocation;
    nearby.removeAttribute('aria-busy');
    locationStatus.hidden = true;
  }
  where.addEventListener('input', resetLocation);
  document.addEventListener('tp-services-place', resetLocation);
  async function useLocation(showResults) {
    if (showResults && nearby.hasAttribute('aria-busy')) return;
    resetLocation();
    if (showResults) nearby.setAttribute('aria-busy', 'true');
    const request = locationRequest;
    const original = where.value;
    const current = () => request === locationRequest && original === where.value;
    let place;
    try {
      place = await readParkingDevicePlace();
    } catch {
      if (request === locationRequest) nearby.removeAttribute('aria-busy');
      if (!current()) return;
      where.focus();
      locationStatus.hidden = false;
      locationStatus.textContent = 'Location unavailable. Enter a city, exit or truck stop.';
      return;
    }
    if (request === locationRequest) nearby.removeAttribute('aria-busy');
    if (!current()) return;
    fillParkingDevicePlace(form, place);
    where.blur();
    if (showResults) {
      const search = () => {
        if (request === locationRequest && where.value === place.label) form.requestSubmit();
      };
      if (cards().length) search();
      else frame.addEventListener('load', search, {once:true});
    }
  }
  nearby.addEventListener('click', () => useLocation(true));
  form.addEventListener('click', event => {
    if (!event.target.closest('[data-services-geo]')) return;
    event.preventDefault();
    useLocation(false);
  });
  const region = document.querySelector('[data-tl-results-section]');
  const map = L.map(region.querySelector('[data-services-map-canvas]'),{scrollWheelZoom:false,zoomControl:false});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors',maxZoom:19}).addTo(map);
  region.querySelector('.tp-services-map__blocked').hidden=true;
  const lots = [
    ['26 Industrial Park',41.8457,-87.7563],['Assure Parking Secured Drop Yard 24/7',35.0614,-89.9126],
    ['Aligned Pathways Parking',34.031,-118.2652],['A & A Intermodal Terminal',37.8789,-121.3287],
    ['Albany Outdoor Storage',42.7016,-73.8924],['ALC Long Beach Yard',33.8035,-118.1965]
  ];
  const syncMapControls=mountParkingMapControls(map.getContainer().closest('.tp-services-map'),{
    value:()=>map.getZoom(), min:()=>map.getMinZoom(), max:()=>map.getMaxZoom(),
    step:direction=>map.setZoom(map.getZoom()+direction)
  });
  map.on('zoomend zoomlevelschange',syncMapControls);
  const pins=L.layerGroup().addTo(map);
  const listPane = frame.parentElement;
  const bookingHost = document.createElement('div');
  bookingHost.className = 'landing-booking booking-active';
  bookingHost.hidden = true;
  const bookingList = document.createElement('div');
  bookingList.className = 'tp-services-list';
  bookingHost.append(bookingList);
  listPane.append(bookingHost);
  let disposeBooking;
  let appliedExtras;
  let appliedWhere = '';
  let appliedOrigin = null;
  let sortBeforeLuna = null;
  frame.addEventListener('parking-booking-open', event => {
    disposeBooking?.();
    listView = {center: map.getCenter(), zoom: map.getZoom()};
    const name = event.detail.lot.n;
    setPins([name], name, {fit:true, booking:true});
    region.querySelector('.tp-tl-res__grid').classList.add('lot-selected');
    bookingHost.hidden = false;
    frame.inert = true;
    const extras = appliedExtras ?? form.dataset;
    disposeBooking = mountParkingBooking({
      ...event.detail, days:Number(extras.days) || 1, spaces:Number(extras.spaces) || 1
    }, bookingList);
  });
  frame.addEventListener('parking-booking-close', () => {
    disposeBooking?.();
    disposeBooking = null;
    bookingHost.hidden = true;
    frame.inert = false;
    if (listView) map.setView(listView.center, listView.zoom, {animate:false});
    listView = null;
  });
  let resultNames = lots.map(([name]) => name);
  let listView;
  frame.addEventListener('parking-selection', event => {
    listPane.closest('.tp-tl-res__grid').classList.toggle('lot-selected', Boolean(event.detail));
    setPins(resultNames, event.detail);
  });
  function cards(){return [...frame.contentDocument.querySelectorAll('#lsUS .tp-services-lot')]}
  function setPins(names, selected = null, {fit = false, booking = false} = {}){
    pins.clearLayers();
    const points=lots.filter(([name])=>names.includes(name));
    for(const [name,lat,lng] of points){
      const active = name === selected;
      const [width, height] = active ? [40,50] : [32,40];
      const icon=L.icon({iconUrl:'assets/web/services/truck-landing/map/pin-reservable.svg',iconSize:[width,height],iconAnchor:[width/2,height]});
      const marker = L.marker([lat,lng],{icon,title:name,alt:name,zIndexOffset:active?1000:0,interactive:!booking,keyboard:!booking}).addTo(pins);
      if (!booking) marker.on('click',()=>{
        frame.contentWindow.dispatchEvent(new CustomEvent('landing-marker', {detail:name}));
      });
      if (active && !fit) map.panInside([lat,lng], {paddingTopLeft:[20,54],paddingBottomRight:[20,12],animate:false});
    }
    if(fit && points.length)map.fitBounds(points.map(p=>p.slice(1)),{padding:[36,50],maxZoom:10,animate:false});
  }
  setPins(resultNames, null, {fit:true});
  new ResizeObserver(()=>map.invalidateSize()).observe(map.getContainer());
  function renderFilterChips() {
    const doc = frame.contentDocument;
    const list = doc.querySelector('.quick-ai-filters');
    const template = doc.getElementById('quick-ai-filter');
    const filters = parkingLunaFilters(appliedExtras);
    list.replaceChildren(...filters.map(([key, label], index) => {
      const item = template.content.firstElementChild.cloneNode(true);
      const button = item.querySelector('button');
      button.querySelector('span').textContent = label;
      button.setAttribute('aria-label', 'Remove ' + label);
      button.onclick = () => {
        removeFilter(key);
        if (key === 'price') filterLots();
        if (key === 'sortPrice') updateSort();
        renderFilterChips();
        const buttons = list.querySelectorAll('button');
        (buttons[Math.min(index, buttons.length - 1)] || doc.getElementById('quick-sort-trigger')).focus({preventScroll:true});
      };
      return item;
    }));
    list.hidden = !filters.length;
  }

  function removeFilter(key) {
    if (form.dataset[key] === appliedExtras[key]) {
      delete form.dataset[key];
      form.dispatchEvent(new Event('luna-filters-change'));
    }
    delete appliedExtras[key];
  }

  function onSortChanged(event) {
    if (appliedExtras.sortPrice && event.target.value !== 'p') {
      sortBeforeLuna = null;
      removeFilter('sortPrice');
      renderFilterChips();
    }
  }

  function updateSort() {
    const doc = frame.contentDocument;
    const sort = doc.getElementById('srtSel');
    sort.addEventListener('change', onSortChanged);
    let next = sort.value;
    if (appliedExtras.sortPrice) {
      sortBeforeLuna ??= sort.value;
      next = 'p';
    } else if (sortBeforeLuna !== null) {
      next = sortBeforeLuna;
      sortBeforeLuna = null;
    }
    if (next !== sort.value) {
      sort.value = next;
      sort.dispatchEvent(new Event('change', {bubbles:true}));
    }
  }

  function filterLots() {
    const doc = frame.contentDocument;
    const term = appliedWhere.toLowerCase();
    const maxPrice = appliedExtras.price;
    const origin = appliedOrigin;
    // Use the same 50-mile radius as the Services hero shortcut.
    const nearbyNames = origin && new Set(lots
      .filter(([, lat, lon]) => origin.distanceTo([lat, lon]) <= 50 * 1609.344)
      .map(([name]) => name));
    const subset=cards().filter(c=>(nearbyNames ? nearbyNames.has(c.querySelector('.lc-n').textContent) : c.textContent.toLowerCase().includes(term)) &&
      (maxPrice === undefined || (c.dataset.p && Number(c.dataset.p) <= Number(maxPrice))));
    cards().forEach(c=>c.hidden=!subset.includes(c));
    doc.getElementById('lh1').textContent=subset.length+' reservable '+(subset.length===1?'lot':'lots')+(term?' · '+appliedWhere:'');
    resultNames = subset.map(c=>c.querySelector('.lc-n').textContent);
    setPins(resultNames, null, {fit:true});
    if (origin && !resultNames.length) map.setView(origin, 9, {animate:false});
  }

  const submitWhenReady = () => form.requestSubmit();
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if (!frame.contentWindow.reserveLandingLots) {
      frame.addEventListener('load', submitWhenReady, {once:true});
      return;
    }
    frame.contentWindow.dispatchEvent(new Event('landing-search'));
    const doc = frame.contentDocument;
    const {price, sortPrice, days, spaces} = form.dataset;
    appliedExtras = {price, sortPrice, days, spaces};
    appliedWhere = where.value.trim();
    appliedOrigin = where.dataset.deviceLocation === where.value
      ? L.latLng(form.elements.lat.value, form.elements.lon.value) : null;
    updateSort();
    renderFilterChips();
    filterLots();
    doc.getElementById('pane-book').hidden=true;doc.getElementById('pane-det').hidden=true;doc.getElementById('pane-list').hidden=false;
    doc.getElementById('srVt').value=form.elements.vehicle.value==='All'?'':form.elements.vehicle.value;
    doc.getElementById('srBt').value=form.elements.booking.value;
    if(form.elements.checkin_date.value)doc.getElementById('srIn').value=form.elements.checkin_date.value;
    listView = null;
    region.querySelector('.tp-tl-res__grid').classList.remove('lot-selected');
    region.scrollIntoView({behavior:'smooth'});
  });
  const video=document.querySelector('[data-tl-hero-video]');
  if(video&&!document.documentElement.classList.contains('quick-map-view')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const source=video.querySelector('source');source.src=source.dataset.src;video.load();video.play().catch(()=>{});}
})();

