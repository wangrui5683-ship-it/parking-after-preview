// Shared by the desktop detail pages and the 09 comparison sheet.
import {examples} from './poi-detail-fixtures.js?v=poi-sync-565';
import {mountComparison,routeIcon,renderFact} from './poi-facts.js?v=poi-sync-565';
import {connectCall} from './poi-demo-dealer.js?v=poi-sync-565';
import {railCases,railColumns,relatedRails} from './poi-rail-cases.js?v=poi-sync-565';

const {icon,button} = window.ParkingSite;
const external = 'target="_blank" rel="noopener"';
const app = 'https://truckerpath.onelink.me/ivkh/';
const detail = app+'n0eiei2g?c=locations_detail';
const toApp = app+'yy9fafpf?c=';
const call = (phone,variant) => `<a href="tel:+1${phone.replace(/\D/g,'')}" data-variant="${variant}">${icon('call-outlined')}<span>Call</span></a>`;
const action = (href,label,variant='primary') => `<a data-variant="${variant}" href="${href}" ${external}>${label}</a>`;

// Describe only actions that this location actually offers.
function planIntro(phone,noRoute) {
  const copy = noRoute ? 'Call ahead to confirm hours and truck access.'
    : phone ? 'Find a route that fits your truck or call ahead to check access.'
    : 'Get a route based on your truck’s height, weight, and length.';
  return `<div class="rail-intro"><h2>Plan your stop</h2><p>${copy}</p></div>`;
}

function directions({phone,hotel,noRoute,shareInHeader}) {
  if (!phone && noRoute) return '';
  const callFirst = phone && (hotel || noRoute);
  const route = noRoute ? '' : action(detail,routeIcon+'Truck-safe directions',callFirst?'secondary':'primary');
  const phoneButton = phone ? call(phone,callFirst?'primary':'secondary') : '';
  const open = noRoute ? '' : action(detail+'_rail','Open in Trucker Path '+icon('chevron-right'),'secondary');
  const share = shareInHeader ? '' : `<button type="button" data-variant="secondary" data-share>${icon('share')}<span aria-live="polite">Share</span></button>`;
  return `<section class="rail-card rail-directions" aria-label="Directions and contact">
    ${planIntro(phone,noRoute)}
    <div class="rail-actions">${callFirst ? phoneButton+route : route+phoneButton}${open}${share}</div>
  </section>`;
}

// Each SVG's width at 44px high, scaled down proportionally on narrow screens.
function shop({today,phone,unclaimed,date,outline,noRoute}) {
  const source = unclaimed ? 'From our survey'+(date?' on '+date:'') : 'Confirmed by the business';
  const hours = today && !today.startsWith('Today') ? 'Today · '+today.replace('Closed today','Closed') : today;
  return `${phone || today ? `<section class="rail-card rail-contact" aria-label="Hours and phone">
    ${phone ? planIntro(phone,true)+call(phone,outline?'secondary':'primary') : ''}
    <div class="rail-contact-note">
      ${hours ? `<span>${hours}</span>` : ''}
      ${phone ? `<span>${source}</span>` : ''}
    </div>
  </section>` : ''}
  <section class="rail-card rail-download">
    <h2>Headed to <span>this shop?</span></h2>
    <p>Truck-safe routing for your rig — height, weight and length — not a car route to the mailing address.</p>
    ${noRoute ? '' : action(app+'n0eiei2g?c=services_provider_rail',routeIcon+'Get truck-safe routing')}
    <div class="rail-stores">
      <a href="${toApp}services_rail_badge_ios" ${external}><img src="poi-assets/download-on-the-app-store.svg" width="132" alt="Download on the App Store"></a>
      <a href="${toApp}services_rail_badge_android" ${external}><img src="poi-assets/get-it-on-google-play.svg" width="148" alt="Get it on Google Play"></a>
    </div>
  </section>`;
}

const week = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function parking({daily,monthly,capacity,left,hours,expanded}) {
  const available = left > 0;
  const stock = [
    available ? `<strong>${left} ${left===1?'space':'spaces'} left today</strong>` : '',
    capacity ? `<span>${capacity} total truck spaces</span>` : ''
  ].join('');
  const times = hours ? `<dl>${week.map((day,i)=>`<dt>${day}</dt><dd>${i===6?'Closed':i===5?'8 AM–6 PM':'6 AM–10 PM'}</dd>`).join('')}</dl>` : '';
  const schedule = !hours ? '' : expanded
    ? `<section class="rail-hours"><h3>Booking hours</h3>${times}</section>`
    : `<details class="rail-hours"><summary>Booking hours ${icon('chevron-right')}</summary>${times}</details>`;
  return `<section class="rail-card rail-pricing" aria-label="Parking rates">
    <div class="tp-services-lot__ribbon">
      <span class="tp-services-lot__ribbon-label">${available?'Reservable · Paid Lot':'Paid lot'}</span>
      ${available ? '<span class="review-live">Live from the lot</span>' : ''}
    </div>
    <div class="rail-pricing-body">
      ${stock ? `<p class="rail-stock">${stock}</p>` : ''}
      <div class="rail-rates">
        ${daily ? `<p><span>Daily Rate</span><span class="rail-price"><b>$${daily}</b> /day</span></p>` : ''}
        ${monthly ? `<p><span>Monthly Rate <span class="rail-recurring">(Recurring)</span></span><span class="rail-price"><b>$${monthly}</b> /month</span></p>` : ''}
      </div>
      ${left===0 ? '<p class="rail-full" role="status">No spaces open for booking right now.</p>' :
        action(toApp+(available?'parking_rail_reserve':'parking_rail_route'),'Reserve a spot')+'<p class="rail-app-note">Opens in the Trucker Path app.</p>'}
      ${schedule}
    </div>
  </section>`;
}

function bindShare(control,path) {
  let timer;
  control.onclick = () => {
    window.tpCallActions.copyToClipboard('https://truckerpath.com/locations/'+path,ok=>{
      clearTimeout(timer);
      control.firstElementChild.outerHTML=icon(ok?'check':'share');
      const label=control.querySelector('span');
      label.textContent=ok?'Link copied':'Copy failed';
      timer=setTimeout(()=>{
        control.firstElementChild.outerHTML=icon('share');
        label.textContent='Share';
      },3000);
    });
  };
}

export function renderRail(host,data) {
  host.className='rail-stack';
  host.innerHTML=data.shop ? shop(data) : data.lot ? parking(data) : data.path ? directions(data) : '';
  if (!host.childElementCount && host.closest('.fact-example')) {
    host.innerHTML='<p class="poi-omitted" lang="zh-CN">不显示操作卡，后续内容上移。</p>';
  }
  for (const el of host.querySelectorAll('[data-variant]')) button(el,el.dataset.variant);
  host.querySelector('.rail-download .tp-site-button')?.classList.replace('tp-site-button_surface-light','tp-site-button_surface-dark');
  const phone=host.querySelector('.rail-card a[href^="tel:"]');
  if (phone) {
    connectCall(phone,data.phone);
    phone.dataset.providerPhoneReveal='self';
  }
  const share=host.querySelector('[data-share]');
  if (share) bindShare(share,data.path);
}

export function claimShop(place,host) {
  if(place.isClaimed!==false || place.listingTier==='paid' || !place.claimUrl) return;
  const claim=document.createElement('div');
  claim.className='demo-claim';
  claim.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 15v12h22V15M10 27v-8h6v8m4-8h3"/><path fill="var(--tpl-blue-wash)" d="M3 11 6 4h20l3 7v1a3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0 3.25 3.25 0 0 1-6.5 0A3.25 3.25 0 0 1 3 12z"/>
    <path d="M9.5 12 11 4m5 8V4m6.5 8L21 4"/></svg>
    <div><h2>Claim This Shop</h2><p>You add the prices and the work you do. <span>Claiming is free.</span></p></div>`;
  const link=document.createElement('a');
  link.href=place.claimUrl;
  link.target='_blank';
  link.rel='noopener';
  link.innerHTML='<span>Claim This Shop</span>';
  button(link,'secondary');
  claim.append(link);
  host.prepend(claim);
}

function drawRailExample(host,data) {
  if (!data.claim) return renderRail(host,data);
  renderFact(host,'work',{source:'survey'});
  claimShop(examples.shop,host);
}

export function mountRailSheet() {
  document.title='09 右侧操作与联系';
  const sheet=mountComparison('rail',railCases,drawRailExample,railColumns,relatedRails);
  sheet.insertAdjacentHTML('beforeend',`<aside class="rail-rules" lang="zh-CN">
    <h3>详情页展示规则</h3>
    <p><strong>导航与联系</strong>普通地点优先导航。酒店有电话或仅可电话联系时，Call 为主按钮。其他操作使用描边按钮。页头已有分享时，卡片内不重复展示。电话和导航均不可用时隐藏操作卡。</p>
    <p><strong>服务商</strong>今日营业时间和电话按需展示，信息来源跟随电话。维修、洗车、轮胎服务的 Call 为主按钮，其他服务商使用描边按钮。未认领且未付费的服务商如有认领链接，在 What They Work On 上方展示 Claim This Shop。</p>
    <p><strong>付费停车场</strong>有费率但无法网页下单时展示简版价格卡。有余位才标记为可预订，满位隐藏预约按钮。余位未知时保留 App 入口，不标可预订。网页预约流程见 05。</p>
    <small>官网代码 258cf1a8 · 电话、费率、余位、营业时间为设计示例</small>
  </aside>`);
}
