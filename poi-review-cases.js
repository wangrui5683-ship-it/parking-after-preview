// prod-deploy-auto 51e7d403. Keep site snapshots separate from hypothetical
// payloads for the review list (newest first).
import {snapshots} from './poi-review-records.js?v=poi-review-557-1';
const {feedback} = window.ParkingPoiPrototype;
const photos = feedback.reviews.flatMap(r=>r.photos);
const quotes = data=>data.reviews.map(r=>[r.name,r.score,r.date,r.text]);
const single = window.parkingPoiLots[2];
const ordinary = window.parkingPoiLots[0];
const record = (lot)=>({name:lot.n,src:new URL(lot.detailPath,'https://truckerpath.com').href});
const shop = {template:'provider'};
const paid = {template:'paid'};
const dealer = {...shop,...snapshots['service-provider'],score:4,count:1,bars:[0,1,0,0,0],
  rows:[['Leprechaun.',4,'May 16, 2020','Nice guys and quick service.']]};
const stop = {score:4.3,count:23,bars:[14,5,2,1,1],widths:[100,36,14,7,7]};
const recent = [
  ['J. Lewis',5,'Today','Plenty of room to turn around, even with a full trailer.'],
  ['Ana R.',4,'Yesterday','The showers were clean when I stopped for fuel.'],
  ['M. Woods',5,'2 days ago','Easy to find from the highway.'],
  ['Anonymous User',3,'4 days ago','The back row filled up early.'],
  ['G. Santos',5,'5 days ago','Fast service at the fuel desk.'],
  ['Kim D.',4,'6 days ago','Park near the other exit if you’re leaving before dawn.'],
  ['Evan B.',5,'1 week ago','Quiet overnight.'],
];
// Local pagination fixture. The distribution includes ratings without a comment.
const paged = {...stop,unlocked:true,rows:[...recent,...[
  [5,'Good lighting by the entrance.'],[4,'Easy access from the exit.'],
  [5,'The fuel lanes moved quickly.'],[3,'Some noise from the road.'],
  [5,'Room for a long trailer.'],[5,'Fresh coffee early in the morning.'],
  [2,'Had to wait for a shower.'],[4,'Clear signs to truck parking.'],
  [5,''],[5,'Clean restrooms.'],[1,'No spaces when I arrived.'],
  [5,'The night staff was helpful.'],[4,'A few spots left at dinner.'],
  [5,'Plenty of space near the back.'],[5,'Quick stop for supplies.'],[5,'Easy pull-through.']
].map(([stars,text],i)=>['Anonymous User',stars,(8+i)+' days ago',text])]};
const request = state=>({...stop,rows:recent.slice(0,3),state});
const six = {score:4.3,count:6,bars:[3,2,1,0,0],widths:[100,67,33,0,0],rows:recent.slice(0,6)};

export const cases = [
  ['parking','付费 Parking','3 条评价 · 司机多图',{...paid,score:feedback.score,count:feedback.count,bars:feedback.distribution.map(r=>r.count),rows:quotes(feedback),photos}],
  ['tires','服务商 · Tire Shops','最新评价 · 司机单图 · 6 条评价',{...shop,score:4.5,count:6,bars:[4,1,1,0,0],photos:photos.slice(0,1),rows:[
    ['C. Wallace',5,'3 days ago','They had my tire in stock and got me back on the road in under an hour.'],
    ['D. Park',4,'2 weeks ago','Call ahead for a bay. Easy access from the service road.'],
    ['Chris W.',5,'1 month ago','Quick repair and a clear explanation of the charges.'],
    ['J. Allen',5,'2 months ago','They checked the other tires while I was in the bay.'],
    ['Pat S.',3,'3 months ago','Good work, but the wait was longer than quoted.'],
    ['M. Hill',5,'4 months ago','Had a trailer tire replaced before my next pickup.']]}],
  ['truck','Truck Stop','常提话题 · 最近 3 条 · 查看全部',snapshots['truck-stops']],
  ['rest','Rest Area','两项常提话题',snapshots['rest-areas']],
  ['fuel','Fuel Stop','无话题 · 省略话题区域',snapshots['fuel-stops']],
  ['store','Walmart','多项话题 · 长评论换行',snapshots.walmart],
  ['one','付费 Parking','单条评价 · 无星级分布',{...paid,...record(single),score:5,count:1,rows:quotes(single.feedback)}],
  ['dealer','服务商 · Dealer Service','仅 1 条 · 不显示查看全部',dealer],
  ['scale','Truck Scale','仅有 2 条正文 · 总数更多',snapshots.scales],
  ['ordinary','普通 Parking','仅有评分 · 无评价数量',{...record(ordinary),score:1}],
  ['hotel','Hotel','有评分和分布 · 无正文',snapshots.hotels],
  ['wash','服务商 · Truck Wash','仅有总数 · 无评分',{...shop,count:3}],
  ['bars','通用详情页','仅有星级分布',{bars:[2,1,1,0,0],widths:[100,50,50,0,0]}],
  ['body','通用详情页','仅有正文 · 缺姓名、星级或日期',{rows:[
    ['Anonymous User',null,'1 week ago','Easy access from the main road.'],
    ['A. Foster',4,'','Parking is on the north side.']]}],
  ['shop-bars','服务商','仅有分布 · 无 App 链接',{...shop,bars:[1,2,0,0,0],app:false}],
  ['hidden-parking','付费 Parking','仅有汇总数据',{...paid,score:5,count:2,bars:[2,0,0,0,0],omit:'没有星级有效的评价记录。即使有总分和总数，也不展示此模块。'}],
  ['hidden-shop','服务商','无有效记录、分布及总数',{...shop,score:4,omit:'仅返回平均分，且评价数为 0。没有评价记录或有效分布时整块隐藏。'}],
  ['hidden-stop','Weigh Station','通用页无评价数据',{...snapshots['weigh-stations'],omit:'评分、分布和有效正文都为空。此规则同样适用于其他通用详情页。'}],
  ['album','付费 Parking','多图横滑 · 点击查看大图',{...paid,score:5,count:1,rows:[['J. Morgan',5,'Yesterday','The gate is past the last driveway.']],photos:[...photos,'assets/grand-prairie-entry.jpg',...['photo-2.png','photo-3.png','photo-4.jpg','photo-1.png'].map(file=>'assets/parking-chain/'+file)]}],
  ['shop-empty-photo','服务商 · Truck Repair','照片为空或加载失败 · 无时间',{...shop,count:2,score:4.5,rows:[['J. Stewart',5,'','Very helpful with my air leak.'],['R. Kim',4,'','']]}],
  ['short-list','通用页 · 已登录','共 4 条 · 全部展示',{...six,count:4,bars:[2,1,1,0,0],widths:[100,50,50,0,0],rows:recent.slice(0,4),unlocked:true}],
  ['loading','通用页 · 首次加载','保留最近评价 · 加载中',request('loading')],
  ['signin','通用页 · 未登录','登录状态丢失',request('signin')],
  ['empty','通用页 · 返回空列表','已解锁 · 无文字评价',{...request('empty'),rows:[]}],
  ['expired','通用页 · 会话过期','40001 · 需重新登录',request('expired')],
  ['limited','通用页 · 请求频繁','429 · 稍后再试',request('limited')],
  ['failed','通用页 · 暂不可用','502、网络失败或响应异常',request('failed')],
  ['six','通用页 · 已登录','共 6 条 · 全部展示',{...six,unlocked:true}],
  ['overflow','通用页 · 已登录','共 23 条 · 第 1 页（1–10）',paged],
  ['rating-only','通用页 · 已登录','6 条评价 · 含仅评分记录',{...six,unlocked:true,rows:[...recent.slice(0,5),['Anonymous User',4,'6 days ago','']]}],
  ['page-two','通用页 · 已登录','共 23 条 · 第 2 页（11–20）',{...paged,page:2}],
  ['page-last','通用页 · 已登录','共 23 条 · 末页（21–23）',{...paged,page:3}]
];
