function mountParkingBooking(landing, list) {
  const poiCheckout = !!landing && document.documentElement.matches('[data-booking-flow], [data-demo-gallery]');
  const page = document.createElement('article');
  page.hidden = true;
  page.id = 'booking';
  page.setAttribute('aria-labelledby', 'booking-title');
  page.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="booking-close-glyph" fill="currentColor" d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></defs></svg><div class="booking-topbar">
    <button type="button" class="booking-back" aria-label="Back to booking details"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Back</button>
    <h2 id="vehicle-step-title">Vehicle &amp; Trailer Details</h2>
  </div><div class="booking-scroll"><header><button type="button" class="dismiss booking-close" aria-label="Close booking"><svg class="bk-icon" aria-hidden="true" viewBox="0 -960 960 960"><use href="#booking-close-glyph"/></svg></button><svg class="receipt-success-mark" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="m5.4 10.1 3.1 3.1 6.2-6.5" fill="none" stroke="white" stroke-width="1.65" stroke-linecap="butt" stroke-linejoin="miter"/></svg><h2 id="booking-title"></h2><p class="receipt-email" data-field="sent" hidden></p><span class="muted" data-meta></span></header>
  <main class="booking-step-one"><section><div class="line"><h3>Hours</h3><span data-status></span></div><p data-hours></p><div data-control="hours"></div></section>
  <div class="line"><h3>Pricing &amp; Inventory</h3><button class="plain" data-refresh aria-label="Refresh preview pricing and inventory"><span>Refresh<span class="refresh-detail"> preview rates</span></span> <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg></button></div>
  <div class="field" id="vehicle-label">Vehicle Type<em>*</em></div><div data-control="vehicle"></div>
  <div class="field">Booking Type<em>*</em></div><div data-control="rates"></div>
  <label for="start-picker"><span data-period-label>Check-In</span><em>*</em></label><input id="bk-start" type="hidden"><div data-control="start"></div>
  <input id="bk-end" type="hidden"><small data-end-note><span data-duration></span> · Check-out at <span data-checkout-time></span> · Daily bills in full days</small><small data-monthly-start hidden></small>
  <div class="field" id="spaces-label">Spaces<em>*</em></div><div data-control="spaces"></div>
  <small id="spaces-stock" data-stock></small><p><small>Selecting spaces doesn't hold them. Availability is rechecked at payment.</small></p><p data-message role="status"></p></main></div>
  <div class="order-scrim" aria-hidden="true" hidden></div>
  <footer>
  <div id="booking-order" class="order-sheet" aria-label="Order details" role="region" hidden>
    <button type="button" class="order-close" aria-label="Collapse order details"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <div class="order-heading"><strong data-order-name></strong><span data-order-cycle></span></div><div data-order-city></div>
    <div class="order-date-surface" data-daily-dates><div class="order-dates"><div>Check-in<b data-arrival></b><span data-arrival-time></span></div>
      <svg class="date-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>
      <div data-departure-block>Check-out<b data-departure></b><span data-departure-time></span></div></div>
    </div>
    <div data-monthly-detail hidden>
      <div class="order-date-surface monthly-from">From<strong data-monthly-from></strong></div>
      <div data-prorated-details><div class="order-group"><h3>Recurring Billing</h3><div class="order-pair"><span>Monthly Plan</span><b data-recurring></b></div><div class="order-pair monthly-caption"><span>1st of each month</span><span>plus tax</span></div></div>
      <div class="order-group"><h3>Due Today</h3><div class="order-pair"><span>Subtotal (Prorated)</span><b data-prorated></b></div><div class="monthly-caption" data-prorated-period></div></div></div>
    </div>
    <div class="order-group order-price"><div data-daily-price><div class="order-pair"><b>Subtotal</b><b data-subtotal></b></div><div data-formula></div></div>
      <div class="order-pair order-tax"><span>Tax</span><span data-order-tax>Calculated at payment</span></div></div>
    <p class="order-terms" hidden></p>
  </div>
  <div class="line"><strong data-total-label>Total</strong><strong data-total></strong>
    <button type="button" class="plain order-toggle" aria-expanded="false" aria-controls="booking-order" hidden>View Details <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button></div><small data-booking-summary></small><small data-tax-note>Price shown does not include tax</small><button type="button" class="next">RESERVE NOW<svg class="bk-icon" aria-hidden="true" viewBox="0 -960 960 960"><path fill="currentColor" d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"/></svg></button></footer>`;
  let listOffset = 0;
  list.prepend(page);
  const el = selector => page.querySelector(selector);
  const start = el('#bk-start'), end = el('#bk-end');
  const money = value => value.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const dateKey = date => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  let week, reset = 0;
  let row, rates, discounts, cycle, quantity, stock, selectedVehicle;
  const vehicles = landing?.lot.vt;
  const vehicleName = v => v.k === 'TRUCK_ONLY' && !landing?.preserveVehicleLabels ? 'Box Truck' : v.l;
  function selectVehicle(type) {
    selectedVehicle = type;
    const offer = vehicles.find(v => vehicleName(v) === type);
    rates = {'Daily Rate': offer.d, 'Monthly Rate': offer.m};
    if (rates[cycle] == null) cycle = offer.d != null ? 'Daily Rate' : 'Monthly Rate';
  }
  function syncEnd() {
    if (!start.value) return;
    const tomorrow = new Date(start.value);
    tomorrow.setDate(tomorrow.getDate()+1);
    end.min = dateKey(tomorrow);
    if (!end.value || end.value < end.min) end.value = end.min;
  }
  function monthlyBilling(rate, vehicleType) {
    const from = new Date(start.value.slice(0,10)+'T12:00:00');
    const last = new Date(from.getFullYear(),from.getMonth()+1,0);
    const daysInMonth = last.getDate();
    const daysLeft = daysInMonth-from.getDate()+1;
    const recurringCents = Math.round(rate*100)*quantity;
    const short = date => date.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    const fullMonth = from.getDate() === 1;
    const range = daysLeft === 1 ? short(from) : short(from)+'–'+short(last);
    return {
      fullMonth,
      coverage: fullMonth ? '1 month' : range+' (prorated)',
      recurring: recurringCents/100,
      cents: Math.round(recurringCents*daysLeft/daysInMonth),
      description: fullMonth
        ? 'Monthly Subscription x '+quantity+' '+vehicleType
        : range+' ('+daysLeft+(daysLeft===1?' day)':' days)')+' × '+quantity+' '+vehicleType
    };
  }
  let staySummary;
  function update() {
    const monthly = cycle === 'Monthly Rate';
    el('[data-period-label]').textContent = monthly ? 'Start Date' : 'Booking Period';
    el('[data-end-note]').hidden = monthly;
    const startNote = el('[data-monthly-start]');
    startNote.hidden = !monthly;
    if (monthly) startNote.textContent = 'Starts '+new Date(start.value.slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
    const days = monthly ? 1 : (Date.parse(end.value)-Date.parse(start.value.slice(0,10)))/86400000;
    const duration = days >= 1 ? days + (days === 1 ? ' day' : ' days') : '—';
    el('[data-duration]').textContent = 'Duration: ' + duration;
    el('[data-checkout-time]').textContent = start.value.slice(11);
    const rules=landing?.dateRules;
    const dateAllowed=!rules || (monthly?!BookingUI.parkingDisabledDate(new Date(start.value.slice(0,10)+'T12:00:00'),rules,true):BookingUI.parkingTimeOptions(start.value.slice(0,10),rules).includes(start.value.slice(11)) && !!end.value && BookingUI.parkingOpenAt(end.value,start.value.slice(11),rules));
    const valid = start.value && days >= 1 && Number.isFinite(rates[cycle]) && stock > 0 && dateAllowed;
    const period = monthly ? (landing?.dateRules ? monthlyBilling(rates[cycle],'').coverage : '1 month') : duration;
    staySummary = period + ' · ' + quantity + (quantity === 1 ? ' Space' : ' Spaces');
    el('footer [data-booking-summary]').textContent = staySummary + ' · not include tax';
    el('[data-total-label]').textContent = monthly ? 'Monthly total' : 'Total';
    el('[data-total]').textContent = valid ? money(monthly ? monthlyBilling(rates[cycle],'').cents/100 : rates[cycle]*days*quantity) : '—';
    el('.next').disabled = !valid;
    window.renderBookingControls({page,week,rates,discounts,cycle,start:start.value,end:end.value,min:end.min || end.dataset.min,reset,quantity,stock,
      vehicleOptions:vehicles?.map(vehicleName), selectedVehicle,
      timeZoneLabel:landing?.lot.tzn,dateRules:rules,
      onVehicle:vehicles ? type=>{selectVehicle(type);update()} : undefined,
      onQuantity(delta){quantity=Math.max(1,Math.min(stock,landing?.maxSpaces || Infinity,quantity+delta));update()},
      onPeriod(arrival,departure){start.value=arrival;end.value=departure;update()},
      onCycle(value){cycle=value;update()},
      onDate(isStart,value){if(isStart){start.value=value;syncEnd()}else end.value=value;update()}
    });
    if(rules)el('[data-message]').textContent=dateAllowed?'':'Choose dates and a check-in time during the lot’s operating hours.';
  }
  const back = el('.booking-back');
  const dismiss = el('.dismiss');
  const toggle = el('.order-toggle'), sheet = el('.order-sheet');
  function displayOrder(open) {
    sheet.hidden = !open;
    el('.order-scrim').hidden = !open;
    el('.booking-scroll').inert = open;
    el('.booking-topbar').inert = open;
    if(open) sheet.scrollTop = 0;
    toggle.setAttribute('aria-expanded',String(open));
  }
  toggle.onclick = () => {
    displayOrder(sheet.hidden);
    if(!sheet.hidden) el('.order-close').focus({preventScroll:true});
  };
  function closeOrder() {
    displayOrder(false);
    toggle.focus({preventScroll:true});
  }
  el('.order-close').onclick = closeOrder;
  el('.order-scrim').onclick = closeOrder;
  page.addEventListener('keydown', e => {
    if(e.key==='Escape' && !sheet.hidden){e.preventDefault();closeOrder();}
  });
  function showStep(index, price = null) {
    const first = index === 0;
    if (poiCheckout && !first) {
      const monthly = cycle === 'Monthly Rate';
      const subtotal = monthly ? monthlyBilling(rates[cycle],orderType).cents/100 : dailyQuote.subtotal;
      el('[data-total]').textContent = money(price ? price.total : subtotal);
      el('footer [data-booking-summary]').textContent = price ? staySummary : staySummary + ' · not include tax';
      el('[data-order-tax]').textContent = price ? money(price.tax) : 'Calculated at payment';
      const terms = el('.order-terms');
      terms.hidden = !price;
      if (price) {
        const policy = monthly
          ? 'Free cancellation up to 2 hours before the start date. Once the month is running, cancelling stops the next renewal — the spot stays yours through the period you paid for.'
          : 'Free cancellation up to 2 hours before check-in. After that it counts as a no-show and is non-refundable.';
        terms.textContent = policy + " A booking can't be changed — cancel and rebook.";
      }
    }
    el('.booking-topbar').hidden = first;
    el('.booking-scroll>header').hidden = !first;
    page.setAttribute('aria-labelledby',first?'booking-title':'vehicle-step-title');
    toggle.hidden = first;
    displayOrder(false);
    el('.booking-scroll').scrollTop = 0;
  }
  function lotCity() {
    if (landing) return landing.city;
    return row.querySelector('.review-city, .tp-services-row__open + .tp-services-row__dot + span:not(.tp-services-row__dot)')?.textContent.trim() || '';
  }
  let orderType, dailyQuote;
  function dailyBreakdown(type) {
    const request = {lotId:row.dataset.servicesRow, start:start.value, end:end.value, quantity, vehicleType:type};
    // The preview can receive the booking service quote for these exact selections.
    const quote = window.parkingBookingProfile?.getDailyQuote?.(request);
    if (quote) return quote;
    const days = (Date.parse(end.value)-Date.parse(start.value.slice(0,10)))/86400000;
    const rate = rates[cycle];
    return {rate,days,quantity,vehicleType:type,subtotal:Math.round(rate*100)*days*quantity/100};
  }
  function dailyFormula(q) {
    return money(q.rate)+'/day × '+q.days+(q.days===1?' day':' days')+' × '+q.quantity+' '+q.vehicleType;
  }
  function populateOrder(type) {
    const monthly = cycle === 'Monthly Rate';
    dailyQuote = monthly ? null : dailyBreakdown(type);
    orderType = dailyQuote?.vehicleType ?? type;
    const dateLabel = value => new Date(value.slice(0,10)+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    el('[data-order-name]').textContent = row.dataset.name;
    el('[data-order-city]').textContent = lotCity();
    el('[data-order-cycle]').textContent = monthly?'Monthly':'Daily';
    el('[data-arrival]').textContent = dateLabel(start.value);
    el('[data-arrival-time]').textContent = monthly ? '' : BookingUI.formatBookingTime(start.value,start.value.slice(11));
    el('[data-daily-dates]').hidden = monthly;
    const plan = monthly ? monthlyBilling(rates[cycle],type) : null;
    el('[data-daily-price]').hidden = monthly && !plan.fullMonth;
    el('[data-monthly-detail]').hidden = !monthly;
    if (monthly) {
      el('[data-prorated-details]').hidden = plan.fullMonth;
      if (plan.fullMonth) {
        el('[data-subtotal]').textContent = money(plan.cents/100);
        el('[data-formula]').textContent = plan.description;
      }
      el('[data-monthly-from]').textContent = dateLabel(start.value);
      el('[data-recurring]').textContent = money(plan.recurring);
      el('[data-prorated]').textContent = money(plan.cents/100);
      el('[data-prorated-period]').textContent = plan.description;
    }
    el('[data-departure-block]').hidden = monthly;
    if(!monthly){
      el('[data-departure]').textContent = dateLabel(end.value);
      el('[data-departure-time]').textContent = BookingUI.formatBookingTime(end.value,start.value.slice(11));
    }
    if (dailyQuote) {
      el('[data-total]').textContent = el('[data-subtotal]').textContent = money(dailyQuote.subtotal);
      el('[data-formula]').textContent = dailyFormula(dailyQuote);
    }
  }
  const firstMain = el('main');
  const secondMain = document.createElement('main');
  secondMain.className = 'booking-step-two';
  secondMain.hidden = true;
  firstMain.after(secondMain);
  const paymentMain = document.createElement('main');
  paymentMain.className = 'booking-step-two booking-payment';
  paymentMain.hidden = true;
  secondMain.after(paymentMain);
  const nextButton = el('.next');
  const footer = el('footer');
  let draft, validateVehicles;
  const orders = [];
  const savedLots = landing?.savedLots ?? window.parkingSavedLots;
  const previewAddresses = {
    '11280844':'725 E Wintergreen Rd, Hutchins, TX 75141',
    '11158094':'2386 Fulghum Rd, Hutchins, TX 75141',
    '11153900':'5307 Bluebird Ave, Dallas, TX 75237',
    '11281491':'2400 W Marshall Dr, Grand Prairie, TX 75051'
  };
  function firstStep() {
    promo.hidden=true;
    page.classList.remove('showing-receipt','receipt-booked');
    el('.receipt-email').hidden=true;
    el('[data-meta]').hidden=false;
    footer.hidden=false;
    paymentMain.replaceChildren(); paymentMain.hidden=true; nextButton.hidden=false;
    secondMain.hidden=true; firstMain.hidden=false;
    showStep(0);
    footer.classList.add('reservation-summary');
    nextButton.firstChild.textContent='RESERVE NOW';
    nextButton.onclick = openVehicles;
  }
  function openVehicles() {
    paymentMain.replaceChildren(); paymentMain.hidden=true; nextButton.hidden=false;
    el('#vehicle-step-title').textContent='Vehicle & Trailer Details';
    back.setAttribute('aria-label','Back to booking details');
    const type=el('[data-control="vehicle"] [role="radio"][aria-checked="true"]').value;
    validateVehicles=BookingUI.vehicleStep(secondMain,type,quantity,draft,window.parkingBookingProfile);
    firstMain.hidden=true;secondMain.hidden=false;
    populateOrder(type);
    showStep(1);
    back.focus({preventScroll:true});
    nextButton.firstChild.textContent='CONTINUE';
    nextButton.onclick=()=>{displayOrder(false);if(validateVehicles()) openPayment()};
  }
  function openPayment() {
    secondMain.hidden=true; paymentMain.hidden=false;
    el('#vehicle-step-title').textContent='Add A Card To Confirm';
    back.setAttribute('aria-label','Back to Vehicle & Trailer Details');
    const price=receiptPrice();
    showStep(2, price);
    BookingUI.paymentStep(paymentMain,draft,window.parkingBookingProfile,submit=>{
      nextButton.hidden=!submit;
      nextButton.firstChild.textContent='PAY '+money(price.total);
      nextButton.onclick=submit;
    },card=>openConfirmation(price,card));
    back.focus({preventScroll:true});
  }
  function receiptPrice() {
    const monthly=cycle==='Monthly Rate';
    const units=monthly ? 1 : dailyQuote.days;
    const rateRow=[...row.querySelectorAll('.review-rate-row')].find(item=>item.querySelector('.review-rate-label').textContent.trim()===cycle);
    const originalText=rateRow?.querySelector('.review-rate-original')?.textContent;
    const unit=originalText ? Number(originalText.replace(/[^0-9.]/g,'')) : (dailyQuote?.rate ?? rates[cycle]);
    // Use integer cents throughout. The preview fixture's tax keeps the existing $27.06 single-day example.
    const subtotal=monthly ? monthlyBilling(unit,'').cents : (originalText ? Math.round(unit*100)*units*dailyQuote.quantity : Math.round(dailyQuote.subtotal*100));
    const net=monthly ? monthlyBilling(rates[cycle],'').cents : Math.round(dailyQuote.subtotal*100);
    const fields=window.parkingBookingProfile?.receiptByLot?.[row.dataset.servicesRow] || {};
    const coupon=Math.min(net, Math.max(0,Math.round((fields.coupon || 0)*100)));
    const payable=window.parkingBookingProfile?.payableByLot?.[row.dataset.servicesRow];
    const tax=Number.isFinite(payable) ? Math.round(payable*100)-net+coupon : Math.round((fields.tax ?? .56)*100);
    return {monthlyUnit:monthly ? unit : null,subtotal:subtotal/100,discount:(subtotal-net)/100,tax:tax/100,coupon:coupon/100,total:(net-coupon+tax)/100,
      formula:monthly ? monthlyBilling(unit,orderType).description : dailyFormula({...dailyQuote,rate:unit})};
  }
  function openConfirmation(price,card) {
    const lotId=row.dataset.servicesRow;
    const fields=window.parkingBookingProfile?.receiptByLot?.[lotId] || {};
    const created=new Date();
    const timestamp=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(created);
    const arrival=start.value.slice(0,10);
    const fullDate=new Date(arrival+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    const vehicles=draft.selectedVehicles.map(index=>({...draft.vehicles[index]}));
    const emails=[...new Set(vehicles.map(v=>v['Driver Email']).filter(Boolean))];
    const read=selector=>el(selector).textContent;
    const address=fields.address || landing?.lot.addr || previewAddresses[lotId] || read('[data-order-city]');
    const monthly=cycle==='Monthly Rate';
    const nextMonth=new Date(arrival+'T12:00:00');
    nextMonth.setDate(1);
    nextMonth.setMonth(nextMonth.getMonth()+1);
    const fee=Math.min(price.total,Math.max(0,fields.cancellationFee ?? 0));
    const order={
      monthly,
      planAmount:monthly ? money(fields.recurringTotal ?? (monthlyBilling(price.monthlyUnit,orderType).recurring+price.tax))+' incl. tax' : '',
      subscriptionStatus:monthly ? (fields.subscriptionStatus ?? 'Active') : '',
      nextDue:fields.nextPaymentDue ?? (nextMonth.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+', '+nextMonth.getFullYear()),
      cancelFee:money(fee ? -fee : 0),refundTotal:money(price.total-fee),
      refundKind:fee===0?"full":fee===price.total?"none":"partial",
      refundNote:fields.refundNote || (fee===0?'Full refund applies.':'The cancellation fee is deducted from your refund.'),
      city:lotCity(),paymentLabel:card?.last4 ? (card.brand || 'Card')+' •••• '+card.last4 : '',
      lot:row,lotId,vehicles,type:orderType,dot:draft['USDOT #'],cancelled:false,
      name:row.dataset.name,
      meta:[row.dataset.distance && row.dataset.distance+' mi',row.querySelector('.review-city + span:not(.tp-services-row__dot)')?.textContent,read('[data-order-city]')].filter(Boolean).join(' · '),
      address,entrance:fields.entrance || (landing ? 'Not provided' : 'Santa Fe Ave gate · keypad on the driver side'),
      hours:fields.gateHours || (row.querySelector('.tp-services-row__open')?.textContent.trim() || 'Hours unavailable')+' · '+(landing?.lot.tzn || 'Central')+' time',
      phone:fields.phone || (landing ? '' : '(213) 555-0148'),code:String(fields.gateCode ?? '').trim(),
      sent:'Also sent to '+emails.join(', '),
      instructions:fields.instructions || 'Enter it at the keypad on the Santa Fe Ave gate.',
      arrival:read('[data-arrival]'),arrivalTime:read('[data-arrival-time]'),
      departure:cycle==='Monthly Rate'?'':read('[data-departure]'),departureTime:read('[data-departure-time]'),
      number:fields.orderNumber || 'TP'+created.getTime()+String(orders.length+1),
      created:fields.createdOn || timestamp,paid:fields.paidOn || timestamp,
      checkIn:monthly ? (fields.checkIn ?? fullDate) : fullDate+' at '+read('[data-arrival-time]'),subtotal:money(price.subtotal),formula:price.formula,
      tax:money(price.tax),discount:money(-price.discount || 0),coupon:money(-price.coupon || 0),total:money(price.total)
    };
    orders.unshift(order);
    if(monthly){
      const localDay=created.toLocaleDateString('en-CA',{timeZone:'America/Chicago'});
      const shortDay=date=>date.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
      const firstDay=new Date(arrival+'T12:00:00');
      const lastDay=new Date(nextMonth.getFullYear(),nextMonth.getMonth(),0);
      const paidDay=new Date((fields.paymentDate || localDay)+'T12:00:00');
      order.subscriptionStarted=fields.subscriptionStarted ?? (arrival<=localDay);
      order.initialLabel=firstDay.getDate()===1?'Initial Monthly Payment':'Initial Prorated Payment';
      order.initialPeriod='Paid on '+shortDay(paidDay)+' for period '+shortDay(firstDay)+' - '+shortDay(lastDay)+'.';
      order.subscriptionRefundNote='You canceled before your parking start date. Your previous payment will be fully refunded, and no monthly subscription charge will be billed on '+nextMonth.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'.';
    }
    renderReceipt(order);
  }
  function receiptShell(title) {
    showStep(0);
    page.classList.add('showing-receipt');
    promo.hidden=true;
    page.classList.remove('receipt-booked');
    el('.receipt-email').hidden=true;
    el('#booking-title').textContent=title;
    el('[data-meta]').hidden=true;
    paymentMain.replaceChildren();
    dismiss.focus({preventScroll:true});
  }
  const receiptScroll=el('.booking-scroll');
  function syncReceiptHeader() {
    if(!page.classList.contains('receipt-booked'))return;
    const offset=Math.max(0,receiptScroll.scrollTop);
    receiptScroll.style.setProperty('--receipt-offset',offset+'px');
    receiptScroll.style.setProperty('--receipt-progress',Math.min(1,offset/80));
  }
  receiptScroll.addEventListener('scroll',syncReceiptHeader,{passive:true});
  function celebrateReceipt() {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const header=el('.booking-scroll>header');
    header.querySelector('.receipt-confetti')?.remove();
    const layer=document.createElement('span');
    layer.className='receipt-confetti';
    layer.setAttribute('aria-hidden','true');
    header.prepend(layer);
    const colors=['#1688ca','#23ae87','#efbd53','#9280d6'];
    const animations=[];
    for(let i=0;i<20;i++){
      const strip=document.createElement('i');
      strip.style.left=((i+Math.random())*5)+'%';
      strip.style.background=colors[i%colors.length];
      layer.append(strip);
      const drift=Math.round(Math.random()*48-24);
      const fall=header.clientHeight+14;
      animations.push(strip.animate([
        {transform:'rotate(12deg)',opacity:0},
        {opacity:.8,offset:.15},
        {transform:'translate('+drift+'px,'+fall+'px) rotate('+ (i%2 ? 200 : -230) +'deg)',opacity:0}
      ],{duration:950+Math.random()*420,delay:Math.random()*220,easing:'ease-out'}).finished);
    }
    Promise.allSettled(animations).then(()=>layer.remove());
  }
  function renderReceipt(order) {
    receiptShell(order.cancelled?'Order Details':'Parking Reserved!');
    receiptScroll.scrollTop=0;
    if(!order.cancelled){
      page.classList.add('receipt-booked');
      syncReceiptHeader();
      if (showAppOffer) showRoutingOffer(order);
      el('.receipt-email').textContent=order.sent;
      el('.receipt-email').hidden=false;
      celebrateReceipt();
    }
    footer.hidden=false;
    nextButton.firstChild.textContent='VIEW IN ORDERS';
    nextButton.onclick=showOrders;
    focusLot(order.lot);
    paymentMain.append(document.querySelector('#booking-receipt').content.cloneNode(true));
    el('[data-route]').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(order.address);
    el('[data-call]').hidden=!order.phone;
    el('[data-call]').href='tel:'+order.phone.replace(/[^\d+]/g,'');
    let save=el('[data-save]');
    const sourceSave = order.lot.querySelector('.tp-services-lot__save');
    if (sourceSave) {
      const sharedSave = sourceSave.cloneNode(true);
      sharedSave.setAttribute('data-save', '');
      if (!sharedSave.querySelector('span')) sharedSave.append(document.createElement('span'));
      save.replaceWith(sharedSave);
      save = sharedSave;
    }
    save.dataset.lotId=order.lotId;
    const selected=savedLots.has(order.lotId);
    save.setAttribute('aria-pressed',String(selected));
    save.setAttribute('aria-label',selected?'Remove '+order.name+' from Saved':'Save '+order.name);
    save.querySelector('span').textContent=selected?'SAVED':'SAVE';
    save.onclick=()=>{
      savedLots.toggle(order.lotId);
      const active=savedLots.has(order.lotId);
      save.setAttribute('aria-pressed',String(active));
      save.setAttribute('aria-label',active?'Remove '+order.name+' from Saved':'Save '+order.name);
      save.querySelector('span').textContent=active?'SAVED':'SAVE';
    };
    for(const vehicle of order.vehicles){
      const card=document.createElement('div');
      card.className='vehicle-record receipt-vehicle';
      const body=document.createElement('div'),plate=document.createElement('strong');
      plate.textContent=String((order.type==='Trailer Only'?vehicle['Trailer Plate #']:vehicle['Truck Plate #']) || '').toUpperCase();
      body.append(plate);
      const lines=[order.type,order.dot && 'USDOT # '+order.dot,vehicle['Trailer Type'],vehicle['Truck Make']].filter(Boolean);
      const summary=document.createElement('small');summary.textContent=lines.join(' · ');body.append(summary);
      if(order.type==='Truck + Trailer' && vehicle['Trailer Plate #']){
        const trailer=document.createElement('small');trailer.textContent='Trailer Plate # '+vehicle['Trailer Plate #'];body.append(trailer);
      }
      card.append(body);el('[data-vehicle-list]').append(card);
    }
    if(order.cancelled){
      const location=el('.receipt-location');
      const details=el('.receipt-details');
      details.querySelectorAll('dl:not(:first-of-type)').forEach(line=>line.remove());
      paymentMain.replaceChildren(document.querySelector('#booking-canceled').content.cloneNode(true),details,location,el('.receipt-vehicles'));
      el('.receipt-refund').dataset.refund=order.refundKind;
      if(order.refundKind==='none'){
        el('.canceled-intro p').textContent=order.refundNote;
        el('.refund-progress li:last-child span').textContent='No refund due';
      }
      if(order.refundKind!=='full')el('[data-fee-label]').textContent='Late Cancellation Fee';
      nextButton.firstChild.textContent='BOOK PARKING AGAIN';
      nextButton.onclick=()=>show(order.lot);
    }
    for(const field of paymentMain.querySelectorAll('[data-field]'))field.textContent=order[field.dataset.field];
    const receiptIcon = el('.receipt-poi > img');
    const sourcePoiIcon = order.lot.querySelector('.tp-services-lot__poi');
    if (receiptIcon && sourcePoiIcon) receiptIcon.src = sourcePoiIcon.src;
    if(order.cancelled)return;
    for(const field of ['discount','coupon'])el('[data-field='+field+']').toggleAttribute('data-credit',order[field].startsWith('-'));
    const hasCode=order.code!=='';
    el('.receipt-gate-heading h3').hidden=!hasCode;
    el('.receipt-code').hidden=!hasCode;
    el('.receipt-staff').hidden=hasCode;
    el('.receipt-dates').hidden=order.monthly;
    el('.receipt-plan').hidden=!order.monthly;
    el('[data-plan-status]').textContent=order.subscriptionStatus;
    const cancel=el('[data-cancel]'),confirm=el('.receipt-cancel');
    bindReceiptCancellation(cancel,confirm,order,async ()=>{
        await window.parkingBookingProfile?.cancelOrder?.(order.number);
        if(order.monthly && order.subscriptionStarted){
          order.renewalStopped=true;
          order.subscriptionStatus='Renewal canceled';
          order.nextDue='No further payments';
          renderReceipt(order);
          return;
        }
        order.canceledAt=new Date().toLocaleString('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'});
        order.cancelled=true;
        renderReceipt(order);
    });
  }
  function showOrders() {
    receiptShell('Orders');
    footer.hidden=true;
    for(const order of orders){
      const item=document.createElement('button'),title=document.createElement('strong'),summary=document.createElement('small');
      item.type='button';item.className='receipt-order-item';title.textContent=order.name;
      summary.textContent=[order.cancelled?'Canceled':'Booked',order.arrival,order.total].join(' · ');
      item.append(title,summary);item.onclick=()=>renderReceipt(order);paymentMain.append(item);
    }
  }
  const mapColumn = !landing && document.querySelector('.tp-services-map');
  const focusMap = document.createElement('div');
  focusMap.className = 'booking-focus-map';
  if (mapColumn) mapColumn.append(focusMap);
  let mapZoomLevel = 0;
  if (mapColumn) mountParkingMapControls(mapColumn, {
    value: () => mapZoomLevel,
    min: () => -1,
    max: () => 4,
    step: direction => {
      mapZoomLevel = Math.min(4, Math.max(-1, mapZoomLevel + direction));
      mapColumn.style.setProperty('--parking-map-scale', String(1.25 ** mapZoomLevel));
    }
  });
  const selectedMarker = document.createElement('img');
  selectedMarker.className = 'booking-focus-pin';
  focusMap.append(selectedMarker);
  const promo=document.createElement('aside');
  promo.className='routing-offer';
  promo.hidden=true;
  promo.setAttribute('aria-labelledby','routing-offer-title');
  promo.innerHTML=`<button type="button" class="offer-close" aria-label="Close trial offer"><svg width="17" height="17" viewBox="0 -960 960 960" aria-hidden="true"><use href="#booking-close-glyph"/></svg></button>
    <img class="routing-art" src="assets/reserve-map/truck-routing.png?v=clean-frame" alt="Truck route with bridge height and weight restrictions">
    <div class="routing-copy"><h2 id="routing-offer-title">Get Turn-by-Turn Truck Navigation to This Lot</h2>
    <p data-destination></p>
    <div class="trial-summary"><div class="trial-terms"><p>$0 Today • 7-Day Free Trial</p><p class="trial-cancel-note">Cancel Any Time</p></div>
    <div class="trial-card"><span>On the card you just used</span><strong></strong></div></div>
    <button type="button" data-trial>START MY FREE TRIAL</button><p role="status" hidden></p>
    <p class="trial-plans">Prefer to pay yearly? <a href="https://truckerpath.com/pricing">See Plans</a></p>
    <small>Start with a 7-day free trial, then $29.99 per month. By continuing, you agree to the <a href="https://truckerpath.com/privacy-policy">Privacy Policy</a> and <a href="https://truckerpath.com/terms-of-service">Terms of Service</a>.</small>
    </div>`;
  const showAppOffer = landing?.showAppOffer !== false && !new URLSearchParams(location.search).has('returnToPoi');
  if (showAppOffer) (landing ? el('.booking-scroll') : focusMap).append(promo);
  function showRoutingOffer(order) {
    promo.hidden=!!order.promoDismissed;
    promo.querySelector('[data-destination]').textContent=(order.city ? order.city+'. ' : '')+'Truck-safe routes around low bridges and weight limits, all the way to the gate.';
    promo.querySelector('.trial-card').hidden=!order.paymentLabel;
    promo.querySelector('.trial-card strong').textContent=order.paymentLabel;
    const status=promo.querySelector('[role=status]');
    status.hidden=true;
    promo.querySelector('[data-trial]').onclick=()=>{
      status.hidden=false;
      status.textContent='Preview only. No subscription has been started.';
    };
    promo.querySelector('.offer-close').onclick=()=>{
      order.promoDismissed=true; promo.hidden=true; dismiss.focus({preventScroll:true});
    };
  }
  function focusLot(lot) {
    selectedMarker.src = lot.dataset.parkingKind === 'full' ? 'assets/pin-parking-full.svg' : 'assets/reserve-map/booking-pin.svg';
    selectedMarker.alt = lot.dataset.name;
  }
  function show(lot) {
    draft={vehicles:[]};firstStep();
    row = lot;
    const read = s => row.querySelector(s)?.textContent.trim() || '';
    el('#booking-title').textContent = row.dataset.name;
    el('#booking-title').classList.add('parking-poi-title');
    el('#booking-title').tabIndex = 0;
    let poiIcon = el('[data-booking-poi-icon]');
    const sourceIcon = row.querySelector('.tp-services-lot__poi');
    if (!poiIcon && sourceIcon) {
      poiIcon = sourceIcon.cloneNode(true);
      poiIcon.setAttribute('data-booking-poi-icon', '');
      el('#booking-title').before(poiIcon);
    }
    if (poiIcon && sourceIcon) poiIcon.src = sourceIcon.src;
    const meta = el('[data-meta]');
    const rating = row.querySelector('.tp-data-rating');
    meta.replaceChildren();
    if (rating) meta.append(rating.cloneNode(true));
    const city = document.createElement('span');
    city.textContent = lotCity(); if (city.textContent) meta.append(city);
    const status = read('.tp-services-row__open-state');
    const badge = el('[data-status]');
    badge.textContent = status.toUpperCase();
    badge.className = status === 'Open' ? 'open' : '';
    const hours = read('.tp-services-row__open') || 'Hours unavailable';
    const weekday = new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:landing?.timeZone || 'America/Chicago'}).format(new Date());
    el('[data-hours]').textContent = weekday + ' · ' + hours;
    week = []; reset++;
    for (const day of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']) {
      week.push([day,day === weekday || (row.dataset.name.includes('24/7') && hours === 'Open 24 hours') ? hours : 'Hours unavailable']);
    }
    if (landing?.week) week = landing.week;
    rates = {};
    discounts = {};
    row.querySelectorAll('.review-rate-row').forEach(rateRow => {
      const readAmount=selector=>{
        const text=rateRow.querySelector(selector)?.textContent.match(/[\d,.]+/);
        return text ? Number(text[0].replaceAll(',','')) : NaN;
      };
      const label=rateRow.querySelector('.review-rate-label').textContent.trim();
      const amount=readAmount('.review-rate-amount');
      if(!Number.isFinite(amount)) return;
      rates[label]=amount;
      const original=readAmount('.review-rate-original');
      if(original>amount){
        const percent=((original-amount)/original).toLocaleString('en-US',{style:'percent',maximumFractionDigits:1});
        discounts[label]={original,label:rateRow.querySelector('.review-rate-discount')?.textContent.trim() || percent+' OFF'};
      }
    });
    cycle = Object.keys(rates)[0];
    const sceneParams = new URLSearchParams(location.search);
    const showSpacesLimit = sceneParams.has('artboard') && sceneParams.get('scene') === 'spaces';
    stock = showSpacesLimit ? 2 : Number(row.dataset.left) || 0;
    if (vehicles) {
      const wanted = landing.cycle + ' Rate';
      const field = landing.cycle === 'Monthly' || !rates['Daily Rate'] ? 'm' : 'd';
      const available = vehicles.filter(v => v[field] != null);
      const cheapest = available.sort((a,b)=>a[field]-b[field])[0];
      const offer = vehicles.find(v=>v.k===landing.vehicle) || cheapest || vehicles[0];
      cycle = wanted in rates ? wanted : cycle;
      selectVehicle(vehicleName(offer));
    }
    quantity=Math.min(landing?.spaces || 1, Math.max(1,stock));
    start.value=(landing?.date || dateKey(new Date()))+'T'+(landing?.time || '23:30');end.value='';syncEnd();
    if(landing?.dateRules){
      const rules=landing.dateRules;
      for(let offset=0;offset<14;offset++){
        const candidate=new Date(landing.date+'T12:00:00');candidate.setDate(candidate.getDate()+offset);
        const key=dateKey(candidate),options=BookingUI.parkingTimeOptions(key,rules);
        if(cycle==='Monthly Rate'?!BookingUI.parkingDisabledDate(candidate,rules,true):options.length){
          start.value=key+'T'+(options.includes(landing.time)?landing.time:options[0] || '12:00');break;
        }
      }
      end.value='';syncEnd();
      for(let offset=0;offset<14&&!BookingUI.parkingOpenAt(end.value,start.value.slice(11),rules);offset++){
        const checkout=new Date(end.value+'T12:00:00');checkout.setDate(checkout.getDate()+1);end.value=dateKey(checkout);
      }
    }
    if (landing?.days > 1 && cycle === 'Daily Rate') {
      const departure = new Date(start.value);
      departure.setDate(departure.getDate() + landing.days);
      end.value = dateKey(departure);
    }
    el('[data-stock]').textContent=showSpacesLimit ? '2 spaces left today' : read('.tp-services-lot__avail-label');
    el('[data-message]').textContent='';update();if(page.hidden) listOffset=list.scrollTop;page.hidden=false;if (!landing) document.body.classList.add('booking-active');list.scrollTop=0;focusLot(lot);dismiss.focus({preventScroll:true});
  }
  back.onclick = () => {
    if (!paymentMain.hidden) {openVehicles();return;}
    firstStep();
    dismiss.focus({preventScroll:true});
  };
  dismiss.onclick = () => {
    if (landing) {landing.close();return;}
    const returnQuery=new URLSearchParams(location.search).get('returnToPoi');
    const detail=new URL('parking-poi-detail.html',location.href);
    const source=document.referrer ? new URL(document.referrer) : null;
    const fromDetail=source?.origin===detail.origin && source.pathname===detail.pathname;
    if(returnQuery!==null || fromDetail){
      detail.search=returnQuery ?? source.search;
      location.replace(detail.href);
      return;
    }
    if(history.state?.fromParking) history.back();
    else {const url = new URL(location.href); url.searchParams.delete('booking'); url.searchParams.delete('scene'); history.replaceState(null,'',url); transitionRoute()}
  };
  start.oninput=()=>{syncEnd();update()}; end.oninput=update;
  const refreshNotice = document.createElement('div');
  refreshNotice.className = 'booking-refresh-toast';
  refreshNotice.setAttribute('role','status');
  document.body.append(refreshNotice);
  let refreshTimeout;
  el('[data-refresh]').onclick = () => {
    clearTimeout(refreshTimeout);
    refreshNotice.textContent = 'Availability refreshed';
    refreshTimeout = setTimeout(() => { refreshNotice.textContent = ''; }, 3000);
  };
  function route() {
    const id = new URL(location.href).searchParams.get('booking');
    const lot = [...document.querySelectorAll('[data-services-row]')].find(item=>item.dataset.servicesRow===(id==='1'?'11158094':id));
    if(id && lot?.dataset.reviewReservable==='true') show(lot);
    else if(!page.hidden) {page.hidden=true;document.body.classList.remove('booking-active');list.scrollTop=listOffset;row?.querySelector('.tp-services-lot__actions a')?.focus({preventScroll:true})}
  }
  function transitionRoute() {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(route);
    } else {
      route();
    }
  }
  if (landing) {
    show(landing.row);
    return () => {
      for (const dialog of page.querySelectorAll('dialog[open]')) dialog.close();
      window.unmountBookingControls(page);
      clearTimeout(refreshTimeout);
      refreshNotice.remove();
      page.remove();
    };
  }
  for(const a of document.querySelectorAll('.tp-services-lot__actions a')){
    if(a.textContent.trim()!=='Reserve Now') continue;
    const url = new URL(location.href); url.searchParams.set('booking',a.closest('[data-services-row]').dataset.servicesRow);
    a.href=url; a.removeAttribute('target');
    a.onclick=e=>{e.preventDefault();history.pushState({fromParking:true},'',url);transitionRoute()};
  }
  window.addEventListener('popstate', transitionRoute);
  route();
}

if (document.querySelector('.tp-services-list') && !document.querySelector('[data-tl-results-section]')) {
  mountParkingBooking(window.frameElement?.bookingContext, document.querySelector('.tp-services-list'));
}
