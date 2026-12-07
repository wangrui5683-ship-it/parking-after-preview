(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  if (params.has('artboard')) document.body.dataset.artboard = '';
  const form = $('#preview-settings');
  const lots = window.parkingPoiLots;
  const requested = Number(params.get('lot') || 0);
  let index = [0,1,2,3,4,5].includes(requested) ? requested : 0;
  form.elements.lot.value = String(index);
  let lot, map, marker, disposeBooking, signed = false, saved = false, pendingAction;
  let reviewsUnlocked=false, reviewLimit=3, reviewPageUnavailable=false;
  const questionDrafts=new Map(), answerDrafts=new Map(), localQuestions=new Map(), localAnswers=new Map();
  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    $('.poi-toast').textContent = message;
    $('.poi-toast').hidden = false;
    toastTimer = setTimeout(() => { $('.poi-toast').hidden = true; }, 4000);
  }
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = amount => amount.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const star = window.ParkingSite.icon('star');
  const route = () => 'https://truckerpath.com/truck-route-planner/result?' + new URLSearchParams({d:lot.addr,dlat:lot.lat,dlng:lot.lng});
  const setText = (selector,value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  const timeZone = () => lot.moduleData.timezone;
  function localNow() {
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timeZone(),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const part=key=>parts.find(p=>p.type===key).value;
    return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
  }
  const operatingHours=()=>form.elements.hours.value==='limited'?[[],[[6,21]],[[6,21]],[[6,21]],[[6,21]],[[6,21]],[[6,21]]]:lot.moduleData.operatingHours;
  const dateRules=()=>({timeZone:timeZone(),hours:operatingHours()??null,now:localNow()});
  function localToday() {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:timeZone(),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const part = key => parts.find(p => p.type === key).value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }
  function updateLocationURL() {
    const url = new URL(location.href);
    url.searchParams.set('lot',index);
    history.replaceState(null,'',url);
  }
  const {icon:siteIcon,button:siteButton} = window.ParkingSite;
  let photoURLs=[],photoIndex=0;
  function systemButtons(scope=document) {
    scope.querySelectorAll('.poi-button,.poi-secondary,.poi-outline,button.poi-link,.poi-dialog-close,#poi-refresh,[data-photo-prev],[data-photo-next]').forEach(button=>{
      const secondary=button.matches('.poi-secondary,.poi-outline,button.poi-link,.poi-dialog-close,#poi-refresh,[data-photo-prev],[data-photo-next]');
      siteButton(button,secondary?'secondary':'primary',button.matches('button.poi-link')?'tp-site-button_context-data-action':'');
    });
  }
  function showPhoto(i) {
    photoIndex=i;
    const entrance=photoURLs[i]===lot.entryPhoto;
    $('#poi-full-photo').src=photoURLs[i];$('#poi-full-photo').alt=lot.n+' · '+(entrance?'Entrance':'Photo '+(i+1));
    $('#poi-photo-heading').textContent=entrance?'Entrance photo':'Photos from the lot';
    $('#poi-photo-position').textContent=(i+1)+' / '+photoURLs.length;
    $('[data-photo-prev]').disabled=i===0;$('[data-photo-next]').disabled=i===photoURLs.length-1;
  }
  function paintGallery() {
    photoURLs=[...new Set([lot.entryPhoto,...(lot.galleryImageUrls || [])].filter(Boolean))];
    // Banner artwork is a paid-listing field, separate from entrance and gallery photos.
    const banner=$('#poi-listing-banner');
    banner.hidden=lot.listingTier!=='paid' || !lot.bannerImageUrl;
    banner.replaceChildren();
    if(!banner.hidden){const img=document.createElement('img');img.className='tp-services-provider__banner-img';img.src=lot.bannerImageUrl;img.alt=lot.n;banner.append(img);}
    $('#poi-photos').hidden=!photoURLs.length;
    $('#poi-gallery').innerHTML=photoURLs.length?'<ul class="tp-services-provider__photos poi-photo-strip">'+photoURLs.map((url,i)=>`<li class="tp-services-provider__photo"><button type="button" data-photo-index="${i}" aria-label="View ${url===lot.entryPhoto?'entrance photo':'photo '+(i+1)}"><img src="${escape(url)}" alt="${escape(lot.n)} · ${url===lot.entryPhoto?'Entrance':'Photo '+(i+1)}" loading="lazy" width="125" height="96"></button></li>`).join('')+'</ul>':'';
    document.querySelectorAll('[data-photo-index]').forEach(button=>{
      button.onclick=()=>{showPhoto(Number(button.dataset.photoIndex));$('#poi-photo-viewer').showModal()};
      button.querySelector('img').onerror=()=>{button.replaceWith(Object.assign(document.createElement('span'),{className:'poi-muted',textContent:'Photo unavailable'}))};
    });
    systemButtons($('#poi-gallery'));
  }
  $('[data-photo-prev]').innerHTML=siteIcon('chevron-left');
  $('[data-photo-next]').innerHTML=siteIcon('chevron-right');
  $('[data-photo-prev]').onclick=()=>showPhoto(Math.max(0,photoIndex-1));
  $('[data-photo-next]').onclick=()=>showPhoto(Math.min(photoURLs.length-1,photoIndex+1));
  function paintAmenities() {
    const preview = form.elements.amenities.value;
    const data = lot.moduleData.amenities || {status:'none'};
    const state = preview === 'lot' ? data.status : preview === 'example' ? 'ok' : preview;
    if (state === 'unavailable') {
      $('#poi-amenities').innerHTML = `<p class="poi-muted" role="status">${state === 'none' ? 'No amenities listed' : 'Unavailable right now'}</p>`;
      if (state === 'unavailable') {
        const retry = document.createElement('button');
        retry.type='button'; retry.className='poi-link'; retry.textContent='Try again';
        retry.onclick=()=>{form.elements.amenities.value='lot';paintAmenities()};
        $('#poi-amenities').append(retry);systemButtons($('#poi-amenities'));
      }
      return;
    }
    const items = window.ParkingAmenitySchema.map(def => {
      const item = state==='none'?null:data.items?.find(item => item.key === def.key);
      return {...def, available:preview==='example' ? true : item?.available ?? null,
        count:preview==='example' ? (def.kind==='count' ? def.key==='atm' ? 1 : 2 : null) : item?.count ?? null};
    });
    $('#poi-amenities').innerHTML = (state==='none'?'<p class="poi-muted" role="status">No amenities listed</p>':preview==='example'?'<p class="poi-muted">Full amenity example · illustrative states and counts</p>':'')+'<ul class="tp-services-provider__caps" id="poi-amenity-list">' + items.map((item,i) => {
      const available=item.available===true;
      const status=available?'Available':item.available===false?'Not available':'Not listed';
      return `<li class="tp-services-provider__cap ${available?'':'tp-services-provider__cap_off'}" data-amenity="${item.key}" data-available="${item.available??'unknown'}" title="${escape(item.label)} · ${status}"><span class="poi-amenity-glyph">${window.ParkingAmenityIcons[item.key]}${item.count!=null?`<span class="poi-amenity-count">×${item.count}</span>`:''}</span><span>${escape(item.label)}<span class="sr-only">${item.count!=null?', '+item.count:''}, ${status.toLowerCase()}</span></span></li>`;
    }).join('') + '</ul>';
  }
  function paintHeaderMeta(feedback) {
    const hours=hoursInfo(),count=feedback.count||0;
    const parts=[];
    if(count && feedback.score!=null)parts.push(`<a class="tp-data-rating" href="#poi-reviews" aria-label="${Number(feedback.score).toFixed(1)} out of 5 · ${count} driver reviews"><span class="tp-data-rating__mark">${siteIcon('rating-mark')}</span><span class="tp-data-rating__value">${Number(feedback.score).toFixed(1)}</span></a>`);
    if(hours.status!=='Hours unavailable')parts.push(`<span class="tp-services-row__open ${hours.status==='Open'?'tp-services-row__open_open':'tp-services-row__open_closed'}"><span class="tp-services-row__open-state">${hours.status}</span>${hours.today!=='Closed'?` <span class="tp-services-row__open-detail">${escape(hours.today.replace(/^Open /,''))}</span>`:''}</span>`);
    parts.push(`<span>${escape(lot.moduleData.city)}, ${escape(lot.moduleData.state)}</span>`);
    const highway=[lot.moduleData.highway,lot.moduleData.exit?'Exit '+lot.moduleData.exit:null].filter(Boolean).join(' · ');
    if(highway)parts.push(`<span>${escape(highway)}</span>`);
    const distance=lot.moduleData.source==='product-prototype-snapshot'?lot.m.match(/\b\d+(?:\.\d+)?\s*mi\b/)?.[0]:null;
    if(distance)parts.push(`<span>${escape(distance)}</span>`);
    (lot.facilities||[]).forEach(label=>parts.push(`<span>${escape(label)}</span>`));
    $('#poi-rating-summary').innerHTML=parts.join('<span class="tp-services-row__dot" aria-hidden="true">·</span>');
  }
  function paintReviews() {
    const state=form.elements.reviews.value;
    const feedback = state==='empty'?{}:lot.feedback || {};
    const count = feedback.count || 0;
    const hasRating = count > 0 && feedback.score != null;
    paintHeaderMeta(feedback);
    $('#poi-review-summary').innerHTML = hasRating ? `<div class="tp-services-provider__score"><span class="tp-services-provider__score-value">${Number(feedback.score).toFixed(1)}</span><span class="tp-services-provider__score-unit">out of 5 · ${count} driver ${count===1?'review':'reviews'}</span></div>` : '<p>No driver reviews yet.</p>';
    const distribution = feedback.distribution;
    $('#poi-review-distribution').innerHTML = distribution ? '<h3 class="tp-services-provider__sub">Overall rating</h3><ul class="tp-services-provider__bars" aria-label="Overall rating distribution">' + distribution.map(r=>`<li><span class="tp-services-provider__bar-star">${r.stars}</span><span class="tp-services-provider__bar-track"><span style="display:block;height:100%;border-radius:inherit;background:var(--tpl-warn);width:${100*r.count/Math.max(1,count)}%"></span></span><span>${r.count}</span></li>`).join('')+'</ul>' : '';
    const reviews = feedback.reviews || [];
    const reviewHTML=r=>`<article class="tp-services-provider__review"><div class="tp-services-provider__review-head"><strong class="tp-services-provider__review-name">${escape(r.name || 'Trucker Path driver')}</strong><span class="tp-data-rating tp-data-rating_compact">${escape(r.score)} ${star}</span><time class="tp-services-provider__review-when">${escape(r.date)}</time></div><p class="tp-services-provider__review-text">${escape(r.text)}</p></article>`;
    $('#poi-review-list').innerHTML=state==='unavailable'?'<p class="poi-muted" role="status">Reviews unavailable right now.</p><button class="poi-link" id="poi-reviews-retry" type="button">Try again</button>':reviews.slice(0,reviewsUnlocked?reviewLimit:3).map(reviewHTML).join('');
    if(state==='unavailable'){
      $('#poi-reviews-retry').onclick=()=>{form.elements.reviews.value='lot';paintReviews()};systemButtons($('#poi-review-list'));return;
    }
    if(count && !reviews.length)$('#poi-review-list').innerHTML='<p class="poi-muted">Review text is not included in this preview snapshot.</p>';
    if (count > 3) {
      if(!reviewsUnlocked){
        const locked=document.createElement('div');locked.className='poi-review-locked';
        // The prototype supplies three records. A neutral mask never invents a fourth review.
        locked.innerHTML=reviews[3]?`<div class="poi-review-mask" aria-hidden="true">${reviewHTML(reviews[3])}</div>`:'<div class="poi-review-mask" aria-hidden="true"><span></span><span></span><span></span></div>';
        locked.insertAdjacentHTML('beforeend',`<p class="poi-muted">${count-3} more driver reviews</p>`);$('#poi-review-list').append(locked);
      }
      const button=document.createElement('button');button.className='poi-outline';button.type='button';
      button.textContent=reviewsUnlocked?'Load more reviews':`See all ${count} reviews`;
      button.onclick=()=>gate('reviews',()=>{reviewPageUnavailable=reviewsUnlocked&&reviewLimit+3>reviews.length;reviewsUnlocked=true;reviewLimit+=3;paintReviews()});
      $('#poi-review-list').append(button);systemButtons($('#poi-review-list'));
      if(reviewPageUnavailable && reviewsUnlocked){const note=document.createElement('p');note.className='poi-muted';note.setAttribute('role','status');note.textContent='Additional review records are not included in this local preview.';$('#poi-review-list').append(note);}
    }
  }
  function paintNearby() {
    const nearby=index===0?window.ParkingPoiPrototype.nearby:window.ParkingPoiReservableNearby[index] || [];
    $('#poi-nearby').innerHTML=nearby.length?nearby.filter(other=>other.reservable).map(other=>{
      const body=`<span><strong>${escape(other.name)}</strong><small>${escape(other.meta)}${other.left!=null?' · '+other.left+' spaces left today':''}</small></span>`;
      return other.url?`<a class="poi-nearby-item" href="${escape(other.url)}" target="_blank" rel="noopener">${body}${siteIcon('chevron-right')}</a>`:`<article class="poi-nearby-item">${body}</article>`;
    }).join(''):'<p class="poi-muted">No other reservable lots nearby in this snapshot.</p>';
  }
  const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  function hoursInfo() {
    const data={...lot.moduleData,operatingHours:operatingHours(),alwaysOpen:form.elements.hours.value==='lot'&&lot.moduleData.alwaysOpen};
    const local=new Intl.DateTimeFormat('en-US',{timeZone:timeZone(),weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
    const part=key=>local.find(p=>p.type===key)?.value;
    const day=part('weekday'), hour=Number(part('hour'));
    // Parking API schedules use Sunday=0; the displayed week starts on Monday.
    const rangesFor=i=>data.alwaysOpen?[[0,23]]:data.operatingHours?.[(i+1)%7];
    const label=ranges=>!ranges?'Hours unavailable':!ranges.length?'Closed':ranges.some(r=>r[0]===0&&r[1]===23)?'Open 24 hours':ranges.map(([start,end])=>`${String(start).padStart(2,'0')}:00–${String(end).padStart(2,'0')}:59`).join(', ');
    const ranges=rangesFor(weekdays.indexOf(day));
    const open=ranges?.some(([start,end])=>hour>=start&&hour<=end);
    return {day,today:label(ranges),status:open===undefined?'Hours unavailable':open?'Open':'Closed',week:weekdays.map((d,i)=>[d,label(rangesFor(i))])};
  }
  function paintLotInfo() {
    const data=lot.moduleData;
    const website=$('#poi-website');
    website.replaceChildren();
    let url;
    try{url=data.website?new URL(data.website):null;if(url&&!['http:','https:'].includes(url.protocol))url=null;}catch{url=null;}
    if(url){const link=document.createElement('a');link.className='tp-site-link tpl-slot-weblink';link.href=url.href;link.target='_blank';link.rel='noopener';link.textContent=url.host+url.pathname;website.append(link);}
    else website.textContent='Not listed';
    const digits=String(data.phone || '').replace(/\D/g,'');
    const valid=digits.length>=10 && !/^0+$/.test(digits);
    $('[data-phone-row]').hidden=!valid;
    const phone=$('#poi-phone'),call=$('#poi-call');
    if(valid){
      const number=digits.length===11&&digits[0]==='1'?digits.slice(1):digits;
      const display=number.length===10?`(${number.slice(0,3)}) ${number.slice(3,6)}-${number.slice(6)}`:data.phone;
      phone.textContent=number.length===10?`(${number.slice(0,3)}) •••-••••`:display.slice(0,-4)+'••••';
      call.textContent='Call';call.href='tel:+'+(digits.length===10?'1':'')+digits;
      call.setAttribute('aria-label','Show phone number to call');
      let revealed=false;
      call.onclick=event=>{if(!revealed){event.preventDefault();revealed=true;phone.textContent=display;call.textContent='Call';call.setAttribute('aria-label','Call '+display);}};
    }
  }
  let answerTarget;
  function paintQuestions() {
    $('#poi-question-form').hidden=true;$('#poi-answer-form').hidden=true;
    const examples=form.elements.questions.value==='example'?window.ParkingPoiPrototype.questions:[];
    const questions=[...examples,...(localQuestions.get(index)||[])];
    $('#poi-questions').innerHTML=(!questions.length?'<p class="poi-muted">No questions yet. Ask about this lot before you go.</p>':'')+(index!==0&&examples.length?'<p class="poi-muted">Product prototype question examples</p>':'')+questions.map(q=>{
      const answers=localAnswers.get(index+':'+q.id)||[];
      const count=(q.answerCount||0)+answers.length;
      const metadata=q.answeredBy?`Answered by the ${q.answeredBy.toLowerCase()} · ${q.answeredAt}`:count?`${count} driver ${count===1?'answer':'answers'}`:'No answers yet';
      return `<article class="poi-question-item"><strong>${escape(q.text)}</strong>${q.postedBy?`<p class="poi-muted">${escape(q.postedBy)} · just now</p>`:''}<p class="poi-muted">${escape(metadata)}</p>${answers.map(a=>`<p>${escape(a.text)}</p><p class="poi-muted">Answered by ${escape(a.author)} · just now</p>`).join('')}${!q.answeredBy?`<button class="poi-link" type="button" data-answer-question="${q.id}">Add yours</button>`:''}</article>`;
    }).join('');
    systemButtons($('#poi-questions'));
    document.querySelectorAll('[data-answer-question]').forEach(button=>{
      button.onclick=()=>gate('answer',()=>{answerTarget=button.dataset.answerQuestion;$('#poi-answer').value=answerDrafts.get(index+':'+answerTarget)||'';$('#poi-answer-form').hidden=false;$('#poi-answer').focus()});
    });
  }
  function renderMap() {
    if (!window.L) { $('.poi-map-fallback').hidden=false; return; }
    if (!map) {
      map=L.map('poi-map',{scrollWheelZoom:false,zoomControl:false}).setView([lot.lat,lot.lng],14);
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
      tiles.on('tileerror',()=>{$('.poi-map-fallback').hidden=false});
      const syncZoom=mountParkingMapControls($('#poi-map'),{value:()=>map.getZoom(),min:()=>map.getMinZoom(),max:()=>map.getMaxZoom(),step:direction=>map.setZoom(map.getZoom()+direction)});
      L.DomEvent.disableClickPropagation($('#poi-map .parking-map-controls'));
      map.on('zoomend zoomlevelschange',syncZoom);
      new ResizeObserver(()=>map.invalidateSize()).observe($('#poi-map'));
    }
    map.setView([lot.lat,lot.lng],14);
    marker?.remove();
    marker=L.marker([lot.lat,lot.lng],{icon:L.icon({iconUrl:'assets/web/services/truck-landing/map/pin-reservable.svg',iconSize:[32,40],iconAnchor:[16,40]}),title:lot.n,alt:lot.n}).addTo(map);
  }
  function gate(reason,action) {
    if(signed){action();return;}
    pendingAction=action;
    const copy={
      reserve:['Log in or sign up to book','Your choices are kept while you sign in.'],
      save:['Save this stop','It’ll be in the Trucker Path app too — with you when you’re driving.'],
      reviews:[`See all ${lot.feedback?.count || 0} reviews`,'See what other drivers say about this stop.'],
      answer:['Post your answer','Your answer is kept — nothing is lost.'],
      question:['Ask your question','Drivers who have been here will see it and can answer.']
    }[reason];
    $('#poi-auth-heading').textContent=copy[0];$('#poi-auth-description').textContent=copy[1];
    $('.poi-auth-selection').hidden=reason!=='reserve';
    const selected=$('#booking .vehicle-types [aria-checked=true]');
    $('.poi-auth-selection').textContent=reason==='reserve'?`${lot.n} · ${selected?.value || ''} · ${$('#booking [data-booking-summary]')?.textContent || ''} · ${$('#booking [data-total]')?.textContent || ''}`:'';
    $('#poi-auth-footer').textContent=reason==='reserve'?'Free account. Already have one? These sign you in.':'Free. Already have an account? These sign you in.';
    $('#poi-auth').showModal();
  }
  function completePreviewSignIn() {
    signed=true;form.elements.signed.checked=true;
    const action=pendingAction;pendingAction=null;
    $('#poi-auth').close();
    paintReviews();action?.();
  }
  document.querySelectorAll('[data-preview-auth]').forEach(button=>button.onclick=completePreviewSignIn);
  $('#poi-auth').addEventListener('close',()=>{pendingAction=null});
  function syncBookingSummary() {
    const booking=$('#booking');if(!booking)return;
    const monthly=!!booking.querySelector('.rates [value="Monthly Rate"][aria-checked=true]');
    const selected=booking.querySelector('.vehicle-types [aria-checked=true]')?.value;
    const offer=lot.vt.find(v=>v.l===selected);
    const rate=offer?.[monthly?'m':'d'];
    $('#poi-mobile-price').textContent=rate!=null?`${money(rate)} /${monthly?'mo':'day'}`:'No availability';
    $('#poi-cancel-policy').textContent=monthly?'Full refund up to 1 day before it starts.':'Free cancellation up to 2 hours before check-in.';
    const totalLabel=booking.querySelector('[data-total-label]');
    if(totalLabel && !booking.querySelector('.booking-step-one').hidden) totalLabel.textContent=monthly?(booking.querySelector('#bk-start').value.slice(8,10)==='01'?'Due today':'Due today · prorated'):'Total';
    const renewal=$('#poi-monthly-renewal');renewal.hidden=!monthly;
    const chosenDate=booking.querySelector('#bk-start').value;
    const quantity=Number(booking.querySelector('[data-qty]')?.textContent || 1);
    const startDate=chosenDate.slice(0,10);
    const [year,month,day]=startDate.split('-').map(Number);
    const nextMonth=new Date(Date.UTC(year,month,1));
    const nextLabel=nextMonth.toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
    const unit=offer?.m;
    renewal.textContent=monthly&&unit!=null?`Then ${money(unit*quantity)}/month from ${nextLabel}, renewing on the 1st.`:'';
    const times=$('#poi-period-details');
    times.hidden=monthly;
    const endDate=booking.querySelector('#bk-end').value;
    const time=chosenDate.slice(11);
    const formatDate=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
    times.innerHTML=`<div><span>Check-In</span><strong>${formatDate(startDate)} · ${BookingUI.formatBookingTime(startDate,time)}</strong></div><div><span>Check-Out</span><strong>${endDate?formatDate(endDate)+' · '+BookingUI.formatBookingTime(endDate,time):'Select a check-out date'}</strong></div>`;
    $('#poi-timezone-note').textContent=`Times are in the location’s local time (${lot.tzn}).`;
    const stockLabel=booking.querySelector('[data-stock]');
    if(stockLabel)stockLabel.textContent=`${form.elements.stock.value==='full'?0:lot.left} available for these dates · ${quantity} selected`;

    const unavailable=form.elements.stock.value==='unavailable';
    const full=form.elements.stock.value==='full';
    const past=booking.querySelector('#bk-start').value.slice(0,10)<localToday();
    const next=booking.querySelector('.next');
    const stage=booking.querySelector('.booking-step-one').hidden;
    $('#poi-reservation').dataset.stage=stage?'vehicles':'reservation';
    if (!stage && (unavailable || full || past)) {
      next.disabled=true;
      booking.querySelector('[data-message]').textContent=unavailable?'Pricing and availability unavailable. Try refreshing.':full?'No spaces available for these dates. Choose another lot.':'Choose a check-in date of today or later.';
      if(!past)$('#poi-mobile-price').textContent=unavailable?'Unavailable right now':'No spaces available';
    }
    $('#poi-mobile-reserve').textContent=stage?'Continue booking':'Reserve Now';
  }
  let bookingObserver;
  function mountBooking() {
    // Keep the product's notes before Reserve Now and preserve them across remounts.
    document.querySelectorAll('.poi-stock-note,.poi-cancellation,#poi-monthly-renewal,.poi-booking-heading').forEach(note=>$('#poi-reservation').append(note));
    bookingObserver?.disconnect();disposeBooking?.();
    $('#poi-booking-host').replaceChildren();
    const row=document.createElement('article');
    Object.assign(row.dataset,{name:lot.n,servicesRow:'poi-'+index,left:form.elements.stock.value==='full'?'0':String(lot.left),parkingKind:'reservable'});
    const hours=hoursInfo();
    row.innerHTML=`<span class="tp-services-row__open-state">${escape(hours.status)}</span><span class="tp-services-row__open">${escape(hours.today)}</span><span class="tp-services-lot__avail-label">${lot.left} spaces in prototype availability snapshot</span>`+[['Daily Rate','d'],['Monthly Rate','m']].map(([label,key])=>{
      const price=lot.vt.find(v=>v[key]!=null)?.[key];
      return price==null?'':`<div class="review-rate-row"><span class="review-rate-label">${label}</span><span class="review-rate-amount">${money(price)}</span></div>`;
    }).join('');
    const cycle=lot.vt.some(v=>v.d!=null)?'Daily':'Monthly';
    disposeBooking=mountParkingBooking({lot,row,city:lot.moduleData.city,week:hours.week,timeZone:timeZone(),dateRules:dateRules(),maxSpaces:1000,cycle,vehicle:lot.vt[0].k,date:localToday(),days:1,spaces:1,preserveVehicleLabels:true,close(){
      mountBooking();toast('Returned to booking details.');
    }},$('#poi-booking-host'));
    const booking=$('#booking');
    booking.querySelector('.booking-step-one > section').after($('.poi-booking-heading'));
    booking.querySelector('[data-stock]').after($('.poi-stock-note'));
    const nextButton=booking.querySelector('.next');
    nextButton.before($('#poi-monthly-renewal'),$('.poi-cancellation'));
    siteButton(booking.querySelector('.next'));
    const periodDetails=document.createElement('div');periodDetails.id='poi-period-details';periodDetails.className='poi-period-details';
    booking.querySelector('[data-end-note]').after(periodDetails);
    const zoneNote=document.createElement('p');zoneNote.className='poi-muted';zoneNote.id='poi-timezone-note';periodDetails.after(zoneNote);
    // Shared drawer controls keep state through the local authentication preview.
    booking.addEventListener('click',event=>{
      const button=event.target.closest('.next');
      if(!button || button.disabled || booking.querySelector('.booking-step-one').hidden || signed)return;
      event.preventDefault();event.stopImmediatePropagation();
      gate('reserve',()=>button.click());
    },true);
    const first=booking.querySelector('.booking-step-one');
    const chooseUnavailable=()=>{
      const month=!!booking.querySelector('.rates [value="Monthly Rate"][aria-checked=true]');
      first.dataset.cycle=month?'monthly':'daily';
    };
    let syncing=false;
    bookingObserver=new MutationObserver(()=>{
      if(syncing)return;
      // Observe shared control changes, then pause while writing our own derived labels.
      bookingObserver.disconnect();syncing=true;chooseUnavailable();syncBookingSummary();syncing=false;
      bookingObserver.observe(booking,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-checked','hidden']});
    });
    bookingObserver.observe(booking,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-checked','hidden']});
    syncBookingSummary();
  }
  function paintLot() {
    lot=lots[index];
    document.body.dataset.listingTier=lot.listingTier || 'free';
    window.parkingBookingTimeZone=timeZone();
    document.title=lot.n+' · Parking POI 详情页 | After';
    setText('[data-name]',lot.n);setText('[data-address]',lot.addr);
    setText('[data-coordinates]',`${lot.lat.toFixed(4)}, ${lot.lng.toFixed(4)}`);
    const city=lot.moduleData.city;
    reviewsUnlocked=false;reviewLimit=3;reviewPageUnavailable=false;
    setText('[data-city]',city);
    setText('[data-state-name]',({CA:'California',NY:'New York',TN:'Tennessee',IL:'Illinois'})[lot.moduleData.state] || lot.moduleData.state);
    setText('[data-timezone]',lot.tzn);
    const highway=[lot.moduleData.highway,lot.moduleData.exit?'Exit '+lot.moduleData.exit:null].filter(Boolean).join(' · ');
    $('[data-highway-row]').hidden=!highway;setText('[data-highway]',highway);
    document.querySelectorAll('[data-route]').forEach(a=>a.href=route());
    $('.poi-stock-note').hidden=!lot.moduleData.inventoryShared;
    $('#poi-updated').textContent=lot.moduleData.source==='public-parking-snapshot'?'Updated Dec 7 · preview snapshot':'Updated just now · prototype';
    saved=false;$('#poi-save').setAttribute('aria-pressed','false');$('#poi-save span').textContent='Save';
    paintQuestions();
    paintLotInfo();paintGallery();paintAmenities();paintReviews();paintNearby();renderMap();mountBooking();
  }
  form.addEventListener('change',event=>{
    if(event.target.name==='lot'){index=Number(event.target.value);updateLocationURL();paintLot();}
    if(event.target.name==='amenities')paintAmenities();
    if(event.target.name==='questions')paintQuestions();
    if(event.target.name==='stock')mountBooking();
    if(event.target.name==='hours'){mountBooking();paintReviews();}
    if(event.target.name==='reviews'){reviewsUnlocked=false;reviewLimit=3;reviewPageUnavailable=false;paintReviews();}
    if(event.target.name==='signed'){signed=event.target.checked;if(!signed){reviewsUnlocked=false;reviewLimit=3;}paintReviews();}
  });
  $('#poi-save').onclick=()=>gate('save',()=>{
    saved=!saved;$('#poi-save').setAttribute('aria-pressed',String(saved));$('#poi-save span').textContent=saved?'Saved':'Save';
    toast(saved?lot.n+' is saved in this preview.':'Removed from saved in this preview.');
  });
  $('#poi-ask').onclick=()=>gate('question',()=>{
    $('#poi-question').value=questionDrafts.get(index)||'';$('#poi-question-form').hidden=false;$('#poi-question').focus();
  });
  $('[data-cancel-question]').onclick=()=>{$('#poi-question-form').hidden=true};
  $('[data-cancel-answer]').onclick=()=>{$('#poi-answer-form').hidden=true};
  $('#poi-question').oninput=()=>questionDrafts.set(index,$('#poi-question').value);
  $('#poi-answer').oninput=()=>answerDrafts.set(index+':'+answerTarget,$('#poi-answer').value);
  $('#poi-answer-form').onsubmit=event=>{
    event.preventDefault();const text=$('#poi-answer').value.trim(),key=index+':'+answerTarget;if(!text||!answerTarget)return;
    gate('answer',()=>{const list=localAnswers.get(key)||[];list.push({text,author:'You'});localAnswers.set(key,list);answerDrafts.delete(key);$('#poi-answer-form').reset();paintQuestions();toast('Your answer is posted in this preview.');});
  };
  $('#poi-question-form').onsubmit=event=>{
    event.preventDefault();const text=$('#poi-question').value.trim();if(!text)return;
    gate('question',()=>{const list=localQuestions.get(index)||[];list.push({id:'local-'+Date.now(),text,postedBy:'You',answerCount:0});localQuestions.set(index,list);questionDrafts.delete(index);$('#poi-question-form').reset();paintQuestions();toast('Your question is posted in this preview.');});
  };
  $('#poi-refresh').onclick=()=>{
    // No live inventory service is connected. Refreshing must never suggest a real quote.
    $('#poi-updated').textContent='Updated just now · '+new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    if(form.elements.stock.value==='unavailable'){form.elements.stock.value='available';mountBooking();}
    toast('Prototype snapshot reloaded. Live availability is not connected.');
  };
  $('#poi-mobile-reserve').onclick=()=>{
    $('#poi-reservation').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    $('#booking .next').focus({preventScroll:true});
  };
  async function copy(text) {
    try{await navigator.clipboard.writeText(text);toast('Link copied');return true;}
    catch{toast('Copy unavailable. Select and copy the text.');return false;}
  }
  document.querySelectorAll('[data-copy]').forEach(button=>{button.onclick=()=>copy(button.dataset.copy==='address'?lot.addr:`${lot.lat}, ${lot.lng}`)});
  $('#poi-share').onclick=async()=>{
    const url=new URL('parking-poi-detail.html',location.href);url.searchParams.set('lot',index);
    if(matchMedia('(max-width:768px)').matches && navigator.share){
      try{await navigator.share({title:lot.n,url:url.href});return;}catch(error){if(error.name==='AbortError')return;}
    }
    if(await copy(url.href))return;
    $('#poi-share-url').value=url.href;$('#poi-share-dialog').showModal();
  };
  $('#poi-copy-link').onclick=async()=>{
    if(await copy($('#poi-share-url').value))$('#poi-share-dialog').close();
    else {$('#poi-share-url').focus();$('#poi-share-url').select();}
  };
  document.querySelectorAll('[data-close-dialog]').forEach(button=>{button.onclick=()=>button.closest('dialog').close()});
  document.querySelectorAll('.poi-dialog').forEach(dialog=>{
    dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
  });
  // Keep the reused global navigation working without importing the Services search runtime.
  const navToggle=$('.js-tp-site-nav-toggle');
  function setMobileMenu(open) {
    $('.tp-site-header').classList.toggle('is-menu-open',open);
    document.body.classList.toggle('tp-shell-menu-open',open);
    navToggle.setAttribute('aria-expanded',String(open));
    navToggle.setAttribute('aria-label',open?'Close menu':'Open menu');
  }
  navToggle.onclick=()=>setMobileMenu(navToggle.getAttribute('aria-expanded')!=='true');
  $('.tp-site-header__backdrop')?.addEventListener('click',()=>setMobileMenu(false));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && navToggle.getAttribute('aria-expanded')==='true') {setMobileMenu(false);navToggle.focus();}
  });
  document.querySelectorAll('.js-tp-site-menu-trigger').forEach(button=>{
    button.onclick=()=>{
      const expanded=button.getAttribute('aria-expanded')==='true';
      document.querySelectorAll('.js-tp-site-menu-trigger').forEach(other=>{
        other.setAttribute('aria-expanded',String(other===button&&!expanded));
        other.closest('.js-tp-site-menu')?.classList.toggle('is-open',other===button&&!expanded);
        other.closest('.js-tp-site-menu')?.querySelector('.js-tp-site-menu-panel')?.setAttribute('aria-hidden',String(other!==button||expanded));
      });
    };
  });
  $('#poi-save').innerHTML=siteIcon('bookmark','tp-site-button__bookmark tp-site-button__bookmark_off')+siteIcon('bookmark-filled','tp-site-button__bookmark tp-site-button__bookmark_on')+'<span>Save</span>';
  $('#poi-save').classList.add('tp-services-provider__share','tp-services-provider__save');
  $('#poi-share').innerHTML=siteIcon('share')+'<span>Share</span>';
  $('#poi-share').classList.add('tp-services-provider__share');
  $('.poi-route').innerHTML=siteIcon('directions')+'<span>Route to This Lot</span>';
  document.querySelectorAll('[data-close-dialog]').forEach(button=>{button.innerHTML=siteIcon('close');button.classList.add('tp-site-button_icon-only')});
  document.querySelectorAll('[data-info-icon]').forEach(label=>label.insertAdjacentHTML('afterbegin',siteIcon(label.dataset.infoIcon)));
  systemButtons();
  paintLot();
})();
