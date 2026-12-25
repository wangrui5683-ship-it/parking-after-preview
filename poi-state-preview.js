// Adapters for the full-page player. Reuse board examples and the individual
// renderers, never the "switch lot" handler that repaints the whole document.
import {groups} from './parking-demo-states.js?v=poi-sync-565';
import {factPreview} from './poi-facts.js?v=poi-sync-565';
import {identityPreview} from './parking-identity.js?v=poi-sync-565';
import {createGalleryPreview} from './parking-preview-gallery.js?v=poi-gallery-558';
import {specialtyPreviews} from './poi-preview-specialty.js?v=poi-coverage-1';
import {installPreviewMenu} from './poi-preview-menu.js?v=poi-ad-583';

const $ = selector => document.querySelector(selector);
const settings = $('#preview-settings').elements;
const catalog = new Map(groups.map(([key,title,,items]) => [key,{key,title,items}]));
const sample = document.documentElement.dataset.poiSample;
const original = 'default';

function bookingPreview({booking,lot}) {
  const card = $('.services-booking');
  if (!card || !card.querySelector('#booking')) return;
  const group = catalog.get('booking');
  return {...group, target:() => card, apply(id) {
    const options = group.items.find(([key]) => key === id)?.[3] || {};
    settings.stock.value = options.stock || 'available';
    settings.hours.value = options.hours || 'lot';
    const vt = lot.vt.map(rate => ({
      ...rate, d:id === 'monthly' ? null : rate.d, m:id === 'daily' ? null : rate.m
    }));
    booking(id === original ? null : {...lot,vt,left:id === 'daily' ? 1 : lot.left});
    if (options.stock) {
      const body = card.querySelector('#booking > .booking-scroll');
      if (body) body.scrollTop = body.scrollHeight;
    }
    if (options.hours) {
      // The booking controls finish mounting after their host is replaced.
      const slot = card.querySelector('[data-control="hours"]');
      requestAnimationFrame(() => {
        if (slot?.isConnected) slot.querySelector('button[aria-expanded="false"]')?.click();
      });
    }
  }};
}

function facilitiesPreview() {
  const host = $('#poi-amenities');
  const section = host.closest('section');
  const group = catalog.get('amenities');
  const template = [...host.childNodes];
  const items = [...group.items];
  if (window.completeParkingOrdinary) items.unshift(['all-extra','全部附加设施','10 项']);
  if (sample==='shop') items.push(['merchant','商家确认'],['omit','没有维修能力数据','隐藏服务区']);
  const work = sample === 'shop' ? null : factPreview('work',section);
  return {...group, items:[...(work?.items || []),...items], title:'服务与设施', target:() => section, apply(id) {
    if (sample==='shop') {
      section.hidden=id==='omit';
      if (id==='omit') return;
      if (id==='merchant') {
        host.replaceChildren(...template.map(el=>el.cloneNode(true)));
        host.querySelector('.cap-source').textContent='Confirmed by the business';
        return;
      }
    }
    const fixture = work?.items.some(([key])=>key===id);
    work?.apply(fixture ? id : original);
    if (fixture) return;
    if (id === original) {
      host.replaceChildren(...template);
    } else if (id === 'all-extra') {
      const confirmed = window.parkingPoiLots[0].moduleData.amenities.items.map(item=>({...item,available:true}));
      host.replaceChildren();
      window.renderParkingExplorationAmenities(host,confirmed,{listedOnly:true});
    } else if (id === 'none' || id === 'failed') {
      const status = document.createElement('p');
      status.className = 'poi-muted';
      status.setAttribute('role','status');
      status.textContent = id === 'none' ? 'No amenities listed' : 'Unavailable right now';
      host.replaceChildren(status);
      if (id === 'failed') {
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'poi-link';
        retry.textContent = 'Try again';
        host.append(retry);
      }
    } else {
      host.replaceChildren();
      if (sample || window.completeParkingOrdinary || window.completeParkingChain) host.append(...template.map(el => el.cloneNode(true)));
      else window.renderParkingExplorationAmenities(host,window.parkingPoiLots[0].moduleData.amenities.items);
      const disclosure = host.querySelector('.facility-disclosure');
      if (disclosure) disclosure.open = id === 'expanded';
    }
  }};
}

function addressPreviews({renderMap}) {
  const section = $('.tp-services-provider__section_address');
  const map = $('#poi-map').closest('.guide-map');
  const hours = section.querySelector('.demo-hours');
  const phone = section.querySelector('[data-phone-row]');
  const gate = section.querySelector('[data-gate-row]');
  const gateText = $('#poi-gate');
  const inline = section.contains(map);
  const group = catalog.get('map');
  const items = [
    ...(phone ? [['no-phone','未登记电话']] : []),
    ...(gate && $('#poi-reservation') ? [['code','预订后获取门禁码'],['staff','现场工作人员登记']] : []),
    ...(hours ? [['week','展开一周营业时间']] : [])
  ];
  const phoneHidden = phone?.hidden, gateHidden = gate?.hidden, gateLabel = gateText?.textContent;
  const updateMap = id => {
    settings.mapState.value = group.items.find(([key]) => key === id)?.[3]?.mapState || 'enabled';
    renderMap();
  };
  const modules = [{
    key:'map', title:inline ? group.title : '位置地图', items:inline ? [...group.items,...items] : group.items,
    target:() => inline ? section : map, apply(id) {
      updateMap(id);
      if (inline) updateAddress(id);
    }
  }];
  function updateAddress(id) {
    if (phone) phone.hidden = id === 'no-phone' || phoneHidden;
    if (hours) hours.open = id === 'week';
    if (gate) {
      const label = {code:'Gate code provided after booking', staff:'Check in with the on-site staff'}[id];
      gate.hidden = !label && gateHidden;
      gateText.textContent = label || gateLabel;
    }
  }
  if (window.completeParkingOrdinary || sample === 'stop') {
    if (inline) modules[0] = {...modules[0],target:()=>map,items:group.items,apply:updateMap};
    const facts = factPreview('access',section);
    modules.push({...facts,items:[...facts.items,...items],apply(id) {
      const originalRows = items.some(([key])=>key===id);
      facts.apply(originalRows ? original : id);
      updateAddress(id);
    }});
  } else if (!inline && items.length) modules.push({key:'address',title:'地址与联系方式',items,target:() => section,apply:updateAddress});
  return modules;
}

function reviewsPreview({reviews}) {
  const target = $('#poi-reviews');
  const hidden = target.hidden;
  const ordinary = window.completeParkingOrdinary;
  const summary = $('#poi-review-summary'), disclosure = $('#poi-review-disclosure');
  const initial = [...summary.childNodes], note = disclosure.textContent;
  const group = catalog.get('reviews');
  return {
    ...group,target:() => target,
    items:[...group.items,['loading','加载中'],['unavailable','评价加载失败']],
    apply(id) {
      target.hidden = id === original && hidden;
      settings.reviews.value = ['loading','empty','unavailable'].includes(id) ? id : 'lot';
      const data = id === 'rating' ? window.parkingPoiLots[4].feedback : window.ParkingPoiPrototype.feedback;
      reviews(id === original ? null : data);
      if (id === original && ordinary) {
        summary.replaceChildren(...initial);
        disclosure.textContent = note;
      }
    }
  };
}

function qaPreview({questions,lot}) {
  const target = $('#poi-qa');
  const hidden = target.hidden;
  const group = catalog.get('questions');
  const examples = lot.questions?.length ? lot.questions : window.ParkingPoiPrototype.questions.map(q => ({...q,yesNo:q.id==='early'}));
  return {...group,target:() => target,apply(id) {
    target.hidden = id === original && hidden;
    settings.questions.value = group.items.find(([key]) => key===id)?.[3]?.questions || 'example';
    questions(id === original ? null : examples);
    if (id === 'answer' || id === 'reply') $('#poi-questions details').open = true;
    if (id === 'ask') $('#poi-ask').click();
    if (id === 'reply') $('#poi-questions [data-write-answer]').click();
  }};
}

function listPreview(key,title,selector) {
  const list = $(selector);
  if (!list || list.children.length < 2) return;
  const rows = [...list.children];
  const items = [['one','仅 1 条结果']];
  if (rows.length > 2) items.push(['two','2 条结果']);
  if (rows.length > 6) items.push(['six','6 条结果']);
  const target = list.matches('.discover-tiles') ? list : list.closest('section');
  return {key,title,target:() => target,items,apply(id) {
    list.replaceChildren(...rows.slice(0,({one:1,two:2,six:6})[id] || rows.length));
    if (list.matches('.discover-tiles')) list.dataset.count = list.childElementCount;
  }};
}

// These sections already contain the supported actions and creatives. Reuse
// the live elements so restoring a variant also restores all of their links.
function visibilityPreview(key,title,selector,options) {
  const block = $(selector);
  if (!block) return;
  const variants = options.map(([id,label,selector]) => [id,label,[...block.querySelectorAll(selector)]])
    .filter(([, , elements]) => elements.length);
  if (!variants.length) return;
  return {key,title,target:() => block,items:variants.map(([id,label]) => [id,label]),apply(id) {
    for (const [, , elements] of variants) for (const el of elements) el.removeAttribute('data-preview-omit');
    for (const el of variants.find(([key]) => key === id)?.[2] || []) el.setAttribute('data-preview-omit','');
  }};
}

export function mountStatePreview(hooks) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'poi-state-preview.css';
  document.head.append(css);
  const photos = catalog.get('photos');
  const gallery = createGalleryPreview(photos.items);
  const facilities = facilitiesPreview();
  const address = sample ? [] : addressPreviews(hooks);
  const accessFirst = window.completeParkingOrdinary || sample === 'stop';
  const modules = [
    identityPreview(),gallery && {...photos,...gallery}, bookingPreview(hooks),
    ...(accessFirst ? [...address,facilities] : [facilities,...address]),
    ...specialtyPreviews(),...(sample ? hooks.lot.modules : [qaPreview(hooks),reviewsPreview(hooks)]),
    listPreview('nearby','附近推荐','.detail-discovery .discover-tiles'),
    visibilityPreview('categories','附近地点分类','[data-discovery="nearby"]:has(.discover-types)',[
      ['types','仅地点分类','.discover-tiles, h2:has(~ .discover-tiles + h2)'],
      ['short','前 4 个分类','.discover-types > :nth-child(n+5)']
    ]),
    visibilityPreview('route','底部导航推广','[data-discovery="appband"]',[
      ['route','仅主按钮','.discover-badges, .discover-qr, .discover-actions > span'],
      ['badges','仅应用商店入口','.discover-primary, .discover-qr'],
      ['no-qr','无二维码','.discover-qr']
    ]),
    listPreview('nearest','最近地点','.detail-discovery .discover-list'),
    listPreview('related','相关服务','.dealer-related > div'),
    visibilityPreview('contact','导航与联系','.ordinary-contact',[
      ['no-phone','无联系电话','a[href^="tel:"]'],
      ['no-app','无 App 链接','.tp-site-link']
    ]),
    visibilityPreview('ads','侧栏广告','.compare-ads',[
      ['app','仅导航 App','.tpl-detail-ad:nth-child(2)'],
      ['fleet','仅车队版','.tpl-detail-ad:first-child']
    ]),
  ].filter(Boolean);
  const menu = installPreviewMenu(modules);
  // Retry switches the simulated error back to a usable example, including
  // its menu selection. Leave real page actions alone outside these states.
  const retries = [
    ['#poi-amenities > button','amenities',['failed'],'listed'],
    ['#poi-map-retry','map',['consent','error'],'open'],
    ['#booking [data-refresh]','booking',['unavailable'],'both'],
    ['#poi-questions > button','questions',['error'],'list'],
    ['#poi-review-list > button','reviews',['unavailable'],'summary']
  ];
  document.addEventListener('click',event => {
    for (const [selector,key,states,next] of retries) {
      if (!states.includes(menu.selected(key)) || !event.target.closest(selector)) continue;
      event.preventDefault();
      event.stopPropagation();
      menu.select(key,next);
      break;
    }
  },true);
}
