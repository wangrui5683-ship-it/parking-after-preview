// The comparison sheet and the interactive player share the same examples.
import {examples,identityData} from './poi-detail-fixtures.js?v=poi-sync-565';
import {cases as reviewCases} from './poi-review-cases.js?v=poi-review-557-1';
const {icon,renderHeaderFacts} = window.ParkingSite;
function example(id) {
  const lots = window.parkingPoiLots;
  switch (id) {
    case 'mhc':
    case 'wyndham': {
      const place=examples[id==='mhc'?'shop':'hotel'];
      return identityData(place,reviewCases.find(([key])=>key===place.review)[3]);
    }
    case 'chain': return {...example('parking-copy'),description:null};
    case 'minimal': return {name:lots[1].n, address:lots[1].addr};
    case 'rated': return {name:lots[2].n, address:lots[2].addr, score:lots[2].feedback.score, count:'1 driver review'};
    case 'complete': return {
      name:'DNG Transport LLC', parkingIntro:true, description:'25 truck spaces with daily and monthly parking.', score:5, count:'1 driver review',
      address:'9349-9345 E 9th St, Dallas, TX 75261', highway:'I-635', exit:'35'
    };
    case 'stop': return {
      name:'Pilot Travel Center #726', category:'Truck Stops in Texas', highway:'I-20', exit:'472',
      address:'7425 Bonnie View Rd, Dallas, TX 75241', score:1.8, count:'1,196 driver ratings'
    };
    case 'pfj-closed': return { ...example('stop'), name:'Flying J Travel Center', closed:true, score:null };
    case 'survey': return { ...example('unrated'), surveyed:'Dec 8, 2026' };
    case 'unrated': return {
      name:'TA Truck Service', hours:'Open 24 hours today',
      address:'16567 Lincoln Hwy, Breezewood, PA 15533',
      description:'Truck repair shop with mobile service — PM, tires, brakes, aftertreatment; open 24/7. Five bays cover diagnostics, electrical, trailer and HVAC work.'
    };
    // Fictional business for paid-only copy and verification states.
    case 'pro': return {
      name:'Northline Truck & Trailer Service', score:4.8, count:'128 reviews',
      verified:true, headline:'Heavy-duty truck repair and mobile roadside service',
      hours:'Open 24 hours today', address:'Fort Worth, TX 76106',
      categories:['Mobile Truck Repair','Tire Shops','Trailer Repair'],
      description:'We service trucks and trailers at our Fort Worth shop and on the road. Call ahead for after-hours gate access or to arrange a roadside repair.',
      points:['Mobile roadside unit','Diesel diagnostics','Trailer repairs','On-site tire service','DOT inspections','Overnight parking']
    };
    // The short sentence comes from the lot's official page description.
    case 'parking-copy': return {
      name:'Chain Link Industrial Outdoor Service',
      address:'245 SW 40th St, Lincoln, NE 68528', highway:'I-80', exit:'395',
      parkingIntro:true, description:'50+ truck parking spaces.'
    };
    case 'verified-only': return {name:'Govea Truck Service',notRated:true,verified:true,address:'3801 Vitruvian Way, Addison, TX 75001'};
    case 'verified-score': return {name:'NTX Diesel Repair',score:3.6,verified:true,hours:'Closed · Opens Thu 7:30 AM',address:'2401 Worthington Dr Ste 106, Denton, TX 76207'};
    case 'closing': return {...example('unrated'),hours:'Open · Closes at 6 PM'};
    case 'split-hours': return {...example('unrated'),hours:'Open · Closes at noon · Reopens at 1 PM'};
    case 'score-only': return {
      name:'Sharp Maintenance Solutions', score:3.9,
      address:'2550 Berner St, Fort Worth, TX 76111',
      schedule:['Closed','7 AM-4 PM','7 AM-4 PM','7 AM-4 PM','7 AM-4 PM','7 AM-4 PM','Closed'],
      description:'Truck and trailer shop handling Class 5–8 with mobile service — engine, brakes, drivetrain, diagnostics; open weekdays. Works on Kenworth, Mack, Freightliner and Isuzu; DOT inspections.'
    };
  }
}

function node(tag, cls, text) {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function populate(data, intro) {
  const title = intro.querySelector('h1');
  const facts = intro.querySelector('#poi-lot-facts');
  const rating = intro.querySelector('#poi-rating-summary');
  const description = intro.querySelector('[data-lot-description]');
  const dot = () => node('span','tp-services-provider__dot','·');
  title.textContent = data.name;
  rating.replaceChildren();
  if (Number.isFinite(data.score) && data.score > 0) {
    const score = node(data.reviewLink ? 'a' : 'span','tp-data-rating');
    score.append(node('span','tp-data-rating__value',data.score.toFixed(1)));
    const mark = node('span','tp-data-rating__mark');
    mark.innerHTML = icon('rating-mark');
    score.append(mark);
    rating.append(score);
    if (data.reviewLink) {
      score.href = data.reviewLink;
      score.setAttribute('aria-label',data.score.toFixed(1)+' out of 5'+(data.count?' · '+data.count:''));
    }
    if (data.count) (data.reviewLink ? score : rating).append(dot(),node('span','poi-rating-count',data.count));
  }
  if (data.notRated && !rating.childElementCount) rating.append(node('span','poi-rating-count','Not rated'));
  if (data.verified) {
    const verified = node('span','tp-services-provider__verified');
    verified.innerHTML = icon('verified');
    verified.append(node('span','','Verified'));
    if (rating.childElementCount) rating.append(dot());
    rating.append(verified);
  }
  rating.hidden = !rating.childElementCount;
  // Use the posted schedule without implying a live open/closed check.
  const today = data.schedule?.[new Date().getDay()];
  const hoursText = today ? (/\d/.test(today) ? 'Today '+today : today+' today') : data.hours;
  renderHeaderFacts(facts,{...data,hours:data.closed ? 'Closed' : hoursText},categoryItems(data));
  description.hidden = !data.description;
  description.textContent = data.description || '';
  intro.replaceChildren(rating,title,facts,description);
  if (!data.points?.length && data.surveyed) {
    intro.append(node('p','poi-top-survey','Hours and location confirmed by our survey on '+data.surveyed));
  }
  if (data.headline) title.after(node('p','poi-top-headline',data.headline));
  if (data.parkingIntro && data.description) {
    description.classList.add('poi-top-headline');
    title.after(description);
    return;
  }
  if (data.description || data.points?.length) {
    const offer = node('div','poi-top-offer');
    description.before(offer);
    offer.append(description);
    if (!data.points?.length) return;
    const list = node('ul','poi-top-points');
    for (const point of data.points) {
      const item = node('li','',point);
      item.insertAdjacentHTML('afterbegin',icon('check'));
      list.append(item);
    }
    offer.append(list);
  }
}

function categoryItems(data) {
  const items = [];
  if (data.category) {
    const link = node('a','tp-site-link poi-top-category',data.category);
    link.href = data.categoryUrl || 'https://truckerpath.com/locations/truck-stops/texas/';
    items.push(link);
  }
  if (data.categories?.length) {
    const listed = node('span','poi-top-listed','Also listed under: ');
    data.categories.forEach((category,index) => {
      if (index) listed.append(', ');
      if (category === 'Tire Shops') {
        const link = node('a','tp-site-link',category);
        link.href = 'https://truckerpath.com/locations/truck-tires-near-me/';
        listed.append(link);
      } else listed.append(category);
    });
    items.push(listed);
  }
  return items;
}

const cases = [
  ['minimal','Parking · 基础信息','仅名称和地址'],
  ['rated','Parking · 有评价','评分、名称和地址'],
  ['complete','Parking · 高速出口','评分、简介、地址和高速出口'],
  ['stop','Truck Stop','类目、高速出口和司机评分'],
  ['unrated','普通服务商 · 暂无评分','名称、营业时间、地址和简介'],
  ['pro','付费服务商','认证、宣传语和六项卖点（模拟商家）'],
  ['parking-copy','Parking · 有简介','模拟 description 字段，文案取自官网摘要'],
  ['score-only','普通服务商 · 仅评分','有评分，无评论数'],
  ['pfj-closed','Pilot / Flying J · Closed','品牌标注关闭 · 模拟示例'],
  ['survey','服务商 · 调查确认','无卖点 · 展示调查日期（示例）'],
  ['verified-only','服务商 · 仅认证','无评分、无评价数'],
  ['verified-score','服务商 · 认证与评分','无评价数 · 下次开门时间（模拟）'],
  ['closing','服务商 · 营业中','当日关门时间（模拟）'],
  ['split-hours','服务商 · 分段营业','午休与再次开门时间（模拟）'],
  ['chain','付费 Parking · Chain Link','高速出口 · 无简介'],
  ['mhc','服务商 · MHC','评分、营业时间、地址与完整简介'],
  ['wyndham','Hotel · Wyndham','评分、高速公路与州内分类 · 无出口号']
];

export function identityPreview() {
  const mast = document.querySelector('.services-mast');
  const heading = mast.querySelector('.services-heading');
  const intro = heading.querySelector('.tp-services-provider__intro');
  const actions = heading.querySelector('.poi-actions');
  const contents = [...intro.childNodes], siblings = [...heading.childNodes];
  const top = mast.classList.contains('poi-top');
  return {
    key:'identity', title:'顶部信息', target:() => heading, items:cases,
    apply(id) {
      // Keep the original elements (including Save/Share listeners) for reset.
      intro.replaceChildren(...contents);
      heading.replaceChildren(...siblings);
      mast.classList.toggle('poi-top', top || id !== 'default');
      mast.toggleAttribute('data-header-example', id !== 'default');
      if (id === 'default') return;
      const copy = intro.cloneNode(true);
      populate(example(id), copy);
      heading.replaceChildren(copy, actions);
    }
  };
}

// Show the real title-to-content junction when the entire media row is omitted.
export function emptyMediaHeader() {
  const mast=node('div','services-mast poi-top');
  const source=document.querySelector('.services-mast .services-heading');
  const heading=source.cloneNode(true);
  const actions=heading.querySelector('.poi-actions');
  populate(example('chain'),heading.querySelector('.tp-services-provider__intro'));
  if (actions) {
    heading.append(actions);
    for (const id of ['poi-save','poi-share']) {
      const control=actions.querySelector('#'+id);
      if (control) control.onclick=source.querySelector('#'+id).onclick;
    }
  }
  heading.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  mast.append(heading);
  return mast;
}

function compareHeaders(mast, heading) {
  document.title = 'POI 顶部信息对照';
  mast.classList.add('poi-header-comparison');
  const template = heading.cloneNode(true);
  cases.forEach(([key,label,note],index) => {
    const section = node('section','poi-header-example');
    section.dataset.identity = key;
    const caption = node('div','poi-header-caption');
    caption.setAttribute('role','note');
    caption.lang = 'zh-CN';
    caption.append(node('span','','示例 '+String(index+1).padStart(2,'0')),node('strong','',label),node('small','',note));
    const item = index ? template.cloneNode(true) : heading;
    populate(example(key),item.querySelector('.tp-services-provider__intro'));
    if (index) {
      // Retain the original IDs only once for the page's shared controls.
      item.querySelector('#poi-save').onclick = heading.querySelector('#poi-save').onclick;
      item.querySelector('#poi-share').onclick = heading.querySelector('#poi-share').onclick;
      item.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    }
    section.append(caption,item);
    mast.append(section);
  });
}

export function mountIdentity(id, data) {
  const mast = document.querySelector('.services-mast');
  const heading = mast.querySelector('.services-heading');
  const intro = heading.querySelector('.tp-services-provider__intro');
  heading.append(intro.querySelector('.poi-actions'));
  mast.classList.add('poi-top','second-wrap');
  if (id === 'comparison') {
    compareHeaders(mast,heading);
  } else if (data) {
    populate(data,intro);
  } else {
    intro.prepend(intro.querySelector('#poi-rating-summary'));
    const copy=intro.querySelector('[data-lot-description]');
    if (copy?.textContent.trim()) {
      copy.classList.add('poi-top-headline');
      intro.querySelector('h1').after(copy);
    }
    const category = heading.querySelector('.ordinary-category');
    const facts = intro.querySelector('#poi-lot-facts');
    if (category) facts.append(category);
    facts.hidden = !facts.childElementCount;
  }
  document.querySelector('.services-content').prepend(mast);
}
