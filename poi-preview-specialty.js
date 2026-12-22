import {dieselSection} from './poi-offerings.js?v=poi-coverage-1';
// Page-preview variants for the two sample types with their own modules.
export function specialtyPreviews() {
  switch (document.documentElement.dataset.poiSample) {
    case 'shop': return shopPreviews();
    case 'stop': return stopPreviews();
    default: return [];
  }
}

function stopPreviews() {
  const fuel = document.querySelector('.demo-diesel');
  const original=fuel.innerHTML;
  const demoPrice={cash:5959,credit:6039};
  const variants={
    cash:{def:12,price:{cash:demoPrice.cash}},single:{def:12,price:{cash:demoPrice.cash,retail:true}},
    none:{def:12},facilities:{lanes:8,def:8},complete:{lanes:8,def:8,defPrice:4.19,price:demoPrice},hidden:{}
  };
  const inside = document.querySelector('.demo-inside');
  const places = [...inside.querySelectorAll('.demo-places > li')];
  return [{
    key: 'diesel', title: '柴油价格', target: () => fuel,
    items: [
      ['cash', '仅现金价', 'Pilot / Flying J'],
      ['single', '单列柴油价', 'Love’s / Casey’s 版式'],
      ['none', '未公开油价', '仅显示 DEF 信息'],
      ['complete','车道、DEF 数量和单价','含双列报价 · 示例'],
      ['facilities','仅设施','车道数和 DEF 数量'],
      ['hidden','无设施和报价','隐藏模块']
    ],
    apply(id) {
      if (id==='default') {
        fuel.hidden=false;
        fuel.innerHTML=original;
        return;
      }
      const holder=document.createElement('div');
      holder.innerHTML=dieselSection(variants[id]);
      fuel.hidden=!holder.firstElementChild;
      fuel.replaceChildren(...(holder.firstElementChild?.childNodes || []));
    }
  }, {
    key: 'inside-stop', title: '站内商户', target: () => inside,
    items: [['one', '仅一家商户'], ['two', '两家商户']],
    apply(id) {
      const n = id === 'one' ? 1 : id === 'two' ? 2 : places.length;
      places.forEach((place, i) => { place.hidden = i >= n; });
    }
  }];
}

function shopPreviews() {
  return [
  reportPreview('onsite', '现场信息', '工位数量', 'bays', 'lounge'),
  reportPreview('payment', '支付方式', '多选支付方式'),
  reportPreview('job', '司机反馈', '已选择回答', 'came', 'answered')];
}

function reportPreview(kind, title, selection, field, correction) {
  const entry = document.querySelector(`[data-compose="${kind}"]`);
  const payment = kind === 'payment';
  const items = [
    ['blank', '打开提报表单'],
    ['selected', selection, '待提交'],
    ['sent', '已提报', 'Sent']
  ];
  if (correction) items.push(['correct', '更正已有信息']);
  return {
    key: 'report-' + kind, title, transient: true, items,
    target: () => entry.closest('.pdr-section'),
    apply(id) {
      if (id === 'default') return window.PoiDemoReports.preview(entry);
      const preview = window.PoiDemoReports.preview(entry, draft => {
        if (id !== 'sent') return;
        if (payment) {
          draft.sent = new Set(['Cash', 'Debit Card', 'American Express', 'Direct Bill']);
        } else {
          const row = draft.rows.find(r => r.key === field);
          row.vote = 'yes';
          row.yes++;
        }
      });
      if (!preview) return;
      if (id === 'correct') preview.querySelector(`[data-edit="${correction}"]`).click();
      if (id !== 'selected') return;
      if (payment) {
        for (const name of ['Cash', 'Mastercard']) {
          preview.querySelector(`[data-method="${name}"]`).click();
        }
      } else {
        preview.querySelector(`[data-field="${field}"] [data-vote="yes"]`).click();
      }
    }
  };
}
