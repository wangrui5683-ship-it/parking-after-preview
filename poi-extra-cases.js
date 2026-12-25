// Inside follows prod-n557, sponsor variants follow prod-n550. Reports are local design fixtures.
const paid = ['Cash','Visa','Mastercard','Comdata','Comchek','EFS','EFS Check','T-Chek'];
const partial = {accepted:['Comdata','EFS']};
const creds = ['Certified to service compressed natural gas (CNG) trucks'];
const cases = {
  inside: [
    ['multiple','Truck Stop · 多个地点','3 个子地点 · 有评分和条数',{count:3}],
    ['pair','Truck Stop · 两个地点','仅评分 / 营业时间 · 无添加入口',{count:2,brief:true}],
    ['single','Truck Stop · 单个地点','仅名称 · 有添加入口',{count:1,brief:true}],
    ['siblings','Truck Scale · 同站地点','保留父站入口和同站列表',{child:true,count:2}],
    ['alone','Truck Scale · 仅有父站','不展示空列表',{child:true,count:0}],
    ['independent','独立地点 · 隐藏','无关联时，下方内容直接衔接',{hidden:true}],
    ['service-child','服务商 · 同站地点','Boss Truck Shop Dallas · 返回父站',{child:true,self:1,count:2}],
    ['paid-child','付费 Parking · 同站地点','仅有关联时展示（模拟）',{child:true,self:2,count:2,childName:'Overnight Truck Parking'}]
  ],
  sponsors: [
    ['six','附近推广 · 6 张','单列横向卡片 · 按距离和城市展示'],
    ['mixed','混合投放 · 3 张','49、99、199 档各一张'],
    ['basic','普通推广 · 49 档','横向卡片 · 商家横幅'],
    ['verified','认证推广 · 99 档','商家横幅 · 认证标识'],
    ['banner','高级推广 · 199 档','4 张实景照片可左右切换 · 单张专属广告横幅'],
    ['single','实景照片 · 单张','199 档 · 上方商家信息，下方左图右文'],
    ['photos','实景照片 · 多张','199 档 · 多图轮播与服务清单'],
    ['status','评分与营业状态','营业中、已关闭、无评分和营业信息'],
    ['actions','电话与详情','有无电话对照'],
    ['empty','无有效推广','隐藏标题、分割线和整个推广区域'],
    ['call-only','仅可电话联系','无详情链接 · 名称及图片不可跳转（模拟）'],
    ['mobile','移动端 · MHC','390px · 3 张推广卡片 · 操作与位置分区']
  ].map(([id,title,note])=>[id,title,note,id]),
  'shop-report': [
    ['unknown','现场 A · 全部未知','支付 P1 · 21 项均可提报',{list:true}],
    ['business','现场 B · 商家提供部分信息','支付 P2 · 接受 8 项，不接受 13 项',{merchant:{lounge:true},accepted:paid,complete:true,list:true}],
    ['votes','现场 C · 司机反馈','支付 P3 · 已确认 2 项，未知 19 项',{votes:{lounge:[6,0],showers:[4,2]},...partial,list:true}],
    ['no','明确不支持','支付 P4 · 接受、不接受和未知并存',{merchant:{dot:true,paint:false},votes:{showers:[0,4]},...partial,rejected:['Cash','Company Check'],list:true}],
    ['known','全部信息已知','支付 P5 · 全部确认，无待提报项',{merchant:{lounge:true,showers:true,bays:6,reefer:2,drop:true,dot:true,paint:false},accepted:paid,complete:true,list:true}],
    ['split','票数有分歧','打开提报查看 4 票是、2 票否',{votes:{lounge:[2,0],showers:[4,2],bays:[2,0]},bayCounts:[6,6],...partial}],
    ['bays','维修工位 · 已知数量','商家提供工位数 · 司机补充其他信息',{merchant:{bays:6,reefer:2},votes:{drop:[3,1]},...partial}],
    ['no-bays','无维修工位','联动隐藏工位数量和冷机工位',{merchant:{bays:false,lounge:true},accepted:['Visa','Mastercard']}],
    ['mhc','经销商 · MHC','商家服务、6 位司机确认休息室与已接受的支付方式',{dealer:true,votes:{lounge:[6,0],showers:[4,2]},...partial}]
  ],
  'business-promo': [['footer','商家入驻','独立展示在页脚上方',{}]],
  'job-report': [
    ['unknown','暂无司机反馈','5 项可报 · 商家未提供认证',{}],
    ['partial','已确认部分反馈','MHC · 已确认反馈及认证 · 其他问题在提报时展示',{votes:{answered:[3,1],came:[2,0]},creds}],
    ['mixed','肯定与否定并存','人数按确认方向展示 · 可展开待确认问题',{list:true,votes:{answered:[6,0],came:[4,1],waived:[0,4]},creds}],
    ['split','反馈存在分歧','未达门槛 · 在提报中查看票数',{votes:{part:[4,2],cones:[2,1]},creds}],
    ['full','全部反馈已确认','仅允许更正司机反馈',{votes:{answered:[5,1],came:[3,0],part:[3,1],cones:[6,0],waived:[1,3]},creds}],
    ['credentials','多项商家认证','只读信息 · 无司机投票入口',{creds:[...creds,'ASE-certified diesel technicians']}],
    ['no-credentials','暂无商家认证','保留已有反馈与认证说明',{votes:{answered:[5,0],came:[0,3]}}]
  ]
};
export {cases};
// Compact studies stay out of the full-page campaign picker.
export const compactExamples = [
  ['mobile-300','移动端 · 线上广告尺寸','390px · 300 × 250px · Play 横滑查看 3 张'],
  ['compact-more','长店名与全天营业','官网快照 · 其余 3 家商户'],
  ['compact-info','评分与营业状态','模拟 · 仅营业状态、仅评分、评分与评价数'],
  ['compact-verified','认证与横幅','模拟 · 99 档认证、199 档专属横幅'],
  ['compact-single','199 档 · 单张照片','模拟 · 单张不显示切换按钮'],
  ['compact-photos','199 档 · 多张照片','模拟 · 4 张照片可左右切换'],
  ['compact-actions','单按钮与位置缺失','模拟 · 仅详情、仅电话、无距离或城市']
].map(([id,title,note])=>[id,title,note,id]);
export const sheetCases = {...cases, sponsors:[...cases.sponsors,...compactExamples]};
export const extraGroups = [
  ['inside','站内地点',"What's inside this stop? · Also at"],
  ['sponsors','附近推广','Truck services near Fort Worth'],
  ['shop-report','现场信息与支付方式','What is on site? · Payment methods'],
  ['job-report','司机作业反馈','What drivers report from a job'],
  ['business-promo','商家入驻','Trucker Path for Business']
].map(([key,title,label])=>[key,title,1,[
  ['comparison',label,sheetCases[key].length+' 种状态 · 右键切换状态 · Play 预览交互', {extra:true}]
]]);
