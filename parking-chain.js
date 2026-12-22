// Public Lincoln POI and booking snapshot, 2026-12-17. This frame alone gets
// the extra lot. Rates and stock in the design preview do not query live data.
(() => {
  'use strict';
  const frame=window.frameElement?.dataset;
  if (frame?.parkingChain !== '1' && !['work','photos','booking'].includes(frame?.parkingModule)) return;
  // Both the full listing and isolated step one use the same inventory notice.
  window.parkingInventoryNotes = doc => {
    const rail=doc.querySelector('.services-booking');
    if (!rail.querySelector('.chain-reservable-link')) {
      rail.insertAdjacentHTML('beforeend',
        '<a class="tp-site-link chain-reservable-link" href="https://truckerpath.com/reserve-truck-parking/">See all reservable lots</a>');
    }
    const stock=rail.querySelector('[data-stock]');
    if (stock && !rail.querySelector('.chain-shared-inventory')) {
      stock.insertAdjacentHTML('afterend','<p class="chain-shared-inventory"><small>Truck + Trailer, Trailer Only and Truck Only share the same spaces here, so their availability changes together.</small></p>');
    }
  };
  if (frame.parkingModule==='booking') return;
  const get = selector => document.querySelector(selector);
  const directory = 'https://truckerpath.com/locations/';
  const state = 'truck-parking-near-me/nebraska/';
  const city = state + 'lincoln/';
  const title = 'Chain Link Industrial Outdoor Service';
  const media = 'assets/parking-chain/';
  // Combine the public parking labels and the confirmed inventory in one list.
  const available = new Map([
    ['overnightParking','Overnight parking'],
    ['lightedParking','Lit at night'],
    ['cctv','CCTV']
  ]);
  const work = window.ParkingAmenitySchema.map(({key}) => ({
    key, available:available.has(key), displayLabel:available.get(key)
  }));
  window.chainAmenities=work;
  if (frame.parkingChain !== '1') return;
  document.documentElement.dataset.parkingChain = '';
  const lot = {
    n:title, detailPath:'/locations/' + city + 'chain-link-industrial-outdoor-service-11321348/',
    addr:'245 SW 40th St, Lincoln, NE 68528', lat:40.8115, lng:-96.7787,
    m:'I-80 · 395 · Lincoln, NE', tz:'CST', tzn:'Central', left:50,
    galleryCover:media + 'map.svg', merchantCover:media + 'photo-2.png', entryPhoto:media + 'photo-1.png',
    galleryImageUrls:['photo-4.jpg','photo-2.png','photo-3.png'].map(file => media + file),
    feedback:{score:null,count:null,reviews:[]},
    vt:[
      {k:'TRUCK_TRAILER',l:'Truck + Trailer',d:20,m:200},
      {k:'TRAILER_ONLY',l:'Trailer Only',d:20,m:150},
      {k:'TRUCK_ONLY',l:'Truck Only',d:20,m:150}
    ],
    moduleData:{
      source:'public-parking-snapshot', locationId:'8e10765f-52e0-4a99-8be2-643632dd9bc7',
      city:'Lincoln',state:'NE',phone:'14022173727',highway:'I-80 · 395',
      timezone:'America/Chicago', alwaysOpen:true, operatingHours:null,
      amenities:{status:'ok',items:work}
    }
  };
  window.parkingChainIndex = window.parkingPoiLots.push(lot) - 1;
  window.ParkingDirectory.lots[window.parkingChainIndex] = {
    cityUrl:directory + city, cityLabel:'Truck Parking in Lincoln, Nebraska'
  };
  get('#poi-nearby').dataset.layout = 'local';
  get('#preview-settings').elements.lot.add(new Option(title, window.parkingChainIndex));
  get('[data-highway-row]').insertAdjacentHTML('afterend',
    '<div class="tpl-slot-row"><dt data-info-icon="my-location-outlined"><span>Coordinates</span></dt><dd data-coordinates></dd></div>');

  function alignBooking() {
    get('.tp-services-lot__ribbon-label').textContent = 'Reservable • Paid Lot';
    const host = get('#poi-booking-host');
    function render() {
      const stock = host.querySelector('[data-stock]');
      if (!stock) return;
      if (!host.querySelector('.chain-shared-inventory')) {
        const refresh = host.querySelector('[data-refresh]');
        refresh.querySelector('.refresh-detail')?.remove();
        refresh.setAttribute('aria-label','Refresh pricing and inventory');
        window.parkingInventoryNotes(document);
      }
      const hours = host.querySelector('[data-hours]');
      if (hours?.textContent.endsWith('· 24 hours')) {
        hours.textContent = hours.textContent.replace('· 24 hours','· Open 24 hours');
      }
      const checkout = host.querySelector('[data-checkout-time]');
      const time = checkout?.textContent.match(/^(\d\d):(\d\d)$/);
      if (time) {
        const hour = Number(time[1]);
        checkout.textContent = (hour % 12 || 12) + ':' + time[2] + (hour >= 12 ? ' PM' : ' AM');
      }
    }
    render();
    new MutationObserver(render).observe(host, {childList:true,subtree:true});
  }

  // Run after the reusable gallery has moved the original blocks into columns.
  window.completeParkingChain = () => {
    get('a[data-state-name]').textContent = 'Truck Parking in Nebraska';
    get('#poi-qa').hidden = true;
    get('#poi-reviews').hidden = true;
    get('[data-lot-description]').hidden = true;
    get('.poi-address-list .tpl-slot-stack').closest('.tpl-slot-row').hidden = true;
    get('.poi-address-actions a:not([data-route])').hidden = true;
    get('[aria-labelledby="poi-stay-heading"]').remove();
    const facts = get('#poi-amenities');
    facts.replaceChildren();
    window.renderParkingExplorationAmenities(facts,work,{listedOnly:true});
    alignBooking();
  };
})();
