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
 function filter(){
  const rows=$$('.oa-orders-table tbody tr');
  const query=$('#order-search').value.trim().toLowerCase();
  const selected=$('#order-filter').value;
  let count=0;
  for(const row of rows){
   row.hidden=!row.dataset.search.includes(query) || (selected!=='all' && row.dataset.orderStatus!==selected);
   if(!row.hidden)count++;
  }
  $('.oa-orders-table').hidden=count===0;
  $('#orders-empty').hidden=count>0 || rows.length===0;
  $('#orders-unbooked').hidden=rows.length>0;
  $('.oa-filter-tools').hidden=rows.length===0;
  $('#orders-count').textContent=`${count} order${count===1?'':'s'}`;
  $('.oa-tab>span').textContent=rows.length;
 }
 if(page==='orders'){
  if(params.get('state')==='empty')$('.oa-orders-table tbody').replaceChildren();
  filter();
 }
 $('#order-search')?.addEventListener('input',filter);$('#order-filter')?.addEventListener('change',filter);
 let orderKind=params.get('order')||'book';
 function status(text,kind){return `<span class="oa-status oa-status--${kind}">${text}</span>`}
 function paintOrder(){
  if(page!=='order-detail')return;
  if(orderKind==='fail'){
   $('.oa-heading h1').textContent='Order #118774';$('.oa-heading p').textContent='Monthly parking · since Sep 18, 2026';$('#order-status').innerHTML=status('Payment failed','failed');$('.oa-order-intro>span:last-child').textContent='Monthly parking · 2 spaces';$('#payment-failed').hidden=false;$('#gate-card').hidden=true;$('#cancel-section').hidden=true;
   $('#booking-details .oa-facts').innerHTML='<div><dt>Start date</dt><dd>Sep 18, 2026</dd></div><div><dt>Booking type</dt><dd>Monthly subscription</dd></div><div><dt>Spaces reserved</dt><dd>2 spaces</dd></div><div><dt>Vehicle type</dt><dd>Truck + Trailer</dd></div>';
   $('#payment-details .oa-payment-lines').innerHTML='<div><dt>Monthly parking <small>2 spaces</small></dt><dd>$390.00</dd></div><div class="oa-payment-total"><dt>Amount due</dt><dd>$390.00</dd></div><div><dt>Card attempted</dt><dd>Visa ···· 5556</dd></div>';
   $('#driver-details .oa-section-head h2').textContent='Drivers & vehicles (2)';$('#driver-details .oa-facts').innerHTML='<div><dt>Vehicle 1 · Truck + Trailer</dt><dd>6LIK274 · Dry Van<br>Trailer 4XY1234</dd></div><div><dt>Driver 1</dt><dd>(555) 555-0123<br>alex.driver@example.com</dd></div><div><dt>Vehicle 2 · Truck + Trailer</dt><dd>7KJD881 · Reefer<br>Trailer 5RT2210</dd></div><div><dt>Driver 2</dt><dd>(555) 555-0188<br>mike.r@example.com</dd></div><div><dt>USDOT #</dt><dd>3104527</dd></div>';$('.oa-location-card h3').textContent='Truck Parking at Pac Anchor';$('.oa-location-card>p').textContent='Long Beach, CA';$('.oa-location-card>.oa-text-link').hidden=true;$('.oa-location-actions a:last-child').hidden=true;$('.oa-location-actions a:first-child').href='https://truckerpath.com/truck-route-planner/result?d='+encodeURIComponent($('.oa-location-card>p').textContent);
  }else if(['refunded','completed'].includes(orderKind)){
   const refund=orderKind==='refunded';$('.oa-heading h1').textContent=refund?'Order #093311':'Order #087120';$('.oa-heading p').textContent=refund?'Booked on Oct 10, 2026':'Booked in the Trucker Path app';$('#order-status').innerHTML=status(refund?'Refunded':'Completed',orderKind);$('#gate-card').hidden=true;$('#cancel-section').hidden=true;$('.oa-location-card h3').textContent=refund?'Premium Parking NW Arkansas':'Love’s Travel Stop #512';$('.oa-location-card>p').textContent=refund?'Springdale, AR':'Memphis, TN';$('.oa-location-card>.oa-text-link').hidden=true;$('.oa-location-actions a:last-child').hidden=true;$('.oa-location-actions a:first-child').href='https://truckerpath.com/truck-route-planner/result?d='+encodeURIComponent($('.oa-location-card>p').textContent);
   const facts=$$('#booking-details dd');facts[0].textContent=refund?'Oct 12, 2026 · 3:30 PM CDT':'Oct 3, 2026 · 3:30 PM CDT';facts[1].textContent=refund?'Oct 13, 2026 · 3:30 PM CDT':'Oct 4, 2026 · 3:30 PM CDT';$('#booking-details .oa-fact-note').textContent='All times are local to the parking location (Central).';
   $('#payment-details .oa-payment-lines').innerHTML=`<div class="oa-payment-total"><dt>Total paid</dt><dd>${refund?'$16.20':'$25.00'}</dd></div><div><dt>Payment method</dt><dd>Visa ···· 5556</dd></div>`;
   if(refund){$('#refund-summary').hidden=false;$('#refund-summary dd').textContent='$16.20'}
  }
 }
 paintOrder();
 let cards=[{id:1,brand:'Visa',last4:'5556',expiry:'09/27',default:true},{id:2,brand:'Mastercard',last4:'4410',expiry:'01/27',default:false}];
 function renderCards(){if(!$('#payment-cards'))return;$('#payment-cards').innerHTML=cards.map(card=>`<div class="oa-payment-card"><span class="oa-card-brand ${card.brand==='Mastercard'?'oa-card-brand--mastercard':''}" aria-label="${card.brand}">${card.brand==='Visa'?'VISA':''}</span><div class="oa-card-copy"><strong>${card.brand} ···· ${card.last4}</strong><small>Expires ${card.expiry} · Alex Miller</small></div><div class="oa-card-actions">${card.default?status('Default','completed'):`<button class="oa-text-link" data-action="default-card" data-card="${card.id}">Set as default</button>`}<button class="oa-text-link ${card.default?'':'oa-danger-link'}" data-action="remove-card" data-card="${card.id}" ${card.default?'disabled title="Set another card as default before removing this card."':''}>Remove</button></div></div>`).join('')}
 renderCards();
 function download(filename,content,type){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 document.addEventListener('click',async event=>{
  const target=event.target.closest('[data-action],[data-tp-account-logout]');if(!target)return;const action=target.dataset.action||(target.hasAttribute('data-tp-account-logout')?'logout':'');
  if(action==='close-dialog'){close();return}
  if(action==='clear-filters'){$('#order-search').value='';$('#order-filter').value='all';filter()}
  if(action==='copy-code'){try{await navigator.clipboard.writeText($('#gate-code').textContent);toast('Gate code copied')}catch{toast('Your gate code is 4417')}}
  if(action==='receipt'){
   const summary=esc($('.oa-heading h1').textContent),payment=esc($('#payment-details').innerText),booking=esc($('#booking-details').innerText);
   download('trucker-path-receipt.html',`<!doctype html><html><meta charset="utf-8"><title>${summary} · Receipt</title><body style="font:16px/1.7 sans-serif;max-width:700px;margin:60px auto;padding:24px"><img src="${new URL('assets/web/svg/logo-truckerpath.svg',location.href).href}" alt="Trucker Path" width="180"><h1>${summary}</h1><pre style="font:inherit;white-space:pre-wrap">${booking}\n\n${payment}</pre><p>Local preview · Sample receipt</p></body></html>`,'text/html')
  }
  if(action==='cancel-order')modal('Cancel this reservation?','<p>You’ll receive a full refund because this cancellation is more than 2 hours before check-in. Your gate code will no longer work for this booking.</p><dl class="oa-payment-lines"><div><dt>Amount paid</dt><dd>$21.65</dd></div><div><dt>Cancellation fee</dt><dd>$0.00</dd></div><div class="oa-payment-total"><dt>Refund to Visa ···· 5556</dt><dd>$21.65</dd></div></dl>',btn('Keep reservation','close-dialog')+btn('Cancel reservation','confirm-cancel',true));
  if(action==='confirm-cancel'){close();$('#order-status').innerHTML=status('Refunded','refunded');$('#gate-card').hidden=true;$('#cancel-section').hidden=true;$('#refund-summary').hidden=false;toast('Reservation cancelled. Refund of $21.65 is processing.')}
  if(action==='retry-payment')modal('Retry monthly payment','<p>Pay the existing $390.00 balance for Truck Parking at Pac Anchor. The selected card will also be used for future renewals.</p><label class="tp-site-field"><span class="tp-site-field__label">Payment method</span><select class="tp-site-select"><option>Visa ···· 5556</option><option>Mastercard ···· 4410</option></select></label>',btn('Not now','close-dialog')+btn('Retry $390.00 payment','confirm-retry',true));
  if(action==='confirm-retry'){close();$('#order-status').innerHTML=status('Booked','booked');$('#payment-failed').hidden=true;$('#payment-details .oa-payment-total dt').textContent='Total paid';toast('Payment successful. Your monthly parking is renewed.')}
  if(action==='edit-profile')modal('Edit profile',`<form id="profile-form">${field('First name','firstName','Alex','text','required maxlength="40" autocomplete="given-name"')}${field('Last name','lastName','Miller','text','required maxlength="40" autocomplete="family-name"')}<div class="oa-dialog-actions">${btn('Cancel','close-dialog')}<button type="submit" class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light">Save changes</button></div></form>`);
  if(action==='password-reset')modal('Reset your password','<p>We’ll send a password reset link to alex.driver@example.com.</p>',btn('Cancel','close-dialog')+btn('Send reset link','send-reset',true));
  if(action==='send-reset'){close();toast('Preview: password reset email prepared for alex.driver@example.com.')}
  if(action==='add-card')modal('Add a card',`<form id="card-form"><p>Your new card will be available for parking and Trucker Path payments.</p>${field('Cardholder name','cardholder','Alex Miller','text','required autocomplete="off"')}${field('Card number','cardNumber','','text','required inputmode="numeric" placeholder="4242 4242 4242 4242" autocomplete="off" minlength="15" maxlength="23"')}<div class="oa-form-grid">${field('Expiration date','expiry','','text','required placeholder="MM/YY" pattern="(0[1-9]|1[0-2])/[0-9]{2}"')}${field('Security code','cvc','','password','required inputmode="numeric" placeholder="CVC" pattern="[0-9]{3,4}" autocomplete="off"')}</div><p class="oa-muted" style="margin:16px 0 0">Local preview — use the sample card 4242 4242 4242 4242. No payment is made.</p><p class="oa-error" id="card-error" hidden></p><div class="oa-dialog-actions">${btn('Cancel','close-dialog')}<button class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light" type="submit">Add card</button></div></form>`);
  if(action==='default-card'){cards.forEach(card=>card.default=card.id===Number(target.dataset.card));renderCards();toast('Default card updated')}
  if(action==='remove-card'){const card=cards.find(card=>card.id===Number(target.dataset.card));if(!card||card.default)return;modal('Remove this card?',`<p>${card.brand} ···· ${card.last4} will no longer be available for new bookings. If a monthly subscription renews on this card, its next renewal may fail.</p>`,btn('Keep card','close-dialog')+`<button class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light" data-action="confirm-remove" data-card="${card.id}">Remove card</button>`)}
  if(action==='confirm-remove'){cards=cards.filter(card=>card.id!==Number(target.dataset.card));renderCards();close();toast('Card removed')}
  if(action==='logout')modal('Log out?','<p>This is a local preview of your account. Your Trucker Path session stays unchanged.</p>',btn('Keep browsing','close-dialog')+btn('Preview log out','confirm-logout',true));
  if(action==='confirm-logout'){close();$('.oa-main').innerHTML=`<div class="oa-content oa-empty"><h1>You’re logged out</h1><p>Your orders and account information are waiting for you.</p><button class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-primary tp-site-button_surface-light" onclick="location.reload()">Sign back in</button></div>`}
 });
 document.addEventListener('submit',event=>{
  if(event.target.id==='profile-form'){event.preventDefault();const data=new FormData(event.target),name=`${data.get('firstName').trim()} ${data.get('lastName').trim()}`;$('#profile-name').textContent=name;$('.oa-identity strong').textContent=name;$$('[data-tp-account-name]').forEach(el=>el.textContent=name);$$('[data-tp-account-first-name]').forEach(el=>el.textContent=data.get('firstName').trim());close();toast('Profile updated')}
  if(event.target.id==='card-form'){event.preventDefault();const data=new FormData(event.target),number=String(data.get('cardNumber')).replace(/\s/g,'');if(number!=='4242424242424242'){$('#card-error').hidden=false;$('#card-error').textContent='Use the sample card number 4242 4242 4242 4242 in this preview.';return}cards.push({id:Date.now(),brand:'Visa',last4:'4242',expiry:data.get('expiry'),default:false});renderCards();close();toast('Card added')}
 });
})();
