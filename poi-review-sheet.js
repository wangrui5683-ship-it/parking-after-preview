import {mountComparison} from './poi-facts.js?v=poi-review-557-1';
import {cases} from './poi-review-cases.js?v=poi-review-557-1';

const {button,icon} = window.ParkingSite;
const statusCopy = {
  loading:'Loading reviews…',
  signin:'Sign in to read driver reviews.',
  empty:'No written reviews yet.',
  expired:'Your session expired. Sign in again to read reviews.',
  limited:'Too many requests. Wait a moment, then try again.',
  failed:'Reviews are temporarily unavailable. Please try again.'
};
const number = n => n.toLocaleString('en-US');
function add(host,tag,cls,text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  host.append(el);
  return el;
}

const reviewApp = document.querySelector('#poi-reviews .tpl-slot-reviews__app');

export function renderReviewSummary(host,data) {
  add(host,'h2','review-title',data.template?'Driver Reviews':'What do drivers say?');
  const {score,count,template,bars,rows} = data;
  const head = add(host,'div','review-summary');
  const main = add(head,'div');
  const label = count ? number(count)+(template==='provider'?' review':' driver review')+(count===1?'':'s') : '';
  if (score != null || label || (template==='provider' && rows?.[0]?.[2])) {
    window.ParkingSite.renderReviewTotal(add(main,'div'),score,label,template==='provider' && rows?.[0]?.[2]);
  }
  add(main,'p','review-copy',template ? 'Only drivers with a verified visit can leave a review.'
    : 'Only drivers who checked in at this stop in the Trucker Path app can leave a review. Nothing here is edited or removed on request from the business.');
  if (!bars?.some(Boolean)) return;
  const chart = add(head,'div','review-chart');
  add(chart,'h3',null,'Overall rating');
  bars.forEach((n,i)=>{
    const line = add(chart,'div','review-bucket');
    add(line,'span',null,5-i);
    const track = add(line,'div','review-track');
    // Locations uses the widths sent by the API. Providers normalize by peak.
    const width = data.widths?.[i] ?? Math.round(n / Math.max(...bars) * 100);
    add(track,'div').style.width = width+'%';
    add(line,'span',null,number(n));
  });
}

function photos(host,urls,showAllPhotos) {
  const block = add(host,'div','review-section');
  const heading = add(block,'div','review-heading');
  add(heading,'h3',null,'Photos from drivers');
  const label = 'All '+urls.length+(urls.length===1?' photo':' photos');
  const all = add(heading,'button','review-link',label);
  const strip = add(block,'div','review-strip');
  const image = i=>{
    const img = new Image();
    img.src = urls[i];
    img.alt = 'Driver photo '+(i+1);
    img.dataset.photoSource = 'From this driver';
    return img;
  };
  function open(trigger,i){
    trigger.type='button';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.onclick=()=>showAllPhotos(label,urls.length,image,i);
  }
  open(all,0);
  urls.forEach((_,i)=>{
    const thumb = add(strip,'button');
    thumb.append(image(i));
    open(thumb,i);
  });
}

function mentions(host,tags) {
  const block = add(host,'div','review-section');
  add(block,'h3',null,'What drivers mention most');
  const list = add(block,'ul','review-topics');
  for (const [tag,n] of tags) {
    const li = add(list,'li',null,tag);
    add(li,'span',null,n+(n===1?' driver':' drivers'));
  }
}

function entries(host,data) {
  const {template,rows=[],count=0,state,unlocked} = data;
  const paginate = !template && unlocked && !state;
  const size = paginate ? 10 : 6;
  const pages = Math.ceil(rows.length/size);
  const page = paginate ? Math.max(1,Math.min(pages,data.page || 1)) : 1;
  const start = (page-1)*size;
  const visible = rows.slice(start,start+size);
  const canOpen = !state && !unlocked &&
    (template==='provider' ? count>3 : !template && data.score!=null && count>visible.length);
  if (!visible.length && !canOpen && !state) return;
  const block = add(host,'div','review-section review-entries');
  if (visible.length) {
    const list = add(block,'ul','review-lines');
    list.setAttribute('aria-label','Driver reviews');
    for (const [name,stars,when,text] of visible) {
      const li = add(list,'li');
      const meta = add(li,'div','review-meta');
      add(meta,'strong',null,name);
      if (stars) add(meta,'span','review-rating').innerHTML = icon('rating-mark')+Number(stars);
      if (when) add(meta,'time',null,when);
      if (text) add(li,'p',null,text);
    }
  }
  if (paginate && pages>1) {
    const pager=add(block,'nav','review-pager');
    pager.setAttribute('aria-label','Review pages');
    add(pager,'span',null,`${start+1}–${start+visible.length} of ${rows.length}`);
    function control(n,label,aria) {
      const link=add(pager,'button',null,label);
      link.type='button';
      link.disabled=n<1 || n>pages;
      link.setAttribute('aria-label',aria);
      if (n===page) link.setAttribute('aria-current','page');
      link.onclick=()=>{
        if (n===page) return;
        const next=document.createDocumentFragment();
        entries(next,{...data,page:n});
        const first=next.querySelector('.review-lines');
        block.replaceWith(next);
        first.tabIndex=-1;
        first.focus({preventScroll:true});
        if (!document.body.hasAttribute('data-artboard')) first.scrollIntoView({block:'start'});
      };
    }
    control(page-1,'‹','Previous page');
    for (let i=1;i<=pages;i++) control(i,String(i),'Page '+i);
    control(page+1,'›','Next page');
  }
  if (canOpen) {
    const all = add(block,'button','review-link','All '+number(count)+' Driver Review'+(count===1?'':'s'));
    all.type='button';
    all.setAttribute('aria-haspopup','dialog');
    all.onclick=()=>window.parkingRequireAccount({reason:'all_reviews',count,placeName:data.name,sourcePage:'locations'});
  }
  if (state) {
    const status = add(block,'p','review-status',statusCopy[state]);
    status.dataset.status=state;
    status.setAttribute('role','status');
  }
}

export function renderReviews(host,data,showAllPhotos) {
  if (host.parentElement?.classList.contains('fact-example')) {
    const caption = host.previousElementSibling;
    caption.querySelector('.review-source')?.remove();
    const source = add(caption,data.src?'a':'div','review-source',data.src ? data.name+' ↗' : '示例数据');
    if (data.src) Object.assign(source,{href:data.src,target:'_blank',rel:'noopener'});
  }
  host.className = 'review-example';
  host.replaceChildren();
  if (data.omit) {
    const note = add(host,'div','review-omitted');
    note.lang='zh-CN';
    add(note,'strong',null,'整块隐藏 · 页面不占位');
    add(note,'p',null,data.omit);
    return;
  }
  renderReviewSummary(host,data);
  if (data.photos?.length) photos(host,data.photos,showAllPhotos);
  if (data.tags?.length) mentions(host,data.tags);
  entries(host,data);
  if (data.template!=='paid' && data.app!==false) {
    const app = reviewApp.cloneNode(true);
    const rate = app.querySelector('a');
    if (data.template==='provider') rate.href='https://truckerpath.onelink.me/ivkh/yy9fafpf?c=services_provider_reviews';
    button(rate,'secondary');
    host.append(app);
  }
}

export function mountReviewSheet(showAllPhotos) {
  document.title='Driver Reviews';
  const sheet = mountComparison('reviews',cases,(host,data)=>renderReviews(host,data,showAllPhotos));
  sheet.insertAdjacentHTML('beforeend',`<aside class="review-notes" lang="zh-CN">
    <h3>评价展示规则</h3>
    <p><strong>付费 Parking</strong>有日价或月价时使用。至少有一条星级有效的记录才展示。可附司机照片，不显示最新时间、查看全部评价和 App 评分入口。</p>
    <p><strong>服务商</strong>维修、经销商、轮胎、清洗、道路救援等共用一套模板。评价记录、有效分布或正数总量满足其一即展示。首条有时间才显示 Latest review。</p>
    <p><strong>通用详情页</strong>普通 Parking、Truck Stop、Rest Area、Fuel Stop、Truck Scale、Weigh Station、Walmart 和 Hotel 共用。评分、分布、有效正文满足其一即展示，话题为空或请求失败时不占位。分布条沿用接口宽度，各档数量之和可能与评价总数不同。</p>
    <p><strong>照片与评分</strong>付费 Parking 和服务商的评价照片单独加载，缺失或失败时隐藏，可横滑或打开大图。服务商与通用页有 App 链接时展示 Been here?。</p>
    <p><strong>评价列表</strong>按时间从新到旧排列，仅评分的记录也计入。通用页登录后每页 10 条，示例 29、31、32 可切换页码。翻页不改变评分、总数和星级分布。</p>
    <p><strong>查看全部</strong>服务商评价超过 3 条即显示入口。通用页有评分且总数超过已展示条数时显示。Play 中可查看登录提示和司机照片。带 ↗ 的名称对应官网快照，其余为示例数据。</p>
  </aside>`);
}
