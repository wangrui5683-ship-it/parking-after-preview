import './poi-card-tooltips.js?v=nearby-10-4';
import {places, types} from './poi-discovery-records.js';

const site='https://truckerpath.com';
const app='https://truckerpath.onelink.me/ivkh/';
const {icon,button}=window.ParkingSite;
const text=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replace(/(\d) mi\b/g,'$1&nbsp;mi').replace('truck-legal','truck&#8209;legal');
const external='target="_blank" rel="noopener"';
function rowLink(row,body) {
  return row.path ? `<a href="${site}${row.path}" ${external}>${body}</a>` : `<div>${body}</div>`;
}

function cardIcon(row, lot) {
  // Reservable lots can link to a truck stop, but the recommendation is for parking.
  const type=types[lot ? 'truck-parking-near-me' : row.path?.split('/')[2]];
  const src=(!lot && row.icon) || (type && 'type-icons/'+type[1]);
  return src ? `<img src="poi-assets/${src}" width="32" height="32" alt="">` : '';
}

function nearby(place) {
  const {cards=[],types:links=[],state}=place;
  const lot = place === places.chain;
  if (!cards.length && !links.length) return '';
  const title=lot?'Other Reservable Lots Nearby':links.length?"What's nearby?":'Shops nearby';
  return `<h2>${title}</h2>
    ${!lot && !links.length && cards.length ? '<p class="nearby-reason">These shops appear because this listing has no prices or booking options. Claim your listing for free to remove this section.</p>' : ''}
    ${cards.length ? `<div class="discover-tiles" data-count="${cards.length}">${cards.map(row=>rowLink(row,
      `${cardIcon(row, lot)}
      <div><strong>${text(row.title)}</strong><span>${text(row.info)}</span></div>
      ${row.path ? icon('chevron-right') : ''}`)).join('')}</div>` : ''}
    ${lot?'<h2>Places Nearby</h2>':''}
    ${links.length ? `<div class="discover-types">${links.map(slug=>{
      const [name,image]=types[slug];
      return `<a href="${site}/locations/${slug}/${state.toLowerCase()}/" ${external}>
        <img src="poi-assets/type-icons/${image}" width="20" height="20" alt="">${name} in ${state}</a>`;
    }).join('')}</div>` : ''}`;
}

const reasons=[
  'Turn-by-turn truck-safe routing sized for your rig',
  'Truck stops, parking and services around the shop, on one map',
  'Ratings and notes from over a million drivers',
  'Works offline, downloaded by state'
];
function promotion(place) {
  const lot=place===places.chain;
  const shop=!lot && !place.headline;
  const title=lot?'Get you to the gate, not the mailing address':shop?'Get you to the bay door, not the mailing address':place.headline;
  const action=shop?'Check the route before you go':lot?'Check the Route':'Get the free app';
  const route=shop?'n0eiei2g?c=services_detail_card':lot?'yy9fafpf?c=parking_detail_route':'n0eiei2g?c=locations_detail_band';
  const store=shop?'yy9fafpf?c=services_detail_badge_':lot?'yy9fafpf?c=parking_badge_':'n0eiei2g?c=locations_detail_badge_';
  const primary=`<a class="discover-primary" href="${app}${route}" ${external}>${action}</a>`;
  const badges=`<div class="discover-badges">
    <a href="${app}${store}ios" ${external}><img src="assets/reserve-site/assets/svg/app-store-white.svg" alt="Download on the App Store"></a>
    <a href="${app}${store}android" ${external}><img src="assets/reserve-site/assets/svg/google-play-white.svg" alt="Get it on Google Play"></a>
  </div>`;
  return `<div class="discover-band ${shop?'with-qr':''}">
    <div class="discover-copy">
      ${shop?'<span class="discover-kicker">Trucker Path app · 1M+ drivers</span>':''}
      <h2>${text(title)}</h2>
      ${shop?`<ul>${reasons.map(reason=>`<li>${icon('check')}${reason}</li>`).join('')}</ul>
        ${primary}`:`
        <p>${lot?"The route uses the truck's height, weight, and length. The route opens in the app.":'They change by the minute, so they live where they can update.'}</p>
        <div class="discover-actions">${primary}${badges}${lot?'<span>Free to download</span>':''}</div>
        ${lot?'':'<p class="discover-trust">Trusted by 1M+ commercial drivers · free on iOS and Android</p>'}`}
    </div>
    ${shop?`<div class="discover-download">
      <a class="discover-qr" href="${app}yy9fafpf?c=services_detail_qr" ${external}>
        <img src="poi-assets/dealer/app-qr.svg" width="147" height="147" alt="">Scan to get the app</a>
      <span>Free to download</span>
      ${badges}
    </div>`:''}
  </div>
  ${place.headline?`<div class="discover-foot">
    ${place.claim?`<span>Run this location? <a href="${site}/truckerpath-business" ${external}>Claim your listing</a></span>`:''}
    <span>Fleet of 3+? <a href="${site}/navigation?page=locations&amp;placement=detail_footnote&amp;utm_source=locations_detail_footnote" ${external}>Try NavPro</a></span>
  </div>`:''}`;
}

function nearest(place) {
  if (!place.nearest?.length) return '';
  return `<h2>Nearest to this ${place===places.chain?'lot':'shop'}</h2>
    <p>Straight-line distance from ${text(place.name)}, closest first.</p>
    <div class="discover-list">${place.nearest.map(row=>rowLink(row,
      `<span><strong>${text(row.title)}</strong>${text(row.info)}</span>
      ${row.distance?`<span><strong>${row.distance}</strong>${row.direction||'from here'}</span>`:''}`)).join('')}</div>
    <p>Sorted by distance.</p>`;
}


const renderers={nearby,appband:promotion,nearest};
export function renderDiscovery(host,key,place) {
  const html=renderers[key](place);
  if (!html) return false;
  host.classList.add('discover-example');
  host.innerHTML=html;
  host.querySelectorAll('.discover-primary').forEach(el=>button(el));
  return true;
}

// Reuse the same records and components as the individual state boards.
// Nearby providers and nearest shops are independent slots on the source pages.
export function mountDetailDiscovery(id,provider) {
  const bottom=document.querySelector('.services-more .lot-bottom');
  const stack=document.createElement('div');
  stack.className='detail-discovery';
  const place=places[id];
  const shop=id==='mhc';
  const keys=['nearby','appband'];
  if (shop || id==='chain') keys.push('nearest');
  for (const key of keys) {
    if (key==='nearby' && shop && (provider.isClaimed || provider.listingTier!=='free')) continue;
    const section=document.createElement('section');
    section.dataset.discovery=key;
    if (!renderDiscovery(section,key,place)) continue;
    const title=section.querySelector('h2');
    title.id='detail-'+key+'-heading';
    section.setAttribute('aria-labelledby',title.id);
    stack.append(section);
  }
  bottom.replaceChildren(stack);
}
