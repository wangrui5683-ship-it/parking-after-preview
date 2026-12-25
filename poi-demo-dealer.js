// Local MHC preview. Reuse the provider call behavior and existing button system;
// the ad cards use the public HTML snapshot, without impression or click beacons.
import './poi-web/assets/services/call-pointer.js';
import './poi-web/assets/services/call-actions.js';
import {compactExamples} from './poi-extra-cases.js?v=poi-ad-579';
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

// Board 14, example 13. Only the fields rendered by the standard web-ad banner.
function bannerInfo({distance,city,kind,rating,reviewCount,openStatus,headline},photo) {
  const sponsored = ['Sponsored',distance || city].filter(Boolean).join(' · ');
  const place = photo ? headline : [kind,city].filter(Boolean).join(' · ');
  const score = !photo && rating > 0
    ? `<span class="dealer-score">${icon('rating-mark')}${rating}${reviewCount ? ' ('+reviewCount+')' : ''}</span>`
    : '';
  const status = !photo && openStatus
    ? `<span data-state="${openStatus.split(' ')[0].toLowerCase()}">${openStatus}</span>`
    : '';
  return {
    summary:`<p class="dealer-summary"><span>${sponsored}</span>${score}${status}</p>`,
    facts:place ? `<div class="dealer-phone-facts"><p class="dealer-phone-location">${place}</p></div>` : ''
  };
}

function sponsorCard(item,variant) {
  const card = document.createElement('article');
  card.className = 'dealer-ad dealer-list-card';
  const tier = item.tier ?? 49;
  card.dataset.tier = tier;
  const banner = variant === 'mobile-300';
  const phoneCard = banner || tier === 49 && (variant === 'mobile' || (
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
  const copy = !banner && item.headline ? `<div class="dealer-copy">
    <strong>${item.headline}</strong>
    ${item.description ? `<p>${item.description}</p>` : ''}
    ${item.points?.length ? `<ul>${item.points.map(point=>`<li>${point}</li>`).join('')}</ul>` : ''}
  </div>` : '';
  card.classList.toggle('dealer-photo-ad', photos.length > 0);
  const callLink = item.phone ? `<a href="${item.phone}">${icon('call-outlined')}<span>Call Now</span></a>` : '';
  const viewLink = item.href ? `<a ${detailsLink} ${detailsLabel}>View Details ${icon('chevron-right')}</a>` : '';
  const actions = `<div class="dealer-ad-actions">${banner ? viewLink + callLink : callLink + viewLink}</div>`;
  const info = banner ? bannerInfo(item,photos.length > 0) : listCardInfo(item,phoneCard);
  card.innerHTML = banner
    ? `${heading}${info.facts}${info.summary}${media}${actions}`
    : `${heading}${info.summary}${phoneCard ? actions : ''}${info.facts}${media}${copy}${phoneCard ? '' : actions}`;
  if (banner) card.querySelector('.dealer-who a').title = item.name;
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
    const replacement = photos.length && sponsorCard({...item,photos:photos.filter(src=>src!==photos[index])},variant);
    if (replacement) card.replaceWith(replacement);
    else card.remove();
  }, {once:true});
  if (!item.href) {
    const creative=card.querySelector('.dealer-creative');
    creative.removeAttribute('aria-label');
    creative.removeAttribute('tabindex');
    if (!item.phone) card.querySelector('.dealer-ad-actions').remove();
  }
  const call = card.querySelector('a[href^="tel:"]');
  const view = card.querySelector('.dealer-ad-actions a[aria-label]');
  if (view) button(view,banner && call ? 'secondary' : 'primary');
  if (call) {
    button(call,banner ? 'primary' : 'secondary');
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
// The six 49-tier merchants are from the MHC detail_commercial_row snapshot.
// Keep the original three on mobile. Only the explicitly marked studies override fields.
const [govea,ntx,tires,iron,rhinos,links] = placements.detail_commercial_row;
const integrity = {
  name:'Integrity Mobile Truck Maintenance and Repair',mark:'IM',kind:'Repair Shop',
  city:'Dallas, TX',distance:'30.6 mi',rating:4.1,openStatus:'Open 24 hours',
  image:'268532.png',phone:'tel:+16822516558',
  href:'/locations/truck-repair-near-me/texas/dallas/integrity-mobile-truck-maintenance-and-repair-268532/'
};
const topDeadCenter = {
  name:'Top Dead Center Diesel Performance',mark:'TD',kind:'Repair Shop',
  city:'Maypearl, TX',distance:'35.9 mi',image:'11325195.png',phone:'tel:+19729216126',
  href:'/locations/truck-repair-near-me/texas/maypearl/top-dead-center-diesel-performance-11325195/'
};
const closedNtx = {...ntx,openStatus:'Closed'};
const compactRows = {
  'mobile-300':[govea,closedNtx,tires],
  'compact-web':[govea,integrity,closedNtx,topDeadCenter,tires,iron],
  'compact-more':[integrity,topDeadCenter,iron],
  'compact-info':[
    {...govea,openStatus:'Open'},
    {...ntx,openStatus:null},
    {...tires,openStatus:'Closed'}
  ],
  'compact-verified':[{...rhinos,tier:99},{...iron,tier:199,adImage:iron.image}],
  'compact-single':[{...photoExample,photos:photoExample.photos.slice(0,1)}],
  'compact-photos':[photoExample],
  'compact-actions':[{...links,phone:null},{...govea,href:null,distance:null,city:null}]
};

function sponsorCards(id,snapshot) {
  if (compactRows[id]) return compactRows[id].map(item=>sponsorCard(item,'mobile-300')).filter(Boolean);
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
  // Reuse the Dallas examples without replacing their distances with Fort Worth data.
  if (id==='compact-local') return rows.six.map(item=>sponsorCard(item,'mobile-300')).filter(Boolean);
  return rows[id].map(item=>sponsorCard(item,id)).filter(Boolean);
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
  const track = band.querySelector('.dealer-track');
  track.append(...sponsorCards(id,snapshot));
  if (compactRows[id] || id==='compact-local') {
    band.classList.add('compact-ads');
    band.dataset.campaign = id;
    track.tabIndex = 0;
    track.setAttribute('role','region');
    track.setAttribute('aria-label',band.querySelector('h2').textContent);
    addAdPages(band);
  }
  return band;
}

// Touch and trackpads use native scrolling. Start mouse capture only after a
// horizontal drag so that a plain click still opens the shop or its phone.
function enableAdDrag(track) {
  track.addEventListener('dragstart',event=>event.preventDefault());
  track.addEventListener('pointerdown',event=>{
    if (event.pointerType!=='mouse' || event.button!==0 || !event.isPrimary) return;
    const {clientX,pointerId} = event;
    const start = track.scrollLeft;
    const listeners = new AbortController();
    const finish = ()=>{
      listeners.abort();
      delete track.dataset.dragging;
    };
    window.addEventListener('pointermove',move=>{
      if (move.pointerId!==pointerId) return;
      const delta = clientX - move.clientX;
      if (!track.hasPointerCapture(pointerId)) {
        if (Math.abs(delta)<5) return;
        track.setPointerCapture(pointerId);
        track.dataset.dragging = '';
      }
      track.scrollLeft = start + delta;
    },{signal:listeners.signal});
    for (const name of ['pointerup','pointercancel','blur']) {
      window.addEventListener(name,finish,{signal:listeners.signal});
    }
  });
}

function addAdPages(band) {
  const track = band.querySelector('.dealer-track');
  enableAdDrag(track);
  const pages = document.createElement('div');
  pages.className = 'ad-pages';
  pages.setAttribute('role','group');
  pages.setAttribute('aria-label','Sponsored listings');
  band.querySelector('.dealer-sponsor-inner').append(pages);
  let stops = [];
  function update() {
    const x = track.scrollLeft;
    const active = stops.reduce((best,pos,i)=>Math.abs(x-pos)<Math.abs(x-stops[best]) ? i : best,0);
    Array.from(pages.children).forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));
  }
  function resize() {
    // Clamp the last partial card to the real end of the track.
    const end = track.scrollWidth - track.clientWidth;
    const cards = Array.from(track.children).filter(card=>card.offsetWidth);
    stops = [...new Set(cards.map(card=>Math.min(end,card.offsetLeft - cards[0].offsetLeft)))];
    const count = stops.length;
    pages.hidden = count < 2;
    if (count === pages.childElementCount) return update();
    pages.replaceChildren();
    for (let i=0;i<count;i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label',`Show page ${i+1} of ${count}`);
      dot.onclick = ()=>track.scrollTo({left:stops[i],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      pages.append(dot);
    }
    update();
  }
  track.addEventListener('scroll',update,{passive:true});
  const observer = new ResizeObserver(resize);
  observer.observe(track);
  for (const card of track.children) observer.observe(card);
}

// Keep the same strip when switching review states. A promotion override
// changes only the strip, leaving the current rating and review page intact.
export function nearbySponsors(place) {
  if (place.listingTier && place.listingTier!=='free') return;
  const initial = place.snapshot==='service-provider' ? 'compact-web' : 'compact-local';
  const render = id => sponsorBand(id,place.moduleData.city,place.snapshot);
  let band = render(initial);
  return {
    key:'sponsors',title:'附近推广',target:()=>band,
    items:[...compactExamples.slice(1),['empty','无有效推广','整组隐藏']],
    apply(id) {
      const next = render(id==='default' ? initial : id);
      band.replaceWith(next);
      band = next;
    }
  };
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
