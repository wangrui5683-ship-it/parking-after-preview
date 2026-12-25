import {renderCapabilities,dieselSection} from './poi-offerings.js?v=poi-coverage-1';
import {historyStates} from './poi-history.js?v=poi-history-559';
// Local design review only. Listing facts come from poi-web/{service-provider,truck-stops,hotels}.html.
// The simulated driver's reports and the fuel-price.html price example never reach a live API.
import {mountIdentity} from './parking-identity.js?v=poi-sync-565';
import { mountParkingGuide } from './parking-second.js?v=poi-gallery-aligned-3';
import {renderFact,renderWork} from './poi-facts.js?v=poi-sync-565';
import {boundaryPreview} from './poi-demo-boundaries.js?v=poi-gallery-aligned-3';
import {renderGallery} from './parking-guide-gallery.js?v=poi-gallery-558';
import {renderAddress,gateExample} from './poi-address-sheet.js?v=poi-map-error-566';
import {records} from './poi-address-records.js';
import {renderReviews} from './poi-review-sheet.js?v=poi-ad-583';
import {cases as reviewCases} from './poi-review-cases.js?v=poi-review-557-1';
import {renderQuestions} from './poi-qa-sheet.js?v=qa-counts-1';
import {qaCases} from './poi-qa-cases.js?v=qa-counts-1';
import {mountDealer,nearbySponsors} from './poi-demo-dealer.js?v=poi-ad-583';
import {claimShop,renderRail} from './poi-rail-sheet.js?v=poi-sync-565';
import {types as poiTypes} from './poi-discovery-records.js';
import { mountDetailDiscovery } from './poi-discovery.js?v=poi-rows-1';

const $ = s => document.querySelector(s);
const {icon,button} = window.ParkingSite;
const base = 'https://truckerpath.com/locations/';
const app = 'https://truckerpath.onelink.me/ivkh/';
const cityDir = (category, city) => base + category + '/texas/' + city + '/';
import {examples, accessData, identityData} from './poi-detail-fixtures.js?v=poi-sync-565';
export const stopPlaces = examples.stop.inside;
export async function prepare(kind) {
  const place = examples[kind];
  if (kind === 'shop') {
    await import('./poi-demo-reports.js?v=poi-sync-565');
  }
  // Keep the rating, review list, map and Q&A bound to the same listing.
  const feedback=reviewCases.find(([key])=>key===place.review)[3];
  Object.assign(place,{feedback,n:feedback.name,canonical:feedback.src,
    galleryCover:'poi-web/maps/'+place.snapshot+'.webp', boundaryPreview:boundaryPreview(place.snapshot)});
  const id=place.canonical.match(/-(\d+)\/$/)[1];
  const data=await fetch('poi-web/data/questions-'+id+'.json').then(r=>r.json()).catch(()=>null);
  place.qa=data?.data;
  return place;
}

function shopServices() {
  renderCapabilities($('#poi-amenities'),'survey');
  $('#poi-qa').insertAdjacentHTML('beforebegin', window.PoiDemoReports.render());
  window.PoiDemoReports.bind($('.services-details'));
}

export function insideStop({inside=[],city,child=false,canAdd=true}) {
  if (!inside?.length && !child) return '';
  const cards = inside.map(([glyph,name,score,count,path,slug]) =>
    `<li><a href="${cityDir(path,city)+slug}/" target="_blank" rel="noopener">
      ${poiTypes[path] ? `<img class="inside-type" width="32" height="32" src="poi-assets/type-icons/${poiTypes[path][1]}" alt="">` : icon(glyph,'inside-type')}
      <span>${name}${typeof score === 'number' ? `<small class="inside-rating">
        ${icon('rating-mark')}<strong>${score.toFixed(1)}</strong>${count ? ` · ${count} ${count===1?'rating':'ratings'}` : ''}
      </small>` : score ? `<small>${score}</small>` : ''}</span>
      ${icon('chevron-right')}
    </a></li>`).join('');
  return `<section class="demo-inside" aria-labelledby="inside-heading">
    <div class="inside-head">
      <h2 class="tp-services-provider__h2" id="inside-heading">What's inside this stop?</h2>
    </div>
    <p>Explore each location for hours, ratings and driver reviews.</p>
    <ul class="demo-places">${cards}</ul>
    ${child || !canAdd ? '' : `<a class="inside-add" href="${app}n0eiei2g?c=locations_detail_add_place" target="_blank" rel="noopener">
      <span>Something missing?<small>Restaurant, scale, repair shop, ATM — add it in the app and it gets its own page here.</small></span>
      <span class="tp-site-link">Add a place <span aria-hidden="true">→</span></span>
    </a>`}
  </section>`;
}
function stopServices(place) {
  $('[aria-labelledby="poi-stay-heading"]').remove();
  const access=$('.tp-services-provider__section_address');
  const overview=$('.lot-overview');
  access.after(overview);
  renderWork($('#poi-amenities'),place.facilities);
  access.insertAdjacentHTML('afterend',dieselSection(place));
  overview.insertAdjacentHTML('afterend',insideStop(place));
}

function detailModules(place) {
  const shop=place===examples.shop;
  const address=$('.tp-services-provider__section_address');
  const qa=$('#poi-qa');
  const reviews=$('#poi-reviews');
  const rail=$('.second-entry-slot');
  const modules=[];
  // Preserve the frame and its section separators while changing a single state in Play.
  function section(host,key,title,options,draw) {
    const apply = (id='default')=>{
      const body=document.createElement('div');
      const data=options.find(([value])=>value===id)?.[3];
      draw(body,data);
      const heading=body.querySelector('h2');
      if (heading && host.hasAttribute('aria-labelledby')) heading.id=host.getAttribute('aria-labelledby');
      host.replaceChildren(body);
    };
    apply();
    modules.push({key,title,items:options.map(([id,label,note])=>[id,label,note]),target:()=>host,apply});
  }
  if (shop) {
    const record=records.mhc;
    const body=document.createElement('div');
    address.replaceChildren(body);
    const apply=state=>{
      renderAddress(body,{record:state==='gate'?gateExample:record,state});
      body.querySelector('h2').id='poi-address-heading';
    };
    apply();
    modules.push({key:'address',title:'地址与地图',target:()=>address,apply,
      items:[['blocked','等待地图授权'],['disabled','不显示地图'],['gate','进场说明（模拟）']]});
  } else {
    const data=accessData(place);
    section(address,'address','停车与进场',[
      ...(place===examples.stop ? [
        ...historyStates.map(([id,label])=>['history-'+id,'停车历史 · '+label,'近 7 天',{...data,history:id}]),
        ['reserve','含预留车位','模拟数量',{...data,reserved:18}],
        ['no-history','隐藏停车历史','不适用',{...data,history:null}]
      ]:[]),
      ['short','隐藏电话与网站','',{...data,phone:null,web:null}],
      ['hours','包含营业时间','示例',{...data,hours:'Open 24 hours'}]
    ],(body,example)=>renderFact(body,'access',example || data));
  }
  const questions=qaCases.filter(([id])=>['stop','all','choice','mine','ask','answer','partial','none','ask-guest','ask-failed'].includes(id));
  const initialQuestions={snapshot:place.snapshot,open:shop ? 0 : undefined};
  section(qa,'questions','问答',questions,(body,example)=>
    renderQuestions(body,place.snapshot,place.qa,example || initialQuestions));
  const reviewOptions=reviewCases.filter(([id])=>['tires','truck','hotel','six','overflow','body','dealer','loading','failed'].includes(id));
  section(reviews,'reviews','司机评价',reviewOptions,(body,example)=>
    renderReviews(body,example || place.feedback,window.ParkingSite.photoPreview?.showAllPhotos));
  const sponsors = nearbySponsors(place);
  if (sponsors) {
    reviews.after(sponsors.target());
    modules.push(sponsors);
  }
  const contact=shop ? {shop:true,unclaimed:true,outline:true,today:records.mhc.hours,phone:place.phone}
    : {path:place.canonical.split('/locations/')[1],hotel:place===examples.hotel,phone:place.phone,shareInHeader:true};
  section(rail,'contact','右侧操作',[
    ...(!shop ? [['hidden','无电话和导航','隐藏操作卡',{...contact,phone:null,noRoute:true}]]:[]),
    ['no-phone','未登记电话','',{...contact,phone:null}],
    ['no-route','无导航链接','',{...contact,noRoute:true}]
  ],(body,example)=>{
    renderRail(body,example || contact);
    rail.hidden=!body.childElementCount;
  });
  place.modules=modules;
}

export function mount(place) {
  const shop=place===examples.shop;
  document.title=place.n+' | Trucker Path';
  const main=$('#tp-main');
  const gallery=document.createElement('div');
  gallery.className='study-gallery';
  gallery.setAttribute('role','region');
  gallery.setAttribute('aria-label','Photos');
  mountParkingGuide(main,gallery);
  renderGallery(gallery,{form:$('#preview-settings'),currentLot:()=>place,
    showAllPhotos:window.ParkingSite.photoPreview.showAllPhotos});
  const placeholder=gallery.querySelector('.study-placeholder');
  if (placeholder) placeholder.alt='No business photo available';
  const boundary=gallery.querySelector('[data-source="boundary"] img');
  if (boundary) boundary.alt=place.n+' · Lot boundary illustration';
  button(gallery.querySelector('.study-all-photos'),'secondary');
  if(shop) $('[aria-labelledby="poi-stay-heading"]').remove();
  main.classList.add('demo-location');
  const crumbs=main.querySelectorAll('[aria-label="Breadcrumb"] a');
  crumbs[1].textContent=place.category;
  crumbs[1].href=base+place.path+'/';
  crumbs[2].href=crumbs[1].href+'texas/';
  crumbs[3].textContent=place.moduleData.city;
  crumbs[3].href=cityDir(place.path,place.city);
  $('#poi-share-heading').textContent='Share this place';
  claimShop(place,$('.lot-overview'));
  $('#poi-photos').remove();
  mountIdentity(null,{...identityData(place,place.feedback),reviewLink:'#poi-reviews'});
  $('.compare-ads').remove();
  if (shop) shopServices();
  else stopServices(place);
  detailModules(place);
  mountDetailDiscovery(place.discovery,place);
  if (shop) mountDealer(place);
}
