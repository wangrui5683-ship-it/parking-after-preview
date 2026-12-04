const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];const rows=$$('[data-services-row]');const after=document.body.dataset.reviewMode==='after';let timer;function toast(s){$('#reviewToast').textContent=s;$('#reviewToast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#reviewToast').hidden=true,4000)}
$('#reviewNotes').onclick=()=>$('#notesDialog').showModal();$('#closeNotes').onclick=()=>$('#notesDialog').close();$('#focusReserve').onclick=()=>{let r=rows.find(r=>r.dataset.reviewReservable==='true');r.scrollIntoView({block:'center',behavior:'smooth'});rows.forEach(e=>e.classList.remove('review-focus'));r.classList.add('review-focus')};
const reserve=$('input[value=reservable]');
if (!$('[data-saved-only]')) {
  reserve.onchange=()=>{let on=reserve.checked;rows.forEach(r=>r.hidden=on&&r.dataset.reviewReservable!=='true');let n=rows.filter(r=>!r.hidden).length;$('#reviewCount').textContent=on?n:320;$('#reviewSort').textContent=on?'Closest first':'Best match first';if(on){let parent=rows[0].parentElement;rows.filter(r=>!r.hidden).sort((a,b)=>+a.dataset.distance-+b.dataset.distance).forEach(r=>parent.append(r));toast('仅显示本次已加载的可订卡片；完整筛选结果需接搜索接口')}else rows.sort((a,b)=>+a.dataset.rank-+b.dataset.rank).forEach(r=>r.parentElement.append(r));$('.tp-services-list').scrollTop=0};$('#reviewClear').onclick=()=>{reserve.checked=false;reserve.onchange()};
  $$('[data-tp-save]').forEach(b=>b.onclick=()=>toast('收藏需要登录；设计预览未连接账号服务'));
}
$$('#tp-services-filters input').filter(i=>i!==reserve).forEach(i=>i.onchange=()=>{i.checked=false;toast('该筛选保留线上设计；结果计算需连接真实搜索接口')});
$$('.tp-services-toolbar button').forEach(b=>b.onclick=e=>{e.preventDefault();let t=b.textContent.trim();if(t==='List'||t==='Map'){document.querySelector('.tp-services-search-page').dataset.servicesView=t.toLowerCase();$$('.tp-services-toolbar button[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x===b))}else toast('本轮固定 Grand Prairie / 50 mi，便于与 Before 对比')});
$$('.tp-services-map button').forEach(b=>b.onclick=()=>{let label=b.getAttribute('aria-label')||b.textContent.trim();let row=rows.find(r=>r.dataset.name===label);if(row){rows.forEach(e=>e.classList.remove('review-focus'));row.classList.add('review-focus');row.scrollIntoView({block:'center',behavior:'smooth'})}else toast('地图为线上静态快照；本轮仅评审标记样式')});
$$('.tp-services-lot__actions a').forEach(a=>{if(a.textContent.trim().toLowerCase()==='reserve now')a.onclick=e=>{e.preventDefault();toast('预订入口保留；本轮评审搜索结果页，未连接下单接口')}});
$$('form').forEach(f=>f.onsubmit=e=>{e.preventDefault();toast('固定搜索条件的设计对比，不发起线上搜索')});

if(after){$$('.tp-services-map img').filter(e=>/pin-full|lot-full/.test(e.src)).forEach(e=>e.classList.add('review-map-muted'))}
function frameRow(row) {
  if (new URLSearchParams(location.search).get('artboard') !== '1') {
    row.scrollIntoView({ block: 'center' });
    return;
  }
  // Position this example inside its list without moving the enclosing artboard gallery.
  for (let el = row.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
      const item = row.getBoundingClientRect();
      el.scrollTop += item.top - el.getBoundingClientRect().top - (el.clientHeight - item.height) / 2;
      return;
    }
  }
}
const remembered=sessionStorage.getItem('parking-review-card');if(remembered){let r=rows.find(r=>r.dataset.servicesRow===remembered);if(r)frameRow(r)}$$('.review-bar a').forEach(a=>a.addEventListener('click',()=>{let panel=$('.tp-services-results-region').getBoundingClientRect();let closest=rows.filter(r=>!r.hidden).reduce((best,r)=>Math.abs(r.getBoundingClientRect().top-panel.top-80)<Math.abs(best.getBoundingClientRect().top-panel.top-80)?r:best,rows.find(r=>!r.hidden));if(closest)sessionStorage.setItem('parking-review-card',closest.dataset.servicesRow)}));
if(after){
 const tip=document.createElement('div');
 tip.id='poi-name-tooltip';tip.className='tp-review-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;
 document.body.append(tip);
 let owner=null;
 const canvas=document.createElement('canvas');
 function hideTip(){
   if(!owner)return;
   const ids=(owner.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id && id!==tip.id);
   if(ids.length)owner.setAttribute('aria-describedby',ids.join(' '));else owner.removeAttribute('aria-describedby');
   owner=null;tip.hidden=true;
 }
 function clippedText(el){
   const css=getComputedStyle(el);
   if(!el.clientWidth || (css.textOverflow!=='ellipsis' && !(parseInt(css.webkitLineClamp)>0)))return '';
   if(el instanceof HTMLSelectElement){
     const label=el.selectedOptions[0]?.textContent || '';
     const ctx=canvas.getContext('2d');
     ctx.font=css.fontSize+' '+css.fontFamily;
     return ctx.measureText(label).width>el.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight) ? label : '';
   }
   return el.scrollWidth>el.clientWidth || el.scrollHeight>el.clientHeight ? el.textContent.trim() : '';
 }
 function showTip(event){
   for(let el=event.target;el && el!==document.body;el=el.parentElement){
     if(!(el instanceof HTMLElement))continue;
     const text=clippedText(el);
     if(!text)continue;
     if(el===owner && tip.textContent===text)return;
     hideTip();owner=el;tip.textContent=text;
     (el.closest('dialog[open]') || document.body).append(tip);
     tip.hidden=false;
     el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),tip.id].filter(Boolean).join(' '));
     const r=el.getBoundingClientRect(),b=tip.getBoundingClientRect();
     tip.style.left=Math.max(12,Math.min(r.left,innerWidth-b.width-12))+'px';
     tip.style.top=Math.max(8,r.bottom+b.height+10<innerHeight?r.bottom+8:r.top-b.height-8)+'px';
     return;
   }
   hideTip();
 }
 $$('.tp-services-lot__name').forEach(el=>el.removeAttribute('title'));
 document.addEventListener('mouseover',showTip);
 document.addEventListener('focusin',showTip);
 for(const name of ['mouseout','focusout'])document.addEventListener(name,event=>{
   if(owner && !owner.contains(event.relatedTarget))hideTip();
 });
 document.addEventListener('scroll',hideTip,true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape')hideTip()});
 window.addEventListener('resize',hideTip);
}

if (after && new URLSearchParams(location.search).get('state') === 'full') {
  const pin = $('[data-review-full-pin]');
  const lot = rows.find(row => row.dataset.servicesRow === pin.dataset.reviewFullPin);
  const exampleLink = $('#reviewFullLink');

  lot.classList.add('tp-services-lot_full');
  lot.dataset.parkingKind = 'full';
  lot.dataset.left = '0';
  lot.querySelector('.tp-services-lot__ribbon').remove();
  const stockLabel = lot.querySelector('.tp-services-lot__avail-label');
  stockLabel.dataset.stockState = 'full';
  stockLabel.textContent = 'None left today';
  lot.querySelector('.tp-services-lot__poi').src = 'assets/list-parking-full.svg';

  exampleLink.classList.add('active');
  exampleLink.setAttribute('aria-current', 'page');
  $('.review-bar a[href="parking-after.html"]').classList.remove('active');
  pin.hidden = false;

  function showFullCard() {
    frameRow(lot);
  }

  pin.onclick = showFullCard;
  exampleLink.onclick = event => {
    event.preventDefault();
    showFullCard();
  };
  requestAnimationFrame(showFullCard);
}

const stockDialog = $('#reviewStockStates');

if(after && new URLSearchParams(location.search).get('state')==='daily-cancel'){
  const dailyRate=[...$('#lot-11281491').querySelectorAll('.review-rate-row')].find(row=>row.querySelector('.review-rate-label').textContent.trim()==='Daily Rate');
  dailyRate.querySelector('.review-rate-amount').textContent='$90';
}
if(after && new URLSearchParams(location.search).get('state')==='monthly-discount'){
  const rate=[...$('#lot-11158094').querySelectorAll('.review-rate-row')].find(item=>item.querySelector('.review-rate-label').textContent.trim()==='Monthly Rate');
  const amount=rate.querySelector('.review-rate-amount');
  if(new URLSearchParams(location.search).get('scene')?.startsWith('booked-monthly-cancel')){
    amount.textContent=new URLSearchParams(location.search).get('scene')==='booked-monthly-cancel-prorated'?'$413.33':'$90';
  }else{
    const original=document.createElement('s');
    original.className='review-rate-original';original.textContent='$400';
    amount.before(original);amount.textContent='$320';
  }
}
const rateDiscountExample=new URLSearchParams(location.search).get('state')==='rate-discount';
if (after && (rateDiscountExample || new URLSearchParams(location.search).get('state') === 'discount')) {
  const lot = rateDiscountExample || location.hash === '#lot-11158094' ? $('#lot-11158094') : $('#lot-11281491');
  const daily = lot.querySelector('.review-rate-value');
  const discount = document.createElement('span');
  discount.className = 'review-rate-discount';
  discount.textContent = '20% OFF';
  const original = document.createElement('s');
  original.className = 'review-rate-original';
  original.textContent = rateDiscountExample ? '$20' : '$25';
  daily.prepend(discount, original);
  daily.querySelector('.review-rate-amount').textContent = rateDiscountExample ? '$16' : '$20';

  const example = $('#reviewDiscountLink');
  example.classList.add('active');
  example.setAttribute('aria-current', 'page');
  $('.review-bar a[href="parking-after.html"]').classList.remove('active');
  requestAnimationFrame(() => frameRow(lot));
}

if (stockDialog) {
  $('#showStockStates').onclick = () => stockDialog.showModal();
  $('#closeStockStates').onclick = () => stockDialog.close();
  if (new URLSearchParams(location.search).get('preview') === 'availability') stockDialog.showModal();
}

if (document.querySelector('[data-saved-only]')) {
  const controls = $$('[data-saved-only]');
  const pins = $$('.tp-services-map__pin');
  const saveButtons = $$('[data-tp-save]');
  const emptyState = $('.saved-empty');
  const resultRows = $('.tp-services-rows');
  const phone = matchMedia('(max-width:809px)');
  function placeEmptyState() {
    if (phone.matches && $('.tp-services-search-page').dataset.servicesView === 'map') {
      $('.tp-services-map').append(emptyState);
    } else {
      resultRows.after(emptyState);
    }
  }
  phone.addEventListener('change', placeEmptyState);
  document.addEventListener('tp-services-view', placeEmptyState);
  placeEmptyState();
  const resultCount = $('#reviewCount');
  const initialCount = resultCount.textContent;
  const fullExample = new URLSearchParams(location.search).get('state') === 'full';
  const onBoard = new URLSearchParams(location.search).has('artboard');
  const prefix = 'parking-review:saved:';
  const saved = new Set();
  let savedOnly = false;
  const pinSheet = $('[data-services-map-sheet]');
  const sheetBody = pinSheet.querySelector('[data-services-map-sheet-body]');
  const narrowMap = matchMedia('(max-width:1099px)');
  const closePinSheet = () => { pinSheet.hidden = true; sheetBody.replaceChildren(); };
  pinSheet.querySelectorAll('[data-services-map-sheet-close]').forEach(button => { button.onclick = closePinSheet; });
  document.addEventListener('tp-services-view', closePinSheet);
  narrowMap.addEventListener('change', closePinSheet);


  const filterBadges = $$('[data-services-filters-count]');
  function renderResults() {
    const filterCount = $$('#tp-services-filters input:checked').length;
    for (const badge of filterBadges) {
      badge.hidden = filterCount === 0;
      badge.textContent = String(filterCount);
    }
    const visible = new Set();
    for (const row of rows) {
      const id = row.dataset.servicesRow;
      row.hidden = (reserve.checked && row.dataset.reviewReservable !== 'true') || (savedOnly && !saved.has(id));
      if (!row.hidden) visible.add(id);
    }
    for (const pin of pins) {
      const id = pin.dataset.resultPin || pin.dataset.reviewFullPin;
      const variantHidden = pin.hasAttribute('data-review-full-pin') ? !fullExample : fullExample && id === '11280844';
      pin.hidden = variantHidden || ((savedOnly || reserve.checked) && !visible.has(id));
    }
    resultCount.textContent = savedOnly || reserve.checked ? visible.size : initialCount;
    emptyState.hidden = !savedOnly || visible.size > 0;
    if (!pinSheet.hidden && !visible.has(pinSheet.dataset.lotId)) closePinSheet();
    for (const button of [...saveButtons, ...sheetBody.querySelectorAll('[data-tp-save]')]) {
      const selected = saved.has(button.dataset.tpSave);
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-label', selected ? button.dataset.tpSaveOn : button.dataset.tpSaveOff);
    }
    const receiptSave = document.querySelector('#booking [data-save][data-lot-id]');
    if (receiptSave) {
      const selected = saved.has(receiptSave.dataset.lotId);
      receiptSave.setAttribute('aria-pressed', String(selected));
      receiptSave.querySelector('span').textContent = selected ? 'SAVED' : 'SAVE';
    }
  }

  window.parkingSavedLots = {
    has: id => saved.has(id),
    toggle(id) {
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      if (!onBoard) {
        if (saved.has(id)) localStorage.setItem(prefix + id, '1');
        else localStorage.removeItem(prefix + id);
      }
      renderResults();
    }
  };
  if (!onBoard) {
    function readSaved() {
      saved.clear();
      for (const row of rows) {
        const id = row.dataset.servicesRow;
        if (localStorage.getItem(prefix + id) === '1') saved.add(id);
      }
    }
    readSaved();
    window.addEventListener('storage', event => {
      if (event.key === null || event.key.startsWith(prefix)) { readSaved(); renderResults(); }
    });
  }

  for (const button of saveButtons) button.onclick = () => window.parkingSavedLots.toggle(button.dataset.tpSave);
  for (const pin of pins) {
    const lotId = pin.dataset.resultPin || pin.dataset.reviewFullPin;
    if (!lotId) continue;
    pin.onclick = () => {
      const row = rows.find(item => item.dataset.servicesRow === lotId);
      rows.forEach(item => item.classList.toggle('review-focus', item === row));
      if (!narrowMap.matches) { frameRow(row); return; }
      const card = row.cloneNode(true);
      card.removeAttribute('id');
      card.removeAttribute('data-services-row');
      card.classList.add('is-sheet');
      const bookmark = card.querySelector('[data-tp-save]');
      if (bookmark) bookmark.onclick = () => window.parkingSavedLots.toggle(lotId);
      card.querySelectorAll('.tp-services-lot__actions a').forEach((link,index) => {
        const original = row.querySelectorAll('.tp-services-lot__actions a')[index];
        link.onclick = event => {
          event.preventDefault();
          closePinSheet();
          if (matchMedia('(max-width:809px)').matches) $('[data-services-view-set=list]').click();
          original.click();
        };
      });
      sheetBody.replaceChildren(card);
      pinSheet.dataset.lotId = lotId;
      pinSheet.hidden = false;
    };
  }
  function setSavedOnly(value) {
    savedOnly = value;
    controls.forEach(input => { input.checked = value; });
    $('.tp-services-list').scrollTop = 0;
    renderResults();
  }
  controls.forEach(input => { input.onchange = () => setSavedOnly(input.checked); });
  reserve.onchange = () => {
    const key = reserve.checked ? 'distance' : 'rank';
    const list = $('.tp-services-rows');
    [...rows].sort((a,b) => Number(a.dataset[key]) - Number(b.dataset[key])).forEach(row => list.append(row));
    $('#reviewSort').textContent = reserve.checked ? 'Closest first' : 'Best match first';
    $('.tp-services-list').scrollTop = 0;
    renderResults();
  };
  $('#reviewClear').onclick = () => { reserve.checked = false; setSavedOnly(false); reserve.onchange(); };
  renderResults();

  const drawer = $('.parking-filter-drawer');
  const panel = $('#tp-services-filters');
  const filterHead = panel.querySelector('.tp-services-filters__head');
  const filterActions = document.createElement('div');
  filterActions.className = 'filter-actions';
  const clear = panel.querySelector('#reviewClear'), done = panel.querySelector('.filter-done');
  function placeFilterActions() {
    const inFooter = drawer.open && phone.matches;
    for (const button of [clear,done]) {
      for (const name of ['tp-site-button','tp-site-button_component','tp-site-button_size-compact','tp-site-button_surface-light']) {
        button.classList.toggle(name,inFooter);
      }
    }
    clear.classList.toggle('tp-site-button_variant-secondary',inFooter);
    done.classList.toggle('tp-site-button_variant-primary',inFooter);
    if (inFooter) {
      panel.append(filterActions);
      filterActions.append(clear, done);
    } else {
      filterHead.append(clear, done);
      filterActions.remove();
    }
  }
  phone.addEventListener('change', placeFilterActions);
  const triggers = $$('[data-services-filters-open]');
  for (const button of triggers) button.onclick = () => {
    drawer.append(panel);
    drawer.showModal();
    placeFilterActions();
  };
  panel.querySelector('.filter-done').onclick = () => drawer.close();
  drawer.onclose = () => { placeFilterActions(); drawer.before(panel); };
  drawer.onclick = event => { if (event.target === drawer) drawer.close(); };
  matchMedia('(min-width:1200px)').addEventListener('change', event => {
    if (event.matches && drawer.open) drawer.close();
  });
}

const viewFlip = $('[data-services-view-flip]');
if (viewFlip) {
  const page = $('.tp-services-search-page');
  const switches = $$('[data-services-view-set]');
  function setResultView(view, remember) {
    page.dataset.servicesView = view;
    for (const button of switches) button.setAttribute('aria-pressed', String(button.dataset.servicesViewSet === view));
    viewFlip.querySelector('[data-services-view-flip-label]').textContent = view === 'list' ? 'View Map' : 'View List';
    if (remember && !new URLSearchParams(location.search).has('artboard')) localStorage.setItem('tp.services.view', view);
    document.dispatchEvent(new CustomEvent('tp-services-view', {detail:{view}}));
  }
  viewFlip.onclick = () => setResultView(page.dataset.servicesView === 'list' ? 'map' : 'list', true);
  for (const button of switches) button.onclick = () => setResultView(button.dataset.servicesViewSet, true);
  const preferred = !new URLSearchParams(location.search).has('artboard') && localStorage.getItem('tp.services.view');
  const defaultView = matchMedia('(max-width:809px)').matches ? 'list' : 'map';
  setResultView(preferred === 'list' || preferred === 'map' ? preferred : defaultView, false);
}
