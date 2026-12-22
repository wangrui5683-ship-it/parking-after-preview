// Compact extract of assets/reserve-site/nationwide.json, filtered to the nearest
// three reservable results for each of the six preview locations. Keep the public
// listing paths and the snapshot rates, without loading 186 HTML cards per frame.
// Name, city, latitude, longitude, starting rate, snapshot availability, detail path.
const directory = 'https://truckerpath.com/locations/truck-parking-near-me/';
const candidates = [
  ['ALC Long Beach Yard', 'Long Beach, CA', 33.81497, -118.17037, '$400 / month', 50, 'california/long-beach/alc-long-beach-yard-11320182/'],
  ['Truck Parking at Pac Anchor.', 'Wilmington, CA', 33.775201067768, -118.25896417999, '$40 / night', 25, 'california/wilmington/truck-parking-at-pac-anchor-11154028/'],
  ['Orange County Truck Stop K&C', 'Santa Ana, CA', 33.70484, -117.85855, '$70 / night', 10, 'california/santa-ana/orange-county-truck-stop-k-c-11321282/'],
  ['Koch Truck Parking', 'Santa Ana, CA', 33.70362, -117.85151, '$60 / night', 10, 'california/santa-ana/koch-truck-parking-11321673/'],
  ['Premium Parking West Valley Mall', 'Tracy, CA', 37.76194, -121.45877, '$15 / night', 4, 'california/tracy/premium-parking-west-valley-mall-11323658/'],
  ['Truck Parking ConGlobal Wilbur', 'Antioch, CA', 38.016110222033, -121.75975910843, '$15 / night', 475, 'california/antioch/truck-parking-conglobal-wilbur-11321427/'],
  ['Premium Parking Southland Mall', 'Hayward, CA', 37.648778, -122.104936, '$30 / night', 15, 'california/hayward/premium-parking-southland-mall-11324085/'],
  ['Dallek Real Estate LLC', 'Chicago, IL', 41.77095, -87.78356, '$25 / night', 10, 'illinois/chicago/dallek-real-estate-llc-11323370/'],
  ['Premium Parking Ford City Mall', 'Chicago, IL', 41.754478, -87.739838, '$20 / night', 10, 'illinois/chicago/premium-parking-ford-city-mall-11324082/'],
  ['Premium Parking Pullman Park', 'Chicago, IL', 41.697909424115, -87.596748134918, '$15 / night', 5, 'illinois/chicago/premium-parking-pullman-park-11323637/'],
  ['Premium Parking Southland Mall Memphis', 'Memphis, TN', 35.01913, -90.02184, '$10 / night', 5, 'tennessee/memphis/premium-parking-southland-mall-memphis-11323665/'],
  ['Truck Parking ConGlobal Memphis', 'Memphis, TN', 35.06426, -90.04273, '$15 / night', 400, 'tennessee/memphis/truck-parking-conglobal-memphis-11321425/'],
  ['Realize Truck Parking @ Memphis, TN', 'Memphis, TN', 35.115867552173, -90.066402711639, '$20 / night', 143, 'tennessee/memphis/realize-truck-parking-memphis-tn-11155927/']
].map(([name,city,lat,lng,rate,left,path]) => ({name,city,lat,lng,rate,left,url:directory + path}));

function milesBetween(a,b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}

export function nearbyLink(url, name, meta, action, marker) {
  const link = document.createElement('a');
  link.className = 'poi-nearby-item';
  if (marker) link.style.setProperty('--nearby-icon', `url("${marker}")`);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  const copy = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = name;
  const note = document.createElement('small');
  note.textContent = meta;
  copy.append(title, note);
  const label = document.createElement('span');
  label.className = 'nearby-link';
  label.textContent = action;
  label.insertAdjacentHTML('beforeend', window.ParkingSite.icon('chevron-right'));
  link.append(copy, label);
  return link;
}

export function setupNearby(main) {
  const host = main.querySelector('#poi-nearby');
  const form = document.querySelector('#preview-settings');
  if (!host || !form || host.dataset.layout === 'local') return;
  // Prevent the shared renderer from reinstating the Texas demo iframe on lot changes.
  host.dataset.layout = 'local';
  function render() {
    const index = Number(form.elements.lot.value);
    const lot = window.parkingPoiLots[index];
    const found = candidates
      .filter(other => other.city.endsWith(', ' + lot.moduleData.state) && other.name !== lot.n)
      .map(other => ({...other, miles: milesBetween(lot, other)}))
      .filter(other => other.miles <= 50)
      .sort((a,b) => a.miles - b.miles)
      .slice(0,3);
    host.closest('section').hidden = false;
    if (!found.length) {
      const area = window.ParkingDirectory.lots[index];
      const link = nearbyLink(area.cityUrl, 'Truck parking in ' + area.cityLabel,
        'Check local parking options and availability.', 'Find parking');
      link.classList.add('nearby-fallback');
      host.replaceChildren(link);
      return;
    }
    host.replaceChildren(...found.map(other => nearbyLink(other.url, other.name,
      [other.city, other.miles.toFixed(1) + ' mi straight-line', 'From ' + other.rate,
        other.left + (other.left === 1 ? ' space' : ' spaces') + ' left today'].join(' · '),
      'View lot')));
  }
  // The preview form repaints the shared detail page first.
  form.addEventListener('change', event => {
    if (event.target === form.elements.lot) render();
  });
  render();
}
