// Local MHC preview. Reuse the provider call behavior and existing button system;
// the ad cards use the public HTML snapshot, without impression or click beacons.
import './poi-web/assets/services/call-pointer.js';
import './poi-web/assets/services/call-actions.js';
import {cases} from './poi-extra-cases.js?v=poi-sync-565';
import {placements, related} from './poi-demo-mhc-data.js?v=poi-review-557-1';

const $ = selector => document.querySelector(selector);
const {button,icon} = window.ParkingSite;
const site = 'https://truckerpath.com';
const assets = 'poi-assets/dealer/';

// Truck-Stops-Cards-ImageLeft keeps the POI above the creative, even for a single photo.
function listCardInfo(item, phoneCard) {
  const location = [item.distance, item.highway, item.exit && `Exit ${item.exit}`, item.city].filter(Boolean);
  const address = item.street ? ` title="${[item.street,item.city].filter(Boolean).join(', ')}"` : '';
  const {rating:score, reviewCount:count} = item;
  const state = item.status?.split(' ')[0].toLowerCase();
  const hours = [
    state && `<span data-state="${state}">${item.status}</span>`,
    item.hours && `<span>${item.hours}</span>`
  ].filter(Boolean).join('');
  const reviews = count > 0
    ? `<span class="dealer-rating-dot" aria-hidden="true">·</span><span>${count.toLocaleString('en-US')} ${count === 1 ? 'review' : 'reviews'}</span>`
    : '';
  const locationFields = location.map(text=>`<span${address}>${text}</span>`);
  const summary = [
    score > 0 && `<span class="dealer-rating"><span class="dealer-score">${score.toFixed(1)}${icon('rating-mark')}</span>${reviews}</span>`,
    hours && `<span class="dealer-times">${hours}</span>`,
    item.kind && `<span class="dealer-kind">${item.kind}</span>`,
    ...(!phoneCard ? locationFields : [])
  ].filter(Boolean).join('');
  const tags = item.tags?.length ? `<ul class="dealer-facts">${item.tags.map(tag=>`<li>${tag}</li>`).join('')}</ul>` : '';
  return {
    summary:summary ? `<p class="dealer-summary">${summary}</p>` : '',
    facts:phoneCard && (locationFields.length || tags)
      ? `<div class="dealer-phone-facts">
          ${locationFields.length ? `<p class="dealer-phone-location">${locationFields.join('<span class="dealer-location-dot" aria-hidden="true">·</span>')}</p>` : ''}
          ${tags}
        </div>`
      : tags
  };
}

function sponsorCard(item,phonePreview=false) {
  const card = document.createElement('article');
  card.className = 'dealer-ad dealer-list-card';
  const tier = item.tier ?? 49;
  card.dataset.tier = tier;
  const phoneCard = tier === 49 && (phonePreview || (
    document.documentElement.dataset.demoGallery === 'regular' &&
    document.body.dataset.listingTier !== 'paid' &&
    window.frameElement?.hasAttribute('data-mobile-page')
  ));
  card.classList.toggle('dealer-phone-card',Boolean(phoneCard));
  const photos = tier === 199 && item.photoEligible ? (item.photos || []).filter(Boolean).slice(0,4) : [];
  const artwork = tier === 199 ? item.adImage || item.image : item.image;
  const detailsLink = item.href ? `href="${site+item.href}" target="_blank" rel="noopener sponsored"` : '';
  const detailsLabel = `aria-label="View details for ${item.name}"`;
  const initials = `<span class="dealer-mark" aria-hidden="true">${item.mark}</span>`;
  const category = {'Repair Shop':'repair-shops','Tire Shop':'tire-shops','Truck Parking':'truck-parking'}[item.kind];
  const logo = item.logo || (category && `poi-assets/type-icons/${category}.svg`);
  const heading = `<div class="dealer-ad-head">
    ${logo ? `<img class="dealer-mark" alt="" title="${item.kind || ''}" src="${logo}">` : initials}
    <div class="dealer-who">
      <h3><a ${detailsLink}><span>${item.name}</span>${tier >= 99 ? `<span class="dealer-verified" aria-label="Verified">${icon('verified')}Verified</span>` : ''}</a></h3>
    </div>
  </div>`;
  const imageSource = photos[0] || (artwork && assets + artwork);
  if (!imageSource) return null;
  const media = `
    <div class="dealer-media">
      <a class="dealer-creative" ${detailsLink} tabindex="-1" ${detailsLabel}><img src="${imageSource}" alt="" width="334" height="${photos.length ? 206 : 120}"></a>
      ${photos.length > 1 ? `<button type="button" aria-label="Previous photo">${icon('chevron-right')}</button>
        <span aria-live="polite">1 / ${photos.length}</span>
        <button type="button" aria-label="Next photo">${icon('chevron-right')}</button>` : ''}
    </div>`;
  const copy = item.headline ? `<div class="dealer-copy">
    <strong>${item.headline}</strong>
    ${item.description ? `<p>${item.description}</p>` : ''}
    ${item.points?.length ? `<ul>${item.points.map(point=>`<li>${point}</li>`).join('')}</ul>` : ''}
  </div>` : '';
  card.classList.toggle('dealer-photo-ad', photos.length > 0);
  const actions = `<div class="dealer-ad-actions">
      ${item.phone ? `<a href="${item.phone}">${icon('call-outlined')}<span>Call Now</span></a>` : ''}
      <a ${detailsLink} ${detailsLabel}>View Details ${icon('chevron-right')}</a>
    </div>`;
  const info = listCardInfo(item,phoneCard);
  card.innerHTML = `${heading}${info.summary}
    ${phoneCard ? actions : ''}
    ${info.facts}${media}${copy}
    ${phoneCard ? '' : actions}`;
  card.querySelector('img.dealer-mark')?.addEventListener('error',event=>{
    event.target.outerHTML = initials;
  },{once:true});
  const img = card.querySelector('.dealer-creative img');
  let index = 0;
  card.querySelectorAll('.dealer-media button').forEach((control,i)=>{
    control.onclick=()=>{
      index=(index+(i?1:-1)+photos.length)%photos.length;
      img.src=photos[index];
      card.querySelector('.dealer-media > span').textContent=(index+1)+' / '+photos.length;
    };
  });
  img.addEventListener('error', () => {
    const replacement = photos.length && sponsorCard({...item,photos:photos.filter(src=>src!==photos[index])});
    if (replacement) card.replaceWith(replacement);
    else card.remove();
  }, {once:true});
  if (!item.href) {
    card.querySelector('.dealer-ad-actions a:last-child').remove();
    const creative=card.querySelector('.dealer-creative');
    creative.removeAttribute('aria-label');
    creative.removeAttribute('tabindex');
    if (!item.phone) card.querySelector('.dealer-ad-actions').remove();
  }
  const call = card.querySelector('a[href^="tel:"]');
  if (item.href) button(card.querySelector('.dealer-ad-actions a:last-child'));
  if (call) {
    button(call,'secondary');
    // With a mouse the first click reveals the number and the second dials.
    call.addEventListener('click', event => {
      if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      event.preventDefault();
      call.textContent = item.phone.replace(/^tel:\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
      call.classList.add('is-revealed');
    }, {once:true});
  }
  return card;
}

export function businessPromo() {
  const promo = document.createElement('section');
  promo.className = 'dealer-business-promo';
  promo.setAttribute('aria-label','Trucker Path for Business');
  const frame = document.createElement('iframe');
  frame.title = 'Trucker Path for Business';
  frame.addEventListener('load', () => {
    const cta = frame.contentDocument?.querySelector('[data-framer-name="Final CTA"]');
    if (!cta) return;
    const fitSection = () => {frame.style.height = cta.offsetHeight + 'px'};
    new frame.contentWindow.ResizeObserver(fitSection).observe(cta);
    fitSection();
  });
  frame.src = 'poi-business-footer-original.html?v=2';
  promo.append(frame);
  return promo;
}

// Fixtures use the same renderer in the sheet and the full-page preview.
const photoExample = {
  name:'Chain Link Industrial Outdoor Service',mark:'CL',tier:199,photoEligible:true,
  kind:'Truck Parking',city:'Lincoln, NE',highway:'I-80',exit:'395',
  street:'245 SW 40th St',status:'Open now',hours:'24 hours',tags:['Overnight parking','Lit at night','CCTV'],
  headline:'Secure truck parking in Lincoln',description:'Daily, weekly and monthly parking near I-80, Exit 395.',
  href:'/locations/truck-parking-near-me/nebraska/lincoln/chain-link-industrial-outdoor-service-11321348/',
  photos:['photo-2.png','photo-3.png','photo-1.png','photo-4.jpg'].map(file=>'assets/parking-chain/'+file)
};
function sponsorCards(id,snapshot) {
  const pool = placements.detail_commercial_row;
  const [a,b,c,d,e,f] = pool;
  const nearby=(items,miles)=>items.map((item,i)=>i<miles.length ? {...item,distance:miles[i]+' mi'} : item);
  const premium = {...d,tier:199,adImage:d.image};
  const open = {...c,tier:99};
  const dealerCards=[a,b,c,premium,e,photoExample];
  const rows = {
    six:snapshot==='truck-stops' ? nearby([c,a,d,b,e,photoExample],[2.8,20.2,42.9,47.3])
      : snapshot==='hotels' ? nearby([a,c,b,d,e,photoExample],[2.7,21.2,28.2,42.4]) : dealerCards,
    shop:dealerCards,
    mobile:dealerCards.slice(0,3),
    'call-only':[{...a,href:null}],
    mixed:[a,open,photoExample],
    basic:[a,f],
    verified:[{...b,tier:99},open],
    banner:[photoExample,premium],
    single:[{...photoExample,photos:photoExample.photos.slice(0,1)}],
    photos:[{...photoExample,description:null,points:[
      'Daily, weekly and monthly parking',
      'Truck only, trailer only or truck and trailer',
      '24-hour access near I-80, Exit 395',
      'Lighting and security cameras'
    ]}],
    status:[open,b,{...f,status:null,hours:null}],
    actions:[c,{...e,phone:null}],
    empty:[]
  };
  return rows[id].map(item=>sponsorCard(item,id==='mobile')).filter(Boolean);
}

export function sponsorBand(id, town, snapshot) {
  const band = document.createElement('section');
  band.className = 'dealer-sponsors in-row';
  band.setAttribute('aria-label','Sponsored');
  band.innerHTML = `
    <div class="dealer-sponsor-inner">
      <div class="dealer-sponsor-title">
        <h2>Truck services ${town ? 'near '+town : 'nearby'}</h2>
        <span>Sponsored</span>
      </div>
      <div class="dealer-track"></div>
    </div>`;
  band.querySelector('.dealer-track').append(...sponsorCards(id,snapshot));
  return band;
}

export function showSponsors(place) {
  if (place.listingTier && place.listingTier!=='free') return;
  const initial = place.snapshot==='service-provider' ? 'shop' : 'six';
  const band=sponsorBand(initial,place.moduleData.city,place.snapshot);
  const main = $('#tp-main');
  main.append(band);
  if (place.snapshot === 'service-provider') main.append(businessPromo());
  place.modules.push({
    key:'sponsors',title:'正文推广',target:()=>band,
    items:cases.sponsors.filter(([id])=>id!=='mobile' && id!=='six'),
    apply(id) {
      band.querySelector('.dealer-track').replaceChildren(...sponsorCards(id==='default'?initial:id,place.snapshot));
    }
  });
}

export function connectCall(link, number) {
  link.dataset.providerCall = number;
  link.setAttribute('aria-label','Call '+number);
  const stack = document.createElement('div');
  stack.className = 'dealer-phone';
  stack.dataset.callStack = '';
  link.replaceWith(stack);
  stack.append(link);
  stack.insertAdjacentHTML('beforeend',`<div data-call-feedback hidden role="status">
    <span data-call-phone-line></span> <span data-call-copied-line hidden>Number copied</span>
  </div>`);
}

export function providerFooter(place,bottom=$('.services-more .lot-bottom')) {
  const other = document.createElement('section');
  other.className='dealer-related';
  const headingId=bottom.closest('.fact-example')?.dataset.moduleId || 'dealer-related-heading';
  other.setAttribute('aria-labelledby',headingId);
  if (related.length) {
    other.innerHTML = `<h3 id="${headingId}">Other truck services in ${place.moduleData.city}</h3>
      <div>${related.map(([symbol,title,path])=>`
        <a class="tp-site-link" href="${site+path}" target="_blank" rel="noopener">
          <img src="poi-assets/poi-list/${symbol}.svg" alt="" width="20" height="20">${title}
        </a>`).join('')}</div>`;
    bottom.append(other);
  }
  bottom.insertAdjacentHTML('beforeend',
    '<div class="tpl-slot-footnote"><span><strong>About this listing.</strong> Driver reviews are the opinions of individual drivers, not Trucker Path.</span></div>');
}

export function mountDealer(place) {
  if (!place.canonical.endsWith('-230906/')) return;
  providerFooter(place);
}
