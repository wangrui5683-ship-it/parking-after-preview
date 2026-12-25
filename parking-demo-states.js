// Component specimens share the gallery, rate controls, disclosures and dialogs
// used in the detail page. Only the selected component participates in layout.
import {extraGroups} from './poi-extra-cases.js?v=poi-ad-579';
import {railCases, railColumns} from './poi-rail-cases.js?v=poi-sync-565';
import {discoveryGroups} from './poi-discovery-cases.js?v=poi-sync-565';
import {qaCases} from './poi-qa-cases.js?v=qa-counts-1';
import {bookingSteps} from './poi-booking-cases.js?v=flow-1';

export const groups = [
  ['identity','顶部信息',1,[
    ['comparison','POI 顶部信息对照','17 种状态',{}]
  ]],
  ['photos','图片与横幅',1,[
    ['five','5 张及以上商家图','左侧 1 张大图 + 右侧 4 张小图',{merchant:5}],
    ['four','4 张商家图','左侧 1 张大图 + 右侧 3 张小图',{merchant:4}],
    ['three','3 张商家图','三张等宽展示',{merchant:3}],
    ['two','2 张商家图','两张等宽展示',{merchant:2}],
    ['one','1 张商家图','商家图 + 地理围栏图',{merchant:1}],
    ['fence','0 张商家图','地理围栏图 + 占位图',{merchant:0}],
    ['small','小横幅 · 1248 × 150','商家 2 张',{banner:'small',merchant:2}],
    ['large','大横幅 · 1248 × 300','商家 2 张',{banner:'large',merchant:2}],
    ['paid-map','付费 Parking · 含场地图','4 张商家照片 + 1 张场地图 · 共 5 张',{merchant:4,paid:true}],
    ['paid-empty','付费 Parking · 无图片及地图','隐藏图片区 · 分割线下直接展示服务与设施',{merchant:0,paid:true,noMap:true}]
  ]],
  ['access','停车与进场',1,[
    ['comparison','Parking & Access','15 个示例 · 07–09、13 停车历史 · 右键切换状态',{}]
  ]],
  ['work','服务与设施',1,[
    ['comparison','What They Work On','21 个示例 · 含服务来源、柴油和设施数量 · 右键切换状态',{}]
  ]],
  ['booking','预约信息',1,[
    ['both','日付与月付','两种费率',{lot:1}],
    ['daily','仅日付','仅剩 1 位',{lot:2}],
    ['monthly','仅月付','首月按比例计费',{lot:3}],
    ['schedule','营业时间','展开每周时段',{hours:'limited'}],
    ['full','车位已满','余量为 0',{stock:'full'}],
    ['unavailable','库存加载失败','可重新获取',{stock:'unavailable'}]
  ]],
  ['amenities','场地设施',3,[
    ['listed','设施列表','默认收起',{}],
    ['expanded','其他设施','展开查看',{}],
    ['none','暂无设施记录','未登记',{amenities:'none'}],
    ['failed','暂时无法获取','加载失败',{amenities:'unavailable'}]
  ]],
  ['map','地址与地图',1,[
    ['open','正常显示','地址与坐标',{chain:true}],
    ['consent','等待地图许可','保留地址和路线',{chain:true,mapState:'consent'}],
    ['error','地图不可用','可重新加载',{chain:true,mapState:'error'}]
  ]],
  ['reviews','司机评价',1,[
    ['summary','评分和评价','有评价正文及司机图片',{}],
    ['rating','仅有评分','无评价正文',{lot:4}],
    ['empty','暂无评价','未收到司机评价',{lot:3}]
  ]],
  ['questions','问答',1,[
    ['list','有问答','默认收起',{questions:'example'}],
    ['answer','展开回答','查看回答',{questions:'example'}],
    ['empty','暂无提问','可发起提问',{questions:'empty'}],
    ['ask','填写问题','已登录',{questions:'empty'}],
    ['reply','输入回答','已登录',{questions:'example'}],
    ['error','问答加载失败','可重新获取',{questions:'unavailable'}]
  ]],
  ['rail','右侧操作与联系',1,[
    ['comparison','Directions & Contact',railColumns+' 个示例 · '+railCases.length+' 种状态 · 右键切换状态',{}]
  ]],
  ...discoveryGroups,
  ...extraGroups
];
export function appendParkingStates(canvas, observe, play) {
  const sheet = document.createElement('div');
  sheet.className = 'parking-sheet';
  // The work comparison covers amenities. Keep the older presets in the player menu only.
  const boardGroups = groups.filter(([key]) => key !== 'amenities');
  for (const [index,[key,title,count,items]] of boardGroups.entries()) {
    const section = document.createElement('section');
    section.className = 'parking-band';
    section.dataset.group = key;
    section.setAttribute('aria-label',title);
    section.style.setProperty('--columns',count);
    const heading = document.createElement('h2');
    heading.innerHTML = '<span>'+String(index+1).padStart(2,'0')+'</span>'+title;
    section.append(heading);
    // Keep individual presets in the full-page menu, but group photos and reservations on the board.
    // The shop's single upload belongs to the comparison, not the parking page selector.
    const photos = key === 'photos' ? [...items,
      ['shop-single','服务商 · 单张商家照片','Truck Repair Texas LLC · 商家上传来源与大图预览',
        {shopPhoto:'poi-assets/lot-photos/truck-repair-texas-llc.jpg'}]
    ] : null;
    const cards = photos
      ? [['comparison','POI 图片与横幅对照',photos.length+' 种状态',{items:photos}]]
      : key === 'questions'
      ? [['comparison','Questions and Answers',qaCases.length+' 种状态 · 右键切换状态',{}]]
      : key === 'reviews'
      ? [['comparison','Driver Reviews','32 种状态 · 右键切换状态',{}]]
      : key === 'map'
      ? [['comparison','Address and Gate','9 个官网实例 · 5 个补充状态 · 右键切换状态',{}]]
      : key === 'booking'
      ? [['comparison','预约流程',bookingSteps.length+' 个步骤 · 日付示例 · Play 可模拟预约',{}]]
      : key === 'sponsors'
      ? [['below-rating','Sponsored','16 个示例 · 移动端与桌面端 · 横滑查看',{extra:true}]]
      : items;
    for (const [id,label,description,opts] of cards) {
      const card = document.createElement('article');
      card.id = 'parking-'+key+'-'+id;
      card.className = 'parking-example';
      Object.assign(card.dataset,{
        parkingModule:key, parkingPreview:'parking-airbnb.html?v=poi-sync-565', parkingLayout:'atlas',
        parkingTheme:'gallery', lot:opts.lot || 0, bannerSize:opts.banner || 'none',
        preset:JSON.stringify({...opts,id})
      });
      if (opts.chain) card.dataset.parkingChain = '1';
      const header=document.createElement('header');
      header.innerHTML='<h3>'+label+'</h3><span>'+description+'</span>';
      const open=document.createElement('button');
      open.className='play';
      open.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>Play';
      open.setAttribute('aria-label','预览 · '+title+' · '+label+' · '+description);
      open.onclick=()=>play(card);
      const surface=document.createElement('div');
      surface.className='surface';
      if (id === 'comparison' || id === 'below-rating') {
        card.classList.add('parking-comparison');
        header.prepend(heading);
      }
      header.append(open);
      card.append(header,surface);
      section.append(card);
      observe(card);
    }
    sheet.append(section);
  }
  canvas.append(sheet);
  return sheet;
}
