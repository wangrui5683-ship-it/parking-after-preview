import {mountComparison} from './poi-facts.js?v=poi-sync-565';
import {cases} from './poi-extra-cases.js?v=poi-sync-565';

const rules = {
  inside:[
    ['适用地点','Truck Stop 常见父站，CAT Scale 常见子地点。普通停车场、休息区、加油站、酒店和 Walmart 也按关联数据判断。服务商和带费率停车场按实际关联展示。检查站不展示。'],
    ['父站','仅统计有名称和详情链接的地点。评分优先，条数有效时附上数量，其次展示营业时间。只有配置了 App 跳转才展示 Add a place。'],
    ['子地点','有同站地点就展示列表。只关联父站时保留归属说明和返回入口。子地点没有添加入口，父子关系不进入面包屑。']
  ],
  sponsors:[
    ['展示范围','普通地点和未购买推广套餐的服务商可展示。带费率的停车场无此位置。与自然推荐分开判断。'],
    ['位置与布局','底部单列展示，桌面最多 6 张，手机最多 3 张。依次展示名称与认证、评分与营业时间、距离与高速出口及城市、服务标签。缺少的信息不占位，桌面下方左图右文。'],
    ['素材与标识','49、99 档展示商家横幅。199 档优先展示获准照片，最多 4 张，可左右切换，其次使用广告横幅。99 和 199 档显示认证。'],
    ['操作','商家名称、图片和 View Details 均可进入详情。桌面首次点击 Call Now 显示号码，再次点击拨号。缺电话时仅保留详情按钮。缺详情链接时仅保留电话，名称和图片不可跳转。无素材的卡片不展示。']
  ],
  'shop-report':[
    ['两处入口，一次提交','适用洗车、维修、经销商和轮胎服务商，免费和付费均覆盖。Report details 与 Report payment 共享草稿，商家已提供的内容不再询问。'],
    ['状态分组','支持与不支持分行展示，司机反馈标明人数。前五例可展开查看未确认的现场信息和支付方式，其余示例为详情页精简摘要。'],
    ['支付清单','明确不接受的支付方式超过 6 项时，先展示 3 项，其余可展开。提报只勾选实际用过的未确认方式，已确认清单只读。'],
    ['工位','选择 Yes 可填写正整数，也可以留空。确认无工位后不再询问冷机工位。至少 3 人报出相同数量才显示。可在示例 06 填写 6，模拟第 3 人确认。']
  ],
  'job-report':[
    ['适用范围','免费和付费的洗车、维修、经销商和轮胎服务商。只记录本次服务经历，独立于现场信息和支付清单提交。'],
    ['司机反馈','同一方向至少 3 票，且不少于另一方向的 3 倍才显示为事实。可在 Play 中选择 I Saw Something Else 更正，失去门槛后恢复为问题。'],
    ['认证','商家资质只读，独立于司机反馈，不计入投票。没有资质资料时保留说明。']
  ]
};
function omitted(host, reason) {
  host.innerHTML = '<div class="extra-omitted" lang="zh-CN"><strong>整块隐藏 · 页面不占位</strong><p>'+reason+'</p></div>';
}

async function insideRenderer() {
  const {insideStop,stopPlaces} = await import('./poi-demo-samples.js?v=poi-sync-565');
  const {snapshots} = await import('./poi-review-records.js?v=poi-review-557-1');
  const parent = snapshots['truck-stops'];
  return (host,{count,child,brief,hidden,self=0,childName})=>{
    if (hidden) return omitted(host,'没有有效子地点或父站时省略站内地点，直接展示下一模块。');
    const items = stopPlaces.filter((_,i)=>!child || i!==self).slice(0,count).map(row=>row.slice());
    if (brief) {
      items[0][3] = 0;
      if (count===1) items[0][2] = null;
      else items[1][2] = 'Open 24 hours';
    }
    host.innerHTML = insideStop({inside:items,city:'dallas',child,canAdd:!(brief && count===2)});
    const title = host.querySelector('h2');
    title.removeAttribute('id');
    host.firstElementChild.removeAttribute('aria-labelledby');
    if (!child) return;
    title.textContent = 'Also at '+parent.name;
    if (!count) host.querySelector('.demo-places').remove();
    host.querySelector('p').textContent = (childName || stopPlaces[self][1])+' sits inside '+parent.name+'.'+
      (count?' These are the other places on the same site.':'');
    const back=document.createElement('a');
    Object.assign(back,{className:'extra-back',href:parent.src,textContent:'← Back to '+parent.name,target:'_blank',rel:'noopener'});
    host.firstElementChild.append(back);
  };
}

async function sponsorRenderer() {
  const {sponsorBand} = await import('./poi-demo-dealer.js?v=poi-sync-565');
  return (host,id)=>{
    host.classList.toggle('sponsor-mobile-preview',id==='mobile');
    if (id==='empty') {
      host.innerHTML='<p class="poi-omitted">无可用商家时，隐藏推广区域，标题、分隔线和间距一并移除。</p>';
      return;
    }
    host.replaceChildren(sponsorBand(id,'Fort Worth'));
  };
}

export async function mountExtraSheet(key) {
  if (key==='business-promo') {
    const {businessPromo} = await import('./poi-demo-dealer.js?v=poi-sync-565');
    mountComparison(key,cases[key],host=>host.replaceChildren(businessPromo()),1);
    return;
  }
  const report=key.endsWith('-report');
  let draw;
  if (report) {
    await import('./poi-demo-reports.js?v=poi-sync-565');
    draw=(host,fixture)=>window.PoiDemoReports.mountCase(host,key==='shop-report'?'onsite':'job',fixture);
  } else draw=await (key==='inside'?insideRenderer():sponsorRenderer());
  const examples=cases[key];
  const choices=report ? examples.concat([
    ['guest','游客登录','首次选择时登录 · 可取消',{guest:true}],
    ['retry','提交失败','保留选择 · 再次提交成功',{failOnce:true}]
  ]) : examples;
  const sheet=mountComparison(key,choices,draw,examples.length);
  sheet.classList.add('extra-sheet');
  sheet.insertAdjacentHTML('beforeend',`<aside class="discover-rules" lang="zh-CN">
    <h3>${report?'提报规则':key==='sponsors'?'附近推广展示规则':'官网展示规则'}</h3>
    ${rules[key].map(([label,copy])=>`<p><strong>${label}</strong>${copy}</p>`).join('')}
    <small>${report?'新增需求 · 右键可模拟游客登录和失败重试，所有操作仅在当前预览内生效':key==='sponsors'?'Truck Stops 左图右文卡片 · 示例包含模拟数据':'官网模板 · prod-n557 · 示例包含模拟数据'}</small></aside>`);
}
