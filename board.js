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
  const detailSummary = flowURL.searchParams.get('flow') === 'poi-details-summary';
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
  if (isPoiDetail) root.querySelector('.bar h1').textContent = detailSummary ? activeChoice.textContent : 'Parking POI 详情页';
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
  const levels = [.1,.15,.2,.25,1/3,.5,.75,1,1.25,1.5,2];
  let scale = 1/3, playing = null, selected = null;
  function select(card){
    if (card.classList.contains('state-card')) {
      card = card.closest('.web-previews').querySelector('.step-page');
    }
    selected?.removeAttribute('aria-current');
    selected=card;card.setAttribute('aria-current','true');
    root.querySelector('#play-current').title='Play · '+card.querySelector('h3').textContent;
  }
  root.querySelector('#play-current').onclick=()=>play(selected);
  previewTab.onclick=()=>{
    if(playing)return;
    if(player.hasAttribute('src') || player.hasAttribute('srcdoc'))setMode(true);
    else if (photoStudy || isQuickOrder || isPoiDetail || isOrders) play(selected);
    else closeBoard();
  };
  boardTab.onclick=()=>{if(playing)setMode(false)};
  function sizeScrollArea(){
    if(!canvas.offsetWidth)return;
    // Reserve only the transformed bounds, plus room to align the last board at the left.
    const lastBoard=canvas.lastElementChild;
    const trailing=canvas.offsetWidth-lastBoard.offsetLeft;
    canvasSpace.style.width='calc('+canvas.offsetWidth*scale+'px + max(0px, 100% - '+trailing*scale+'px))';
    canvasSpace.style.height=Math.ceil(canvas.offsetHeight*scale)+'px';
  }
  function zoom(value,x=viewport.clientWidth/2,y=viewport.clientHeight/2) {
    const prev = scale, left = viewport.scrollLeft, top = viewport.scrollTop;
    scale = Math.min(2,Math.max(.1,value));
    canvas.style.setProperty('--s',scale);
    sizeScrollArea();
    viewport.scrollTo((left+x)*scale/prev-x,(top+y)*scale/prev-y);
    root.querySelector('#scale').textContent = Math.round(scale*100)+'%';
    root.querySelector('#minus').disabled = scale<=.1;
    root.querySelector('#plus').disabled = scale>=2;
  }
  root.querySelector('#minus').onclick = () => zoom(levels.findLast(n=>n<scale-.001)??.1);
  root.querySelector('#plus').onclick = () => zoom(levels.find(n=>n>scale+.001)??2);
  root.querySelector('#fit').onclick = () => {
    const current = selected?.closest('section') || canvas.firstElementChild;
    zoom((viewport.clientWidth-48)/current.offsetWidth); current.scrollIntoView({block:'start',inline:'start'});
  };
  viewport.addEventListener('wheel',e=>{
    if(playing || !(e.ctrlKey||e.metaKey))return;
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
    if (activeChoice.dataset.previewSrc) {
      const url = new URL(activeChoice.dataset.previewSrc, location.href);
      const lot = flowURL.searchParams.get('lot');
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
      const page = card.id === 'poi-types' ? 'poi-card-types.html' : 'poi-card-states.html?v=photo-labels';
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
    const frame=document.createElement('iframe');
    frame.title=card.querySelector('h3').textContent;frame.tabIndex=-1;
    if (isOrders) {
      // Measure the natural body, not documentElement.scrollHeight: the latter
      // is at least the iframe viewport and cannot shrink a previously tall board.
      // Account artboards remove viewport-based minimums in orders-preview.css.
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const measure = () => {
          const height = Math.ceil(doc.body.getBoundingClientRect().height);
          if (height > 0 && card.style.getPropertyValue('--device-height') !== height + 'px') {
            card.style.setProperty('--device-height', height + 'px');
          }
        };
        card.accountResizeObserver?.disconnect();
        card.accountResizeObserver = new frame.contentWindow.ResizeObserver(measure);
        card.accountResizeObserver.observe(doc.body);
        doc.fonts.ready.then(measure);
        measure();
      });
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
        target.accountResizeObserver?.disconnect();
        target.querySelector('.surface').replaceChildren();
      }
    }
  },{root:viewport,rootMargin:'100px'});
  function setMode(preview){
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
    player.style.maxHeight=card.dataset.playHeight || card.style.getPropertyValue('--device-height') || 'none';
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
  for(const [index,[name,items]] of pageGroups.entries()){
    const section=document.createElement('section'), heading=document.createElement('h2');
    if (isOrders) section.style.setProperty('--page-width', '1920px');
    if (isPoiDetail || photoStudy) section.style.setProperty('--page-width', '1440px');
    if (isQuickOrder && items[0][0] === 'reserve-landing') {
      section.style.setProperty('--page-width', '1920px');
    }
    heading.textContent=name;
    const web=document.createElement('div');
    web.className='web-previews';web.append(heading);section.append(web);
    canvas.append(section);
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
      button.setAttribute('aria-label','Play · '+label);button.onclick=()=>play(card);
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
    const devices=(isPoiCards || photoStudy ? [] : [['tablet','iPad',1024,768],['phone','APP',390,844]]).map(([type,title,width,height])=>{
      const row=document.createElement('div'),label=document.createElement('h2'),pages=document.createElement('div');
      row.className='device-row';pages.className='device-pages';label.textContent=title;
      row.append(label,pages);section.append(row);
      return {type,title,width,height,pages};
    });
    for(const [id,label,width,height] of items){
      if(!label){addStateGroup(id);continue}
      const card=document.createElement('article');card.id=id;
      if(index>0)card.dataset.booking=(id.startsWith('monthly') || id==='rate-discount')?'11158094':'11280844';
      if(id.startsWith('booked'))card.dataset.booking=id.startsWith('booked-monthly')?'11158094':'11281491';
      card.innerHTML='<header><h3></h3></header><div class="surface"></div>';
      card.querySelector('h3').textContent=label;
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
        addPage(card,label,web);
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
  select(canvas.querySelector('article'));
  let drag=null;
  viewport.addEventListener('pointerdown',event=>{
    if(playing || event.pointerType!=='mouse' || event.button!==0 || event.target.closest('button'))return;
    drag={x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,card:event.target.closest('article')};
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove',event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>4)viewport.dataset.dragging='';
    if(viewport.hasAttribute('data-dragging'))viewport.scrollTo(drag.left-dx,drag.top-dy);
  });
  viewport.addEventListener('pointerup',()=>{
    if(drag?.card && !viewport.hasAttribute('data-dragging'))select(drag.card);
  });
  viewport.addEventListener('lostpointercapture',()=>{drag=null;delete viewport.dataset.dragging});
  canvas.addEventListener('click',event=>{
    const card=event.target.closest('article');
    if(card && !playing)select(card);
  });
  viewport.addEventListener('scroll',()=>{
    if(playing)return;
    const edge=viewport.getBoundingClientRect().left+(canvas.firstElementChild.offsetLeft+1)*scale;
    const current=[...canvas.children].findLastIndex(s=>s.getBoundingClientRect().left<=edge);
    const section=canvas.children[Math.max(0,current)];
    if(selected?.closest('section')!==section)select(section.querySelector('.step-page'));
  },{passive:true});
  new ResizeObserver(sizeScrollArea).observe(canvas);
  zoom(Math.min(.48,(viewport.clientWidth-52)/canvas.firstElementChild.offsetWidth,(viewport.clientHeight-170)/1400));
  viewport.scrollTo(0,0);
  if(isPoiCards && flowURL.hash === '#paid-parking-gallery')play(root.querySelector('#poi-states'));
}
