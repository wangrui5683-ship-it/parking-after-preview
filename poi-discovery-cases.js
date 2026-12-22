// A case points to one live POI snapshot. Never combine rows from different pages.
export const discoveryCases = {
  nearby: [
    ['denton','Truck Stop','3 个地点 · 含品牌标识、出口号'],
    ['circle','Fuel Stop','2 个地点 · 同州其他分类'],
    ['pullout','普通 Parking','1 个地点 · 同州其他分类'],
    ['north','普通 Parking','无附近地点 · 仅州内分类'],
    ['tok','普通 Parking','附近模块隐藏 · 直接展示下方 App 推广'],
    ['chain','付费 Parking','附近停车场与州内分类分开展示'],
    ['mhc','维修店','Shops nearby · 附近门店及营业信息'],
    ['wash','洗车店','Shops nearby · 附近洗车门店']
  ],
  appband: [
    ['denton','Truck Stop','停车、燃油、路线 · 可认领'],
    ['chinook','Truck Stop','无评分汇总 · 增加司机评价提示'],
    ['exxon','Fuel Stop','燃油优先 · 仅保留车队入口'],
    ['shell','Fuel Stop','无评分汇总 · 可认领'],
    ['parking','普通 Parking','停车与路线 · 同 Walmart、Hotel'],
    ['north','普通 Parking','无评分汇总 · 增加司机评价提示'],
    ['weigh','Weigh Station','仅路线 · 同 Rest Area、Truck Scale'],
    ['chain','付费 Parking','前往场地入口 · 路线与下载'],
    ['repair','服务商','前往维修工位 · 四项功能与扫码下载']
  ],
  nearest: [
    ['repair','维修店','门店与上门服务 · 含营业时间'],
    ['chain','付费 Parking','停车场 · 不显示门店服务方式'],
    ['wash','洗车店','门店服务 · 距离与方向'],
    ['tire','轮胎店','未展示 Shops nearby · 仍有最近门店'],
    ['mhc','经销商 · MHC','最近门店、同城服务分类与信息来源说明']
  ]
};
export const discoveryGroups = [
  ['nearby','附近推荐',"What's nearby? · Shops nearby"],
  ['appband','App 推广与底部链接','App & Route'],
  ['nearest','最近地点','Nearest to this shop / lot']
].map(([key,title,label])=>[key,title,1,[
  ['comparison',label,discoveryCases[key].length+' 个官网实例 · 右键切换状态',{}]
]]);
