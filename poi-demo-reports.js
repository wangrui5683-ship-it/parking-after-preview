/* MHC review mock. The selected driver, votes and payment state are per card
   and in memory only. No submissions or account requests leave the preview. */
(() => {
  'use strict';
  const titles = { onsite: 'What is on site?', job: 'What drivers report from a job' };
  const fields = {
    onsite: [
      ['lounge', 'Driver lounge', 'No driver lounge', 6],
      ['showers', 'Driver showers', 'No driver showers', 4, 2],
      ['bays', 'Service bays', 'No service bays'],
      ['reefer', 'A bay set up for reefers', 'No reefer bay'],
      ['drop', 'Overnight trailer drop, with a booking', 'No overnight trailer drop'],
      ['dot', 'DOT inspection stickers', 'No DOT inspection stickers'],
      ['paint', 'Trailer body or paint', 'No trailer body or paint']
    ],
    job: [
      ['answered', 'Someone answered the phone', 'No one answered the phone', 3, 1],
      ['came', 'They came out to the truck', 'They did not come out to the truck', 2],
      ['part', 'Aftertreatment or air part on the truck', 'The part was not on the truck'],
      ['cones', 'They set out cones and lights', 'No cones or lights set out'],
      ['waived', 'The call-out fee was waived on my job', 'Call-out fee was not waived']
    ]
  };
  const groups = [
    ['At the counter', ['Cash', 'Debit Card', 'Visa', 'Mastercard', 'American Express', 'Discover', 'Company Check', 'Direct Bill']],
    ['Fleet cards and checks', ['Comdata', 'Comchek', 'EFS', 'EFS Check', 'T-Chek', 'TCH', 'TCH Check', 'Fleet One', 'Voyager', 'WEX', 'Fuelman', 'Multi Service', 'QuikQ']]
  ];
  const accepted = new Set(['Comdata', 'EFS']); // P3, no complete merchant payment list
  const icon = (path) => '<svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' + path + '"/></svg>';
  const check = icon('m4.5 10 3.5 3.5 7.5-7.5');
  const chevron = icon('m7.5 5 5 5-5 5');
  const certificate = icon('M10 1.6c2.2 1.6 4.7 2.4 7 2.7v5.1c0 4.3-3.5 7.4-7 9-3.5-1.6-7-4.7-7-9V4.3c2.3-.3 4.8-1.1 7-2.7Z M6.9 9.8 9 12l4.3-4.4');
  const merchantFacts = [['parts','Truck parts sales'], ['sales','Truck sales'], ['filter','Diesel particulate filter cleaning']];
  const shopCredentials = ['Certified to service compressed natural gas (CNG) trucks'];
  const jobQuestions = {
    answered: 'Did someone answer the phone?',
    came: 'Did they come out to the truck?',
    part: 'Did they have an aftertreatment or air part on the truck?',
    cones: 'Did they set out cones and lights?',
    waived: 'Was the call-out fee waived?'
  };
  const editors = new WeakMap();

  function createState(kind) {
    return {
      kind,
      rows: fields[kind].map(([key, label, negative, yes = 0, no = 0]) =>
        ({ key, label, negative, yes, no, choice: '', vote: '', count: '', sentCount: '' })),
      selected: new Set(),
      sent: new Set()
    };
  }

  function fact(row) {
    if (row.listed!==undefined) return row.listed?'yes':'no';
    if (row.yes >= 3 && row.yes >= 3 * row.no) return 'yes';
    if (row.no >= 3 && row.no >= 3 * row.yes) return 'no';
    return '';
  }
  function visibleRows(state) {
    const bays = state.rows.find(r => r.key === 'bays');
    return bays && fact(bays) === 'no' ? state.rows.filter(r => r.key !== 'reefer') : state.rows;
  }
  function changed(row) {
    return row.choice && (row.choice !== row.vote ||
      (row.key === 'bays' && row.choice === 'yes' && row.count !== row.sentCount));
  }
  function votes({yes, no}) {
    if (yes && no) return yes + ' yes · ' + no + ' no';
    const n = yes + no;
    return n ? n + (n === 1 ? ' driver' : ' drivers') + ' reported ' + (yes ? 'yes' : 'no') : '';
  }
  const reportSubjects = { onsite:'details', payment:'payment', job:'a job' };
  const closeIcon = icon('M5 5l10 10M15 5 5 15');

  function heading(kind) {
    return `<div class="pdr-heading">
      <h2 class="tp-services-provider__h2" id="pdr-${kind}-heading">${titles[kind] || 'Payment methods'}</h2>
      <button type="button" class="pdr-link pdr-compose" data-compose="${kind}" aria-haspopup="dialog"
        aria-label="Report ${reportSubjects[kind]}" aria-describedby="pdr-${kind}-heading">
        <span class="pdr-entry-label"><span>Report<span class="pdr-subject"> ${reportSubjects[kind]}</span></span>${chevron}</span>
        <span class="pdr-receipt" role="status"></span>
      </button>
    </div>`;
  }

  function detailLabel(row) {
    if (typeof row.listed==='number') {
      return row.listed + (row.key==='reefer' ? ' bays set up for reefers' : ' service bays');
    }
    if (row.key==='bays' && fact(row)==='yes' && row.counts) {
      const reports=row.sentCount ? row.counts.concat(Number(row.sentCount)) : row.counts;
      const count=reports.find(value=>reports.filter(n=>n===value).length>=3);
      if (count) return count+(count===1?' service bay':' service bays');
    }
    return row.label;
  }

  const statusRing='M18.5 10a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0Z';
  const statusIcons={
    certificate,
    feedback:icon('M11.3 6.5a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0ZM1.8 17v-1a4 4 0 0 1 4-4h4.6a4 4 0 0 1 4 4v1m-.2-13.5a3.2 3.2 0 0 1 0 6.1m1.6 2.8a4 4 0 0 1 2.4 3.6v1'),
    positive:icon(statusRing+'M6 10l2.6 2.6L14 7.2'),
    negative:icon(statusRing+'M7 7l6 6M13 7l-6 6'),
    unknown:icon(statusRing+'M7.6 7.8a2.4 2.4 0 1 1 3.8 2c-1 .7-1.4 1-1.4 2M10 14.5v.1')
  };
  function disclosure(show, hide, body) {
    return `<details class="pdr-disclosure">
      <summary><span class="pdr-show">${show}</span><span class="pdr-hide">${hide}</span>${chevron}</summary>
      ${body}
    </details>`;
  }

  function statusRow(status, label, body) {
    if (!body) return '';
    const mark=statusIcons[status];
    return `<div class="pdr-state-row is-${status}">
      <h4>${mark}${label}</h4><div class="pdr-values">${body}</div>
    </div>`;
  }

  const list=items=>items.length ? `<ul>${items.join('')}</ul>` : '';

  function unconfirmed(count, noun, body) {
    if (!count) return '';
    const title=count+' '+noun+(count===1?'':'s');
    return statusRow('unknown','Unconfirmed',disclosure('Show '+title,'Hide '+title,body));
  }

  // Match the 24-unit line icons in What They Work On.
  const outline=path=>`<svg class="poi-amenity-icon" viewBox="0 0 24 24" aria-hidden="true"
    focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const serviceSymbols={
    lounge:outline('M4 10V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4M6 15v-3a2 2 0 0 0-4 0v4a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-4a2 2 0 0 0-4 0v3H6ZM5 19v2m14-2v2'),
    bays:outline('M2 21V7l10-5 10 5v14H2Zm4 0V9h12v12M6 13h12M6 17h12'),
    reefer:outline('M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3.6 10.6 7.7 9.5 6.6 5.4m10.8 13.2-1.1-4.1 4.1-1.1M3.6 13.4l4.1 1.1-1.1 4.1M17.4 5.4l-1.1 4.1 4.1 1.1'),
    paint:outline('M3 3h14v6H3ZM17 6h4v6H10v3m-2 0h4v5a2 2 0 0 1-4 0Z'),
    sales:outline('M2 16V5h13v11H9m-7 0h1.5M15 8h4l3 5v3h-1.5M15 16h.5M8.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm12 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM15 13h7'),
    filter:outline('M1.5 10H4l3-5h10l3 5h2.5m0 4H20l-3 5H7l-3-5H1.5M8.5 9v6m3.5-6v6m3.5-6v6')
  };
  const amenityKeys={showers:'showers',drop:'overnightParking',dot:'securityOnsite',parts:'wheelAlignment'};
  function shopItem(key,text) {
    const symbol=serviceSymbols[key] || window.ParkingAmenityIcons[amenityKeys[key]];
    return `<li>${symbol}<span>${text}</span></li>`;
  }
  const textItem=text=>`<li>${text}</li>`;

  const byline=count=>`<span class="pdr-source">Reported by ${count} drivers</span>`;

  function siteList(state) {
    const rows=visibleRows(state);
    const available=state.fixture && !state.fixture.dealer ? [] : merchantFacts.map(([key,text])=>shopItem(key,text));
    const unavailable=[];
    const positive=rows.filter(row=>fact(row)==='yes');
    const multiple=available.length+positive.length>1;
    for (const row of positive) {
      const text=row.key==='drop' ? 'Overnight trailer drop (booking required)' : detailLabel(row);
      const source=row.listed!==undefined ? '' : multiple
        ? ` <span class="pdr-count-inline">(${row.yes} drivers)</span>` : byline(row.yes);
      available.push(shopItem(row.key,text+source));
    }
    for (const row of rows.filter(row=>fact(row)==='no')) {
      const source=row.listed===undefined ? ` (${row.no} drivers)` : '';
      unavailable.push(detailLabel(row)+source);
    }
    const known=statusRow('positive','Available',list(available))+statusRow('negative','Not available',commaList(unavailable));
    const pending=rows.filter(row=>!fact(row));
    const more=state.fixture?.list || !known
      ? unconfirmed(pending.length,'detail',list(pending.map(row=>textItem(row.label)))) : '';
    return `<div class="pdr-site-list">${known}${more}</div>`;
  }

  function jobList(state) {
    const yes=[],no=[],pending=[],byTopic=[];
    const item=state.fixture?.renderJobItem || ((key,text)=>textItem(text));
    for (const row of visibleRows(state)) {
      const result=fact(row);
      if (!result) {
        pending.push(item(row.key,jobQuestions[row.key]));
        continue;
      }
      const positive=result==='yes';
      const title=positive?row.label:row.negative;
      if (state.fixture?.topicFirst) byTopic.push(item(row.key,title,row[result],result));
      else (positive?yes:no).push(item(row.key,title+byline(row[result])));
    }
    const reports=byTopic.length ? statusRow('feedback','Driver feedback',list(byTopic))
      : statusRow('positive','Drivers said yes',list(yes))+statusRow('negative','Drivers said no',list(no));
    const empty=reports ? '' : `<p class="pdr-note">${state.rows.some(row=>row.yes||row.no)
      ? 'Not enough matching reports yet.' : 'No drivers have reported a job here yet.'}</p>`;
    const more=state.fixture?.list || !reports ? unconfirmed(pending.length,'question',list(pending)) : '';
    const creds=state.fixture ? state.fixture.creds : shopCredentials;
    const source=creds?.length
      ? list(creds.map(text=>`<li>${text}</li>`))+'<p class="pdr-source">Listed by MHC Fort Worth.</p>'
      : '<p class="pdr-note">The business has not listed any certifications.</p>';
    const intro=empty && state.fixture?.topicFirst ? statusRow('feedback','Driver feedback',empty) : empty || reports;
    return `<div class="pdr-job-list">${intro}${more}${statusRow('certificate','Certifications',source)}</div>`;
  }

  function summary(state) {
    const section = (kind, content) => `<section class="pdr-section" aria-labelledby="pdr-${kind}-heading">
      ${heading(kind)}${content}
    </section>`;
    if (state.kind === 'onsite') {
      return section('onsite', siteList(state)) + section('payment',paymentList(state));
    }
    return section('job',jobList(state));
  }

  function question(row) {
    const result = fact(row);
    const info = result ? `${row[result]} drivers` : votes(row);
    const label = result === 'no' ? row.negative : row.label;
    const answers = ['Yes', 'No'].map(answer => `<button type="button" data-vote="${answer.toLowerCase()}"
      aria-pressed="${row.vote === answer.toLowerCase()}">${answer}</button>`).join('');
    return `<li class="pdr-item${result ? ' pdr-existing' : ''}" data-field="${row.key}">
      <div class="pdr-prompt">
        <span class="pdr-question">${label}</span>${row.vote ? `<span class="pdr-sent" title="Report sent.">${check}Sent</span>` : ''}
        ${info ? `<span class="pdr-meta">${info}</span>` : ''}
      </div>
      ${result ? `<button type="button" class="pdr-link pdr-edit" data-edit="${row.key}" aria-expanded="false"
        aria-controls="pdr-answer-${row.key}">I Saw Something Else</button>` : ''}
      <div id="pdr-answer-${row.key}" class="pdr-answers" role="group" aria-label="${row.label}" ${result ? 'hidden' : ''}>
        ${answers}
      </div>
      ${row.key === 'bays' ? `<div class="pdr-count" hidden>
        <label for="pdr-bays">How many, if you counted</label>
        <input id="pdr-bays" type="number" inputmode="numeric" min="1" step="1" value="${row.sentCount}" aria-describedby="pdr-error">
        <span id="pdr-error" role="alert" hidden>Enter a whole number above zero or leave it blank.</span>
      </div>` : ''}
    </li>`;
  }

  function questionnaire(state) {
    const rows = visibleRows(state).filter(row=>row.listed===undefined);
    if (!rows.length) return '<p class="pdr-note">The business has supplied all on-site details.</p>';
    const missing = rows.filter(r => !fact(r));
    const hint = state.kind === 'onsite' ? "The business hasn't listed this. If you've been here, mark what you saw."
      : 'From drivers who called or stopped here. Not a certification.';
    return `${missing.length ? `<p class="pdr-note">${hint}</p>` : ''}
      <ul class="pdr-questions">${missing.map(question).join('')}${rows.filter(fact).map(question).join('')}</ul>`;
  }

  function payment(state, name) {
    const sent = state.sent.has(name);
    return `<li><label class="pdr-method"${sent ? ' title="Report sent."' : ''}>
      <input type="checkbox" data-method="${name}" ${sent ? 'checked disabled' : ''}>
      <span>${name}</span>${sent ? '<span class="pdr-sent">Sent</span>' : ''}
    </label></li>`;
  }
  function pendingMethods(state, render) {
    return groups.map(([title,names])=>{
      const pending=names.filter(name=>paymentStatus(state,name)==='unknown');
      if (!pending.length) return '';
      return `<div class="pdr-pay-group"><h4>${title}</h4>
        <ul class="pdr-methods">${pending.map(render).join(' ')}</ul></div>`;
    }).join('');
  }

  function payments(state) {
    const pending=pendingMethods(state,name=>payment(state,name));
    const known=paymentList(state,true);
    return (pending ? `<p class="pdr-note">Select only the payment methods you used here.</p>${pending}`
      : '<p class="pdr-note">All payment methods have been confirmed.</p>') +
      (known && pending ? `<details class="pdr-disclosure"><summary>Confirmed payment methods${chevron}</summary>${known}</details>` : known);
  }

  // The two entrances to the shop report share a draft. A job has its own report.
  function editor(state) {
    const onsite = state.kind === 'onsite';
    const title = onsite ? 'Report shop details' : 'Report a job';
    const tabs = onsite ? `<div class="pdr-tabs" role="tablist" aria-label="Shop details">
      ${['onsite','payment'].map((id,i)=>`<button type="button" role="tab" id="pdr-tab-${id}" data-tab="${id}"
        aria-controls="pdr-${id}-fields">${i ? 'Payment methods' : 'On site'}<span hidden></span></button>`).join('')}
    </div>` : '';
    return `<div class="pdr-head">
        <div><h2 id="pdr-title-${state.kind}">${title}</h2><p class="pdr-note pdr-location"></p></div>
        <button type="button" class="pdr-close" aria-label="Close" data-dismiss>${closeIcon}</button>
      </div>
      ${tabs}
      <div class="pdr-body" id="pdr-${state.kind}-fields" ${onsite ? 'role="tabpanel" aria-labelledby="pdr-tab-onsite"' : ''}>
        ${questionnaire(state)}
      </div>
      ${onsite ? `<div class="pdr-body" id="pdr-payment-fields" role="tabpanel" aria-labelledby="pdr-tab-payment">${payments(state)}</div>` : ''}
      <div class="pdr-footer">
        <div class="pdr-status">
          <span class="pdr-progress" role="status"></span>
          <button type="button" class="pdr-link" data-reset hidden>Clear selection</button>
        </div>
        <button type="button" class="pdr-cancel" data-dismiss>Cancel</button>
        <button type="button" class="pdr-submit" disabled>Send Report</button>
      </div>`;
  }

  function commit(state) {
    for (const row of visibleRows(state)) {
      if (!changed(row)) continue;
      if (row.vote) row[row.vote]--;
      row.vote = row.choice;
      row[row.vote]++;
      row.sentCount = row.choice === 'yes' ? row.count : '';
    }
    state.selected.forEach(name=>state.sent.add(name));
  }

  const methods = groups.flatMap(([,names])=>names);
  function paymentStatus(state,name) {
    if (!state.fixture) return accepted.has(name) ? 'accepted' : 'unknown';
    const {accepted:yes=[],rejected=[],complete=false}=state.fixture;
    return yes.includes(name) ? 'accepted' : complete || rejected.includes(name) ? 'rejected' : 'unknown';
  }

  function commaItem(name,index,names) {
    const comma=index<names.length-1 ? '<span class="pdr-comma">,</span>' : '';
    return `<li>${name}${comma}</li>`;
  }

  function commaList(names) {
    return names.length ? `<ul>${names.map(commaItem).join(' ')}</ul>` : '';
  }

  function paymentList(state,readOnly=false) {
    const namesFor=status=>methods.filter(name=>paymentStatus(state,name)===status);
    const rejected=namesFor('rejected');
    const previewCount=3;
    const rejectedList=!readOnly && rejected.length>previewCount*2
      ? '<ul>'+rejected.map(commaItem).slice(0,previewCount).join(' ')+'</ul>'+
        disclosure('Show '+(rejected.length-previewCount)+' more','Show less',commaList(rejected.slice(previewCount)))
      : commaList(rejected);
    const rows=statusRow('positive','Accepted',commaList(namesFor('accepted')))+statusRow('negative','Not accepted',rejectedList);
    const more=!readOnly && (state.fixture?.list || !rows)
      ? unconfirmed(namesFor('unknown').length,'method',pendingMethods(state,commaItem)) : '';
    return rows||more ? `<div class="pdr-payment-list">${rows}${more}</div>` : '';
  }
  function drawCase(card,state) {
    const {kind}=state;
    const section=(id,body,active)=>{
      const node=document.createElement('section');
      node.className='pdr-section';
      node.innerHTML=heading(id)+body;
      const h=node.querySelector('h2');
      h.id=card.id+'-'+id;
      node.setAttribute('aria-labelledby',h.id);
      const action=node.querySelector('[data-compose]');
      if (active) action.setAttribute('aria-describedby',h.id);
      else action.remove();
      return node;
    };
    const rows=visibleRows(state);
    const content=kind==='onsite' ? siteList(state) : jobList(state);
    const panel=card.querySelector('.pdr-content');
    panel.replaceChildren(section(kind,content,rows.some(r=>r.listed===undefined)));
    if(kind==='onsite') {
      panel.append(section('payment',paymentList(state),methods.some(name=>paymentStatus(state,name)==='unknown')));
    }
  }

  let exampleNumber=0;
  function mountCase(host,kind,fixture) {
    const state=createState(kind);
    state.fixture=fixture;
    state.guest=fixture.guest;
    state.failOnce=fixture.failOnce;
    for (const row of state.rows) {
      row.listed=fixture.merchant?.[row.key];
      if (row.key==='bays') row.counts=fixture.bayCounts || [];
      [row.yes,row.no]=fixture.votes?.[row.key] || [0,0];
    }
    host.innerHTML=`<div class="pdr-pair"><div class="pdr-card" data-report="${kind}" id="report-case-${++exampleNumber}">
      <div class="pdr-content"></div><dialog class="pdr-dialog" aria-labelledby="pdr-title-${kind}"></dialog>
      </div></div>`;
    const card=host.firstElementChild.firstElementChild;
    drawCase(card,state);
    wire(card,state);
  }


  function wire(card, liveState=createState(card.dataset.report)) {
    if (editors.has(card)) return;
    let state = liveState;
    const panel = card.querySelector('.pdr-content');
    const dialog = card.querySelector('dialog');
    const find = s => dialog.querySelector(s);
    const tabs = () => [...dialog.querySelectorAll('[data-tab]')];
    let trigger, timer;
    const clearDraft = () => {
      state.selected.clear();
      for (const row of state.rows) {
        row.choice = row.vote;
        row.count = row.sentCount;
      }
    };
    function updateSubmit() {
      find('.extra-submit-error')?.remove();
      const invalid = find('#pdr-bays:enabled:invalid');
      const counts = { onsite:visibleRows(state).filter(changed).length, payment:state.selected.size };
      const size = counts.onsite + counts.payment;
      for (const tab of tabs()) {
        const badge = tab.querySelector('span');
        const count = counts[tab.dataset.tab];
        badge.hidden = !count;
        badge.textContent = count;
      }
      find('.pdr-progress').textContent = size + ' selected';
      find('[data-reset]').hidden = !size;
      find('.pdr-submit').disabled = !size || !!invalid;
      if (state.fixture && state.kind==='job') {
        find('.pdr-submit').hidden = !size && visibleRows(state).every(fact);
      }
    }
    function showTab(id) {
      for (const tab of tabs()) {
        const active = tab.dataset.tab === id;
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute('aria-selected', String(active));
        find('#'+tab.getAttribute('aria-controls')).hidden = !active;
      }
    }
    function syncRow(row, item) {
      const correcting = item.querySelector('[data-edit]')?.getAttribute('aria-expanded') === 'true';
      const sent = item.querySelector('.pdr-sent');
      if (sent) sent.hidden = !!changed(row);
      for (const btn of item.querySelectorAll('[data-vote]')) {
        btn.setAttribute('aria-pressed', String(row.choice === btn.dataset.vote));
      }
      if (row.key !== 'bays') return;
      const field = find('#pdr-bays');
      field.disabled = row.choice !== 'yes' || (!!fact(row) && !correcting);
      field.parentElement.hidden = field.disabled;
      field.setAttribute('aria-invalid',String(!field.validity.valid));
      find('#pdr-error').hidden = field.validity.valid;
    }
    function fill(start) {
      clearDraft();
      dialog.innerHTML = editor(state);
      const heading=state.fixture ? null : document.querySelector('#tp-main .services-heading h1');
      find('.pdr-location').textContent = heading?.textContent || 'MHC Kenworth – Ft. Worth';
      window.ParkingSite.button(find('.pdr-submit'));
      window.ParkingSite.button(find('.pdr-cancel'),'secondary');
      showTab(start);
      for (const row of visibleRows(state)) if(row.listed===undefined) syncRow(row,find(`[data-field="${row.key}"]`));
      updateSubmit();
    }
    function open(entry, draft = liveState) {
      if (!entry || dialog.open) return;
      state = draft;
      trigger = entry;
      if (state === liveState) {
        clearTimeout(timer);
        panel.querySelectorAll('.pdr-receipt').forEach(receipt=>receipt.replaceChildren());
      }
      fill(trigger.dataset.compose);
      dialog.showModal();
      (find('[aria-selected="true"]') || find('.pdr-close')).focus({preventScroll:true});
      return dialog;
    }
    // Use the same editor with a disposable draft. A reset only closes a preview.
    editors.set(card, (entry, seed) => {
      if (dialog.open && state !== liveState) dialog.close();
      if (!seed) return;
      const draft = createState(card.dataset.report);
      seed(draft);
      return open(entry, draft);
    });
    panel.addEventListener('click', event => open(event.target.closest('[data-compose]')));
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      state = liveState;
      dialog.replaceChildren();
      trigger.focus({preventScroll:true});
    });
    dialog.addEventListener('keydown', event => {
      const current = event.target.closest('[data-tab]');
      if (!current || !['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const list = tabs();
      const next = event.key==='Home' ? list[0] : event.key==='End' ? list[1] : list.find(tab=>tab!==current);
      next.click();
      if (!next.tabIndex) next.focus();
    });
    dialog.addEventListener('input', event => {
      const field = event.target;
      if (field.id === 'pdr-bays') {
        const row = state.rows.find(r=>r.key==='bays');
        row.count=field.value;
        syncRow(row,field.closest('[data-field]'));
      } else if (field.dataset.method) {
        if (field.checked) state.selected.add(field.dataset.method);
        else state.selected.delete(field.dataset.method);
      }
      updateSubmit();
    });
    // These two right-click variants simulate a guest and one failed request.
    // Keep both entirely local, including the sign-in confirmation.
    if (liveState.guest) dialog.addEventListener('click',event=>{
      const target=event.target.closest('[data-vote], [data-method]');
      if (!target || !state.guest) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const wall=document.createElement('dialog');
      wall.className='qa-login';
      wall.setAttribute('aria-label','Sign in to report');
      wall.innerHTML='<form method="dialog"><h2>Sign in to report</h2><p>Sign in to share what you saw. Your selections will be kept.</p><div><button value="cancel">Cancel</button><button value="continue">Continue</button></div></form>';
      window.ParkingSite.button(wall.querySelector('[value=cancel]'),'secondary');
      window.ParkingSite.button(wall.querySelector('[value=continue]'));
      document.body.append(wall);
      wall.onclose=()=>{
        wall.remove();
        if (wall.returnValue==='continue' && dialog.open) {
          state.guest=false;
          target.click();
        }
      };
      wall.showModal();
    },true);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();
        if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
        return;
      }
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      if (button.matches('[data-dismiss]')) return dialog.close();
      const {tab, vote, edit} = button.dataset;
      if (tab) {
        const invalid = find('#pdr-bays:enabled:invalid');
        if (invalid) return invalid.focus();
        return showTab(tab);
      }
      if (button.matches('[data-reset]')) {
        const section = find('[aria-selected="true"]')?.dataset.tab || state.kind;
        fill(section);
        (find('[aria-selected="true"]') || find('.pdr-close')).focus({preventScroll:true});
        return;
      }
      if (button.matches('.pdr-submit')) {
        if (state !== liveState) return dialog.close();
        if (state.failOnce) {
          state.failOnce=false;
          button.insertAdjacentHTML('beforebegin','<span role="alert" class="extra-submit-error">Report not sent. Try again.</span>');
          return;
        }
        commit(state);
        dialog.close();
        if (state.fixture) {
          const entry=trigger.dataset.compose;
          drawCase(card,state);
          trigger=panel.querySelector('[data-compose="'+entry+'"]');
        } else if (state.kind==='onsite') {
          panel.querySelector('.pdr-site-list').outerHTML=siteList(state);
        } else panel.querySelector('.pdr-job-list').outerHTML=jobList(state);
        const status = trigger.querySelector('.pdr-receipt');
        status.innerHTML=check+'Report sent.';
        timer = setTimeout(()=>status.replaceChildren(),3000);
        return;
      }
      const item = button.closest('[data-field]');
      if (!item) return;
      const row = state.rows.find(r=>r.key===item.dataset.field);
      if (edit) {
        const open = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded',String(open));
        button.textContent = open ? 'Cancel change' : 'I Saw Something Else';
        item.querySelector('.pdr-question').textContent = open || fact(row)==='yes' ? row.label : row.negative;
        item.querySelector('.pdr-answers').hidden = !open;
        if (!open) {
          row.choice=row.vote;
          row.count=row.sentCount;
          if (row.key==='bays') find('#pdr-bays').value=row.count;
        }
      }
      if (vote) row.choice = row.choice===vote ? row.vote : vote;
      syncRow(row,item);
      updateSubmit();
      if (edit || (row.key==='bays' && row.choice==='yes')) item.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }

  window.PoiDemoReports = {
    mountCase,
    preview(entry, seed) {
      return editors.get(entry.closest('.pdr-card'))?.(entry, seed);
    },
    render() {
      return '<div class="pdr-pair">' + Object.keys(titles).map(kind =>
        `<div class="pdr-card" data-report="${kind}">
          <div class="pdr-content">${summary(createState(kind))}</div>
          <dialog class="pdr-dialog" aria-labelledby="pdr-title-${kind}"></dialog>
        </div>`).join('') + '</div>';
    },
    bind(root = document) {
      root.querySelectorAll('.pdr-card[data-report]').forEach(card=>wire(card));
    }
  };
})();
