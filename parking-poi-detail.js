(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  if (params.has('artboard')) document.body.dataset.artboard = '';
  if (params.has('player')) document.body.dataset.boardPlayer = '';
  const form = $('#preview-settings');
  const reservable = !!$('#poi-reservation');
  const lots = window.parkingPoiLots;
  const requested = Number(params.get('lot') || 0);
  let index = [0,1,2,3,4,5].includes(requested) ? requested : 0;
  form.elements.lot.value = String(index);
  let lot, map, marker, disposeBooking, signed = false, saved = false;
  let reviewsUnlocked=false, reviewPage=1;
  const savedLots=new Set();
  const directory=window.ParkingDirectory;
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
  // Local copies of the three photos in the Albany public parking snapshot.
  const albanyPhotos=['poi-assets/lot-photos/albany-1.webp','poi-assets/lot-photos/albany-2.webp','poi-assets/lot-photos/albany-3.webp'];
  let photoURLs=[],photoIndex=0,photoLot,entrancePhoto;
  function systemButtons(scope=document) {
    scope.querySelectorAll('.poi-button,.poi-secondary,.poi-outline,button.poi-link,.poi-dialog-close,[data-photo-prev],[data-photo-next]').forEach(button=>{
      const secondary=button.matches('.poi-secondary,.poi-outline,button.poi-link,.poi-dialog-close,[data-photo-prev],[data-photo-next]');
      siteButton(button,secondary?'secondary':'primary',button.matches('button.poi-link')?'tp-site-button_context-data-action':'');
    });
  }
  let reviewViewerPhotos=null;
  const viewerPhotos=()=>reviewViewerPhotos ?? photoURLs;
  $('#poi-photo-viewer').addEventListener('close',()=>{reviewViewerPhotos=null});
  function showPhoto(i) {
    $('#poi-photo-error').hidden=true;$('#poi-full-photo').hidden=false;
    photoIndex=i;
    const urls=viewerPhotos();
    const entrance=!reviewViewerPhotos && urls[i]===entrancePhoto;
    const title=reviewViewerPhotos?'Photos from drivers':photoLot.n+' · '+(entrance?'Entrance photo':'Lot photos');
    $('#poi-full-photo').src=urls[i];$('#poi-full-photo').alt=title+' · '+(i+1);
    $('#poi-photo-heading').textContent=title;
    $('#poi-photo-position').textContent=(i+1)+' / '+urls.length;
    $('[data-photo-prev]').disabled=i===0;$('[data-photo-next]').disabled=i===urls.length-1;
  }
  $('#poi-full-photo').onerror=()=>{$('#poi-full-photo').hidden=true;$('#poi-photo-error').hidden=false};
  $('#poi-photo-retry').onclick=()=>showPhoto(photoIndex);
  $('#poi-photo-viewer').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft' && photoIndex>0){e.preventDefault();showPhoto(photoIndex-1)}
    if(e.key==='ArrowRight' && photoIndex+1<viewerPhotos().length){e.preventDefault();showPhoto(photoIndex+1)}
  });
  function paintGallery() {
    const example=index===0 && !lot.entryPhoto && !lot.galleryImageUrls?.length;
    photoLot=example?lots[1]:lot;
    photoURLs=photoLot===lots[1]?albanyPhotos:[...new Set([photoLot.entryPhoto,...(photoLot.galleryImageUrls || [])].filter(Boolean))];
    entrancePhoto=photoLot===lots[1]?albanyPhotos[0]:photoLot.entryPhoto;
    // Banner artwork is a paid-listing field, separate from entrance and gallery photos.
    const banner=$('#poi-listing-banner');
    banner.hidden=lot.listingTier!=='paid' || !lot.bannerImageUrl;
    banner.replaceChildren();
    if(!banner.hidden){const img=document.createElement('img');img.className='tp-services-provider__banner-img';img.src=lot.bannerImageUrl;img.alt=lot.n;banner.append(img);}
    $('#poi-photos').hidden=!photoURLs.length;
    $('#poi-gallery').innerHTML=photoURLs.length?'<ul class="tp-services-provider__photos poi-photo-strip">'+photoURLs.map((url,i)=>`<li class="tp-services-provider__photo"><button type="button" data-photo-index="${i}" aria-label="View ${url===entrancePhoto?'entrance photo':'photo '+(i+1)}"><img src="${escape(url)}" alt="${escape(photoLot.n)} · ${url===entrancePhoto?'Entrance':'Photo '+(i+1)}" loading="lazy" width="125" height="96"></button></li>`).join('')+'</ul>':'';
    document.querySelectorAll('[data-photo-index]').forEach(button=>{
      button.onclick=()=>{showPhoto(Number(button.dataset.photoIndex));$('#poi-photo-viewer').showModal()};
      button.querySelector('img').onerror=()=>{button.querySelector('img').alt='Retry photo'};
    });
    systemButtons($('#poi-gallery'));
  }
  $('[data-photo-prev]').innerHTML=siteIcon('chevron-left');
  $('[data-photo-next]').innerHTML=siteIcon('chevron-right');
  $('[data-photo-prev]').onclick=()=>showPhoto(Math.max(0,photoIndex-1));
  $('[data-photo-next]').onclick=()=>showPhoto(Math.min(viewerPhotos().length-1,photoIndex+1));
  function paintAmenities() {
    const preview = form.elements.amenities.value;
    const data = lot.moduleData.amenities || {status:'none'};
    const state = preview === 'lot' ? data.status : preview;
    const host = $('#poi-amenities');
    const section = host.closest('section');
    host.replaceChildren();
    section.hidden = false;
    if (state === 'unavailable') {
      host.innerHTML = '<p class="poi-muted" role="status">Unavailable right now</p><button type="button" class="poi-link">Try again</button>';
      host.querySelector('button').onclick = () => { form.elements.amenities.value = 'lot'; paintAmenities(); };
      systemButtons(host);
      return;
    }
    const records = state === 'ok' ? data.items || [] : [];
    const reported = new Map(records.map(item => [item.key, item]));
    host.innerHTML = '<ul class="tp-services-provider__caps" id="poi-amenity-list">' + window.ParkingAmenitySchema.map(def => {
      const item = reported.get(def.key);
      const count = def.kind === 'count' ? item?.count : null;
      const available = count === 0 ? false : item?.available;
      const status = available === true ? 'Available' : available === false ? 'Not offered' : 'Not reported';
      const muted = available === true ? '' : ' tp-services-provider__cap_off';
      const badge = available === true && count > 0 ? `<span class="poi-amenity-count">×${escape(count)}</span>` : '';
      return `<li class="tp-services-provider__cap${muted}" data-amenity="${def.key}" data-available="${available ?? 'unknown'}" title="${escape(def.label)} · ${status}"><span class="poi-amenity-glyph">${window.ParkingAmenityIcons[def.key]}${badge}</span><span>${escape(def.label)}<span class="sr-only">, ${status}</span></span></li>`;
    }).join('') + '</ul>';
  }

  function averageReviewScore(feedback) {
    if (!feedback.count) return null;
    const bars = feedback.distribution || [];
    const total = bars.reduce((n, bar) => n + bar.count, 0);
    const mean = total === feedback.count
      ? bars.reduce((sum, bar) => sum + bar.stars * bar.count, 0) / total
      : feedback.score;
    return Number.isFinite(mean) ? Number(mean.toFixed(1)) : null;
  }

  function paintPageMetadata(feedback, score) {
    const {city, state} = lot.moduleData;
    const category = directory.categories['truck-parking-near-me'].label;
    const includesCity = lot.n.toLowerCase().includes(city.toLowerCase());
    const title = `${lot.n} | ${category}${includesCity ? '' : ' in ' + city + ', ' + state} | Trucker Path`;
    const description = [lot.introFact, lot.addr].filter(Boolean).join(' ');
    document.title = title;
    setText('[data-lot-description]', description);
    for (const meta of document.querySelectorAll('meta[name="description"], meta[property="og:description"]')) meta.content = description;
    const ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = title;
    const schema = $('#poi-structured-data');
    if (schema) {
      const place = {'@context':'https://schema.org', '@type':'ParkingFacility', name:lot.n, address:lot.addr, description};
      if (lot.moduleData.alwaysOpen && form.elements.hours.value === 'lot') place.openingHours = 'Mo-Su 00:00-23:59';
      if (score !== null) place.aggregateRating = {'@type':'AggregateRating', ratingValue:score, reviewCount:feedback.count};
      schema.textContent = JSON.stringify(place);
    }
  }

  function paintHeaderMeta(feedback, score) {
    const hours = hoursInfo();
    const rating = $('#poi-rating-summary');
    const countLabel = feedback.count === 1 ? '1 review' : feedback.count + ' reviews';
    rating.hidden = score === null;
    rating.innerHTML = rating.hidden ? '' : `<a class="tp-data-rating" href="#poi-reviews" aria-label="${score} out of 5 · ${countLabel}"><span class="tp-data-rating__value">${score}</span><span class="tp-data-rating__mark">${siteIcon('rating-mark')}</span><span class="tp-services-provider__dot" aria-hidden="true">·</span><span class="poi-rating-count">${countLabel}</span></a>`;
    const facts = $('#poi-lot-facts');
    const parts=[];
    if (hours.status === 'Posted') parts.push(`<span>Posted ${escape(hours.today.toLowerCase())}</span>`);
    if (facts.classList.contains('tp-services-provider__status') && lot.addr) {
      parts.push(`<span class="tp-services-provider__status-where">${siteIcon('location-on-outlined')}<span>${escape(lot.addr)}</span></span>`);
    }
    const highway=[lot.moduleData.highway,lot.moduleData.exit?'Exit '+lot.moduleData.exit:null].filter(Boolean).join(' · ');
    if(highway)parts.push(`<span>${escape(highway)}</span>`);
    const distance=lot.moduleData.source==='product-prototype-snapshot'?lot.m.match(/\b\d+(?:\.\d+)?\s*mi\b/)?.[0]:null;
    if(distance)parts.push(`<span>${escape(distance)}</span>`);
    facts.innerHTML=parts.join('<span class="tp-services-provider__dot" aria-hidden="true">·</span>');
  }
  function paintReviews() {
    const mode=form.elements.reviews.value;
    const feedback=mode==='empty'?{}:lot.feedback || {};
    const records=feedback.reviews || [];
    const demo=mode==='pages';
    const count=demo?23:feedback.count || 0;
    const list=$('#poi-review-list'), pager=$('#poi-review-pages');
    const gallery=$('#poi-review-photos');
    if(gallery){
      const photos=mode==='lot'?[...new Set(records.flatMap(review=>review.photos || []))]:[];
      gallery.hidden=!photos.length;
      gallery.querySelector('.study-all-photos').textContent='All '+photos.length+(photos.length===1?' photo':' photos');
      gallery.querySelector('.poi-review-thumbnails').replaceChildren(...photos.map((src,i)=>{
        const button=document.createElement('button'), image=document.createElement('img');
        button.type='button';
        button.setAttribute('aria-label','View driver photo '+(i+1)+' of '+photos.length);
        image.src=src;image.alt='';image.loading='lazy';
        button.append(image);
        button.onclick=()=>{reviewViewerPhotos=photos;showPhoto(i);$('#poi-photo-viewer').showModal()};
        return button;
      }));
    }
    pager.hidden=true;
    const score = averageReviewScore(feedback);
    paintHeaderMeta(feedback, score);
    paintPageMetadata(feedback, score);
    $('#poi-review-disclosure').textContent = 'Only drivers with a verified visit can leave a review.';
    const summary = $('#poi-review-summary');
    const countLabel = feedback.count === 1 ? '1 review' : feedback.count + ' reviews';
    const latestDate = records[0]?.date;
    summary.innerHTML = score !== null
      ? `<div class="tpl-slot-reviews__score">${score}</div><div class="tpl-slot-reviews__outof">from ${countLabel}</div>`
      : feedback.count ? `<p>${countLabel}</p>` : '<p>No driver reviews yet.</p>';
    if (feedback.count && latestDate) {
      const caption = summary.lastElementChild;
      if (feedback.count === 1) {
        caption.append(', ', latestDate);
      } else {
        const latest = document.createElement('div');
        latest.className = 'tpl-slot-reviews__outof';
        latest.textContent = 'Latest review · ' + latestDate;
        summary.append(latest);
      }
    }
    const breakdown=$('#poi-review-distribution');
    const bars=demo?[]:feedback.distribution || [];
    breakdown.hidden=!bars.length;
    breakdown.innerHTML=bars.length?
      '<h3 class="tpl-slot-reviews__barstitle">Overall rating</h3><div class="tpl-slot-reviews__bars">'+bars.map(r=>
        `<div class="tpl-slot-reviews__bar"><span class="tpl-slot-reviews__barstar">${r.stars}</span><span class="tpl-slot-reviews__track" aria-hidden="true"><span class="tpl-slot-reviews__fill" style="width:${100*r.count/Math.max(1,feedback.count)}%"></span></span><span class="tpl-slot-reviews__barn">${r.count}</span></div>`).join('')+'</div>':'';
    if(mode==='loading'){list.innerHTML='<p role="status">Loading reviews…</p>';return;}
    const problem={unavailable:'Reviews are temporarily unavailable.',expired:'Your session expired. Sign in again to read reviews.',throttled:'Too many requests. Please try again later.'}[mode];
    if(problem){
      list.innerHTML=`<p role="status">${problem}</p><button class="poi-secondary" type="button">${mode==='expired'?'Sign in again':'Try again'}</button>`;
      list.querySelector('button').onclick=()=>{
        const retry=()=>{form.elements.reviews.value='lot';paintReviews()};
        if(mode==='expired'){setSigned(false);gate('reviews',retry)}else retry();
      };
      systemButtons(list);return;
    }
    const start=reviewsUnlocked?(reviewPage-1)*10:0;
    const limit=reviewsUnlocked?10:3;
    const rows=demo?Array.from({length:count},(_,i)=>({name:'Preview entry '+(i+1),text:'Example for the review pager.'})):records;
    const visible=rows.slice(start,start+limit);
    list.innerHTML=visible.length?'<ul class="tpl-slot-reviews__list">'+visible.map(r=>
      `<li><div class="tpl-slot-reviews__meta"><strong class="tpl-slot-reviews__who">${escape(r.name || 'Trucker Path driver')}</strong>${r.score!=null?`<span class="tpl-slot-reviews__stars">${siteIcon('rating-mark')} ${escape(r.score)}</span>`:''}<time class="tpl-slot-reviews__when">${escape(r.date)}</time></div><p class="tpl-slot-reviews__text">${escape(r.text)}</p></li>`).join('')+'</ul>':'';
    if(reviewsUnlocked && rows.length<count && start+limit>=rows.length){
      list.insertAdjacentHTML('beforeend','<p class="poi-muted" role="status">Additional review text is unavailable in this snapshot.</p>');
    }
    if(count>3 && !reviewsUnlocked){
      list.insertAdjacentHTML('beforeend',`<button type="button" class="poi-outline">Show all ${count} driver reviews</button>`);
      list.querySelector('button').onclick=()=>gate('reviews',()=>{reviewsUnlocked=true;reviewPage=1;paintReviews()});
      systemButtons(list);
    }else if(reviewsUnlocked && rows.length>10){
      pager.hidden=false;
      window.tpSitePagination.render(pager,{page:reviewPage,lastPage:Math.ceil(rows.length/10),onNavigate(page){
        reviewPage=page;paintReviews();
        list.scrollIntoView({block:'nearest'});
      }});
    }
  }
  function paintDirectory() {
    const data=directory.lots[index];
    const stateUrl=data.cityUrl.slice(0,-1).split('/').slice(0,-1).join('/')+'/';
    const stateSlug=new URL(stateUrl).pathname.split('/').filter(Boolean).pop();
    const stateLabel=$('a[data-state-name]').textContent;
    $('a[data-state-name]').href=stateUrl;
    $('#poi-directory-city').href=data.cityUrl;
    $('#poi-directory-city').textContent=data.cityLabel;
    $('#poi-type-links').innerHTML=Object.entries(directory.categories).filter(([slug])=>slug!=='truck-parking-near-me').map(([slug,t])=>
      `<a href="https://truckerpath.com/locations/${slug}/${stateSlug}/"><img src="${escape(t.icon)}" width="20" height="20" alt=""><span>${escape(t.label)} in ${escape(stateLabel)}</span></a>`
    ).join('');
    const nearby=$('#poi-parking-neighbors');
    const places=(lot.moduleData.nearby || []).slice(0,3);
    nearby.hidden=!places.length;
    nearby.innerHTML=places.map(place=>{
      const slug=new URL(place.url).pathname.split('/')[2];
      const category=directory.categories[slug];
      const icon=category?`<span class="tpl-slot-tile__identity"><img src="${escape(category.icon)}" width="32" height="32" alt=""></span>`:'';
      return `<div class="tpl-slot-tile tpl-slot-tile--nearby">${icon}<div class="tpl-slot-tile__copy"><a class="tpl-slot-tile__name" href="${escape(place.url)}">${escape(place.name)}</a><span class="tpl-slot-tile__note">${escape([category?.label,place.meta].filter(Boolean).join(' · '))}</span></div></div>`;
    }).join('');
  }
  function paintStay() {
    const data=lot.moduleData;
    const items=data.amenities?.items || [];
    const labels={overnightParking:'Overnight parking',lightedParking:'Lit',securityOnsite:'On-site security',pavedLot:'Paved'};
    const features=items.filter(i=>i.available===true && labels[i.key]).map(i=>labels[i.key]);
    const parking=[data.totalSpaces!=null?data.totalSpaces+' total spaces':'',...features].filter(Boolean).join(' · ');
    $('#poi-stay-rows').innerHTML=parking?`<div class="tpl-slot-row"><dt>${siteIcon('local-parking')}<span>Truck parking</span></dt><dd>${escape(parking)}</dd></div>`:'';
    const gateLabel=reservable && {gate_code:'Gate code provided after booking',staff:'Check in with the on-site staff'}[data.accessMode];
    $('[data-gate-row]').hidden=!gateLabel;$('#poi-gate').textContent=gateLabel || '';
    $('[data-entry-row]').hidden=!data.checkInInstructions;$('#poi-entry').textContent=data.checkInInstructions || '';
  }
  function paintNearby() {
    const nearby=index===0?window.ParkingPoiPrototype.nearby:window.ParkingPoiReservableNearby[index] || [];
    const reservable=nearby.filter(other=>other.reservable);
    $('#poi-nearby').closest('section').hidden=!reservable.length;
    $('#poi-nearby').innerHTML=reservable.map(other=>{
      const body=`<span><strong class="tpl-slot-reviews__who">${escape(other.name)}</strong><small>${escape(other.meta)}${other.left!=null?' · '+other.left+' spaces left today':''}${other.price?.amount!=null?' · '+money(other.price.amount)+(other.price.billingCycle==='MONTHLY'?'/mo':'/day'):''}</small></span>`;
      return other.url?`<a class="poi-nearby-item" href="${escape(other.url)}" target="_blank" rel="noopener">${body}${siteIcon('chevron-right')}</a>`:`<article class="poi-nearby-item">${body}</article>`;
    }).join('');
  }
  const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  function hoursInfo() {
    const data={...lot.moduleData,operatingHours:operatingHours(),alwaysOpen:form.elements.hours.value==='lot'&&lot.moduleData.alwaysOpen};
    const day = new Intl.DateTimeFormat('en-US', {timeZone:timeZone(), weekday:'long'}).format(new Date());
    // Parking API schedules use Sunday=0; the displayed week starts on Monday.
    const rangesFor=i=>data.alwaysOpen?[[0,23]]:data.operatingHours?.[(i+1)%7];
    const label=ranges=>!ranges?'Hours unavailable':!ranges.length?'Closed':ranges.some(r=>r[0]===0&&r[1]===23)?'24 hours':ranges.map(([start,end])=>`${String(start).padStart(2,'0')}:00–${String(end).padStart(2,'0')}:59`).join(', ');
    const ranges=rangesFor(weekdays.indexOf(day));
    return {day,today:label(ranges),status:ranges ? 'Posted' : 'Hours unavailable',week:weekdays.map((d,i)=>[d,label(rangesFor(i))])};
  }
  function paintLotInfo() {
    const data=lot.moduleData;
    const website=$('#poi-website');
    website.replaceChildren();
    let url;
    try{url=data.website?new URL(data.website):null;if(url&&!['http:','https:'].includes(url.protocol))url=null;}catch{url=null;}
    if(url){const link=document.createElement('a');link.className='tp-site-link tpl-slot-weblink';link.href=url.href;link.target='_blank';link.rel='noopener';link.textContent=url.host+url.pathname;website.append(link);}
    $('[data-website-row]').hidden=!url;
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
  let answerTarget=null, editingAnswer=null;
  function questionsForLot(){
    const mode=form.elements.questions.value;
    if(mode==='empty')return [];
    const examples=index===0 || mode==='list' ? window.ParkingPoiPrototype.questions : [];
    const questions=examples.map(q=>({...q,yesNo:q.id==='early'}));
    if(mode==='list')questions.push(
      {id:'p3',text:'Where is the check-in point?',answerCount:0},
      {id:'p4',text:'Can I arrive before sunrise?',yesNo:true,answerCount:0}
    );
    return questions;
  }
  function closeAnswer(){
    $('#poi-answer-form').hidden=true;answerTarget=null;editingAnswer=null;
  }
  function openAnswer(question,answer=null){
    answerTarget=question.id;editingAnswer=answer?.id ?? null;
    const key=index+':'+answerTarget;
    const draft=answer || answerDrafts.get(key) || {};
    $('#poi-answer-context').textContent=question.text;
    $('#poi-answer').value=draft.text || '';
    $('#poi-answer').required=!question.yesNo;
    $('#poi-answer-choices').hidden=!question.yesNo;
    $('#poi-answer-form').elements.choice.value=draft.choice || '';
    $('#poi-answer').placeholder=question.yesNo?'Add more details (optional)…':'Write your answer here…';
    $('#poi-answer-form button:not([type])').textContent=answer?'Save changes':'Post answer';
    $('#poi-answer-form').hidden=false;$('#poi-question-form').hidden=true;
    $('#poi-questions [data-question-id="'+question.id+'"] .tpl-qa__reply').append($('#poi-answer-form'));
    if(question.yesNo)$('#poi-answer-choices input').focus();else $('#poi-answer').focus();
  }
  function paintQuestions(){
    // Keep the editor when replacing the question it is currently attached to.
    $('#poi-qa').append($('#poi-answer-form'));closeAnswer();
    $('#poi-question-form').hidden=true;$('#poi-ask').setAttribute('aria-expanded','false');
    const host=$('#poi-questions'), mode=form.elements.questions.value;
    $('#poi-qa-status').textContent=mode==='list'?'Question list interaction example.':
      signed && localQuestions.has(index)?'Your question was submitted for review.':'';
    if(mode==='loading'){host.innerHTML='<p role="status">Loading questions…</p>';return;}
    if(mode==='unavailable'){
      host.innerHTML='<p role="status">Questions are temporarily unavailable.</p><button class="poi-secondary" type="button">Try again</button>';
      host.querySelector('button').onclick=()=>{form.elements.questions.value='example';paintQuestions()};systemButtons(host);return;
    }
    const qs=questionsForLot();
    const render=q=>{
      const answers=localAnswers.get(index+':'+q.id)||[];
      const count=(q.answerCount||0)+answers.length;
      const attribution=q.answeredBy?'Answered by the '+q.answeredBy.toLowerCase()+' · '+q.answeredAt+' · ':'';
      const answerRows=answers.map(a=>`<li class="tpl-qa__answer">
        <img class="tpl-qa__mark" src="poi-assets/qa-answer.svg" alt="" width="20" height="20">
        <div class="tpl-qa__answer-body"><p>${a.choice?`<strong>${escape(a.choice)}.</strong> `:''}${escape(a.text)}</p>
          <div class="tpl-qa__answer-meta-row"><small class="tpl-qa__answer-meta">${signed?'You':'Preview driver'}</small>
          ${signed?`<span class="tpl-qa__answer-actions"><button class="tpl-qa__answer-action" type="button" data-edit-answer="${a.id}">Edit</button><button class="tpl-qa__answer-action" type="button" data-delete-answer="${a.id}">Delete</button></span>`:''}</div></div></li>`).join('');
      return `<li class="tpl-qa__item" data-question-id="${q.id}"><details class="tpl-qa__q"><summary class="tpl-qa__summary">
        <img class="tpl-qa__mark" src="poi-assets/qa-question.svg" alt="" width="20" height="20">
        <span class="tpl-qa__text"><span class="tpl-qa__question">${escape(q.text)}</span><span class="tpl-qa__meta">${escape(attribution)}<span class="tpl-qa__count${count?' tpl-qa__count_answered':''}">${count?count+(count===1?' answer':' answers'):'No answers'}</span></span></span>
        ${siteIcon('chevron-right','tpl-qa__chevron')}</summary>
        ${answerRows?`<ul class="tpl-qa__answers">${answerRows}</ul>`:''}
        ${q.answerCount?'<p class="tpl-qa__note">The answer text is unavailable in this snapshot.</p>':!count?'<p class="tpl-qa__note">No one has answered this yet.</p>':''}
        <div class="tpl-qa__reply"><button type="button" class="poi-button tpl-qa__write" data-write-answer>Write an answer</button></div></details></li>`;
    };
    const list=items=>'<ul class="tpl-qa__list">'+items.map(render).join('')+'</ul>';
    host.innerHTML=qs.length?list(qs.slice(0,3)):'<p class="tpl-qa__note">No questions yet. Ask about this lot before you go.</p>';
    if(qs.length>3){
      host.insertAdjacentHTML('beforeend',`<details class="tpl-qa__more" id="poi-more-questions"><summary class="tpl-qa__more-summary">Show ${qs.length-3} more questions</summary>${list(qs.slice(3))}</details>`);
      const more=$('#poi-more-questions');
      more.ontoggle=()=>{more.querySelector('summary').textContent=more.open?'Show fewer questions':`Show ${qs.length-3} more questions`};
    }
    host.onclick=event=>{
      const btn=event.target.closest('button');if(!btn || btn.closest('form'))return;
      const item=btn.closest('[data-question-id]');if(!item)return;
      const q=qs.find(rec=>rec.id===item.dataset.questionId);
      const key=index+':'+q.id, answers=localAnswers.get(key)||[];
      if(btn.hasAttribute('data-write-answer'))openAnswer(q);
      if(btn.dataset.editAnswer && signed)openAnswer(q,answers.find(a=>a.id===btn.dataset.editAnswer));
      if(btn.dataset.deleteAnswer && signed){
        const panel=btn.closest('.tpl-qa__answer-body');
        if(panel.querySelector('[data-confirm]'))return;
        panel.insertAdjacentHTML('beforeend','<div data-confirm><p>Delete your answer?</p><button class="poi-secondary" type="button" data-keep>Cancel</button> <button class="poi-button" type="button" data-remove>Delete answer</button></div>');
        systemButtons(panel);
        panel.querySelector('[data-keep]').onclick=()=>{panel.querySelector('[data-confirm]').remove();btn.focus()};
        panel.querySelector('[data-remove]').onclick=()=>{
          if(mode==='post-error'){toast('Could not delete the answer. Try again.');return}
          localAnswers.set(key,answers.filter(a=>a.id!==btn.dataset.deleteAnswer));
          paintQuestions();openQuestion(q.id);toast('Answer deleted.');
        };
        panel.querySelector('[data-keep]').focus();
      }
    };
    systemButtons(host);
  }
  function openQuestion(id){
    const item=$('#poi-questions [data-question-id="'+id+'"]');if(!item)return;
    const more=item.closest('#poi-more-questions');if(more)more.open=true;
    item.querySelector('details').open=true;
  }
  function renderMap() {
    const state=form.elements.mapState.value;
    const blocked=state==='consent', unavailable=state==='error' || !window.L;
    $('#poi-map').hidden=blocked || unavailable;
    const fallback=$('.poi-map-fallback');
    fallback.hidden=!blocked && !unavailable;
    fallback.querySelector('p').textContent=blocked?'You allow cookies to load the lot map.':'Map unavailable. The address and truck route are still available.';
    $('#poi-map-retry').textContent=blocked?'Allow map':'Retry map';
    if(blocked || unavailable){
      if(map){map.remove();map=null;marker=null;}
      return;
    }
    if (!map) {
      map=L.map('poi-map',{scrollWheelZoom:false,zoomControl:false}).setView([lot.lat,lot.lng],14);
      const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
      tiles.on('tileerror',()=>{fallback.hidden=false});
      tiles.on('tileload',()=>{if($('#poi-map').contains(tiles.getContainer()))fallback.hidden=true});
      const syncZoom=mountParkingMapControls($('#poi-map'),{value:()=>map.getZoom(),min:()=>map.getMinZoom(),max:()=>map.getMaxZoom(),step:direction=>map.setZoom(map.getZoom()+direction)});
      L.DomEvent.disableClickPropagation($('#poi-map .parking-map-controls'));
      map.on('zoomend zoomlevelschange',syncZoom);
      const activeMap=map;
      const observer=new ResizeObserver(()=>activeMap.invalidateSize());observer.observe($('#poi-map'));
      map.once('unload',()=>observer.disconnect());
    }
    map.setView([lot.lat,lot.lng],14);
    marker?.remove();
    marker=L.marker([lot.lat,lot.lng],{icon:L.icon({iconUrl:reservable?'assets/web/services/truck-landing/map/pin-reservable.svg':'assets/pin-parking-onsite.svg',iconSize:[32,40],iconAnchor:[16,40]}),title:lot.n,alt:lot.n}).addTo(map);
  }
  $('#poi-map-retry').onclick=()=>{
    if(map){map.remove();map=null;marker=null;}
    form.elements.mapState.value='enabled';renderMap();
  };
  function gate(reason, action) {
    if (signed) { action(); return; }
    const reasons = {save:'save_poi', reviews:'all_reviews', question:'ask_question', answer:'answer_question'};
    window.parkingRequireAccount({
      reason: reasons[reason],
      placeName: lot.n,
      placeKind: 'stop',
      count: form.elements.reviews.value === 'pages' ? 23 : lot.feedback?.count,
      sourcePage: 'locations',
      sourceLocation: 'detail_save',
    }, () => {
      setSigned(true);
      paintReviews();
      action();
    });
  }
  document.addEventListener('parking-account-signed-in', () => {
    setSigned(true);
    paintReviews();
    paintQuestions();
  });
  function syncBookingSummary() {
    const booking=$('#booking');if(!booking)return;
    const unavailable=form.elements.stock.value==='unavailable';
    const full=form.elements.stock.value==='full';
    const past=booking.querySelector('#bk-start').value.slice(0,10)<localToday();
    const next=booking.querySelector('.next');
    const stage=booking.querySelector('.booking-step-one').hidden;
    $('#poi-reservation').dataset.stage=stage?'vehicles':'reservation';
    if (!stage && (unavailable || full || past)) {
      next.disabled=true;
      const message=unavailable?'Pricing and availability unavailable. Try refreshing.':full?'No spaces available for these dates. Choose another lot.':'Choose a check-in date of today or later.';
      const status=booking.querySelector('[data-message]');
      if(status.textContent!==message)status.textContent=message;
    }
  }
  let bookingObserver;
  function mountBooking() {
    if(!reservable)return;
    bookingObserver?.disconnect();disposeBooking?.();
    $('#poi-booking-host').replaceChildren();
    const row=document.createElement('article');
    Object.assign(row.dataset,{name:lot.n,servicesRow:'poi-'+index,left:form.elements.stock.value==='full'?'0':String(lot.left),parkingKind:'reservable'});
    const hours=hoursInfo();
    row.innerHTML=`<span class="tp-services-row__open-state">${escape(hours.status)}</span><span class="tp-services-row__open">${escape(hours.today)}</span><span class="tp-services-lot__avail-label">${form.elements.stock.value==='unavailable'?'Availability unavailable':row.dataset.left+' spaces left today'}</span>`+[['Daily Rate','d'],['Monthly Rate','m']].map(([label,key])=>{
      const price=lot.vt.find(v=>v[key]!=null)?.[key];
      return price==null?'':`<div class="review-rate-row"><span class="review-rate-label">${label}</span><span class="review-rate-amount">${money(price)}</span></div>`;
    }).join('');
    const cycle=lot.vt.some(v=>v.d!=null)?'Daily':'Monthly';
    disposeBooking=mountParkingBooking({lot,row,showAppOffer:false,savedLots:{has:()=>saved, toggle:toggleSaved},city:lot.moduleData.city,week:hours.week,timeZone:timeZone(),dateRules:dateRules(),maxSpaces:1000,cycle,vehicle:lot.vt[0].k,date:localToday(),days:1,spaces:1,close(){
      mountBooking();toast('Returned to booking details.');
    }},$('#poi-booking-host'));
    const booking=$('#booking');
    booking.querySelector('[data-refresh]').addEventListener('click',()=>{
      if(form.elements.stock.value!=='unavailable')return;
      form.elements.stock.value='available';
      booking.querySelector('[data-stock]').textContent=lot.left+' spaces left today';
      booking.querySelector('[data-message]').textContent='';
      booking.querySelector('#bk-end').dispatchEvent(new Event('input'));
    });
    bookingObserver=new MutationObserver(syncBookingSummary);
    bookingObserver.observe(booking,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['aria-checked','hidden']});
    syncBookingSummary();
  }
  function paintLot() {
    lot=lots[index];
    const reserveLink=$('#poi-mobile-reserve');
    if(reserveLink){
      const bookingURL=new URL(reserveLink.href);
      bookingURL.searchParams.set('returnToPoi',location.search || '?lot='+index);
      reserveLink.href=bookingURL.href;
    }
    document.body.dataset.listingTier=lot.listingTier || 'free';
    window.parkingBookingTimeZone=timeZone();
    const claim = $('[data-claim-location]');
    if (claim) {
      claim.hidden = !(lot.isClaimed === false && lot.listingTier !== 'paid' && lot.claimUrl);
      const link = claim.querySelector('a');
      if (claim.hidden) link.removeAttribute('href');
      else link.href = lot.claimUrl;
    }
    setText('[data-name]',lot.n);setText('[data-address]',lot.addr);
    setText('[data-coordinates]',`${lot.lat.toFixed(4)}, ${lot.lng.toFixed(4)}`);
    const city=lot.moduleData.city;
    reviewsUnlocked=false;reviewPage=1;
    setText('[data-city]',city);
    setText('[data-state-name]',({CA:'California',NY:'New York',TN:'Tennessee',IL:'Illinois'})[lot.moduleData.state] || lot.moduleData.state);
    setText('[data-timezone]',lot.tzn);
    const highway=[lot.moduleData.highway,lot.moduleData.exit?'Exit '+lot.moduleData.exit:null].filter(Boolean).join(' · ');
    $('[data-highway-row]').hidden=!highway;setText('[data-highway]',highway);
    document.querySelectorAll('[data-route]').forEach(a=>a.href=route());
    paintSaved();
    paintStay();paintDirectory();
    paintQuestions();
    paintLotInfo();paintGallery();paintAmenities();paintReviews();paintNearby();renderMap();mountBooking();
  }
  form.addEventListener('change',event=>{
    if(event.target.name==='lot'){index=Number(event.target.value);updateLocationURL();paintLot();}
    if(event.target.name==='amenities')paintAmenities();
    if(event.target.name==='questions')paintQuestions();
    if(event.target.name==='stock')mountBooking();
    if(event.target.name==='mapState')renderMap();
    if(event.target.name==='hours'){mountBooking();paintStay();paintReviews();}
    if(event.target.name==='reviews'){reviewsUnlocked=false;reviewPage=1;paintReviews();}
    if(event.target.name==='signed'){setSigned(event.target.checked);paintQuestions();paintReviews();}
  });
  function paintSaved(){
    saved=signed && savedLots.has(index);
    $('#poi-save').setAttribute('aria-pressed',String(saved));
    $('#poi-save span').textContent=saved?'Saved':'Save';
    const receiptSave=$('#booking [data-save]');
    if (receiptSave) {
      receiptSave.setAttribute('aria-pressed',String(saved));
      receiptSave.setAttribute('aria-label',(saved?'Remove ':'Save ')+lot.n+(saved?' from Saved':''));
      receiptSave.querySelector('span').textContent=saved?'SAVED':'SAVE';
    }
  }
  function setSigned(value){
    signed=value;form.elements.signed.checked=value;
    if(!value){reviewsUnlocked=false;reviewPage=1}
    paintSaved();
  }
  function toggleSaved() {
    gate('save',()=>{
      if(saved)savedLots.delete(index);else savedLots.add(index);
      paintSaved();toast(saved?'Saved to your preview places.':'Removed from saved places.');
    });
  }
  $('#poi-save').onclick=toggleSaved;
  $('#poi-ask').onclick=()=>{
    const editor=$('#poi-question-form');
    editor.hidden=!editor.hidden;$('#poi-ask').setAttribute('aria-expanded',String(!editor.hidden));
    if(!editor.hidden){closeAnswer();$('#poi-question').value=questionDrafts.get(index)||'';$('#poi-question').focus();}
  };
  $('[data-cancel-question]').onclick=()=>{$('#poi-question-form').hidden=true;$('#poi-ask').setAttribute('aria-expanded','false');$('#poi-ask').focus()};
  $('[data-cancel-answer]').onclick=()=>{const target=answerTarget;closeAnswer();$('#poi-questions [data-question-id="'+target+'"] [data-write-answer]')?.focus()};
  $('#poi-question').oninput=()=>questionDrafts.set(index,$('#poi-question').value);
  $('#poi-answer-form').oninput=()=>{
    $('#poi-answer-choices input').setCustomValidity('');
    if(!editingAnswer)answerDrafts.set(index+':'+answerTarget,{text:$('#poi-answer').value,choice:$('#poi-answer-form').elements.choice.value});
  };
  $('#poi-answer-form').onsubmit=event=>{
    event.preventDefault();
    const q=questionsForLot().find(row=>row.id===answerTarget);if(!q)return;
    const text=$('#poi-answer').value.trim(), choice=q.yesNo?event.target.elements.choice.value:'';
    if(q.yesNo && !choice){
      const first=$('#poi-answer-choices input');first.setCustomValidity('Please select Yes or No.');first.reportValidity();return;
    }
    if(!q.yesNo && !text){$('#poi-qa-status').textContent='Enter your answer before posting.';return}
    const key=index+':'+q.id;
    gate('answer',()=>{
      if(form.elements.questions.value==='post-error'){$('#poi-qa-status').textContent='Could not save your answer. Your draft is still here.';return}
      const answers=localAnswers.get(key)||[];
      if(editingAnswer){Object.assign(answers.find(a=>a.id===editingAnswer),{text,choice});}
      else {answers.push({id:crypto.randomUUID(),text,choice});}
      localAnswers.set(key,answers);answerDrafts.delete(key);
      paintQuestions();openQuestion(q.id);toast('Answer saved in this preview.');
    });
  };
  $('#poi-question-form').onsubmit=event=>{
    event.preventDefault();const text=$('#poi-question').value.trim();
    if(!text){$('#poi-qa-status').textContent='Enter your question before posting.';return}
    gate('question',()=>{
      if(form.elements.questions.value==='post-error'){$('#poi-qa-status').textContent='Could not submit your question. Your draft is still here.';return}
      localQuestions.set(index,text);questionDrafts.delete(index);$('#poi-question-form').reset();paintQuestions();
    });
  };
  async function copy(text, message='Link copied') {
    try{await navigator.clipboard.writeText(text);toast(message);return true;}
    catch{toast('Copy unavailable. Select and copy the text.');return false;}
  }
  document.querySelectorAll('[data-copy]').forEach(button=>{button.onclick=()=>copy(button.dataset.copy==='address'?lot.addr:`${lot.lat}, ${lot.lng}`,button.dataset.copy==='address'?'Address copied':'Coordinates copied')});
  $('#poi-share').onclick=async()=>{
    const url=new URL('parking-after.html?view=board&flow=poi-detail',location.href);url.searchParams.set('lot',index);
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
  // Keep the rail footer in view while the header and breadcrumb scroll away.
  const rail=$('#poi-reservation');
  function fitReservationRail() {
    if(!rail || !matchMedia('(min-width: 769px)').matches)return;
    const top=Math.max(24,Math.round(rail.getBoundingClientRect().top + window.scrollY));
    rail.style.setProperty('--poi-rail-top',top+'px');
  }
  window.addEventListener('resize',fitReservationRail);
  new ResizeObserver(fitReservationRail).observe($('#poi-listing-banner'));
  systemButtons();
  paintLot();
  fitReservationRail();
})();
