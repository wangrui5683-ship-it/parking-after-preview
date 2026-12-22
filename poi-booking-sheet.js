import {bookingSteps} from './poi-booking-cases.js?v=flow-1';

// Booking uses document-level control IDs and portals. Give each example its own
// document, with just the reservation rail, not a complete POI page or map.
function reservationTemplate() {
  const root = document.documentElement.cloneNode(false);
  root.dataset.specimen = 'booking';
  root.dataset.bookingFlow = '';
  const head = document.createElement('head');
  for (const link of document.querySelectorAll('link[rel="stylesheet"]:not([data-light-layout])')) {
    if (!/leaflet|map-controls|poi-state-preview|qa\.css/.test(link.href)) head.append(link.cloneNode());
  }
  const body = document.createElement('body');
  body.classList.add('tp-site-chrome');
  body.dataset.artboard = '';
  const card = document.querySelector('#poi-reservation').cloneNode(true);
  card.querySelector('#poi-booking-host').replaceChildren();
  card.querySelector('.tp-services-lot__ribbon-label').textContent = 'Reservable • Paid Lot';
  let child = card;
  for (let p = document.querySelector('#poi-reservation').parentElement; p !== document.body; p = p.parentElement) {
    const shell = p.cloneNode(false);
    shell.classList.add(p.matches('.services-booking') ? 'specimen-target' : 'specimen-path');
    shell.append(child);
    child = shell;
  }
  body.append(child);
  for (const script of document.querySelectorAll('script[src^="demo-booking-controls.js"],script[src^="booking-receipts.js"],script[src^="demo-booking.js"]')) {
    body.append(script.cloneNode());
  }
  root.append(head,body);
  return '<!doctype html>'+root.outerHTML;
}

function bookingData() {
  const base = window.parkingPoiLots[0];
  const timeZone = base.moduleData.timezone;
  const now = new Intl.DateTimeFormat('sv-SE',{timeZone,dateStyle:'short',timeStyle:'short',hourCycle:'h23'}).format(new Date()).replace(' ','T');
  const day = new Date(now.slice(0,10)+'T12:00:00');
  day.setDate(day.getDate()+1);
  const date = [day.getFullYear(),day.getMonth()+1,day.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const week = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(name=>[name,'Open 24 hours']);
  const row = document.createElement('article');
  Object.assign(row.dataset,{name:base.n,servicesRow:'poi-0',left:base.left,parkingKind:'reservable'});
  row.innerHTML = `<span class="tp-services-row__open-state">Open</span>
    <span class="tp-services-row__open">Open 24 hours</span>
    <span class="tp-services-lot__avail-label">${base.left} spaces left today</span>`;
  for (const [key,label] of [['d','Daily'],['m','Monthly']]) {
    row.insertAdjacentHTML('beforeend',`<div class="review-rate-row"><span class="review-rate-label">${label} Rate</span>
      <span class="review-rate-amount">$${base.vt[0][key]}</span></div>`);
  }
  let saved=false;
  return {row,lot:base,city:base.moduleData.city,preserveVehicleLabels:true,showAppOffer:false,week,timeZone,
    dateRules:{timeZone,now,hours:week.map(()=>[[0,23]])},date,time:'10:30',
    vehicle:base.vt[0].k,cycle:'Daily',maxSpaces:1000,days:1,spaces:1,
    savedLots:{has:()=>saved,toggle:()=>{saved=!saved}}};
}

function renderCard(frame,index,reset,onStep) {
  const win=frame.contentWindow, doc=win.document;
  const one=s=>doc.querySelector(s);
  doc.body.inert=frame.inert;
  if (!frame.inert) doc.documentElement.dataset.bookingLive='';
  const options=bookingData();
  win.parkingBookingTimeZone=options.timeZone;
  // Each local demo starts with the same saved vehicle, payment method and lot.
  win.parkingBookingProfile={
    usdot:'4021987',
    savedVehicles:[{vehicleType:options.lot.vt[0].l,'Truck Plate #':'FL9D83K2','Trailer Plate #':'TR903',
      'Trailer Type':'Dry Van','Driver Phone':'(555) 010-0100','Driver Email':'alex.driver@example.com'}],
    savedCards:[{brand:'Visa',funding:'credit',last4:'4242',expiry:'12/30',isDefault:true},
      {brand:'Mastercard',funding:'debit',last4:'4444',expiry:'04/31'}],
    receiptByLot:{'poi-0':{gateCode:'3741',entrance:'Santa Fe Ave gate',tax:.56,phone:'(213) 555-0148'}}
  };
  win.mountParkingBooking({...options,close:reset},one('#poi-booking-host'));
  const booking=one('#booking');
  const next=one('#booking .next');
  const renewal=doc.createElement('small');
  renewal.className='reserve-renewal';
  one('[data-booking-summary]').after(renewal);
  one('[data-refresh]').setAttribute('aria-label','Refresh pricing and inventory');
  let current=-1;
  function update() {
    const step=booking.classList.contains('showing-receipt')?3:
      !one('.booking-payment').hidden?2:one('.booking-step-one').hidden?1:0;
    if (current!==step) {
      current=step;
      if (step===0) window.parkingInventoryNotes(doc);
      const lots=one('.chain-reservable-link');
      if (lots) lots.hidden=step!==0;
      if (step===2) one('#vehicle-step-title').textContent='Confirm Payment';
      one('#poi-reservation').dataset.stage=step?'vehicles':'reservation';
      onStep?.(step);
    }
    renewal.hidden=step!==0 || one('[data-monthly-start]').hidden || next.disabled;
    if (step!==0) return;
    const clock=one('[data-checkout-time]');
    const parsed=clock.textContent.match(/^(\d\d):(\d\d)$/);
    if (parsed) clock.textContent=(Number(parsed[1])%12||12)+':'+parsed[2]+(Number(parsed[1])>=12?' PM':' AM');
    if (!renewal.hidden) {
      const count=Number(one('[data-qty]').textContent);
      const type=one('.vehicle-types [aria-checked="true"]')?.value;
      const rate=options.lot.vt.find(v=>v.l===type)?.m ?? options.lot.vt[0].m;
      const date=new Date(one('#bk-start').value.slice(0,10)+'T12:00:00');
      date.setMonth(date.getMonth()+1,1);
      const text=`Then $${(rate*count).toFixed(2)}/month from ${date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}, renewing on the 1st.`;
      if (renewal.textContent!==text) renewal.textContent=text;
    }
  }
  const watch=new win.MutationObserver(update);
  watch.observe(booking,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','aria-checked','disabled']});
  update();
  if (!frame.inert) return;

  // Advance only isolated board examples. Play always begins at step one.
  function advance() {
    if (!frame.isConnected) return;
    if (!one('.vehicle-types [aria-checked="true"]')) return win.requestAnimationFrame(advance);
    for(let i=0;i<index;i++) next.click();
    update();
  }
  advance();
  new win.ResizeObserver(()=>{
    const height=Math.ceil(one('#tp-main').getBoundingClientRect().height);
    if (height && frame.height!==String(height)) frame.height=height;
  }).observe(one('#tp-main'));
}

export function mountBookingSheet() {
  document.title='预约流程';
  const template=reservationTemplate();
  document.documentElement.dataset.specimen='booking-grid';
  const sheet=document.createElement('div');
  sheet.className='poi-booking-comparison';
  document.querySelector('#tp-main').append(sheet);
  const board=document.body.hasAttribute('data-artboard');
  function mount(stage,title,index,onStep) {
    const frame=document.createElement('iframe');
    frame.title=title;
    frame.inert=board;
    frame.height=960;
    const reset=()=>mount(stage,title,index,onStep);
    frame.addEventListener('load',()=>{
      if (frame.isConnected) renderCard(frame,index,reset,onStep);
    },{once:true});
    frame.srcdoc=template;
    stage.replaceChildren(frame);
    return reset;
  }
  if (board) {
    bookingSteps.forEach(([title,note],index)=>{
      const part=document.createElement('section');
      part.className='poi-header-example';
      part.dataset.case='step-'+(index+1);
      const number='步骤 '+String(index+1).padStart(2,'0');
      part.innerHTML=`<div class="poi-header-caption" lang="zh-CN"><span>${number}</span><strong>${title}</strong><small>${note}</small></div><div class="reserve-stage"></div>`;
      sheet.append(part);
      mount(part.lastElementChild,number+' · '+title,index);
    });
    return;
  }
  sheet.classList.add('reserve-live');
  sheet.innerHTML=`<div class="reserve-progress" lang="zh-CN">
    <ol aria-label="预约步骤">${bookingSteps.map(([name],i)=>`<li><span>${i+1}</span>${name}</li>`).join('')}</ol>
    <div>模拟预约，不会实际扣款<button type="button">重新开始</button></div>
  </div><div class="reserve-stage"></div>`;
  const steps=sheet.querySelectorAll('li');
  sheet.querySelector('button').onclick=mount(sheet.lastElementChild,'预约流程预览',0,step=>{
    steps.forEach((li,i)=>{
      if (i===step) li.setAttribute('aria-current','step');
      else li.removeAttribute('aria-current');
      li.classList.toggle('complete',i<step);
    });
  });
}
