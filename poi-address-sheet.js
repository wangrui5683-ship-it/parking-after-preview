// Compare the two templates which render an inline Address and Gate section.
// Source: prod-deploy-auto 51e7d403, locations-parking-provider and services/pages/provider.
import {mountComparison,routeIcon} from './poi-facts.js?v=poi-sync-565';
import {records} from './poi-address-records.js';

const {icon,button,bindPhone,bindAddressCopy,mapNotice} = window.ParkingSite;
const parking = '付费 Parking';
const shop = '服务商';
export const gateExample = {...records.mhc,gate:'Use the truck entrance on the east side. Check in at the service desk.'};
const cases = [
  ['chain',parking,'场地围栏 · 高速与电话',{record:records.chain}],
  ['assure',parking,'场地围栏 · 有电话，无高速',{record:records.assure}],
  ['alc',parking,'单点地图 · 有高速，无电话',{record:records.alc}],
  ['intermodal',parking,'场地围栏 · 仅地址与坐标',{record:records.a}],
  ['consent',parking,'代码状态 · 等待地图授权',{record:records.chain,state:'blocked'}],
  ['disabled',parking,'代码状态 · 地图未启用',{record:records.alc,state:'disabled'}],
  ['govea',shop,'单点地图 · 未登记营业时间',{record:records.govea}],
  ['ta',shop,'单点地图 · 24 小时营业',{record:records.ta}],
  ['ntx',shop,'单点地图 · 每周时段收起',{record:records.ntx}],
  ['mhc',shop,'场地围栏与出入口 · 24 小时营业',{record:records.mhc}],
  ['cummins',shop,'场地围栏与出入口 · 每周时段展开',{record:records.cummins,expanded:true}],
  ['blocked',shop,'代码状态 · 授权后展示地图与图例',{record:records.mhc,state:'blocked'}],
  ['gate',shop,'进场说明（模拟）',{record:gateExample}],
  ['error',parking,'地图加载失败 · 保留地址和路线 · 可重试',{record:records.chain,state:'error'}]
];

const gates = {
  in:'Truck entrance', out:'Exit', inAccessRoad:'Approach to the entrance', outAccessRoad:'Road out'
};
function glyph(key) {
  const incoming = key.startsWith('in');
  // Mirror the door only. Both arrows point right, into or out of the opening.
  return `<svg class="gate-symbol gate-${key}" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="currentColor" stroke="none"/>
    <g fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="1.65" transform="${incoming ? 'translate(0 0)' : 'translate(24 0) scale(-1 1)'}"
        d="M10 6h6.75A1.25 1.25 0 0 1 18 7.25v9.5A1.25 1.25 0 0 1 16.75 18H10"/>
      <path stroke-width="1.9" transform="translate(${incoming ? 5 : 10} 12)" d="M0 0h9M5.8-3.2 9 0 5.8 3.2"/>
    </g>
  </svg>`;
}
function legend(record) {
  const entries = Object.keys(record.gates || {});
  if (!record.boundary && !entries.length) return '';
  return `<ul class="address-key">
    ${record.boundary ? '<li><i aria-hidden="true"></i>Lot boundary</li>' : ''}
    ${entries.map(key=>`<li>${glyph(key)}${gates[key]}</li>`).join('')}
  </ul>`;
}

// Use the same preview map as the rest of After, with each POI's own geometry.
const active = new WeakMap();
function drawMap(host, record, onRetryFailed) {
  const node = host.querySelector('.address-canvas');
  if (!node || !window.L) return;
  const map = L.map(node,{preferCanvas:true,zoomControl:false,scrollWheelZoom:false,zoomSnap:0.25,attributionControl:false});
  const preview = document.body.hasAttribute('data-board-player');
  L.control.attribution({prefix:false}).addTo(map);
  L.control.zoom({position:'topright'}).addTo(map);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,attribution:'© OpenStreetMap contributors'
  }).addTo(map);
  if (onRetryFailed) tiles.once('load',()=>{
    // Let Leaflet finish its load event before disposing the failed map.
    if (!tiles.getContainer().querySelector('.leaflet-tile-loaded')) {
      queueMicrotask(()=>{ if (host.contains(node)) onRetryFailed(); });
    }
  });
  const provider = !!record.addressLink;
  if (record.boundary) {
    L.polygon(record.boundary,{color:'#5b5bd6',weight:2,fillOpacity:.24,interactive:false}).addTo(map);
  }
  const pin = provider ? 'poi-assets/map/pin-repair.svg' : 'assets/web/services/truck-landing/map/pin-reservable.svg';
  L.marker(record.pin,{title:record.name,alt:record.name,icon:L.icon({
    iconUrl:pin,iconSize:provider?[60,70]:[48,60],iconAnchor:provider?[26,61]:[22,55]
  })}).addTo(map);
  for (const [key,point] of Object.entries(record.gates || {})) {
    const road = key.endsWith('Road');
    L.marker(point,{title:gates[key],alt:gates[key],zIndexOffset:road?400:800,
      icon:L.divIcon({className:'address-gate-pin',html:glyph(key),iconSize:[24,24]})
    }).addTo(map);
  }
  if (provider) node.insertAdjacentHTML('afterend',legend(record));
  let first = true;
  const observer = new ResizeObserver(()=>{
    if (!node.offsetWidth) return;
    map.invalidateSize({pan:false});
    if (!first && preview) return;
    first = false;
    if (record.boundary) map.fitBounds([record.pin,...record.boundary,...Object.values(record.gates || {})],
      {paddingTopLeft:[32,52],paddingBottomRight:[52,30],maxZoom:18,animate:false});
    else map.setView(record.pin,16,{animate:false});
  });
  observer.observe(node);
  active.set(host,()=>{observer.disconnect();map.remove()});
}

function hours(value,expanded) {
  if (!Array.isArray(value)) return value;
  return `<details class="address-hours" ${expanded?'open':''}>
    <summary>Weekly hours ${icon('chevron-right')}</summary>
    <ul>${value.map(([day,time])=>`<li><span>${day}</span><span>${time}</span></li>`).join('')}</ul>
  </details>`;
}

const row = (sym,label,value,cls='')=>`<div class="tpl-slot-row"><dt>${icon(sym)}<span>${label}</span></dt><dd class="${cls}">${value}</dd></div>`;
const appLink = url=>`<a href="${url}" class="tp-site-link" target="_blank" rel="noopener">Open in app</a>`;
export function renderAddress(host,{record:r,state,expanded}) {
  active.get(host)?.();
  active.delete(host);
  host.className = 'poi-facts address-example';
  const provider = !!r.addressLink;
  const showMap = state !== 'disabled';
  const mapCanvas = '<div class="address-canvas" role="region" aria-label="Location map"></div>';
  const canvas = state === 'error' || state === 'blocked' ? mapNotice(state === 'blocked') : mapCanvas;
  const addressAction = provider ? appLink(r.addressLink) : '<button type="button" class="tpl-slot-copy"></button>';
  host.innerHTML = `
    <h2 class="tp-services-provider__h2">Address and Gate</h2>
    ${showMap ? '<div class="address-visual">'+canvas+'</div>' : ''}
    <div class="second-contact"><dl class="tpl-slot-rows poi-address-list fact-rows">
      ${row('location-on-outlined','Address','<span>'+r.address+'</span>'+addressAction,'tpl-slot-inline')}
      ${r.hours ? row('schedule-outlined','Hours',hours(r.hours,expanded)) : ''}
      ${r.highway ? row('directions','Highway',r.highway) : ''}
      ${r.coords ? row('my-location-outlined','Coordinates','<span>'+r.coords+'</span>'+(provider?appLink(r.coordsLink):''),'tpl-slot-inline') : ''}
      ${r.gate ? row('directions','Where to turn in',r.gate) : ''}
      ${r.phone ? row('call-outlined','Phone','<span></span><a class="tpl-slot-copy tpl-slot-call"></a>','tpl-slot-inline') : ''}
    </dl><div class="poi-address-actions"><a class="poi-route" href="${r.route}" target="_blank" rel="noopener">
      ${routeIcon}
      ${provider?'Truck-safe route in the app':'Route to This Lot'}
    </a></div></div>`;
  if (host.parentElement?.classList.contains('fact-example')) {
    const caption = host.previousElementSibling;
    let source = caption.querySelector('.address-source');
    if (!source) {
      source = document.createElement('a');
      source.className = 'address-source';
      source.target = '_blank';
      source.rel = 'noopener';
      caption.append(source);
    }
    source.href = r.src;
    source.textContent = r.name+' ↗';
    source.title = '查看官网原始详情';
  }
  if (!provider) bindAddressCopy(host.querySelector('button.tpl-slot-copy'),()=>r.address);
  const call = host.querySelector('.tpl-slot-call');
  if (call) bindPhone(call.previousElementSibling,call,r.phone);
  button(host.querySelector('.poi-route'));
  if (state === 'error') {
    const box = host.querySelector('.address-error');
    box.querySelector('button').onclick=()=>{
      if (!window.L) return;
      const visual=box.parentElement;
      visual.innerHTML=mapCanvas;
      drawMap(host,r,()=>{
        active.get(host)?.();
        active.delete(host);
        visual.replaceChildren(box);
        box.querySelector('button').focus({preventScroll:true});
      });
    };
  } else if (state === 'blocked') {
    // Simulate only the local visual transition, never change cookie settings.
    const box = host.querySelector('.address-consent');
    const trigger = box.querySelector('button');
    trigger.onclick=()=>{
      trigger.hidden=true;
      const choices=document.createElement('div');
      choices.className='preview-consent-actions';
      choices.innerHTML='<button type="button" class="tp-site-link">仅预览授权后的地图</button><button type="button" class="tp-site-link">取消</button>';
      trigger.after(choices);
      choices.firstElementChild.focus();
      choices.lastElementChild.onclick=()=>{
        choices.remove();
        trigger.hidden=false;
        trigger.focus();
      };
      choices.firstElementChild.onclick=()=>{
        box.outerHTML=mapCanvas;
        drawMap(host,r);
      };
    };
  } else if (showMap) drawMap(host,r);
}

export function mountAddressSheet() {
  document.title = 'Address and Gate';
  const sheet = mountComparison('map',cases,renderAddress);
  sheet.insertAdjacentHTML('beforeend',`<aside class="address-notes" lang="zh-CN" aria-label="官网展示规则">
    <h3>官网展示规则</h3>
    <p><strong>付费 Parking</strong>有日价或月价时使用此模板。地址可复制，高速、坐标和电话按数据展示。地址或坐标可用时显示路线按钮。</p>
    <p><strong>服务商</strong>营业时间可为全天、每周时段或文字说明。高速信息未在前文展示时才补充。有实际进场指引时显示 Where to turn in。地图图例随点位显示。</p>
    <p><strong>地图状态</strong>无围栏时用单点。缺少位置、地图未启用或缺少密钥时省略地图。等待授权时展示 Cookie 提示。付费停车场加载失败时保留地址和路线，并提供 Retry Map。</p>
    <p><strong>其他类型</strong>普通 Parking、Truck Stop、Rest Area、Walmart、Hotel、加油站和卡车秤使用进场信息模板，见 03。Weigh Station 使用独立的位置说明。</p>
  </aside>`);
}
