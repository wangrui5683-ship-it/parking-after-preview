// Local-only account fixtures. This preview does not call account, payment or email APIs.
(() => {
 const $=(s,scope=document)=>scope.querySelector(s), $$=(s,scope=document)=>[...scope.querySelectorAll(s)];
 const page=document.body.dataset.page, params=new URLSearchParams(location.search);
 if(params.has('artboard'))document.documentElement.dataset.artboard='';
 const icon=(name)=>({check:'<path d="m5 12 4 4L20 5"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>'}[name]||'');
 const btn=(text,action,primary=false)=>`<button type="button" data-action="${action}" class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-${primary?'primary':'secondary'} tp-site-button_surface-light"><span>${text}</span></button>`;
 const field=(label,name,value='',type='text',extra='')=>`<label class="tp-site-field"><span class="tp-site-field__label">${label}</span><input class="tp-site-input" name="${name}" type="${type}" value="${value}" ${extra}></label>`;
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let toastTimer;
 let copyResetTimer;
 const copyGlyph=$('[data-action="copy-code"] svg')?.innerHTML;
 function toast(message){$('#oa-toast').textContent=message;$('#oa-toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#oa-toast').hidden=true,4000)}
 const dialog=$('#oa-dialog');
 function modal(title,body,actions=''){ $('#dialog-content').innerHTML=`<h2 id="dialog-title">${title}</h2>${body}${actions?`<div class="oa-dialog-actions">${actions}</div>`:''}`;dialog.showModal() }
 function close(){dialog.close()}
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close()}});
 // Native site chrome remains the same component used by the parking pages.
 function closeMenus(){ $$('.js-tp-site-menu').forEach(menu=>{menu.classList.remove('is-open');$('.js-tp-site-menu-trigger',menu)?.setAttribute('aria-expanded','false');$('.js-tp-site-menu-panel',menu)?.setAttribute('aria-hidden','true')}) }
 $$('.js-tp-site-menu-trigger').forEach(trigger=>trigger.addEventListener('click',()=>{const menu=trigger.closest('.js-tp-site-menu'),open=!menu.classList.contains('is-open');closeMenus();menu.classList.toggle('is-open',open);trigger.setAttribute('aria-expanded',String(open));$('.js-tp-site-menu-panel',menu)?.setAttribute('aria-hidden',String(!open))}));
 document.addEventListener('click',event=>{if(!event.target.closest('.js-tp-site-menu'))closeMenus()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenus();$('.tp-site-account-menu--bar')?.removeAttribute('open')}});
 const mobileToggle=$('.js-tp-site-nav-toggle');
 mobileToggle?.addEventListener('click',()=>{const open=mobileToggle.getAttribute('aria-expanded')!=='true';mobileToggle.setAttribute('aria-expanded',String(open));$('#tp-site-navigation').classList.toggle('oa-mobile-nav',open)});
 $$('.tp-site-account-menu__item[tabindex]').forEach(a=>a.removeAttribute('tabindex'));
 // Dates and times in these local examples use the parking location's wall clock.
 const orders = [
  { key:'book', id:'tp202611180253239041', location:'Aligned Pathways Parking', area:'Los Angeles, CA', state:'Booked',
    start:'2026-11-20', end:'2026-11-21', time:'3:30 PM', spaces:1, total:'$21.65' },
  { key:'checked-in', id:'tp202611180908247510', location:'Aligned Pathways Parking', area:'Los Angeles, CA', state:'Checked-in',
    start:'2026-11-19', end:'2026-11-20', time:'8:00 AM', spaces:1, total:'$21.65' },
  { key:'completed', id:'tp202610031420087120', location:'Love’s Travel Stop #512', area:'Memphis, TN', state:'Completed',
    start:'2026-10-03', end:'2026-10-04', time:'3:30 PM', spaces:1, total:'$25.00', app:true },
  { key:'refunded', id:'tp202610100940093311', location:'Premium Parking NW Arkansas', area:'Springdale, AR', state:'Refunded',
    start:'2026-10-12', end:'2026-10-13', time:'3:30 PM', spaces:1, total:'$16.20', refunded:'$16.20' },
  { key:'canceled', id:'tp202610081012092564', location:'Aligned Pathways Parking', area:'Los Angeles, CA', state:'Canceled',
    start:'2026-10-09', end:'2026-10-10', time:'8:00 AM', spaces:1, total:'$21.65' },
  { key:'fail', id:'tp202609180830118774', location:'Truck Parking at Pac Anchor', area:'Long Beach, CA', state:'Expired',
    start:'2026-10-18', end:'2026-11-18', time:'8:00 AM', spaces:2, total:'$390.00', monthlySince:'2026-09-18' },
  { key:'monthly', id:'tp202611010830118801', location:'Aligned Pathways Parking', area:'Los Angeles, CA', state:'Booked',
    start:'2026-11-01', end:'2026-11-30', time:'8:00 AM', spaces:2, total:'$390.00/mo', monthlySince:'2026-11-01' },
  { key:'monthly-upcoming', id:'tp202611170830118802', location:'Aligned Pathways Parking', area:'Los Angeles, CA', state:'Booked',
    start:'2026-12-16', end:'2026-12-31', time:'8:00 AM', spaces:2, total:'$201.29', monthlySince:'2026-12-16' }
 ];
 const shortDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'});
 const longDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
 function listDates(order) {
  if (order.monthlySince) return 'Since ' + longDate.format(new Date(order.monthlySince)) + ' · Monthly';
  const start = new Date(order.start), end = new Date(order.end);
  const first = start.getUTCFullYear() === end.getUTCFullYear() ? shortDate : longDate;
  return first.format(start) + ' – ' + longDate.format(end);
 }
 function orderRow(order) {
  const url = 'order-detail.html?order=' + order.key;
  const viewLink = context => `<a class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-secondary tp-site-button_surface-light ${context}" href="${url}" aria-label="View order ${order.id}"><span>View</span></a>`;
  return `<tr>
   <td class="oa-order-id">
    <a class="oa-order-number" href="${url}">${order.id}</a>
    ${order.app ? '<small class="oa-app-source">Booked in app</small>' : ''}
   </td>
   <td data-label="LOCATION"><a class="oa-location" href="${url}" title="${esc(order.location)}">${order.location}</a><small>${order.area}</small></td>
   <td data-label="DATES"><span class="oa-date-range">${listDates(order)}</span></td>
   <td class="oa-amount" data-label="TOTAL"><span>${order.total}${order.monthlySince ? ' <span class="oa-tax-note">+ tax</span>' : ''}</span>${order.refunded ? `<small>Refunded ${order.refunded}</small>` : ''}</td>
   <td data-label="STATUS">${status(order.state,order.state.toLowerCase())}</td>
   <td class="oa-order-actions">${viewLink('tp-site-button_context-data-action')}${viewLink('oa-card-view')}</td>
  </tr>`;
 }
 if (page === 'orders') {
  const rows = params.get('state') === 'empty' ? [] : orders;
  const pageSize = params.has('samplePages') ? 3 : 20;
  const numbers = $('#orders-page-numbers');
  const pager = $('.oa-orders-pager');
  let currentPage = 1;
  function renderPage() {
   const pages = Math.ceil(rows.length / pageSize);
   const start = (currentPage - 1) * pageSize;
   const end = Math.min(start + pageSize, rows.length);
   $('.oa-orders-table tbody').innerHTML = rows.slice(start, end).map(orderRow).join('');
   $('#orders-count').textContent = rows.length ? `${start + 1}–${end} of ${rows.length} orders` : '0 orders';
   if (numbers.childElementCount !== pages) {
    numbers.innerHTML = Array.from({length:pages}, (_, i) =>
     `<button type="button" class="tp-site-pagination__page" data-page-number="${i+1}" aria-label="Page ${i+1}">${i+1}</button>`
    ).join('');
   }
   for (const button of numbers.children) {
    const selected = Number(button.dataset.pageNumber) === currentPage;
    button.classList.toggle('is-current', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
   }
   pager.querySelector('[data-step="-1"]').disabled = currentPage === 1;
   pager.querySelector('[data-step="1"]').disabled = currentPage >= pages;
  }
  $('.oa-table-wrap').hidden = !rows.length;
  $('.oa-list-foot').hidden = !rows.length;
  $('#orders-unbooked').hidden = Boolean(rows.length);
  pager.addEventListener('click', event => {
   const button = event.target.closest('button');
   if (!button || button.disabled) return;
   currentPage = button.dataset.step ? currentPage + Number(button.dataset.step) : Number(button.dataset.pageNumber);
   renderPage();
  });
  renderPage();
 }
 const selectedOrder = orders.find(order => order.key === params.get('order')) || orders[0];
 const orderKind = selectedOrder.key;
 const monthly=Boolean(selectedOrder.monthlySince);
 const upcoming=orderKind==='monthly-upcoming';
 const monthlyPaid=upcoming?'$201.29':'$390.00';
 const nextPayment=upcoming?'Jan 1, 2027':orderKind==='fail'?'Dec 18, 2026':'Dec 1, 2026';
 function status(text,kind){return `<span class="oa-status oa-status--${kind}">${text}</span>`}
 function addPaymentFields(paidOn){
  const total=$('#payment-details .oa-payment-total');
  function row(label,value){
   const line=document.createElement('div');
   const term=document.createElement('dt');
   const amount=document.createElement('dd');
   term.textContent=label;
   amount.textContent=value;
   line.append(term,amount);
   return line;
  }
  total.before(row('Discount Applied','$0.00'),row('Coupons','$0.00'));
  if(paidOn)total.after(row('Paid on',paidOn));
 }
 function paintOrder(){
  if(page!=='order-detail')return;
  if(orderKind==='fail'){
   $('#payment-failed').hidden=false;$('#gate-card').hidden=true;$('#cancel-section').hidden=true;
   $('#booking-details .oa-facts').innerHTML='<div><dt>Start date</dt><dd>Sep 18, 2026</dd></div><div><dt>Booking type</dt><dd>Monthly subscription</dd></div><div><dt>Spaces reserved</dt><dd>2 spaces</dd></div><div><dt>Vehicle type</dt><dd>Truck + Trailer</dd></div>';
   $('#payment-details .oa-payment-lines').innerHTML='<div><dt>Monthly parking <small>2 spaces</small></dt><dd>$390.00</dd></div><div class="oa-payment-total"><dt>Amount due</dt><dd>$390.00</dd></div><div><dt>Card attempted</dt><dd>Visa ···· 5556</dd></div>';
   
  }else if(['refunded','completed'].includes(orderKind)){
   const refund=orderKind==='refunded';$('#gate-card').hidden=true;$('#cancel-section').hidden=true;
   $('#payment-details .oa-payment-lines').innerHTML=`<div><dt>Truck + Trailer parking <small>1 space × 1 day</small></dt><dd>${refund?'$15.00':'$23.00'}</dd></div><div><dt>Tax</dt><dd>${refund?'$1.20':'$2.00'}</dd></div><div class="oa-payment-total"><dt>Total paid</dt><dd>${refund?'$16.20':'$25.00'}</dd></div><div><dt>Payment method</dt><dd>Visa ···· 5556</dd></div>`;
   if(refund){$('#refund-summary').hidden=false;$('#original-amount').textContent=selectedOrder.total;$('#refund-amount').textContent=selectedOrder.refunded}
  }
  const heading=$('.oa-heading');
  const titleLine=heading.querySelector('.oa-title-line');
  heading.querySelector('h1').textContent=selectedOrder.location;
  heading.querySelector('p').textContent='Order '+selectedOrder.id;
  $('#order-status').innerHTML = status(selectedOrder.state, selectedOrder.state.toLowerCase());
  if (orderKind === 'checked-in' || orderKind === 'canceled') {
   $('#cancel-section').hidden = true;
   $('#gate-card').hidden = orderKind === 'canceled';
  }
  if(monthly && orderKind!=='fail'){
   $('#booking-details .oa-facts').innerHTML='<div><dt>Booking type</dt><dd>Monthly subscription</dd></div><div><dt>Spaces reserved</dt><dd>2 spaces</dd></div><div><dt>Vehicle type</dt><dd>Truck + Trailer</dd></div>';
   $('#payment-details .oa-payment-lines').innerHTML=`<div><dt>Monthly parking <small>2 spaces</small></dt><dd>${monthlyPaid}</dd></div><div><dt>Tax</dt><dd>$0.00</dd></div><div class="oa-payment-total"><dt>Total paid</dt><dd>${monthlyPaid}</dd></div><div><dt>Payment method</dt><dd>Visa ···· 5556</dd></div>`;
   $('#plan-status').textContent=upcoming?'Scheduled':'Active';
   $('#plan-due').textContent=nextPayment;
   if(upcoming)$('#gate-card').hidden=true;
  }
  const range = [selectedOrder.start, selectedOrder.end].map(iso =>
   longDate.format(new Date(iso)) + ' · ' + selectedOrder.time
  );
  if (monthly) {
   const period = document.createElement('div');
   period.innerHTML = `<dt>Billing period</dt><dd>${range.join(' – ')}</dd>`;
   $('#booking-details .oa-facts').prepend(period);
  } else {
   const zones = {completed:' CDT', refunded:' CDT', canceled:' PDT'};
   const zone = zones[orderKind] || ' PST';
   const facts = $$('#booking-details dd');
   facts[0].textContent = range[0] + zone;
   facts[1].textContent = range[1] + zone;
  }
  const paidDates={monthly:'Nov 1, 2026 · 8:30 AM PST','monthly-upcoming':'Nov 17, 2026 · 8:30 AM PST','canceled':'Oct 8, 2026 · 10:12 AM PDT','checked-in':'Nov 18, 2026 · 9:08 AM PST',book:'Nov 18, 2026 · 10:15 AM PST',refunded:'Oct 10, 2026 · 9:40 AM CDT',completed:'Oct 3, 2026 · 2:20 PM CDT'};
  const createdDates={monthly:paidDates.monthly,'monthly-upcoming':paidDates['monthly-upcoming'],book:'Nov 18, 2026 · 2:53 AM PST','checked-in':paidDates['checked-in'],completed:paidDates.completed,refunded:paidDates.refunded,canceled:paidDates.canceled,fail:'Sep 18, 2026 · 8:30 AM PDT'};
  
  const aligned=selectedOrder.location===orders[0].location;
  $('.oa-arrival-facts').hidden=!aligned;
  $('#plan-details').hidden=!monthly;
  if(orderKind==='canceled'){
   $('#gate-card').hidden=false;
   $('#gate-card .oa-access-heading h2').textContent='Reservation canceled';
   $('#gate-card .oa-access-body').innerHTML='<p class="oa-muted">Gate access has ended for this reservation.</p>';
  }
  const saveButton=$('[data-action="save-lot"]');
  function showSaved(saved){
   saveButton.setAttribute('aria-pressed',String(saved));
   saveButton.setAttribute('aria-label',saved?'Remove from saved places':'Save this lot');
  }
  const savedKey='parking-preview.saved-lot.'+selectedOrder.location;
  showSaved(localStorage.getItem(savedKey)==='yes');
  saveButton.addEventListener('click',()=>{
   const saved=saveButton.getAttribute('aria-pressed')!=='true';
   localStorage.setItem(savedKey,saved?'yes':'no');
   showSaved(saved);
  });
  const alternatePayment=monthly || ['refunded','completed'].includes(orderKind);
  if(alternatePayment)addPaymentFields(orderKind==='fail'?null:paidDates[orderKind]);
  const payment=$('#payment-details');
  if(alternatePayment)payment.querySelector('dt').firstChild.textContent='Subtotal';
  const checkIn=range[0]+({completed:' CDT',refunded:' CDT',canceled:' PDT',fail:' PDT'}[orderKind]||' PST');
  if(alternatePayment)payment.querySelector('dl').insertAdjacentHTML('afterbegin',
   '<div><dt>Order number</dt><dd>'+selectedOrder.id+'</dd></div>'+
   '<div><dt>Created on</dt><dd>'+createdDates[orderKind]+'</dd></div>'+
   '<div><dt>Date of check-in</dt><dd>'+checkIn+'</dd></div>');
  if(!alternatePayment){
   const values=payment.querySelectorAll('dd');
   values[0].textContent=selectedOrder.id;
   values[1].textContent=createdDates[orderKind];
   values[2].textContent=checkIn;
   payment.querySelector('.oa-payment-total + div dd').textContent=paidDates[orderKind];
  }
  if(orderKind!=='fail')payment.querySelector('.oa-payment-total dt').textContent='Total amount';


  const driverSection=$('#driver-details');
  if(selectedOrder.spaces===2){
   driverSection.querySelector('h2').textContent='Driver & vehicles';
   const truck=driverSection.querySelector('.oa-truck-card').cloneNode(true);
   truck.querySelector('strong').textContent='7KJD881';
   const description=truck.querySelectorAll('small');
   description[0].textContent='Truck + Trailer · USDOT # 3104527 · Reefer';
   description[1].textContent='Trailer Plate # 5RT2210';
   driverSection.append(truck);
  }
  const lot=$('.oa-location-card');
  if(!aligned){
   lot.querySelector('summary strong').textContent=selectedOrder.location;
   lot.querySelector('summary strong').title=selectedOrder.location;
   lot.querySelector('summary small').textContent=selectedOrder.area;
   lot.querySelector('.oa-location-actions a:first-child').href='https://truckerpath.com/truck-route-planner/result?d='+encodeURIComponent(selectedOrder.location+', '+selectedOrder.area);
   lot.querySelector('[href^="tel:"]').hidden=true;
   const address=lot.querySelector('dl');
   address.hidden=false;
   address.innerHTML='<div><dt>Location</dt><dd></dd></div>';
   address.querySelector('dd').textContent=selectedOrder.area;
  }
  const gateCard=$('#gate-card');
  const gateAside=gateCard.parentElement;
  const mobileLayout=window.matchMedia('(max-width: 809px)');
  const orderNumber=heading.querySelector('p');
  const badge=$('#order-status');
  function layoutOrderSummary(){
   if(mobileLayout.matches){
    orderNumber.prepend(badge);
    heading.after(gateCard,lot);
   }else{
    titleLine.append(badge);
    gateAside.prepend(gateCard,lot);
   }
  }
  layoutOrderSummary();
  mobileLayout.addEventListener('change',layoutOrderSummary);
  const cancelButton=$('[data-action="cancel-order"]');
  const sharedDialog=$('#booking-receipt').content.querySelector('.receipt-cancel').cloneNode(true);
  $('#booking').append(sharedDialog);
  if(monthly)$('#cancel-section p').textContent=upcoming?'Cancel before the start date for a full refund.':'Cancel renewal to keep access through the current billing period.';
  const refund=monthly?monthlyPaid:selectedOrder.total;
  const example=params.get('cancelExample');
  const fee=!monthly && example==='late'?5:!monthly && example==='past'?Number(refund.slice(1)):0;
  const refundTotal='$'+(Number(refund.slice(1))-fee).toFixed(2);
  let failOnce=example==='error';
  bindReceiptCancellation(cancelButton,sharedDialog,{
   monthly,subscriptionStarted:!upcoming,total:refund,cancelFee:fee?'−$'+fee.toFixed(2):'$0.00',refundTotal,
   refundKind:fee?(refundTotal==='$0.00'?'none':'partial'):'full',refundNote:fee?(refundTotal==='$0.00'?'Check-in time has passed. No refund available.':'Cancelled within 2 hrs. Late fee applies.'):'Full refund applies.',initialLabel:'Initial Prorated Payment',
   initialPeriod:'Paid on 17 Nov for period 16 Dec - 31 Dec.',
   subscriptionRefundNote:'Your initial payment will be fully refunded. No monthly charge will be billed on January 1.'
  },()=>{
   if(failOnce){failOnce=false;throw new Error('Preview cancellation failure')}
   $('#cancel-section').hidden=true;
   if(monthly){
    $('#plan-status').textContent=upcoming?'Canceled':'Renewal canceled';
    $('#plan-due').textContent='No further payments';
    if(!upcoming)return;
   }
   $('#order-status').innerHTML=status('Canceled','canceled');
   $('#gate-card').hidden=true;
   $('#refund-summary').hidden=false;
   $('#original-amount').textContent=refund;
   $('#refund-amount').textContent=refundTotal;
   $('#original-amount').parentElement.nextElementSibling.querySelector('dd').textContent='$'+fee.toFixed(2);
  });


 }
 paintOrder();
 let cards=[{id:1,brand:'Visa',last4:'5556',expiry:'09/27',default:true},{id:2,brand:'Mastercard',last4:'4410',expiry:'01/27',default:false}];
 if(page==='account-cards' && params.get('state')==='no-cards')cards=[];
 function renderCards(){if(!$('#payment-cards'))return;
  $('#payment-cards').dataset.ready='';
  if(params.get('state')==='current' || params.get('state')==='no-cards')$('#payment .oa-alert').hidden=true;
  $('#payment .oa-card-note').hidden=cards.length===0;
  if(!cards.length){$('#payment-cards').innerHTML='<p class="oa-muted">No saved cards.</p>';return}
  $('#payment-cards').innerHTML=cards.map(card=>`<div class="oa-payment-card"><span class="oa-card-brand ${card.brand==='Mastercard'?'oa-card-brand--mastercard':''}" aria-label="${card.brand}">${card.brand==='Visa'?'VISA':''}</span><div class="oa-card-copy"><strong>${card.brand} ···· ${card.last4}</strong><small>Expires ${card.expiry} · Alex Miller</small></div><div class="oa-card-actions">${card.default?status('Default','completed'):`<button class="oa-text-link" data-action="default-card" data-card="${card.id}">Set as default</button>`}<button class="oa-text-link ${card.default?'':'oa-danger-link'}" data-action="remove-card" data-card="${card.id}" ${card.default?'disabled title="Set another card as default before removing this card."':''}>Remove</button></div></div>`).join('')}
 if(page==='account-cards' && !$('#payment-cards')){
  const accountMount=new MutationObserver(()=>{
   if($('#payment-cards')){accountMount.disconnect();renderCards()}
  });
  accountMount.observe($('#account-root'),{subtree:true,childList:true});
 }else renderCards();
 function openAccountCardForm(){
  const host=$('#booking .booking-payment');
  const draft={cards:[],selectedCard:0};
  BookingUI.paymentStep(host,draft,{},()=>{
   const added=draft.cards[0];
   if(!added)return;
   cards.push({...added,id:Date.now(),default:cards.length===0});
   renderCards();
   $('[data-action="add-card"]').focus({preventScroll:true});
   toast('Card added');
  },()=>{});
  host.querySelector('.add-card').click();
 }
 function download(filename,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 document.addEventListener('click',async event=>{
  const target=event.target.closest('[data-action],[data-tp-account-logout]');if(!target)return;const action=target.dataset.action||(target.hasAttribute('data-tp-account-logout')?'logout':'');
  if(action==='add-card')openAccountCardForm();
  if(action==='close-dialog'){close();return}
  if(action==='copy-code'){
   const code=$('#gate-code').textContent;
   try{
    await navigator.clipboard.writeText(code);
    const glyph=target.querySelector('svg');
    glyph.innerHTML=icon('check');
    target.classList.add('is-copied');
    target.setAttribute('aria-label','Gate code copied');
    clearTimeout(copyResetTimer);
    copyResetTimer=setTimeout(()=>{
     glyph.innerHTML=copyGlyph;
     target.classList.remove('is-copied');
     target.setAttribute('aria-label','Copy gate code');
    },3000);
    toast('Gate code copied');
   }catch{toast('Your gate code is '+code)}
  }
  if(action==='receipt'){
   const summary=esc('Order '+selectedOrder.id+' · '+selectedOrder.location),payment=esc($('#payment-details').innerText),booking=esc($('#booking-details').innerText);
   download('trucker-path-receipt.html',`<!doctype html><html><meta charset="utf-8"><title>${summary} · Receipt</title><body style="font:16px/1.7 sans-serif;max-width:700px;margin:60px auto;padding:24px"><img src="${new URL('assets/web/svg/logo-truckerpath.svg',location.href).href}" alt="Trucker Path" width="180"><h1>${summary}</h1><pre style="font:inherit;white-space:pre-wrap">${booking}\n\n${payment}</pre><p>Local preview · Sample receipt</p></body></html>`,'text/html')
  }
  if(action==='retry-payment')modal('Retry monthly payment','<p>Pay the existing $390.00 balance for Truck Parking at Pac Anchor. The selected card will also be used for future renewals.</p><label class="tp-site-field"><span class="tp-site-field__label">Payment method</span><select class="tp-site-select"><option>Visa ···· 5556</option><option>Mastercard ···· 4410</option></select></label>',btn('Not now','close-dialog')+btn('Retry $390.00 payment','confirm-retry',true));
  if(action==='confirm-retry'){const card=$('#dialog-content select').value;close();$('#order-status').innerHTML=status('Booked','booked');$('#payment-failed').hidden=true;$('#payment-details .oa-payment-total dt').textContent='Total paid';
   const lines=$('#payment-details .oa-payment-lines');
   lines.lastElementChild.querySelector('dt').textContent='Payment method';
   lines.lastElementChild.querySelector('dd').textContent=card;
   const paid=document.createElement('div');
   paid.innerHTML='<dt>Paid on</dt><dd></dd>';
   paid.lastElementChild.textContent=new Intl.DateTimeFormat('en-US',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'}).format(new Date());
   lines.lastElementChild.before(paid);
   $('#cancel-section').hidden=false;
   $('#plan-status').textContent='Active';
   $('#plan-due').textContent='Dec 18, 2026';
   toast('Payment successful. Your monthly parking is renewed.')}
  if(action==='edit-profile')modal('Edit profile',`<form id="profile-form">${field('First name','firstName','Alex','text','required maxlength="40" autocomplete="given-name"')}${field('Last name','lastName','Miller','text','required maxlength="40" autocomplete="family-name"')}<div class="oa-dialog-actions">${btn('Cancel','close-dialog')}<button type="submit" class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light">Save changes</button></div></form>`);
  if(action==='password-reset')modal('Reset your password','<p>We’ll send a password reset link to alex.driver@example.com.</p>',btn('Cancel','close-dialog')+btn('Send reset link','send-reset',true));
  if(action==='send-reset'){close();toast('Preview: password reset email prepared for alex.driver@example.com.')}
  if(action==='default-card'){cards.forEach(card=>card.default=card.id===Number(target.dataset.card));renderCards();toast('Default card updated')}
  if(action==='remove-card'){const card=cards.find(card=>card.id===Number(target.dataset.card));if(!card||card.default)return;modal('Remove this card?',`<p>${card.brand} ···· ${card.last4} will no longer be available for new bookings. If a monthly subscription renews on this card, its next renewal may fail.</p>`,btn('Keep card','close-dialog')+`<button class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light" data-action="confirm-remove" data-card="${card.id}">Remove card</button>`)}
  if(action==='confirm-remove'){cards=cards.filter(card=>card.id!==Number(target.dataset.card));renderCards();close();toast('Card removed')}
  if(action==='logout')modal('Log out?','<p>This is a local preview of your account. Your Trucker Path session stays unchanged.</p>',btn('Keep browsing','close-dialog')+btn('Preview log out','confirm-logout',true));
  if(action==='confirm-logout'){close();$('.oa-main').innerHTML=`<div class="oa-content oa-empty"><h1>You’re logged out</h1><p>Your orders and account information are waiting for you.</p><button class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light" onclick="location.reload()">Sign back in</button></div>`}
 });
 document.addEventListener('submit',event=>{
  if(event.target.id==='profile-form'){event.preventDefault();const data=new FormData(event.target),name=`${data.get('firstName').trim()} ${data.get('lastName').trim()}`;$('#profile-name').textContent=name;$('.oa-identity strong').textContent=name;$$('[data-tp-account-name]').forEach(el=>el.textContent=name);$$('[data-tp-account-first-name]').forEach(el=>el.textContent=data.get('firstName').trim());close();toast('Profile updated')}
 });
})();
