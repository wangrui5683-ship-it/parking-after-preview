import {installPreviewMenu} from './poi-preview-menu.js?v=facts-1';
import {appendParkingStates} from './parking-demo-states.js?v=poi-ad-582';
import {poiWebPages, poiModuleIndex, providerTypeList, showPoiExcerpts, applyPoiSummaryCopy} from './poi-web-catalog.js?v=detail-style-page';

export function initBoard(root, closeBoard) {
  // Reserve native fragment bounds before lazy loading so zooming out reveals states in place.
  const groups = [
    ['Parking 搜索结果', [
      ['results','地图与列表'],
      ['list','列表模式',1153,184],['filter','仅可预订',244,93],['legend','地图图例',130,154],
      ['ordinary','普通停车场',390,184],['paid','现场付费停车场',390,184],['tooltip','长名称提示',390,184],
      ['reservable','可预订 · 单一费率',390,323],['dual','可预订 · 日付与月付',390,362],
      ['photo','入口照片',390,521],['discount','20% OFF',390,521],['low','仅剩 3 位',390,323],['full','今日满位',390,285],
      ['stock','余位标签对照',726,180]
    ]],
    ['预约第一步', [
      ['daily','预约信息'],['daily-rate','日付 · 月付未提供',390,65],['rate-discount','日付折扣 · 20% OFF',390,88],['hours','展开营业时间',390,368],['period','日期区间与时间',687,350],
      ['monthly','月付',390,65],['monthly-date','月付入住日期 · 展开',390,420],['monthly-selected','月付入住日期 · 已选择',390,105],['spaces','多个车位',390,97]
    ]],
    ['Vehicle & Trailer Details', [
      ['empty','车辆信息'],['vehicle-empty','暂无车辆',390,103],['add','新增车辆弹窗',500,592],['single','单辆车',390,67],
      ['fleet-error','USDOT · 必填提示',390,146],['vehicle-errors','车辆表单 · 必填提示',500,720],
      ['radio','已有多辆车 · 单选',390,145],['multi','多个车位 · 复选',390,259],['mismatch','车型不匹配',390,103],
      ['trailer','仅挂车 · 车辆信息',390,67],['edit','编辑车辆弹窗',500,592],
      ['order','日付价格明细',430,550],['monthly-full-order','月付价格明细 · 1 号起订',430,550],['monthly-order','月付价格明细 · 月中起订',430,550],
      ['Batch Upload File'],['upload-default','默认',390,160],['upload-hover','悬停',390,160],
      ['upload-drag','拖入文件',390,160],['upload-pending','上传中',390,104],
      ['import','CSV · 导入成功',390,104],['import-xlsx','XLSX · 导入成功',390,104],
      ['upload-empty','空模板 · 上传失败',480,390],['file-error','文件格式错误',480,390]
    ]],
    ['支付信息', [['payment','添加支付卡'],['payment-saved','已有支付卡'],['payment-single','单张已保存卡',390,68],['payment-multi','多张卡 · 选择支付卡',390,142],['payment-add','新增支付卡弹窗',500,588],['payment-errors','新增支付卡弹窗 · 必填提示',500,720]]],
    ['日付订单详情', [['booked','Parking Reserved! · 日付'],
      ['通用模块'],['booked-header','成功标题 · 展开',430,192],['booked-compact','成功标题 · 吸顶',430,52],
      ['booked-lot-closed','停车场信息 · 收起',390,140],['booked-lot','停车场信息 · 展开',390,303],
      ['booked-saved','停车场信息 · 已收藏',390,140],['booked-tip','停车场信息 · 完整地址提示',390,303],
      ['booked-vehicles','已预约车辆 · 单辆',390,128],['booked-fleet','已预约车辆 · 多辆',390,220],
      ['booked-footer','查看订单',430,80],['booked-offer','导航试用卡片',328,600],
      ['日付 · 入场码'],['booked-gate','有入场码',390,180],['booked-staff','无入场码 · 现场报到',390,90],
      ['日付 · 订单明细'],['booked-dates','预约日期与时间',390,64],['booked-details','Order Details',390,420]]],
    ['月付订单详情', [['booked-monthly','Parking Reserved! · 月付'],
      ['月付 · 入场码'],['booked-monthly-gate','有入场码',390,180],['booked-monthly-staff','无入场码 · 现场报到',390,90],
      ['月付 · 订单明细'],['booked-monthly-details','已生效月付订单 · 整月',390,655],
      ['booked-monthly-prorated','已生效月付订单 · 月中起订',390,655]]],
    ['取消日付订单', [['booked-cancel','取消日付订单弹窗'],
      ['booked-cancel-full','全额退款',500,340],['booked-cancel-late','收取延迟取消费',500,340],
      ['booked-cancel-none','已过入住时间 · 无退款',500,340],['booked-cancel-failed','取消失败',450,300]]],
    ['取消月付订单', [['booked-monthly-cancel','取消月付订单弹窗'],
      ['booked-monthly-cancel-active','整月 · 已生效，取消续订',500,270],
      ['booked-monthly-cancel-prorated','首月按比例计费 · 开始前取消',500,420]]],
    ['取消后的订单详情', [['booked-monthly-cancel-complete','Order Details · 已取消']]]
  ];
  const viewport = root.querySelector('#viewport'), canvas = root.querySelector('#canvas');
  const canvasSpace=root.querySelector('#canvas-space');
  const flowPicker = root.querySelector('.flow-picker');
  const flowURL = new URL(location.href);
  if (flowURL.searchParams.get('flow') === 'poi-photo-study') {
    flowURL.searchParams.set('flow', 'poi-detail');
    history.replaceState(history.state, '', flowURL);
  }
  const isQuickOrder = flowURL.searchParams.get('flow') === 'quick-order';
  root.host.classList.toggle('quick-order', isQuickOrder);
  const isPoiCards = flowURL.searchParams.get('flow') === 'poi-cards';
  root.host.classList.toggle('poi-cards', isPoiCards);
  const secondExploration = flowURL.searchParams.get('flow') === 'detail-style-exploration-2';
  const detailsDemo = flowURL.searchParams.get('flow') === 'poi-details-demo';
  const styleExploration = detailsDemo || secondExploration || flowURL.searchParams.get('flow') === 'detail-style-exploration';
  const detailSummary = styleExploration || flowURL.searchParams.get('flow') === 'poi-details-summary';
  const atlasPage = {id:'parking-atlas', type:'A · 场地画册', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?v=poi-sync-565', layout:'atlas'};
  const merchantPage = {...atlasPage, id:'poi-details-demo', type:'普通商家', theme:'services', banner:'none'};
  const galleryVersion = page => ({...page, id:page.id+'-gallery', type:page.type+' · 图库版', theme:'gallery'});
  const isMerchantTheme = theme => theme === 'services' || theme === 'gallery';
  const parkingDemo = {...galleryVersion(merchantPage), row:'regular'};
  // The full-page row is independent of the POI examples in the module sheets.
  const detailPages = detailsDemo
    ? [{...parkingDemo, type:'Parking · 可预订',
        title:'Chain Link Industrial Outdoor Service', parkingChain:true},
       {...parkingDemo, id:'demo-pilot',sample:'stop',type:'Truck Stop · 柴油价与站内商户',
        title:'Pilot Travel Center #726 · 油价为示例'},
       {...parkingDemo, id:'demo-mhc',sample:'shop',type:'服务商 · 未认领与司机提报',
        title:'MHC Kenworth - Ft. Worth · 提报为本地模拟'},
       {...parkingDemo, id:'demo-wyndham',sample:'hotel',type:'Hotel · 电话优先与仅有评分',
        title:'Wyndham Garden Dallas North'}]
    : secondExploration
    ? [
      atlasPage,
      {...atlasPage, id:'parking-atlas-system', type:'A2 · 场地画册（系统样式）', theme:'system'},
      {id:'parking-voyage', type:'B · 行程预订', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?v=poi-sync-565', layout:'voyage'},
      {...atlasPage, id:'parking-promoted', type:'C · 付费推广商家', banner:'large', switchableBanner:true},
      merchantPage,
      ...[['small',150],['large',300]].flatMap(([banner,height]) => {
        const page = {...merchantPage, id:merchantPage.id+'-'+banner, type:'付费商家 · 1248 × '+height, banner};
        return [page, galleryVersion(page)];
      })
    ]
    : styleExploration
    ? [
      {id:'parking-airbnb', type:'Parking · 风格探索', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?v=poi-sync-565'},
      {id:'parking-dark', type:'Parking · 场地指南', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?layout=dark&v=parking-guide-blue'},
      {id:'parking-folio', type:'Parking · 浅色实景', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?layout=folio&v=1'},
      {id:'parking-daylight', type:'A · 浅色实景', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?v=poi-sync-565', layout:'daylight'},
      {id:'parking-midnight', type:'B · 深蓝出行', title:'Aligned Pathways Parking', row:'pages', parking:true, preview:'parking-airbnb.html?v=poi-sync-565', layout:'midnight'}
    ]
    : poiWebPages;
  root.host.classList.toggle('poi-summary', detailSummary);
  const isPoiDetail = detailSummary || flowURL.searchParams.get('flow') === 'poi-detail';
  root.host.classList.toggle('poi-detail', isPoiDetail);
  const isOrders = flowURL.searchParams.get('flow') === 'orders';
  root.host.classList.toggle('orders', isOrders);
  const photoStudy=flowURL.searchParams.get('flow')==='poi-photo-study';
  const currentFlow = photoStudy?'poi-photo-study':isOrders ? 'orders' : isPoiDetail ? flowURL.searchParams.get('flow') : isPoiCards ? 'poi-cards' : isQuickOrder ? 'quick-order' : 'parking';
  const choices = [...flowPicker.querySelectorAll('a')];
  const activeChoice = choices.find(link => link.dataset.flow === currentFlow);
  activeChoice.setAttribute('aria-current','page');
  const trigger = flowPicker.querySelector('summary');
  trigger.querySelector('span').textContent = activeChoice.textContent;
  trigger.setAttribute('aria-label','切换画板，当前为'+activeChoice.textContent);
  if (isOrders) root.querySelector('.bar h1').textContent = 'Orders · 订单详情 · 账号页·卡';
  if(photoStudy)root.querySelector('.bar h1').textContent='Parking POI · 桌面图片方案';
  if (isPoiDetail) root.querySelector('.bar h1').textContent = detailSummary ? (styleExploration ? activeChoice.textContent : 'Web') : 'Parking POI 详情页';
  if (isPoiCards) root.querySelector('.bar h1').textContent = 'POI卡片调整';
  flowPicker.addEventListener('keydown',event => {
    if (event.key === 'Escape' && flowPicker.open) {
      event.preventDefault();
      event.stopPropagation();
      flowPicker.open = false;
      trigger.focus();
    } else if (['ArrowDown','ArrowUp','Home','End'].includes(event.key)) {
      event.preventDefault();
      flowPicker.open = true;
      const index = choices.indexOf(event.target);
      let next = index < 0 ? choices.indexOf(activeChoice) :
        (index + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = choices.length - 1;
      choices[next].focus();
    }
  });
  flowPicker.addEventListener('focusout',event => {
    if (!flowPicker.contains(event.relatedTarget)) flowPicker.open = false;
  });
  root.addEventListener('pointerdown',event => {
    if (!flowPicker.contains(event.target)) flowPicker.open = false;
  });
  const previewTab=root.querySelector('#exit'), boardTab=root.querySelector('#board-tab');
  const player=root.querySelector('#live-preview');
  function hitInFrame(frame,event) {
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) * frame.clientWidth / rect.width;
    const y = (event.clientY - rect.top) * frame.clientHeight / rect.height;
    return frame.contentDocument?.elementFromPoint(x,y);
  }
  let sheetMenu;
  if (detailsDemo) {
    // Artboard frames ignore pointer events for canvas panning. Resolve the
    // scaled hit in the child, keeping the actual menu at desktop size.
    const styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = 'poi-state-preview.css';
    root.append(styles);
    sheetMenu = installPreviewMenu([], {root,resolve(node,event) {
      const frame = node.closest('.parking-comparison .surface')?.querySelector('iframe');
      if (!frame?.factModules) return;
      const hit = hitInFrame(frame,event);
      return frame.factModules.find(item=>item.target().contains(hit));
    }});
    const tools = document.createElement('div');
    tools.className = 'poi-state-tools';
    tools.hidden = true;
    tools.innerHTML = '<span>右键模块切换状态</span><button type="button" aria-haspopup="menu" aria-expanded="false"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="2.5" width="6" height="6" rx="1.3"/><rect x="11.5" y="2.5" width="6" height="6" rx="1.3"/><rect x="2.5" y="11.5" width="6" height="6" rx="1.3"/><rect x="11.5" y="11.5" width="6" height="6" rx="1.3"/></svg>模块状态<b hidden></b></button>';
    root.querySelector('.bar').append(tools);
    const toggle = tools.querySelector('button'), count = tools.querySelector('b');
    player.addEventListener('poi-state-status', ({detail}) => {
      tools.hidden = false;
      count.hidden = !detail.count;
      count.textContent = detail.count;
      toggle.setAttribute('aria-expanded', String(detail.open));
      if (detail.restoreFocus) toggle.focus({preventScroll:true});
    });
    toggle.onclick = () => player.contentDocument.dispatchEvent(new Event('poi-state-toggle'));
    root.addEventListener('pointerdown', event => {
      if (!tools.hidden && !toggle.contains(event.target)) {
        player.contentDocument?.dispatchEvent(new Event('poi-state-close'));
      }
    });
    player.addEventListener('poi-state-leave', () => { tools.hidden = true; });
  }
  function applyFrameCopy(event) {
    const frame = event.currentTarget;
    if (frame.dataset.parkingChain || frame.dataset.parkingOrdinary || frame.dataset.poiSample || frame.dataset.parkingModule) return;
    applyPoiSummaryCopy(frame.contentDocument);
  }
  if (detailSummary) {
    player.addEventListener('load', applyFrameCopy);
    // The player keeps a desktop viewport when the board is opened in a narrow window.
    const playerViewport = document.createElement('div');
    playerViewport.className = 'poi-player-viewport';
    player.replaceWith(playerViewport);
    playerViewport.append(player);
  }
  const levels = [.1,.15,.2,.25,1/3,.5,.75,1,1.25,1.5,2];
  let scale = 1/3, playing = null, selected = null;
  function select(card, highlight = true){
    if (card.classList.contains('state-card')) {
      card = card.closest('.web-previews').querySelector('.step-page');
    }
    selected?.removeAttribute('aria-current');
    selected=card;
    if (highlight) card.setAttribute('aria-current','true');
    root.querySelector('#play-current').title='Play · '+card.querySelector('h3').textContent;
  }
  root.querySelector('#play-current').onclick=()=>play(selected);
  previewTab.onclick=()=>{
    if(playing)return;
    if(detailSummary)play(selected);
    else if(player.hasAttribute('src') || player.hasAttribute('srcdoc'))setMode(true);
    else if (photoStudy || isQuickOrder || isPoiDetail || isOrders) play(selected);
    else closeBoard();
  };
  boardTab.onclick=()=>{if(playing)setMode(false)};
  let canvasInset = 0, demoViewWidth = 0;
  function sizeScrollArea(){
    if(!canvas.offsetWidth)return;
    // Reserve only the transformed bounds, plus room to align the last board at the left.
    if (detailSummary) {
      const width = Math.ceil(canvas.offsetWidth * scale);
      const viewWidth = viewport.clientWidth;
      if (detailsDemo) {
        // Leave space for horizontal panning at both ends of the comparison.
        const room = Math.min(viewWidth / 3, width / 2);
        canvasInset = Math.round(Math.max(0, (viewWidth - width) / 2) + room);
        canvas.style.left = canvasInset + 'px';
      }
      canvasSpace.style.width = width + 2 * canvasInset + 'px';
      canvasSpace.style.height = Math.ceil(canvas.offsetHeight * scale) + 'px';
      if (detailsDemo && demoViewWidth !== viewWidth) {
        demoViewWidth = viewWidth;
        centerDemo();
      }
      return;
    }
    const lastBoard=canvas.lastElementChild;
    const trailing=canvas.offsetWidth-lastBoard.offsetLeft;
    canvasSpace.style.width='calc('+canvas.offsetWidth*scale+'px + max(0px, 100% - '+trailing*scale+'px))';
    canvasSpace.style.height=Math.ceil(canvas.offsetHeight*scale)+'px';
  }
  function zoom(value,x=viewport.clientWidth/2,y=viewport.clientHeight/2) {
    const prev = scale, left = viewport.scrollLeft - canvasInset, top = viewport.scrollTop;
    scale = Math.min(2,Math.max(.1,value));
    canvas.style.setProperty('--s',scale);
    sizeScrollArea();
    viewport.scrollTo(canvasInset+(left+x)*scale/prev-x,(top+y)*scale/prev-y);
    root.querySelector('#scale').textContent = Math.round(scale*100)+'%';
    root.querySelector('#minus').disabled = scale<=.1;
    root.querySelector('#plus').disabled = scale>=2;
  }
  root.querySelector('#minus').onclick = () => zoom(levels.findLast(n=>n<scale-.001)??.1);
  root.querySelector('#plus').onclick = () => zoom(levels.find(n=>n>scale+.001)??2);
  function centerDemo(){
    if (!selected || !viewport.clientWidth) return;
    const row = selected.closest('.poi-board-row');
    const target = row && row.offsetWidth * scale <= viewport.clientWidth ? row : selected;
    const rect = target.getBoundingClientRect(), view = viewport.getBoundingClientRect();
    viewport.scrollLeft += rect.left + rect.width / 2 - view.left - viewport.clientWidth / 2;
  }
  root.querySelector('#fit').onclick = () => {
    const current = selected?.dataset.parkingModule ? selected : selected?.closest('section') || canvas.firstElementChild;
    zoom((viewport.clientWidth-48)/current.offsetWidth);
    if (detailsDemo) {
      centerDemo();
      if (selected.dataset.parkingModule || selected.dataset.mobilePage) {
        viewport.scrollTop += selected.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 18;
      } else viewport.scrollTop = 0;
    } else current.scrollIntoView({block:'start',inline:'start'});
  };
  // The board overlays its frames. Route gestures only to overflowing compact ad strips.
  function adTrackAt(event) {
    const frame = event.target.closest(':is(.parking-example[data-parking-module=sponsors],[data-poi-sample]) .surface')?.querySelector('iframe');
    return frame && hitInFrame(frame,event)?.closest('.dealer-track:has(+ .ad-pages:not([hidden]))');
  }
  let adScrollEnd;
  viewport.addEventListener('wheel',e=>{
    if(playing)return;
    if (!e.ctrlKey && !e.metaKey && (e.shiftKey || Math.abs(e.deltaX)>Math.abs(e.deltaY))) {
      const track = adTrackAt(e);
      if (track) {
        e.preventDefault();
        track.dataset.dragging='';
        track.scrollLeft += (e.deltaX || e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? track.clientWidth : 1) / scale;
        clearTimeout(adScrollEnd);
        adScrollEnd = setTimeout(()=>delete track.dataset.dragging,120);
        return;
      }
    }
    if((detailsDemo || secondExploration) && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.deltaX && e.deltaY){
      e.preventDefault();
      viewport.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewport.clientWidth : 1);
      return;
    }
    if(!(e.ctrlKey||e.metaKey))return;
    e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.008),e.clientX,e.clientY-viewport.getBoundingClientRect().top);
  },{passive:false});
  const panel=root.querySelector('#properties'), parentButton=root.querySelector('#inspect-parent');
  let inspected=null,inspectionCard=null;
  const sizeObserver=new ResizeObserver(()=>{if(inspected)renderProperties()});
  function clearInspection(){
    sizeObserver.disconnect();inspected?.removeAttribute('data-board-picked');
    inspected=null;inspectionCard=null;panel.hidden=true;
  }
  function inspectElement(card,element){
    clearInspection();select(card);
    inspected=element;inspectionCard=card;
    element.setAttribute('data-board-picked','');
    renderProperties();sizeObserver.observe(element);panel.hidden=false;
  }
  function renderProperties(){
    const el=inspected,css=el.ownerDocument.defaultView.getComputedStyle(el);
    const rect=el.getBoundingClientRect(),px=n=>Number(n.toFixed(2))+'px';
    const fields=[
      ['尺寸',px(rect.width)+' × '+px(rect.height)],['字体',css.fontFamily],
      ['字号 / 行高',css.fontSize+' / '+css.lineHeight],['字重',css.fontWeight],
      ['文本颜色',css.color],['背景颜色',css.backgroundColor],['内边距',css.padding],
      ['外边距',css.margin],['布局',css.display],['间距',css.gap],
      ['描边',css.border || [css.borderTop,css.borderRight,css.borderBottom,css.borderLeft].join(' / ')],
      ['圆角',css.borderRadius],['阴影',css.boxShadow]
    ];
    const selector=el.localName+(el.id ? '#'+el.id : [...el.classList].map(c=>'.'+c).join(''));
    root.querySelector('#property-element').textContent=selector;
    const list=root.querySelector('#property-values');
    list.replaceChildren(...fields.flatMap(([label,value])=>{
      const term=document.createElement('dt'),definition=document.createElement('dd');
      term.textContent=label;definition.textContent=value;return [term,definition];
    }));
    parentButton.disabled=!el.parentElement?.closest('[data-inspect-root]');
  }
  parentButton.onclick=()=>{if(inspected && !parentButton.disabled)inspectElement(inspectionCard,inspected.parentElement)};
  root.querySelector('#close-properties').onclick=()=>{inspectionCard?.focus({preventScroll:true});clearInspection()};
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && inspected)clearInspection()});
  function connectInspector(card,frame){
    const doc=frame.contentDocument;
    if(doc.documentElement.hasAttribute('data-board-inspector'))return;
    doc.documentElement.setAttribute('data-board-inspector','');
    const style=doc.createElement('style');
    style.textContent=`
      html[data-board-inspector],html[data-board-inspector] body{background:transparent!important}
      html[data-board-inspector] body{visibility:hidden}
      [data-inspect-root]{visibility:visible}
      dialog::backdrop{background:transparent!important;backdrop-filter:none!important}
      [data-inspect-root],[data-inspect-root] *{cursor:crosshair!important}
      [data-board-picked]{outline:2px solid #1688ca!important;outline-offset:-2px}
    `;
    doc.head.append(style);
    const pick=event=>{
      if(event.button!==0)return;
      event.preventDefault();event.stopImmediatePropagation();
      if(event.type==='click' && event.target.closest('[data-inspect-root]'))inspectElement(card,event.target);
    };
    for(const name of ['pointerdown','mousedown','click'])doc.defaultView.addEventListener(name,pick,true);
    doc.defaultView.addEventListener('wheel',event=>{
      event.preventDefault();
      if(event.ctrlKey || event.metaKey){
        const box=frame.getBoundingClientRect();
        zoom(scale*Math.exp(-event.deltaY*.008),box.left+event.clientX*scale,box.top+event.clientY*scale-viewport.getBoundingClientRect().top);
      }else{
        const unit=event.deltaMode===1?16:event.deltaMode===2?viewport.clientHeight:1;
        viewport.scrollBy((event.shiftKey ? event.deltaY : event.deltaX)*unit,event.shiftKey ? 0 : event.deltaY*unit);
      }
    },{passive:false});
  }
  function sceneURL(card,fragment=false) {
    const url=new URL(location.pathname,location.href);
    // A refreshed board and its player must both revalidate their copy of the After document.
    url.searchParams.set('revision',String(performance.timeOrigin));
    const scene=card.dataset.scene || card.id;
    url.searchParams.set('scene',scene==='payment-saved' ? 'payment-multi' : scene);
    if(fragment)url.searchParams.set('fragment','1');
    if(card.dataset.booking)url.searchParams.set('booking',card.dataset.booking);
    if(['full','discount','rate-discount'].includes(scene))url.searchParams.set('state',scene);
    if(scene.startsWith('booked-cancel'))url.searchParams.set('state','daily-cancel');
    else if(scene.startsWith('booked'))url.searchParams.set('state',scene.startsWith('booked-monthly')?'monthly-discount':'discount');
    url.searchParams.set('artboard','1');
    return url;
  }
  function loadPage(frame, card, fragment = false) {
    if(photoStudy){
      const url=new URL(card.id+'.html',location.href);
      url.searchParams.set(frame===player?'player':'artboard','1');
      if(flowURL.searchParams.has('lot'))url.searchParams.set('lot',flowURL.searchParams.get('lot'));
      frame.src=url;return;
    }
    if (isOrders) {
      const scene=card.dataset.scene||card.id;
      const monthly=scene==='order-monthly';
      const url = new URL((card.dataset.gallery ? 'orders-states' : monthly?'order-detail':scene) + '.html', location.href);
      if(monthly && !card.dataset.gallery)url.searchParams.set('order','monthly');
      if(card.dataset.gallery){
        url.searchParams.set('page',card.dataset.gallery);
        url.searchParams.set('device',card.dataset.device);
      }
      url.searchParams.set('revision', String(performance.timeOrigin));
      if (frame.id !== 'live-preview') url.searchParams.set('artboard', '1');
      frame.src = url;
      return;
    }
    if (detailSummary && card.dataset.detailSrc) {
      frame.src = card.dataset.detailSrc;
      return;
    }
    if (detailSummary || activeChoice.dataset.previewSrc) {
      const preview = detailSummary
        ? card.dataset.parkingPreview || (card.id === 'parking-editorial' ? 'parking-editorial.html' : 'parking-poi-detail.html')
        : activeChoice.dataset.previewSrc;
      const url = new URL(preview, location.href);
      if (styleExploration) {
        if (detailsDemo) {
          // Reuse frames within a visit, but reload the current demo HTML on each board visit.
          url.searchParams.set('revision',String(performance.timeOrigin));
          frame.toggleAttribute('data-module-preview', frame === player && !card.dataset.parkingModule);
          frame.toggleAttribute('data-mobile-page', Boolean(card.dataset.mobilePage));
          for (const key of ['parkingChain','parkingOrdinary','parkingModule','preset']) {
            if (card.dataset[key]) frame.dataset[key] = card.dataset[key];
            else delete frame.dataset[key];
          }
          if (card.hasAttribute('data-no-booking')) url.searchParams.set('reservable','0');
        }
        if (card.dataset.poiSample) frame.dataset.poiSample = card.dataset.poiSample;
        else delete frame.dataset.poiSample;
        frame.dataset.parkingLayout = card.dataset.parkingLayout || '';
        if (card.dataset.parkingTheme) frame.dataset.parkingTheme = card.dataset.parkingTheme;
        else delete frame.dataset.parkingTheme;
        if (card.dataset.bannerSize) frame.dataset.bannerSize = card.dataset.bannerSize;
        else delete frame.dataset.bannerSize;
        if (card.dataset.parkingLayout) url.searchParams.set('v', detailsDemo ? 'poi-inset-584' : isMerchantTheme(card.dataset.parkingTheme) ? 'poi-coverage-1' : secondExploration ? 'lot-guide-9' : 'parking-pair-2');
      }
      if (detailSummary) url.searchParams.set('artboard', '1');
      const lot = card.dataset.lot ?? flowURL.searchParams.get('lot');
      if (isPoiDetail && (card.dataset.scene || card.id) === 'poi-detail-nonreservable') url.searchParams.set('reservable','0');
      if (isPoiDetail && lot !== null) url.searchParams.set('lot', lot);
      if (frame === player) {
        url.searchParams.delete('artboard');
        url.searchParams.set('player', '1');
      }
      frame.src = url;
      return;
    }
    if (isPoiCards) {
      const page = card.id === 'poi-types' ? 'poi-card-types.html?v=route-arrow-16' : 'poi-card-states.html?v=route-arrow-16';
      frame.src = page + (frame === player && card.id === 'poi-states' && flowURL.hash === '#paid-parking-gallery' ? flowURL.hash : '');
      return;
    }
    if (isQuickOrder) {
      const url = new URL('reserve-truck-parking-after.html', location.href);
      url.searchParams.set('revision', String(performance.timeOrigin));
      const scene = card.dataset.scene || card.id;
      if (scene !== 'reserve-landing') url.searchParams.set('quickStep', scene);
      frame.src = url;
      return;
    }
    frame.src = sceneURL(card, fragment);
  }
  function mount(card) {
    const surface=card.querySelector('.surface');
    if(surface.firstChild)return;
    if (card.dataset.parkingModule) delete card.dataset.ready;
    const frame=document.createElement('iframe');
    frame.title=card.querySelector('h3').textContent;frame.tabIndex=-1;
    if (detailSummary) frame.addEventListener('load', applyFrameCopy);
    if (card.hasAttribute('data-excerpts')) {
      frame.dataset.excerpt = '';
      delete card.dataset.excerptReady;
      frame.addEventListener('load', () => {
        if (!frame.isConnected) return;
        const list = showPoiExcerpts(frame.contentDocument, card.offsetWidth);
        const measure = () => {
          const height = Math.ceil(list.getBoundingClientRect().height);
          if (height) card.style.setProperty('--device-height', height + 'px');
        };
        card.pageResizeObserver = new frame.contentWindow.ResizeObserver(measure);
        card.pageResizeObserver.observe(list);
        measure();
        card.dataset.excerptReady = '';
      });
    } else if (isOrders || (styleExploration && card.dataset.parkingLayout)) {
      // Measure the natural body, not documentElement.scrollHeight: the latter
      // is at least the iframe viewport and cannot shrink a previously tall board.
      // Account artboards remove viewport-based minimums in orders-preview.css.
      const followPage = () => {
        const doc = frame.contentDocument;
        if (!frame.isConnected || !doc?.body) return;
        if (card.dataset.parkingModule) {
          if (!doc.querySelector('.specimen-target')) return;
          card.dataset.ready = '';
        }
        const measure = () => {
          const height = Math.ceil(doc.body.getBoundingClientRect().height);
          if (height > 0 && card.style.getPropertyValue('--device-height') !== height + 'px') {
            card.style.setProperty('--device-height', height + 'px');
          }
        };
        card.pageResizeObserver?.disconnect();
        card.pageResizeObserver = new frame.contentWindow.ResizeObserver(measure);
        card.pageResizeObserver.observe(doc.body);
        if (card.dataset.parkingModule) card.dispatchEvent(new Event('sheet-mounted'));
        doc.fonts.ready.then(measure);
        measure();
      };
      // Maps can delay load past the initial render of the two details.
      if (styleExploration) frame.addEventListener('poi-ready', followPage);
      frame.addEventListener('load', followPage);
    } else if (isPoiDetail || photoStudy) {
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        const measure = () => card.style.setProperty('--device-height', Math.ceil(doc.documentElement.scrollHeight) + 'px');
        new frame.contentWindow.ResizeObserver(measure).observe(doc.body);
        measure();
      });
    }
    if (isPoiCards) {
      const measurePoiBoard = () => {
        const doc = frame.contentDocument;
        const board = doc?.querySelector('.poi-board');
        if (!board) return;
        if (!doc.documentElement.hasAttribute('data-poi-board-input')) {
          doc.documentElement.setAttribute('data-poi-board-input', '');
          doc.addEventListener('wheel', event => {
            event.preventDefault();
            if (event.ctrlKey || event.metaKey) {
              const box = frame.getBoundingClientRect();
              zoom(scale * Math.exp(-event.deltaY * .008), box.left + event.clientX * scale,
                box.top + event.clientY * scale - viewport.getBoundingClientRect().top);
            } else {
              const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
              viewport.scrollBy((event.shiftKey ? event.deltaY : event.deltaX) * unit,
                event.shiftKey ? 0 : event.deltaY * unit);
            }
          }, { passive: false });
        }
        const measure = () => {
          const height = Math.ceil(board.getBoundingClientRect().height);
          if (height > 0) card.style.setProperty('--device-height', height + 'px');
        };
        card.poiResizeObserver?.disconnect();
        card.poiResizeObserver = new doc.defaultView.ResizeObserver(measure);
        card.poiResizeObserver.observe(board);
        measure();
      };
      frame.addEventListener('poi-ready', measurePoiBoard);
      frame.addEventListener('load', measurePoiBoard);
    }
    if (isQuickOrder && (card.dataset.scene || card.id) === 'reserve-landing') {
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        const footer = doc?.querySelector('footer');
        if (!footer) return;
        // Expand the artboard around the original device layout without making
        // its viewport-relative map taller every time we measure the footer.
        const mapGrid = doc.querySelector('.tp-tl-res__grid');
        const rail = doc.querySelector('#reserve-flow');
        mapGrid.style.height = mapGrid.offsetHeight + 'px';
        rail.style.height = rail.offsetHeight + 'px';
        const measure = () => {
          const height = Math.ceil(footer.getBoundingClientRect().bottom + doc.defaultView.scrollY);
          if (height > 0) card.style.setProperty('--device-height', height+'px');
        };
        new doc.defaultView.ResizeObserver(measure).observe(doc.body);
        measure();
      });
    }
    loadPage(frame, card, card.classList.contains('state-card'));
    frame.addEventListener('board-fragment',({detail})=>{
      const {x,y,width,height}=detail;
      for(const [name,value] of Object.entries({x,y,cw:width,ch:height}))card.style.setProperty('--'+name,value+'px');
      card.dataset.measured='true';connectInspector(card,frame);
    });
    surface.append(frame);
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)mount(target);
      else if(target!==inspectionCard){
        // Keep the four full pages measured so panning won't shift the examples below.
        if (detailsDemo && !target.dataset.parkingModule) continue;
        sheetMenu?.forget(target.querySelector('.surface iframe')?.factModules);
        target.pageResizeObserver?.disconnect();
        target.querySelector('.surface').replaceChildren();
      }
    }
  },{root:viewport,rootMargin:'100px'});
  function setMode(preview){
    if (preview) resetHand();
    playing=preview;
    root.host.classList.toggle('playing',preview);
    player.hidden=!preview;
    viewport.hidden=preview;
    (preview ? boardTab : previewTab).removeAttribute('aria-current');
    (preview ? previewTab : boardTab).setAttribute('aria-current','page');
    if(preview)player.focus();
    else (selected.querySelector('.play') || selected).focus({preventScroll:true});
  }
  function play(card){
    clearInspection();
    select(card);
    player.title='页面预览 · '+card.querySelector('h3').textContent;
    player.style.maxWidth=card.style.getPropertyValue('--device-width') || 'none';
    player.parentElement.classList.toggle('phone-preview', !!card.dataset.mobilePage);
    player.style.maxHeight = card.dataset.mobilePage ? '844px' : detailSummary ? 'none' : card.dataset.playHeight || card.style.getPropertyValue('--device-height') || 'none';
    loadPage(player, card);
    setMode(true);
  }
  const pageGroups = photoStudy
    ? [
      ['方案 1',[['parking-poi-option-1','POI 信息内横向图库']]],
      ['方案 2',[['parking-poi-option-2','预约卡片内图库']]],
      ['方案 3',[['parking-poi-option-4','POI 卡片上方拼图']]],
      ['不可预订 Parking',[['parking-poi-nonreservable','场地信息与实时停车']]]
    ]
    : isOrders
    ? [['Orders', [['orders','停车订单列表']]], ['日付订单详情', [['order-detail','日付订单与入场码']]], ['月付订单详情', [['order-monthly','月付订阅与账期']]], ['账号页 · 卡', [['account-cards','账号与支付卡管理']]]]
    : detailSummary
    ? detailPages.map(page => [page.type, [[page.id, page.title]]])
    : isPoiDetail
    ? [['Parking POI 详情页', [['parking-poi-detail', '可预订 Parking'], ['poi-detail-nonreservable', '不可预订 Parking']]]]
    : isPoiCards
    ? [['全类型', [['poi-types', '相同结构合并 · 19 类 / 10 张代表卡片']]], ['全状态', [['poi-states', '条件分支']]]]
    : isQuickOrder ? [
      ['快捷下单抽屉', [['reserve-landing','Reserve Truck Parking']]],
      ['搜索结果', [['quick-results','地图与停车列表'], ['quick-ai-results','AI 附加条件']]],
      ['停车场详情', [['quick-details','选中停车场']]],
      ['预约第一步', [['quick-daily','预约信息']]],
      ['车辆信息', [['quick-vehicle','Vehicle & Trailer Details']]],
      ['支付信息', [['quick-payment','添加支付卡']]],
      ['日付预订成功', [['quick-confirmed','日付订单详情']]],
      ['月付预订成功', [['quick-monthly-confirmed','月付订单详情']]],
      ['取消日付订单', [['quick-cancel','确认取消']]],
      ['取消月付续订', [['quick-renewal','确认取消续订']]]
    ] : groups;
  const summaryRows = new Map();
  if (detailSummary) {
    if (!styleExploration) viewport.before(poiModuleIndex());
    for (const [key, label] of [['regular','普通商家 · 图库版'], ['pages','Web 详情页'], ['states','各类型差异状态']]) {
      if (!detailPages.some(page => page.row === key)) continue;
      const row = document.createElement('div');
      row.className = 'poi-board-row';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', label);
      row.dataset.row = key;
      if (key === 'states') {
        const heading = document.createElement('h2');
        heading.className = 'poi-row-title';
        heading.textContent = label;
        canvas.append(heading);
      }
      canvas.append(row);
      summaryRows.set(key, row);
    }
  }
  for(const [index,[name,items]] of pageGroups.entries()){
    const section=document.createElement('section'), heading=document.createElement('h2');
    if (isOrders) section.style.setProperty('--page-width', '1920px');
    if (isPoiDetail || photoStudy) section.style.setProperty('--page-width', '1440px');
    if (isQuickOrder && items[0][0] === 'reserve-landing') {
      section.style.setProperty('--page-width', '1920px');
    }
    heading.textContent=name;
    const summaryPage = detailSummary && detailPages[index];
    if (summaryPage?.row === 'states') section.style.setProperty('--page-width', '696px');
    const web=document.createElement('div');
    web.className='web-previews';
    web.append(heading);
    if (summaryPage?.groups) {
      const types = document.createElement('details');
      types.className = 'poi-provider-types';
      types.innerHTML = '<summary>11 个服务类型</summary>';
      types.append(providerTypeList(summaryPage.groups));
      heading.after(types);
    }
    section.append(web);
    (detailSummary ? summaryRows.get(summaryPage.row) : canvas).append(section);
    let grid;
    function addStateGroup(title){
      const board=document.createElement('div'), label=document.createElement('h3');
      label.textContent=title;
      board.className='state-board';
      if(title==='Batch Upload File')board.classList.add('upload-state-board');
      grid=document.createElement('div');grid.className='state-grid';
      board.append(label,grid);web.append(board);
    }
    function addPlay(card,label){
      const button=document.createElement('button');button.className='play';
      button.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>Play';
      if (card.hasAttribute('data-excerpts')) button.lastChild.textContent = '完整页面';
      button.setAttribute('aria-label', button.textContent + ' · ' + label);
      button.onclick=()=>play(card);
      card.querySelector('header').append(button);
    }
    function addPage(card,label,parent){
      card.className='step-page';
      if (isQuickOrder && (card.dataset.scene || card.id) !== 'reserve-landing') {
        card.classList.add('map-step');
      }
      addPlay(card,label);
      parent.append(card);observer.observe(card);
    }
    const devices=(detailSummary || isPoiCards || photoStudy ? [] : [['tablet','iPad',1024,768],['phone','APP',390,844]]).map(([type,title,width,height])=>{
      const row=document.createElement('div'),label=document.createElement('h2'),pages=document.createElement('div');
      row.className='device-row';pages.className='device-pages';label.textContent=title;
      row.append(label,pages);section.append(row);
      return {type,title,width,height,pages};
    });
    for(const [id,label,width,height] of items){
      if(!label){addStateGroup(id);continue}
      const card=document.createElement('article');card.id=id;
      if (detailsDemo && (summaryPage.parkingChain || summaryPage.noBooking)) {
        card.dataset.lot = summaryPage.lot ?? (summaryPage.parkingChain ? flowURL.searchParams.get('lot') || 0 : 0);
        if (summaryPage.parkingChain) card.dataset.parkingChain = '1';
        if (summaryPage.noBooking) card.dataset.parkingOrdinary = '1';
        if (summaryPage.noBooking) card.dataset.noBooking = '';
      }
      if (card.dataset.parkingChain || card.dataset.parkingOrdinary) {
        card.style.setProperty('--device-height', card.dataset.parkingChain ? '4872px' : '3740px');
      }
      if (summaryPage?.preview) card.dataset.parkingPreview = summaryPage.preview;
      if (summaryPage?.sample) card.dataset.poiSample = summaryPage.sample;
      if (summaryPage?.layout) card.dataset.parkingLayout = summaryPage.layout;
      if (summaryPage?.theme) card.dataset.parkingTheme = summaryPage.theme;
      if (detailSummary && !summaryPage.parking) card.dataset.detailSrc = 'poi-web/' + (summaryPage.source || id) + '.html';
      if (summaryPage?.row === 'states') card.dataset.excerpts = '';
      if(!detailSummary && index>0)card.dataset.booking=(id.startsWith('monthly') || id==='rate-discount')?'11158094':'11280844';
      if(id.startsWith('booked'))card.dataset.booking=id.startsWith('booked-monthly')?'11158094':'11281491';
      card.innerHTML='<header><h3></h3></header><div class="surface"></div>';
      card.querySelector('h3').textContent=label;
      if (summaryPage?.banner) card.dataset.bannerSize = summaryPage.banner;
      if (summaryPage?.switchableBanner) {
        const sizes = document.createElement('div');
        sizes.className = 'parking-banner-sizes';
        sizes.setAttribute('role', 'group');
        sizes.setAttribute('aria-label', '商家横幅尺寸');
        const options = [['large','大图 1248 × 300'],['small','小图 1248 × 150']];
        for (const [value, caption] of options) {
          const option = document.createElement('button');
          option.type = 'button';
          option.textContent = caption;
          option.setAttribute('aria-pressed', String(value === card.dataset.bannerSize));
          option.onclick = () => {
            if (card.dataset.bannerSize === value) return;
            card.dataset.bannerSize = value;
            for (const btn of sizes.children) btn.setAttribute('aria-pressed', String(btn === option));
            const frame = card.querySelector('.surface iframe');
            if (frame) {
              frame.dataset.bannerSize = value;
              frame.contentWindow.dispatchEvent(new Event('parking-banner-change'));
            }
          };
          sizes.append(option);
        }
        card.querySelector('header').append(sizes);
      }
      if(width===undefined){
        for(const device of devices){
          const variants=id==='results' && device.type==='phone'
            ? [['results-phone-list','列表'],['results-phone-map','地图']]
            : [[id+'-'+device.type,label]];
          for(const [deviceId,title] of variants){
            const preview=card.cloneNode(true);
            preview.id=deviceId;
            preview.dataset.scene=id==='results' ? deviceId : id;
            preview.style.setProperty('--device-width',device.width+'px');
            preview.style.setProperty('--device-height',device.height+'px');
            if(isQuickOrder && id==='reserve-landing')preview.dataset.playHeight=device.height+'px';
            preview.querySelector('h3').textContent=title;
            addPage(preview,title,device.pages);
          }
        }
        if(isQuickOrder && index>0)card.style.setProperty('--device-height','860px');
        addPage(card,isMerchantTheme(summaryPage?.theme) ? name + ' · ' + label : label,web);
        if (isQuickOrder && id === 'reserve-landing') {
          const board = document.createElement('div');
          board.className = 'state-board luna-state-board';
          const title = document.createElement('h3');
          title.textContent = 'Ask Luna · 组件状态';
          const frame = document.createElement('iframe');
          frame.title = title.textContent;
          frame.tabIndex = -1;
          frame.loading = 'lazy';
          frame.addEventListener('load', () => {
            const content = frame.contentDocument.querySelector('.luna-examples');
            if (!content) return;
            const fit = () => { frame.style.height = Math.ceil(content.getBoundingClientRect().height) + 'px'; };
            new frame.contentWindow.ResizeObserver(fit).observe(content);
            fit();
          });
          frame.src = 'reserve-luna-states.html';
          board.append(title, frame);
          web.append(board);
        }
      }else{
        card.className='state-card';
        card.style.setProperty('--cw',width+'px');
        card.style.setProperty('--ch',height+'px');
        if(!grid)addStateGroup('组件状态');
        grid.append(card);
        card.tabIndex=0;card.setAttribute('aria-label',label+'，点击组件元素查看样式');
        card.addEventListener('keydown',event=>{
          if(event.key==='Enter'){
            event.preventDefault();
            const root=card.querySelector('iframe')?.contentDocument?.querySelector('[data-inspect-root]');
            if(root)inspectElement(card,root);
          }
        });
        observer.observe(card);
      }
    }
    if(isOrders){
      const layouts=[['Web',web],...devices.map(device=>[device.title,device.pages.parentElement])];
      for(const [device,parent] of layouts){
        if(device==='iPad' && items[0][0]!=='orders')continue;
        const group=document.createElement('div');
        group.className='state-board order-state-board';
        const card=document.createElement('article');
        card.id=items[0][0]+'-states-'+device.toLowerCase();
        card.dataset.gallery=items[0][0];
        card.dataset.device=device;
        card.innerHTML='<header><h3></h3></header><div class="surface"></div>';
        const label=name+' · '+device+' 组件状态';
        card.querySelector('h3').textContent=label;
        addPage(card,label,group);
        parent.append(group);
      }
    }
  }
  const parkingSheet = detailsDemo ? appendParkingStates(canvas, card=>observer.observe(card), play) : null;
  // The phone row uses the same fixtures and natural page measurement as Web.
  const phones = detailsDemo && document.createElement('div');
  if (detailsDemo) {
    const title = document.createElement('h2');
    title.className = 'poi-row-title';
    title.textContent = 'APP · 移动端详情页';
    phones.className = 'poi-board-row phone-pages';
    phones.setAttribute('role','group');
    phones.setAttribute('aria-label',title.textContent);
    for (const page of detailPages) {
      const section = document.createElement('section');
      const card = document.createElement('article');
      const name = page.type.split(' · ')[0];
      card.id = page.id + '-mobile';
      card.className = 'step-page';
      Object.assign(card.dataset,canvas.querySelector('#'+page.id).dataset,{mobilePage:'1'});
      card.style.setProperty('--device-width','390px');
      card.style.setProperty('--device-height','5400px');
      card.innerHTML = '<header><h3></h3><button class="play" type="button">▶ Play</button></header><div class="surface"></div>';
      card.querySelector('h3').textContent = name;
      const playButton = card.querySelector('.play');
      playButton.setAttribute('aria-label','Play · APP · '+name);
      playButton.onclick = () => play(card);
      section.append(card);
      phones.append(section);
      observer.observe(card);
    }
    canvas.append(title,phones);
    summaryRows.set('mobile',phones);
  }
  select(canvas.querySelector(detailsDemo ? '#poi-details-demo-gallery' : 'article'));
  function boardCardAt(event) {
    const card = event.target.closest('article');
    if (!detailsDemo || !card?.classList.contains('parking-comparison')) return card;
    if (event.target.closest('h2,h3,header span,button')) return card;
    const frame = event.target.closest('.surface')?.querySelector('iframe');
    const hit = frame && hitInFrame(frame,event);
    return hit?.closest('.fact-example,.poi-header-example') ? card : null;
  }
  function pickBoardCard(card,event) {
    // Forward the sample controls on click, still leaving drags to the canvas.
    if (detailsDemo && card) {
      const frame = card.querySelector('.surface iframe');
      const control = frame && hitInFrame(frame,event)?.closest('.facility-disclosure > summary, .poi-history summary, .poi-history button, .dealer-media button, .ad-pages button, .review-pager button');
      control?.click();
    }
    if (card) select(card);
    // Keep the viewport target for Play and Fit, without a selection outline.
    else if (detailsDemo) selected?.removeAttribute('aria-current');
  }
  let drag=null;
  const boardDialog = root.host.closest('dialog');
  function resetHand() {
    delete viewport.dataset.hand;
    if (drag?.track) delete drag.track.dataset.dragging;
    if (drag && viewport.hasPointerCapture(drag.id)) viewport.releasePointerCapture(drag.id);
    drag=null;
    delete viewport.dataset.dragging;
  }
  boardDialog.addEventListener('keydown',event=>{
    if (playing || event.code!=='Space' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    const target = event.composedPath()[0];
    if (target.isContentEditable || target.closest('input,textarea,select,[role="menu"]') || flowPicker.open) return;
    event.preventDefault();
    viewport.dataset.hand='';
  },true);
  window.addEventListener('keyup',event=>{
    if (event.code==='Space') delete viewport.dataset.hand;
  },true);
  window.addEventListener('blur',resetHand);
  boardDialog.addEventListener('close',resetHand);
  viewport.addEventListener('pointerdown',event=>{
    if(playing || event.pointerType!=='mouse' || event.button!==0 || event.target.closest('button, summary'))return;
    const hand=viewport.hasAttribute('data-hand');
    if(hand){
      event.preventDefault();
      viewport.dataset.dragging='';
    }
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,card:hand ? null : boardCardAt(event)};
    if (!hand) {
      drag.track=adTrackAt(event);
      drag.start=drag.track?.scrollLeft;
    }
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove',event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!viewport.hasAttribute('data-dragging') && Math.max(Math.abs(dx),Math.abs(dy))>4) {
      viewport.dataset.dragging='';
      if (Math.abs(dx)<=Math.abs(dy)) drag.track=null;
    }
    if (drag.track && viewport.hasAttribute('data-dragging')) {
      drag.track.dataset.dragging='';
      drag.track.scrollLeft=drag.start-dx/scale;
      return;
    }
    if(viewport.hasAttribute('data-dragging'))viewport.scrollTo(drag.left-dx,drag.top-dy);
  });
  viewport.addEventListener('pointerup',event=>{
    if(drag && !viewport.hasAttribute('data-dragging'))pickBoardCard(drag.card,event);
  });
  viewport.addEventListener('lostpointercapture',()=>{
    if (drag?.track) delete drag.track.dataset.dragging;
    drag=null;delete viewport.dataset.dragging;
  });
  canvas.addEventListener('click',event=>{
    if(!playing)pickBoardCard(boardCardAt(event),event);
  });
  viewport.addEventListener('scroll',()=>{
    if(playing)return;
    if (detailSummary) {
      const view = viewport.getBoundingClientRect();
      const x = view.left + viewport.clientWidth / 2;
      const y = view.top + Math.min(150,viewport.clientHeight / 4);
      if (parkingSheet && parkingSheet.getBoundingClientRect().top <= y && phones.getBoundingClientRect().top > y) {
        // Choose the column first so taller neighbours never steal Play or Fit.
        const first = parkingSheet.firstElementChild.getBoundingClientRect();
        const step = parkingSheet.children[1].getBoundingClientRect().left - first.left;
        const index = Math.round((x - first.left - first.width / 2) / step);
        const active = parkingSheet.children[Math.max(0,Math.min(index,parkingSheet.children.length-1))];
        const distance = el => {
          const r = el.getBoundingClientRect();
          return Math.max(r.top-y,y-r.bottom,0)*4 + Math.abs((r.left+r.right)/2-x);
        };
        const nearest = [...active.querySelectorAll('article')].reduce((a,b)=> distance(a) <= distance(b)+1 ? a : b);
        if (nearest !== selected) select(nearest, selected.hasAttribute('aria-current'));
        return;
      }
      const row = [...summaryRows.values()].find(row => row.getBoundingClientRect().bottom > view.top + 12);
      if (!row) return;
      if (detailsDemo) {
        const center = view.left + viewport.clientWidth / 2;
        const distance = el => {const box=el.getBoundingClientRect(); return Math.abs(box.left+box.width/2-center)};
        const nearest = [...row.children]
          .reduce((a,b) => distance(a) <= distance(b)+1 ? a : b);
        const card = nearest.querySelector('article');
        if (card !== selected) select(card, selected.hasAttribute('aria-current'));
        return;
      }
      const edge = view.left + 48 * scale + 1;
      const column = [...row.children].findLast(col => col.getBoundingClientRect().left <= edge) || row.firstElementChild;
      select(column.querySelector('article'));
      return;
    }
    // Scroll offsets round in viewport pixels at fractional board zoom.
    const edge=viewport.getBoundingClientRect().left+canvas.firstElementChild.offsetLeft*scale+1;
    const current=[...canvas.children].findLastIndex(s=>s.getBoundingClientRect().left<=edge);
    const section=canvas.children[Math.max(0,current)];
    if(selected?.closest('section')!==section)select(section.querySelector('.step-page'));
  },{passive:true});
  new ResizeObserver(sizeScrollArea).observe(canvas);
  if (detailsDemo || secondExploration) {
    // The canvas captures drag and zoom. Preview photo credits and clipped card text here,
    // without enabling every control and link in the artboard iframe.
    let highlighted;
    function previewHover(tile) {
      if (tile === highlighted) return;
      for (const [item,active] of [[highlighted,false],[tile,true]]) {
        if (!item) continue;
        if (item.matches('.discover-tiles :is(strong,span)')) {
          item.ownerDocument.dispatchEvent(new CustomEvent('poi-title-preview',{detail:active ? item : null}));
        } else item.classList.toggle('is-previewed',active);
      }
      highlighted = tile;
    }
    canvas.addEventListener('pointermove', event => {
      const frame = event.target.closest('.surface')?.querySelector('iframe');
      if (!isMerchantTheme(frame?.dataset.parkingTheme)) return previewHover(null);
      if (!frame?.contentDocument || event.buttons) return previewHover(null);
      const target = hitInFrame(frame,event);
      previewHover(target?.closest('.guide-photo-grid button, .demo-snapshot, .discover-tiles :is(strong,span), .history-hour'));
    });
    canvas.addEventListener('pointerleave', () => previewHover(null));
    viewport.addEventListener('scroll', () => previewHover(null), {passive:true});
  }
  if (detailsDemo) {
    new ResizeObserver(sizeScrollArea).observe(viewport);
    const feature = summaryRows.get('regular');
    // Pan the canvas as a unit. Only Play has a scrolling page viewport.
    // Start with every complete POI page in view. Parking examples follow below.
    zoom(Math.min(1, (viewport.clientWidth - 48) / feature.offsetWidth), 0, 0);
    centerDemo();
    viewport.scrollTop = 0;
    let releaseFocus;
    const requested = flowURL.searchParams.get('preview');
    if (requested === 'mobile') {
      zoom(Math.min(1,(viewport.clientWidth-48)/phones.offsetWidth),0,0);
      const align = () => {
        select(phones.querySelector('article'),false);
        centerDemo();
        viewport.scrollTop += phones.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 80;
      };
      const anchor = new ResizeObserver(align);
      anchor.observe(canvas);
      align();
      const manual = new AbortController();
      releaseFocus=()=>{anchor.disconnect();manual.abort()};
      for (const type of ['wheel','pointerdown','keydown']) {
        window.addEventListener(type,()=>{anchor.disconnect();manual.abort()}, {capture:true,signal:manual.signal});
      }
    }
    function jump(sheet,example) {
      if (!['identity','photos','booking','work','access','map','reviews','questions','rail','nearby','appband','nearest','inside','sponsors','shop-report','job-report','business-promo'].includes(sheet)) return;
      releaseFocus?.();
      // Legacy deep links locate their sheet without starting the player.
      const placement = sheet === 'sponsors';
      const target = canvas.querySelector('#parking-'+sheet+'-'+(placement ? 'below-rating' : 'comparison'));
      select(target, false);
      root.querySelector('#fit').click();

      const size = ['identity','photos','sponsors'].includes(sheet) ? 1320 : 880;
      if (placement) zoom(Math.min(1,(viewport.clientWidth-48)/1430,(viewport.clientHeight-38)/1190));
      else if (example) zoom(Math.min(1,(viewport.clientWidth-48)/size,(viewport.clientHeight-50)/780));

      // Earlier sheets change height as their frames load. Keep the requested
      // header in view until the first manual pan, zoom or navigation.
      const input = new AbortController();
      const alignSheet = () => {
        if (input.signal.aborted || playing || !target.isConnected) return;
        if (selected !== target) select(target, false);
        const frame = example && target.querySelector('iframe');
        const item = frame && frame.contentDocument?.querySelector(
          ['case','identity','photo-example'].map(key=>'[data-'+key+'="'+CSS.escape(example)+'"]').join(','));
        const view = viewport.getBoundingClientRect();
        if (placement && !item) {
          // Old sponsor links now open the first mobile/desktop pair on the same sheet.
          const box = target.getBoundingClientRect();
          viewport.scrollLeft += box.left - view.left - 24;
          viewport.scrollTop += box.top - view.top - 18;
        } else if (item) {
          const bounds = frame.getBoundingClientRect(), box = item.getBoundingClientRect();
          viewport.scrollLeft += bounds.left + (box.left + box.width/2)*scale - view.left - viewport.clientWidth/2;
          viewport.scrollTop += bounds.top + box.top*scale - view.top - 42;
        } else {
          centerDemo();
          viewport.scrollTop += target.getBoundingClientRect().top - view.top - 18;
        }
      };
      target.addEventListener('sheet-mounted',()=>requestAnimationFrame(alignSheet),{signal:input.signal});
      const anchor = new ResizeObserver(alignSheet);
      anchor.observe(canvas);
      if (example) anchor.observe(target);
      if (placement) anchor.observe(target.parentElement);
      alignSheet();
      viewport.addEventListener('scroll', alignSheet, {passive:true, signal:input.signal});
      const release = () => {
        anchor.disconnect();
        input.abort();
      };
      releaseFocus=release;
      for (const type of ['pointerdown', 'wheel', 'keydown']) {
        window.addEventListener(type, release, {capture:true, passive:true, signal:input.signal});
      }
    }
    jump(requested==='stay'?'access':requested,flowURL.searchParams.get('example'));
    return;
  }
  if (styleExploration) {
    const first = root.querySelector('#' + detailPages.at(secondExploration ? 0 : -2).id);
    const last = root.querySelector('#' + detailPages.at(secondExploration ? 1 : -1).id);
    const pairWidth = last.closest('section').offsetLeft - first.closest('section').offsetLeft + last.offsetWidth;
    zoom(Math.min(.7, viewport.clientWidth / (pairWidth + 96)), 0, 0);
    viewport.scrollTo(secondExploration ? 0 : viewport.scrollWidth, 0);
    select(first);
    return;
  }
  const initialWidth = detailSummary && viewport.clientWidth >= 1000
    ? summaryRows.get('pages').offsetWidth
    : detailSummary ? 1440 : canvas.firstElementChild.offsetWidth;
  zoom(Math.min(.48,(viewport.clientWidth-52)/initialWidth,(viewport.clientHeight-170)/1400));
  viewport.scrollTo(0,0);
  if(isPoiCards && flowURL.hash === '#paid-parking-gallery')play(root.querySelector('#poi-states'));
}
