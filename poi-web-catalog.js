// Groups follow the service taxonomy. All eleven categories use the provider detail template.
const serviceGroups = [
  {name: '道路救援', types: [
    ['Mobile Truck Repair', 'mobile-mech'], ['Mobile Tire Service', 'mobile-tire'], ['Towing & Recovery', 'towing']
  ]},
  {name: '维修门店', types: [
    ['Truck Repair Shops', 'repair'], ['Trailer Repair', 'trailer-repair'], ['Tire Shops', 'tire'],
    ['Reefer Repair', 'reefer'], ['DOT Inspection', 'dot'], ['Dealer & Brand Service', 'dealer']
  ]},
  {name: '清洗服务', types: [
    ['Truck Wash', 'wash'], ['Trailer Washout', 'trailer-washout']
  ]}
];

export const poiWebPages = [
  {id: 'parking-poi-detail', type: '可预订 Parking', title: 'Aligned Pathways Parking', row: 'pages', parking: true},
  {id: 'parking-editorial', type: 'Parking · 风格副本', title: 'Aligned Pathways Parking', row: 'pages', parking: true},
  {id: 'service-provider', type: '服务商', title: 'MHC Kenworth - Ft. Worth', row: 'pages', groups: serviceGroups},
  {id: 'weigh-stations', type: 'Weigh Stations', title: 'EB Cascade Locks Weigh Station', row: 'pages'},
  {id: 'poi-detail-nonreservable', type: '不可预订 Parking', title: 'Aligned Pathways Parking', row: 'pages', parking: true},
  {id: 'truck-stops', type: 'Truck Stops', title: 'Pilot Travel Center #726', row: 'pages'},
  {id: 'rest-areas', type: 'Rest Areas', title: 'Gainesville Travel Information Center', row: 'states'},
  {id: 'fuel-stops', type: 'Fuel Stops', title: 'PAYLESS FUEL TRAVEL CENTER - Exxon', row: 'states'},
  {id: 'scales', type: 'Scales', title: 'CAT Scale', row: 'states'},
  {id: 'weigh-stations-state', source: 'weigh-stations', type: 'Weigh Stations', title: 'EB Cascade Locks Weigh Station', row: 'states'},
  {id: 'walmart', type: 'Walmart', title: 'Dallas Walmart Supercenter Store #5147', row: 'states'},
  {id: 'hotels', type: 'Hotels', title: 'Wyndham Garden Dallas North', row: 'states'}
];

export function providerTypeList(groups) {
  const list = document.createElement('dl');
  list.className = 'poi-shared-types';
  list.setAttribute('aria-label', '共用此详情页的服务类型');
  for (const group of groups) {
    const row = document.createElement('div');
    const label = document.createElement('dt');
    label.textContent = group.name;
    row.append(label);
    for (const [name, icon] of group.types) {
      const item = document.createElement('dd');
      item.dataset.providerType = name;
      const img = document.createElement('img');
      img.src = 'poi-assets/category-icons/' + icon + '.svg';
      img.alt = '';
      item.append(img, name);
      row.append(item);
    }
    list.append(row);
  }
  return list;
}

// Shared module labels for the POI summary's full pages and cropped state cards.
export function applyPoiSummaryCopy(doc) {
  const main = doc?.getElementById('tp-main');
  if (!main) return;
  for (const heading of main.querySelectorAll('#poi-qa-heading, #tpl-qa-heading')) {
    heading.textContent = 'Questions and Answers';
  }
  for (const heading of main.querySelectorAll('#poi-reviews-heading, h2:has(+ .tpl-slot-reviews__head)')) {
    heading.textContent = 'Driver Reviews';
  }
  main.querySelector('[data-coordinates]')?.closest('.tpl-slot-row')?.remove();
  for (const link of main.querySelectorAll('.tpl-slot-foot a.tp-site-link')) {
    // Leave the route destination and each layout's arrow intact.
    for (const node of link.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.includes('Truck-safe route in the app')) {
        node.textContent = node.textContent.replace('Truck-safe route in the app', 'Truck-Safe Route in the App');
      }
    }
  }
}

// Reuse the rendered desktop components. Play opens a separate, complete document.
export function showPoiExcerpts(doc, width) {
  const main = doc.getElementById('tp-main');
  const excerpts = doc.createElement('div');
  excerpts.className = 'tpl-main tpl-detail-main poi-excerpt-list';
  for (const block of main.querySelectorAll('[data-poi-excerpt]')) {
    if (block.dataset.sharedTypes) {
      const caption = doc.createElement('p');
      caption.className = 'poi-excerpt-types';
      caption.textContent = block.dataset.sharedTypes;
      excerpts.append(caption);
    }
    excerpts.append(block);
  }
  doc.body.classList.add('poi-excerpt-page');
  excerpts.style.width = width + 'px';
  main.replaceChildren(excerpts);
  return excerpts;
}

// Each row describes the available slots, not a claim about every individual location.
export function poiModuleIndex() {
  const index = document.createElement('details');
  index.className = 'poi-module-index';
  index.innerHTML = `<summary>POI 类型与模块</summary>
    <div class="poi-matrix-scroll" role="region" aria-label="POI 类型与模块对照表" tabindex="0">
      <p><strong>共用布局</strong>地点概览、收藏与分享、地址与地图、问答、附近地点。照片、营业时间、电话和司机评价按地点资料显示。</p>
      <table><thead><tr><th scope="col">POI 类型</th><th scope="col">停车与停留</th><th scope="col">服务能力 / 站点功能</th><th scope="col">现场设施</th><th scope="col">商家资质</th><th scope="col">主操作</th></tr></thead><tbody></tbody></table>
    </div>`;
  const serviceCapabilities = {
    'mobile-mech':'上门机械维修', 'mobile-tire':'上门轮胎维修与更换', towing:'拖车与车辆救援',
    repair:'卡车维修项目', 'trailer-repair':'挂车维修项目', tire:'轮胎维修与更换',
    reefer:'冷藏机组维修', dot:'DOT 检查项目', dealer:'品牌维修与零件服务',
    wash:'卡车清洗', 'trailer-washout':'挂车内部清洗'
  };
  const rows = [
    ['可预订 Parking','车位、过夜、车型','价格、库存、日租 / 月租','场地设施','—','预订'],
    ['不可预订 Parking','车位、过夜、车型','实时停车入口','场地设施','—','路线'],
    ...serviceGroups.flatMap(group => group.types.map(([name, key]) =>
      [name, '—', serviceCapabilities[key], '门店或随车设施', '有记录时显示', '致电'])),
    ['Truck Stops','车位、过夜','加油、卡车服务、站内地点','淋浴、门店设施','—','路线'],
    ['Rest Areas','车位、过夜','公路与出口','休息区设施','—','路线'],
    ['Fuel Stops','按场地资料','燃油种类、油道、DEF','站内设施','—','路线'],
    ['Scales','—','称重、所属场站','按场站资料','—','路线'],
    ['Weigh Stations','—','检查方向、绕行 / PrePass','—','—','路线'],
    ['Walmart','过夜停车政策','—','按门店资料','—','路线'],
    ['Hotels','卡车停车位','—','住宿设施','—','致电 / 路线']
  ];
  const body = index.querySelector('tbody');
  for (const row of rows) {
    const tr = body.insertRow();
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = row[0];
    tr.append(name);
    for (const text of row.slice(1)) tr.insertCell().textContent = text;
  }
  return index;
}
