// Source: prod-deploy-auto ca6c7546. Locations, services provider and paid
// parking each have their own discovery blocks and independent link rules.
import {mountComparison} from './poi-facts.js?v=poi-sync-565';
import {discoveryCases} from './poi-discovery-cases.js?v=poi-sync-565';
import {places} from './poi-discovery-records.js';
import {examples} from './poi-detail-fixtures.js?v=poi-sync-565';
import {providerFooter} from './poi-demo-dealer.js?v=poi-sync-565';
import {renderDiscovery} from './poi-discovery.js?v=poi-rows-1';

const rules={
  nearby:[
    ['普通地点','Truck Stop、无费率 Parking、Fuel Stop、Rest Area、Walmart、Hotel、Truck Scale 和 Weigh Station 共用此模块。附近卡片可以跨类型，沿用返回顺序。'],
    ['仅分类或隐藏','没有有效的附近卡片时，只要城市页或高速公路页有链接，就保留州内其他分类。两种链接都没有时，整块隐藏，直接接 App 推广。'],
    ['服务商','维修、轮胎、洗车等服务商仅在未认领、未付费且有附近商户时显示 Shops nearby。下方的最近门店列表单独判断。'],
    ['付费 Parking','有日价或月价时使用停车场模板。有有效推荐才展示附近停车场，Places Nearby 单独展示本州分类，包含 Truck Parking。']
  ],
  appband:[
    ['普通地点','有主跳转链接才显示。Truck Stop 先写停车，Fuel Stop 先写燃油。普通 Parking、Walmart 和 Hotel 展示停车与路线，其余三类仅展示路线。'],
    ['评价与底部链接','前五类没有评分汇总时会加上 driver reviews。已认领或 Pro 隐藏 Claim your listing。Try NavPro 在普通地点模板中保留。'],
    ['服务商','维修、轮胎和洗车等服务商展示工位导航、四项功能及下载入口。有二维码链接且视口宽度超过 768px 时显示二维码。'],
    ['付费 Parking','展示前往停车场入口的路线及下载入口。服务商和付费 Parking 均不使用普通地点的页脚链接组合。']
  ],
  nearest:[
    ['显示条件','服务商和付费 Parking 使用 nearestShops。至少一条有名称的记录才展示，缺少整组数据时直接省略。普通地点不使用此列表。'],
    ['内容与链接','沿用接口的直线距离顺序。服务商可展示到店或上门方式及营业信息，停车场不展示服务方式。没有详情链接时保留纯文字。'],
    ['距离和方向','距离保留一位小数。方向缺失时显示 from here，距离缺失时右侧整列省略。'],
    ['与附近推荐的关系','附近推荐读取 nearbyProviders，最近列表读取 nearestShops。两者可同时出现，认领和付费状态不会单独隐藏最近列表。']
  ]
};
export function mountDiscoverySheet(key) {
  const cases=discoveryCases[key].map(([id,type,note])=>[id,type,note,places[id]]);
  const sheet=mountComparison(key,cases,(host,place)=>{
    const caption=host.previousElementSibling;
    host.parentElement.querySelector('.lot-bottom')?.remove();
    let source=caption.querySelector('a');
    if (!source) {
      source=document.createElement('a');
      source.target='_blank';
      source.rel='noopener';
      caption.append(source);
    }
    source.href=place.url;
    source.textContent=place.name+' ↗';
    // When the nearby slot is absent, the board shows what actually follows it.
    if (!renderDiscovery(host,key,place) && key==='nearby') renderDiscovery(host,'appband',place);
    if (key==='nearest' && place===places.mhc) {
      const bottom=document.createElement('div');
      bottom.className='lot-bottom';
      host.after(bottom);
      providerFooter(examples.shop,bottom);
    }
  });
  sheet.insertAdjacentHTML('beforeend',`<aside class="discover-rules" lang="zh-CN">
    <h3>官网展示规则</h3>
    ${rules[key].map(([label,copy])=>`<p><strong>${label}</strong>${copy}</p>`).join('')}
    <small>官网样本 · 2026-12-18　 prod-deploy-auto · ca6c7546</small>
  </aside>`);
}
