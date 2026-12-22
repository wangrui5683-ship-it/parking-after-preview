// Examples for the desktop branches in prod-deploy-auto 258cf1a8. Prices,
// availability, and survey dates are preview data, not live inventory.
const stop = {
  phone:'(972) 225-3566',
  path:'truck-stops/texas/dallas/pilot-travel-center-726-4144/'
};
const scale = {path:'weigh-stations-near-me/oregon/cascade-locks/eb-cascade-locks-weigh-station-13099/'};
const hotel = {
  hotel:true,phone:'(972) 243-3363',
  path:'hotels-near-me-with-truck-parking/texas/dallas/wyndham-garden-dallas-north-11120932/'
};
const claimed = {shop:true,today:'Today 9 AM–6 PM',phone:'(469) 555-0142'};
const dealer = {shop:true,today:'Open 24 hours',phone:'(817) 740-2300',outline:true,unclaimed:true};
const rates = {lot:true,daily:20,monthly:199,capacity:180,left:12,hours:true};
const examples = [
  ['stop','Truck Stop','导航优先 · 可电话联系 · 页头分享',{...stop,shareInHeader:true}],
  ['scale','Weigh Station','无电话 · 仅导航与分享',scale],
  ['hotel','Hotel','电话优先 · 可导航 · 页头分享',{...hotel,shareInHeader:true}],
  ['confirmed','已认领服务商','商家确认 · 导航下载',claimed],
  ['unclaimed','未认领服务商','调查信息 · 认领在服务项上方',dealer],
  ['rates','付费 Parking','App 预约 · 日付与月付',{...rates,expanded:true}],
  ['hidden','普通 POI · 无操作','无电话及导航 · 隐藏操作卡',{...stop,phone:null,noRoute:true}],
  ['claim','未认领服务商 · 正文','Claim This Shop · 展示在 What They Work On 上方',{claim:true}],
];
export const railColumns = examples.length;
export const railCases = [
  ...examples,
  ['top-share','普通 POI','Share 已放在页头',{...stop,shareInHeader:true}],
  ['rail-share','Truck Stop','操作卡内分享',stop],
  ['hotel-share','Hotel','操作卡内分享',hotel],
  ['call-only','普通 POI','无导航链接 · 仅电话与分享',{...stop,noRoute:true}],
  ['hotel-route','Hotel','无电话 · 导航优先',{...hotel,phone:null}],
  ['closed','已认领服务商','今日休息',{...claimed,today:'Closed today'}],
  ['no-hours','已认领服务商','无营业时间',{...claimed,today:null}],
  ['no-phone','已认领服务商','无电话 · 仅营业时间',{...claimed,phone:null}],
  ['app-only','服务商','无时间和电话 · 仅导航下载',{shop:true}],
  ['stores','服务商','无导航链接 · 仅下载',{shop:true,noRoute:true}],
  ['survey','未认领服务商','含调查日期 · 认领在服务项上方',{...dealer,date:'Dec 8, 2026',outline:false}],
  ['price-only','付费 Parking','收起营业时间',rates],
  ['daily','付费 Parking','仅日付 · 剩余 1 位',{...rates,monthly:null,left:1}],
  ['monthly','付费 Parking','仅月付 · 无营业时间',{...rates,daily:null,hours:false}],
  ['unknown','付费 Parking','余位和总数未知',{...rates,left:null,capacity:null}],
  ['full','付费 Parking','车位已满 · 无预约按钮',{...rates,left:0}],
];

// Show only the related combinations in each column's context menu.
const family = ({shop,lot,claim}) => claim ? 'claim' : shop ? 'shop' : lot ? 'rates' : 'directions';
export const relatedRails = start => railCases.filter(row => family(row[3]) === family(start[3]));
