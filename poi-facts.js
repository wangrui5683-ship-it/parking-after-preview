import {renderCapabilities,dieselSection} from './poi-offerings.js?v=poi-coverage-1';
import {paintHistory,historyStates} from './poi-history.js?v=poi-history-559';
// Only the access panel contains location-specific facts. Capabilities use
// the same grouped renderer on the full page and in the comparison sheets.
import {installPreviewMenu} from './poi-preview-menu.js?v=facts-1';

const {icon,button,bindAddressCopy,bindPhone} = window.ParkingSite;
const app = 'https://truckerpath.onelink.me/ivkh/n0eiei2g?c=locations_detail';
const ordinary = '普通 Parking';
const stop = 'Truck Stop';
const paid = '付费 Parking';
const workTitle = 'What They Work On';
const accessTitle = 'Parking & Access';
export const routeIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 18-7-7 18-3-8z"/></svg>';
import {examples as listings,accessData} from './poi-detail-fixtures.js?v=poi-sync-565';
const pilot = {...accessData(listings.stop),history:null};
const albany = {address:'918 S Albany St, Los Angeles, CA 90015',phone:'2484940159',live:true};
const clearance = '13′ 6″';
const access = [
  ['min',ordinary,'最少 · 仅导航与测距',{}],
  ['max',stop,'最多 · 9 行',{...pilot,hours:'Open 24 hours',clearance,approx:true}],
  ['standard',ordinary,'常规 · 未提供车位数',albany],
  ['rest','Rest Area','车位与高速出口',{road:'I-80',exit:'395',address:'Lincoln, NE 68528',spaces:'30+ spaces'}],
  ['walmart','Walmart','营业时间与实时停车',{address:'Los Angeles, CA 90015',hours:'Daily, 6 AM – 11 PM',web:'https://www.walmart.com/',live:true}],
  ['hotel','Hotel','停车与联系方式',{address:'Los Angeles, CA 90015',phone:'2135550128',spaces:'Under 10 spaces',live:true}],
  ['locked',stop,'游客 · 趋势摘要与登录入口（示例）',{...pilot,reserved:18,history:'locked'}],
  ['timeline',stop,'登录后 · 分时段 · 提报有效期 12 小时',{spaces:pilot.spaces,live:true,history:'timeline'}],
  ['daily',ordinary,'登录后 · 仅有每日汇总时展示',{spaces:'Under 10 spaces',live:true,history:'daily'}],
  ['weigh','Weigh Station','检查站 · Bypass 与导航',{title:'Location & Access',weigh:true,bypass:'PrePass',address:'I-84 Cascade Locks Port of Entry MM 45, Cascade Locks, OR 97014'}],
  ['fuel','Fuel Stop','加油站 · 电话和官网',{title:'Location & Access',phone:'4695674000',web:'https://www.exxon.com/',address:'8181 S Lancaster Rd, Dallas, TX 75241',road:'From I-20',exit:'470'}],
  ['scale','Truck Scale','商业地磅 · 营业时间、电话和官网（示例）',{title:'Location & Access',hours:'Open 24 hours',phone:'4403076005',web:'https://catscale.com/',address:'1601 Great Lks Wy, Madison, OH 44057',road:'From I-90',exit:'212'}],
  ['mixed',stop,'分时段与每日汇总并存 · 无有效提报置灰',{spaces:pilot.spaces,live:true,history:'mixed'}],
  ['pilot',stop,'Pilot · 140+ 车位与停车历史 · 未登记预留数量',accessData(listings.stop)],
  ['wyndham','Hotel','Wyndham · 停车、电话与官网',accessData(listings.hotel)],
  ...historyStates.slice(1).filter(([id])=>!['timeline','daily','mixed'].includes(id)).map(([id,note])=>[id,stop,note,{...pilot,history:id}]),
  ['weigh-basic','Weigh Station','无 Bypass · 仅地址和路线',{title:'Location & Access',weigh:true,address:'I-84 Cascade Locks Port of Entry MM 45, Cascade Locks, OR 97014'}],
  ['weigh-exit','Weigh Station','有公路出口 · 无 Bypass（示例）',{title:'Location & Access',weigh:true,road:'I-80',exit:'395',address:'Lincoln, NE 68528'}],
  ['fuel-hours','Fuel Stop','只登记时段（示例）',{title:'Location & Access',hours:'Daily, 6 AM – 10 PM',address:'8181 S Lancaster Rd, Dallas, TX 75241'}],
  ['scale-phone','Truck Scale','只登记电话',{title:'Location & Access',phone:'4403076005',address:'1601 Great Lks Wy, Madison, OH 44057'}],
  ['few',ordinary,'精简 · 仅地址与测距',{address:albany.address}],
  ['lot-max',ordinary,'最多 · 9 行',{...albany,spaces:'130+ spaces',showers:7,hours:'Open 24 hours',road:'From I-10',exit:'14A',web:'https://truckerpath.com/',clearance,approx:true}],
  ['stop-min',stop,'最少 · 仅导航与测距',{}],
  ['stop-standard',stop,'常规 · 7 行',pilot],
  ['service','服务商','仅有进场说明时展示',{title:'Gate Access',gate:'Use the truck entrance on the east side. Check in at the service desk.'}]
];
const base = ['overnightParking','lightedParking'];
const extras = ['atm','faxScan','laundry','petFriendly','transfloExpress','wifi','convenienceStore','rvDumpStation','gym','pool'];
const full = [...base,'pavedLot','securityOnsite','tireCare',...extras];
const workKeys = window.ParkingAmenitySchema.map(item=>item.key).filter(key=>key !== 'showers');
const eight = [...base,'pavedLot','securityOnsite','tireCare','atm','wifi','petFriendly'];
const ten = [...eight,'restroom','laundry'];
const standard = [...base,'petFriendly'];
const work = [
  ['stop',stop,'8 项 · 平铺',{keys:eight}],
  ['ten',paid,'10 项 · 平铺',{keys:ten}],
  ['three-groups',stop,'11 项 · 3 类',{keys:[...base,'pavedLot','scales','prePass','securityOnsite','cctv','restroom','laundry','atm','tireCare']}],
  ['eleven',paid,'11 项 · 4 类',{keys:[...ten,'cctv']}],
  ['standard',ordinary,'3 项 · 平铺',{keys:standard}],
  ['single',ordinary,'2 项 · 同一分类',{keys:['overnightParking','pavedLot']}],
  ['open-short',stop,'展开 · 短列表',{keys:eight,expanded:true}],
  ['open-long',ordinary,'展开 · 长列表换行',{keys:standard,unavailable:workKeys.filter(key=>!standard.includes(key)),expanded:true}],
  ['open-mixed',paid,'展开 · 9 项未标为可用',{keys:[...ten,'cctv'],unknown:['convenienceStore','faxScan','transfloExpress'],expanded:true}],
  ['survey','服务商 · 调查确认','维修能力来自平台调查',{source:'survey'}],
  ['business','服务商 · 商家确认','维修能力由商家提供',{source:'business'}],
  ['no-caps','Truck Wash · 无维修能力数据','省略服务区',{omit:'没有维修能力数据，直接展示地址与地图。'}],
  ['fuel-both','Pilot / Flying J','双列柴油价 · 车道、DEF 数量与单价（示例）',{fuel:{lanes:8,def:8,defPrice:4.19,price:{cash:5959,credit:6039}}}],
  ['fuel-retail','Love’s / Casey’s','单列柴油价（示例）',{fuel:{price:{cash:5959,retail:true}}}],
  ['fuel-hardware','Fuel Stop','仅柴油车道与 DEF 泵位',{fuel:{lanes:8,def:8}}],
  ['paid-counts',paid,'停车摘要与设施数量（模拟）',{summary:'Truck parking · Overnight parking · Lit at night',keys:['cctv','showers','atm'],counts:{showers:4,atm:2}}],
  ['pilot-diesel','Pilot / Flying J','12 个 DEF 泵位 · 现金与信用卡双价',{fuel:listings.stop}],
  ['pilot',stop,'Pilot · 12 项已确认 · 4 项未列为可用',{...listings.stop.facilities,unavailable:[]}],
  ['wyndham','Hotel','Wyndham · 4 项已确认',{...listings.hotel.facilities,unavailable:[]}],
  ['chain',paid,'Chain Link · 3 项已确认 · 18 项未列为可用',{chain:true}],
  ['fuel-services','Fuel Stop · Exxon','8 条柴油车道 · 8 个 DEF 泵位 · 地磅、ATM 与洗衣设施',
    {fuel:{lanes:8,def:8},keys:['scales','atm','laundry'],unavailable:[]}],
  ['fuel-cash','Pilot / Flying J','仅现金价（示例）',{fuel:{price:{cash:5959}}}],
  ['fuel-empty','Fuel Stop','无报价及设施 · 不显示 Diesel',{omit:'没有油价、车道或 DEF 信息，省略 Diesel 模块。'}],
  ['hotel','Hotel','6 项 · 平铺',{keys:['lightedParking','laundry','petFriendly','wifi','gym','pool']}],
  ['rest','Rest Area','3 项 · 平铺',{keys:['overnightParking','pavedLot','restroom']}],
  ['walmart','Walmart','2 项 · 平铺',{keys:base}],
  ['min',ordinary,'最少 · 1 项',{keys:['overnightParking']}],
  ['max',stop,'15 项 · 分类',{keys:full}],
  ['lot-max',ordinary,'14 项 · 分类',{keys:[...base,'securityOnsite','pavedLot',...extras]}],
  ['stop-min',stop,'最少 · 1 项',{keys:['tireCare']}],
  ['paid',paid,'2 项 · 平铺',{keys:base}],
  ['paid-three',paid,'5 项 · 平铺',{keys:[...base,'pavedLot','restroom','laundry']}],
  ['paid-four',paid,'8 项 · 平铺',{keys:[...base,'pavedLot','securityOnsite','restroom','laundry','petFriendly','wifi']}],
  ['paid-min',paid,'最少 · 1 项',{keys:['overnightParking']}],
  ['paid-max',paid,'全部 · '+workKeys.length+' 项',{keys:workKeys}],
  ['empty','全部停车类型','暂无已确认服务',{keys:[],unknown:workKeys}]
];
const examples = {work,access};
const row = (glyph,label,value,cls='') => `<div class="tpl-slot-row"><dt>${icon(glyph)}<span>${label}</span></dt><dd class="${cls}">${value}</dd></div>`;
const link = (href,label) => `<a class="tp-site-link" target="_blank" rel="noopener" href="${href}">${label}</a>`;
const arrow = '<span class="poi-live-arrow" aria-hidden="true"></span>';

export function renderWork(host,{keys,counts={},summary,unknown=[],unavailable=[],expanded=false}) {
  const items = keys.map(key=>({key,available:true,count:counts[key]}));
  items.push(...unknown.map(key=>({key,available:null})));
  items.push(...unavailable.map(key=>({key,available:false})));
  host.replaceChildren();
  if (summary) {
    const intro=document.createElement('p');
    intro.className='fact-parking-summary';
    intro.textContent=summary;
    host.append(intro);
  }
  window.renderParkingExplorationAmenities(host,items,{listedOnly:true});
  const more=host.querySelector('.facility-disclosure');
  if (more) more.open=expanded;
}

function showerRow(count) {
  if (!(count > 0)) return '';
  const reviews = link(app+'_reviews','Are the showers clean? Check the app'+arrow);
  return row('shower','Showers',`<span>${count} ${count === 1 ? 'shower' : 'showers'}</span>${reviews}`,'tpl-slot-stack fact-showers');
}

function parkingRow({spaces,live,reserved,history}) {
  if (!spaces && !live && !reserved && !history) return '';
  const availability = live ? link(app+'_parking','Check live parking'+arrow) : '';
  const hint = live ? '<span class="tpl-slot-note">How full it is right now is reported by drivers as they pull in — that lives in the app, not on this page.</span>' : '';
  const historyCard=history ? '<section class="poi-history" aria-live="polite"></section>' : '';
  return row('local-parking','Truck parking',`<div class="fact-spaces">${spaces || ''}${reserved ? (spaces?' · ':'')+reserved+' reserved truck spaces' : ''}${availability}</div>${hint}${historyCard}`,'tpl-slot-stack');
}

// Retain real copy, phone and route controls, the interactive map and the
// current POI's data when placing the parking and shower rows above them.
export function mergeAccess({spaces,showers} = {}) {
  const get = selector=>document.querySelector(selector);
  get('[aria-labelledby="poi-stay-heading"]').remove();
  const access = get('.tp-services-provider__section_address');
  access.after(get('.lot-overview'));
  access.querySelector('#poi-address-heading').textContent = accessTitle;
  get('.poi-address-list').insertAdjacentHTML('afterbegin',parkingRow({spaces,live:true}) + showerRow(showers));
}

function accessBody(data) {
  if (data.gate) return `<p class="fact-gate">${data.gate}</p>`;
  const note = data.approx ? '<span class="tpl-slot-note">approx. — confirm before you commit</span>' : '';
  return `<div class="second-contact"><dl class="tpl-slot-rows poi-address-list fact-rows">
    ${parkingRow(data)}
    ${showerRow(data.showers)}
    ${data.hours ? row('schedule-outlined','Hours',data.hours) : ''}
    ${data.exit ? row('directions',data.road || 'Exit','Exit '+data.exit) : ''}
    ${data.address ? row('location-on-outlined','Address',`<span>${data.address}</span><button type="button" class="tpl-slot-copy"></button>`,'tpl-slot-inline') : ''}
    ${data.phone ? row('call-outlined','Phone','<span></span><a class="tpl-slot-copy tpl-slot-call"></a>','tpl-slot-inline') : ''}
    ${data.web ? row('language-outlined','Website',link(data.web,new URL(data.web).hostname)) : ''}
    ${data.clearance ? row('facility','Clearance',data.clearance+note,'tpl-slot-stack') : ''}
    ${data.bypass ? row('directions','Bypass','This site supports '+data.bypass) : ''}
    ${data.weigh ? '' : row('my-location-outlined','From you',link(app,'How far is it from me?')+'<span class="tpl-slot-note">Nothing is read from your device until you tap.</span>','tpl-slot-stack')}
  </dl><div class="poi-address-actions"><a class="poi-route" href="${app}" target="_blank" rel="noopener">
    ${routeIcon}Truck-safe route in the app</a></div></div>`;
}

export function renderFact(host,key,data) {
  host.className = 'poi-facts';
  if (key === 'work') {
    if (data.omit || (data.fuel && !data.keys)) {
      host.innerHTML=data.omit ? '<p class="poi-omitted" lang="zh-CN">'+data.omit+'</p>' : dieselSection(data.fuel);
      return;
    }
    host.innerHTML = `${data.fuel ? dieselSection(data.fuel) : ''}<h2 class="tp-services-provider__h2">${workTitle}</h2><div class="fact-work"></div>`;
    if (data.chain) return window.renderParkingExplorationAmenities(host.lastElementChild,window.chainAmenities,{listedOnly:true});
    if (data.source) return renderCapabilities(host.lastElementChild,data.source);
    // Negative examples are only supplied by the simulated states.
    const unavailable = data.unavailable ?? ['scales','prePass','rvDumpStation','wheelAlignment','gym','pool']
      .filter(key=>!data.keys.includes(key) && !data.unknown?.includes(key));
    renderWork(host.lastElementChild,{...data,unavailable});
    return;
  }
  const compact = !Object.keys(data).length;
  host.innerHTML = `<h2 class="tp-services-provider__h2">${data.title || accessTitle}</h2>` + accessBody(data);
  if (compact) {
    const actions = host.querySelector('.second-contact');
    actions.classList.add('fact-compact');
    const distance = document.createElement('div');
    distance.className='tpl-slot-stack';
    distance.append(...actions.querySelector('dd').childNodes);
    actions.querySelector('dl').replaceWith(distance);
  }
  if (data.history) paintHistory(host.querySelector('.poi-history'),data.history);
  if (data.address) bindAddressCopy(host.querySelector('button.tpl-slot-copy'),()=>data.address);
  if (data.phone) {
    const call = host.querySelector('.tpl-slot-call');
    bindPhone(call.previousElementSibling,call,data.phone);
  }
  const route = host.querySelector('.poi-route');
  if (route) button(route);
}

const options = rows => rows.map(([id,type,note])=>[id,note,type]);
export function mountFactSheet(key) {
  document.title = key === 'work' ? workTitle : accessTitle;
  const count = key === 'access' ? 15 : 21;
  return mountComparison(key, examples[key], (host,data) => renderFact(host,key,data), count);
}

export function mountComparison(key, cases, draw, count = cases.length, choices = () => cases) {
  const sheet = document.createElement('div');
  sheet.className = 'poi-fact-comparison';
  document.querySelector('.services-details').prepend(sheet);
  const modules = cases.slice(0,count).map((start,index) => {
    const part = document.createElement('section');
    part.className='fact-example';
    part.dataset.moduleId=key+'-'+index;
    part.innerHTML='<div class="poi-header-caption" lang="zh-CN"><span></span><strong></strong><small></small></div><div></div>';
    const caption = part.firstElementChild;
    const content = part.lastElementChild;
    const number = '示例 '+String(index+1).padStart(2,'0');
    caption.firstElementChild.textContent=number;
    sheet.append(part);
    const mod = {
      key:key+'-'+index,items:options(choices(start)),target:()=>part,
      apply(id) {
        const [state,type,note,data] = id === 'default' ? start : cases.find(row=>row[0]===id);
        mod.title=number+' · '+type;
        caption.querySelector('strong').textContent=type;
        caption.querySelector('small').textContent=note;
        part.dataset.case=state;
        draw(content,data);
      }
    };
    mod.apply('default');
    return mod;
  });
  if (document.body.hasAttribute('data-artboard')) {
    window.frameElement.factModules = modules;
  } else {
    installPreviewMenu(modules);
  }
  return sheet;
}

// Temporarily replace just the requested section. Keep the original live
// controls mounted, including the map, phone reveal and copy handlers.
export function factPreview(key,section) {
  const sample = document.documentElement.dataset.poiSample;
  const type = window.completeParkingChain ? paid : sample === 'stop' ? stop : sample === 'hotel' ? 'Hotel' : ordinary;
  const cases = examples[key].filter(([id,name])=>name === type || id === 'empty');
  const host = document.createElement('div');
  const title = key === 'work' ? '服务与设施' : '停车与进场';
  return {key:key === 'work' ? 'amenities' : 'address',title,items:options(cases),target:()=>section,apply(id) {
    host.remove();
    section.removeAttribute('data-fact-override');
    if (id === 'default') return;
    const data = cases.find(row=>row[0]===id)[3];
    renderFact(host,key,data);
    section.setAttribute('data-fact-override','');
    section.append(host);
  }};
}
