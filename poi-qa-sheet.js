import {mountComparison} from './poi-facts.js?v=address-06';
import {qaCases} from './poi-qa-cases.js?v=qa-counts-1';
import {snapshots} from './poi-review-records.js';
import './poi-web/assets/locations/poi-qa.js?v=qa-editor-1';

const qa = window.qaStudy;
const {button} = window.ParkingSite;
const records = new Map();
const playing = document.body.hasAttribute('data-board-player');
let sequence = 0;

function loginPanel(reason,modal=false) {
  const dialog = document.createElement(modal?'dialog':'div');
  dialog.className='qa-login';
  if (modal) dialog.setAttribute('aria-labelledby','qa-login-title');
  dialog.innerHTML=`<form method="dialog">
    <h2 ${modal?'id="qa-login-title"':''}>${reason==='ask_question'?'Ask Your Question':'Post Your Answer'}</h2>
    <p>${reason==='ask_question'?'Drivers who have been here will see it and can answer.':'Drivers who have been here will see it. Your answer is kept — nothing is lost.'}</p>
    <div><button value="cancel">Cancel</button><button value="continue">Continue</button></div>
  </form>`;
  button(dialog.querySelector('[value=cancel]'),'secondary');
  button(dialog.querySelector('[value=continue]'));
  return dialog;
}

// Keep login and all writes local, including re-submission after a dismissed wall.
function previewAccount({guest,form,error,busy}) {
  let signedIn = !guest;
  let failDelete = form==='delete' && error;
  return {
    isSignedIn:()=>signedIn,
    portal(method,path) {
      const deleting=path.endsWith('/delete');
      const code=deleting && failDelete ? 500 : 200;
      if (deleting) failDelete=false;
      return new Promise(resolve=>setTimeout(()=>resolve({code}),deleting && busy ? 1800 : 550));
    },
    openWall({reason}) {
      const dialog = loginPanel(reason,true);
      document.body.append(dialog);
      dialog.showModal();
      return new Promise(resolve=>dialog.onclose=()=>{
        signedIn=dialog.returnValue==='continue';
        dialog.remove();
        resolve({outcome:signedIn?'signed_in':'dismissed'});
      });
    }
  };
}

function shell(root,id) {
  root.innerHTML=`
    <h2 class="qa-title">Questions and Answers</h2>
    <ul class="tpl-qa__list" data-tp-qa-list="primary"></ul>
    <details class="tpl-qa__more" data-tp-qa-more hidden>
      <summary class="tpl-qa__more-summary"><span class="tpl-qa__more-closed" data-tp-qa-more-closed></span><span class="tpl-qa__more-open">Show fewer questions</span></summary>
      <ul class="tpl-qa__list" data-tp-qa-list="more"></ul>
    </details>
    <button type="button" data-tp-qa-ask aria-controls="ask-${id}" aria-expanded="false"></button>
    <form class="tpl-qa__compose" id="ask-${id}" data-tp-qa-form="question" hidden novalidate>
      <label for="question-${id}">What would you like to know?</label>
      <textarea id="question-${id}" name="question" maxlength="500" rows="4" required placeholder="Ask drivers about this stop…"></textarea>
      <p class="tpl-qa__error" role="alert" data-tp-qa-error hidden></p>
      <div class="tpl-qa__actions"><button type="submit" data-tp-qa-submit>Post question</button><button type="button" data-tp-qa-cancel>Cancel</button></div>
    </form>`;
  window.ParkingSite.questionButton(root.querySelector('[data-tp-qa-ask]'));
}

function editors(root) {
  for (const write of root.querySelectorAll('[data-tp-qa-write]')) {
    write.className='tpl-qa__write';
    write.insertAdjacentHTML('afterbegin','<svg class="qa-pen" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 15.8 12-12a2 2 0 0 1 2.8 0l1.4 1.4a2 2 0 0 1 0 2.8l-12 12-5.2 1 1-5.2ZM14 6l4 4"/></svg>');
  }
  for (const choice of root.querySelectorAll('.tpl-qa__choice:not([aria-pressed])')) choice.setAttribute('aria-pressed','false');
  for (const actions of root.querySelectorAll('.tpl-qa__actions')) {
    const [submit,cancel]=actions.children;
    cancel.classList.add('poi-secondary');
    submit.classList.add('poi-button');
    actions.append(submit);
    const area = actions.parentElement.querySelector('textarea');
    if (!area) continue;
    const count = document.createElement('span');
    count.className='qa-counter';
    actions.prepend(count);
    const update=()=>count.textContent=area.value.length+' / '+area.maxLength;
    area.addEventListener('input',update);
    area.addEventListener('focus',update);
    update();
  }
}

function preset(root,data) {
  const more=root.querySelector('[data-tp-qa-more]');
  if (data.more) more.open=true;
  const list = root.querySelectorAll('.tpl-qa__q');
  list.forEach((el,i)=>el.open=data.open==='all'||i===data.open);
  if (data.target) {
    const item = list[data.open].parentNode;
    item.classList.add('is-targeted');
    if (playing) {
      const observer = new IntersectionObserver(entries=>{
        if (!entries.some(e=>e.isIntersecting)) return;
        observer.disconnect();
        setTimeout(()=>item.classList.remove('is-targeted'),2000);
      });
      observer.observe(item);
    }
  }
  if (data.notice) {
    root.insertAdjacentHTML('beforeend','<div class="tpl-save-notice tpl-save-notice_ok" role="status"><p class="tpl-save-notice__text"></p><button class="tpl-save-notice__dismiss" type="button">Dismiss</button></div>');
    const notice=root.lastElementChild;
    notice.firstElementChild.textContent=data.notice;
    notice.lastElementChild.onclick=()=>notice.remove();
  }
  if (data.guest && !playing) {
    const frame=document.createElement('div');
    frame.className='qa-login-frame';
    frame.append(loginPanel(data.form==='question'?'ask_question':'answer_question'));
    root.append(frame);
  }
  if (!data.form) return;
  if (data.form==='delete') {
    // A real modal would block every other example on the comparison sheet.
    if (!playing) {
      const frame=document.createElement('div');
      frame.className='qa-delete-preview';
      frame.inert=true;
      const dialog=window.ParkingSite.answerDeleteDialog();
      if (data.busy) dialog.setBusy(true);
      if (data.error) qa.showError(dialog,'We couldn’t delete your answer. Please try again.');
      dialog.open=true;
      frame.append(dialog);
      root.append(frame);
    }
    return;
  }
  const selectors={question:'[data-tp-qa-form="question"]',answer:'[data-tp-qa-form="answer"]',edit:'[data-tp-answer-edit-form]'};
  const form = root.querySelector(selectors[data.form]);
  form.hidden=false;
  if (data.form==='question') root.querySelector('[data-tp-qa-ask]').setAttribute('aria-expanded','true');
  if (data.form==='answer') root.querySelector('[data-tp-qa-write]').hidden=true;
  if (data.draft) form.querySelector('textarea').value=data.draft;
  if (data.sign) form.querySelector('[data-tp-qa-choice="'+data.sign+'"]').setAttribute('aria-pressed','true');
  if (data.error) qa.showError(form,qa[data.error]);
  if (data.busy) {
    const submit=form.querySelector('[data-tp-qa-submit],[data-tp-answer-save]');
    qa.setBusy(form,true);
    submit.disabled=true;
    // A frozen busy frame can still be cancelled and reopened in Play.
    form.querySelector('[data-tp-qa-cancel],[data-tp-answer-cancel]').addEventListener('click',()=>{
      qa.setBusy(form,false);
      submit.disabled=false;
    },{once:true});
  }
}

export function renderQuestions(host,snapshot,raw,example) {
  records.set(snapshot,raw);
  draw(host,example || {snapshot});
}

function draw(host,data) {
  const id=++sequence;
  const record=snapshots[data.snapshot];
  if (host.parentElement?.classList.contains('fact-example')) {
    const caption=host.previousElementSibling;
    caption.querySelector('.qa-source')?.remove();
    const source=document.createElement(record?'a':'div');
    source.className='qa-source';
    source.textContent=record ? '官网快照 · '+record.name+' ↗' : data.omit?'官网模板规则':'示例数据 · 本地模拟';
    if (record) Object.assign(source,{href:record.src,target:'_blank',rel:'noopener'});
    caption.append(source);
  }
  host.replaceChildren();
  if (data.omit) {
    host.innerHTML='<div class="qa-omitted" lang="zh-CN"><strong>整块隐藏 · 页面不占位</strong><p></p></div>';
    host.querySelector('p').textContent=data.omit;
    return;
  }
  const root=document.createElement('section');
  host.append(root);
  root.className='tpl-qa qa-specimen';
  root.dataset.tpQa=id;
  root.dataset.tpQaTitle=record?.name || 'Trucker Path';
  root.previewAccount=previewAccount(data);
  shell(root,id);
  // The same question may appear in multiple cells. Namespace all label,
  // answer and hash targets before passing the payload to the site renderer.
  const raw=record ? records.get(data.snapshot) : {qaVoList:data.rows,totalCount:data.total};
  let uid=id*1000;
  const rows=(raw?.qaVoList || []).map(q=>({...q,questionId:q.readOnly?null:++uid,
    answerVoList:q.answerVoList?.map(a=>({...a,answerId:a.noId?null:++uid}))
  }));
  const ownId=rows[0]?.answerVoList?.[0]?.answerId;
  qa.render(root,{qaVoList:rows,totalCount:raw?.totalCount},data.own?{[ownId]:true}:null);
  preset(root,data);
  window.ParkingSite.groupAnswers(root);
  editors(root);
}

export async function mountQaSheet() {
  document.title='Questions and Answers';
  await Promise.all(qaCases.filter(row=>row[3].snapshot).map(async ([,,,{snapshot}])=>{
    const id=snapshots[snapshot].src.match(/-(\d+)\/$/)[1];
    const response=await fetch('./poi-web/data/questions-'+id+'.json');
    records.set(snapshot,(await response.json()).data);
  }));
  const sheet=mountComparison('questions',qaCases,draw);
  sheet.insertAdjacentHTML('beforeend',`<aside class="qa-notes" lang="zh-CN">
    <h3>问答展示与交互规则</h3>
    <p><strong>通用详情页</strong>普通 Parking、Truck Stop、Rest Area、Fuel Stop、Truck Scale、Weigh Station、Walmart 和 Hotel 共用同一套问答，位于司机评价前。</p>
    <p><strong>服务商与付费停车</strong>维修、经销商、轮胎、洗车、道路救援等服务商沿用同一套问答。付费停车使用独立模板，不展示问答。</p>
    <p><strong>展示条件</strong>地点 ID 须为正整数且已配置接口。加载中、没有问题、请求失败时均可提问。缺失正文的记录会被过滤，缺作者或日期时省略该项。</p>
    <p><strong>列表与定位</strong>默认显示前 3 个问题，有更多问题时可展开、收起。问题和回答列表底部都不显示数量说明。从 My Q&amp;A 进入时展开对应问题，居中并高亮 2 秒。</p>
    <p><strong>提问与回答</strong>阅读和输入无需登录，提交时检查登录。文字最多 500 字。是非题必选 Yes 或 No，再点一次取消选择。新提交内容等待列表更新，成功提示可关闭，6 秒后消失。</p>
    <p><strong>我的回答</strong>登录后可原位编辑自己的回答，取消后恢复原文。点击红色删除图标后弹窗确认，失败可重试。删除最后一条后恢复暂无回答提示，开始回答时隐藏。Play 仅模拟登录和提交。</p>
  </aside>`);
}
