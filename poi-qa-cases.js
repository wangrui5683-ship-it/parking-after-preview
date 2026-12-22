// Mirrors prod-deploy-auto ca6c7546, public/assets/locations/poi-qa.js.
// A snapshot key loads the local portal response. All other rows are examples.
const answer = (answer,authorName='Alex M.',answerSign=0)=>({answer,authorName,answerSign,sendTime:'2026-12-12'});
const question = (question,answerVoList=[],extra={})=>({
  question,answerVoList,authorName:'Sam R.',showTime:Date.UTC(2026,11,10),...extra
});
const gate = question('Is the gate code the same for the whole stay?',[
  answer('The same code worked for my entire stay.','Chris D.')
]);
const early = question('Can I arrive before my check-in time?');
const entry = question('Where is the truck entrance?',[
  answer('Use the second driveway, just past the fuel pumps.'),
  answer('Follow the blue signs for truck parking.','Jamie L.')
]);
const yesNo = question('Is overnight parking allowed?',[],{answerType:2});
const signs = {...yesNo,answerVoList:[answer('Check in at the front desk first.','Avery T.',1),answer('','Pat S.',2)]};
const own = {...entry,answerVoList:entry.answerVoList.slice(0,1)};
const parking = [gate,early,entry];
const more = [...parking,signs,question('Are there showers on site?')];
const ask = 'Can I park here overnight with a 53-foot trailer?';
const reply = 'Use the second driveway, just past the fuel pumps.';
const askForm = {form:'question',draft:ask};
const answerForm = {rows:[early],open:0,form:'answer'};
const choiceForm = {...answerForm,rows:[yesNo]};
const mine = {rows:[own],open:0,own:true};
const edit = {...mine,form:'edit',draft:reply};
const remove = {...mine,form:'delete'};
const last = {rows:[{...own,answerVoList:[]}],open:0};
export const qaCases = [
  ['parking','普通 Parking','3 个问题 · 默认收起',{rows:parking}],
  ['dealer','服务商 · Dealer Service','展开已回答和待回答的问题',{snapshot:'service-provider',open:'all'}],
  ['stop','Truck Stop','多条回答 · 作者与时间',{rows:[entry],open:0}],
  ['all','普通 Parking','超过 3 个 · 展开全部入口',{rows:more}],
  ['expanded','普通 Parking','已展开全部 · 可收起',{rows:more,more:true}],
  ['target','My Q&A','定位第 4 题 · 展开并高亮',{rows:more,more:true,open:3,target:true}],
  ['some','Rest Area','仅返回部分问题 · 可展开',{rows:more,total:12}],
  ['few','Fuel Stop','仅返回 2 个问题 · 无展开入口',{rows:parking.slice(0,2),total:7}],
  ['partial','Hotel','仅返回部分回答 · 总数保留在问题下方',{rows:[{...entry,answerNum:5}],open:0}],
  ['none','Weigh Station','暂无回答 · 可写第一条',{rows:[early],open:0}],
  ['yes-no','Walmart','是非题 · 仅选项或附说明',{rows:[signs],open:0}],
  ['bare','服务商 · 维修','缺作者和日期 · 仅显示正文和数量',{rows:[{question:'Do you offer mobile repairs?',answerVoList:[{answer:'Call ahead to check availability.'}]}],open:0}],
  ['ask','提问','打开编辑框 · 最多 500 字',{form:'question'}],
  ['ask-guest','游客提问','提交时登录 · 取消保留草稿',{...askForm,guest:true}],
  ['ask-empty','提问校验','空白问题 · 阻止提交',{form:'question',error:'empty'}],
  ['ask-busy','提交问题','请求中 · 防止重复提交',{...askForm,busy:true}],
  ['ask-failed','提问失败','网络异常或被拒 · 保留草稿',{...askForm,error:'failure'}],
  ['ask-success','提问成功','关闭编辑框 · 列表不追加',{notice:'We’ll post the answer right here. Get the app to be notified.'}],
  ['answer','文字回答','打开编辑框 · 正文必填',answerForm],
  ['answer-guest','游客回答','提交时登录 · 取消保留草稿',{...answerForm,guest:true,draft:'Call ahead to check availability.'}],
  ['answer-empty','回答校验','空白回答 · 阻止提交',{...answerForm,error:'empty'}],
  ['choice','是非题回答','必须选择 Yes 或 No · 说明选填',choiceForm],
  ['choice-yes','是非题回答','Yes · 仅提交选择',{...choiceForm,sign:1}],
  ['choice-no','是非题回答','No · 补充说明',{...choiceForm,sign:2,draft:'I saw a sign at the entrance prohibiting overnight parking.'}],
  ['choice-error','是非题校验','只有文字 · 未选 Yes 或 No',{...choiceForm,error:'pick',draft:'Check with the front desk.'}],
  ['answer-busy','提交回答','请求中 · 防止重复提交',{...choiceForm,sign:1,busy:true}],
  ['answer-failed','回答失败','保留选项和文字 · 可重试',{...choiceForm,error:'failure',sign:1,draft:'Ask for a permit at the front desk.'}],
  ['answer-success','回答成功','关闭编辑框 · 等待列表更新',{rows:[early],open:0,notice:'Answer sent.'}],
  ['mine','我的回答','显示 You · 可编辑或删除',mine],
  ['edit','编辑文字回答','回填原文 · 取消恢复',edit],
  ['edit-sign','编辑是非回答','回填选择和说明 · 可更改',{...edit,rows:[signs],sign:1,draft:signs.answerVoList[0].answer}],
  ['edit-busy','保存修改','请求中 · 等待确认',{...edit,busy:true}],
  ['edit-failed','编辑失败','原文不变 · 保留修改',{...edit,draft:'Use the driveway next to the blue sign.',error:'failure'}],
  ['edit-success','保存成功','原位更新回答',{...mine,rows:[{...own,answerVoList:[answer('Use the driveway next to the blue sign.')]}],notice:'Answer saved.'}],
  ['confirm','删除回答','二次确认 · 可取消',remove],
  ['delete-busy','删除回答','请求中 · 防止重复删除',{...remove,busy:true}],
  ['delete-failed','删除失败','保留原回答 · 可重试',{...remove,error:'failure'}],
  ['deleted','删除成功','移除本人回答 · 数量减一',{rows:[{...entry,answerVoList:entry.answerVoList.slice(1)}],open:0,notice:'Answer deleted.'}],
  ['deleted-last','删除最后一条','计数归零 · 可再次回答',{...last,notice:'Answer deleted.'}],
  ['no-id','只读问题','缺有效问题 ID · 隐藏回答入口',{rows:[{...gate,readOnly:true}],open:0}],
  ['no-owner','只读回答','缺回答 ID 或无法识别本人',{rows:[{...own,answerVoList:[{...own.answerVoList[0],noId:true}]}],open:0}],
  ['no-body','缺回答正文','有计数但无有效回答',{rows:[{...early,answerNum:2}],open:0}],
  ['empty','Truck Scale','返回空列表 · 可发起首问',{snapshot:'scales'}],
  ['null','Truck Stop','接口返回空数据 · 保留提问入口',{snapshot:'truck-stops'}],
  ['loading','正在加载','脚本已就绪 · 列表等待返回',{}],
  ['unavailable','读取失败','请求异常 · 保留提问入口',{}],
  ['paid','付费 Parking','独立详情模板',{omit:'有日价或月价时进入付费停车模板，该模板没有问答模块。'}],
  ['hidden','通用 POI 和服务商','地点无效或接口未配置',{omit:'地点 ID 为空、非正整数或缺少接口地址时不输出模块。脚本未就绪时模块也保持隐藏。'}]
];
