// Board deep links use the same controls as the interactive landing page.
(async () => {
  const params = new URL(location.href).searchParams;
  const step = params.get('quickStep');
  if (!step) return;
  const frame = document.querySelector('#reserve-flow');
  if (!frame.contentWindow.reserveLandingLots || frame.contentDocument.readyState !== 'complete') {
    await new Promise(resolve => frame.addEventListener('load', resolve, {once:true}));
  }
  if (step === 'quick-results') return;
  if (step === 'quick-ai-results') {
    const form = document.querySelector('[data-tl-search]');
    Object.assign(form.dataset, {price: '50', days: '3'});
    form.requestSubmit();
    return;
  }
  if (step === 'quick-details') {
    const lots = frame.contentWindow.reserveLandingLots;
    const example = lots.find(lot => lot.feedback?.reviews.length >= 3) || lots[0];
    if (example) frame.contentWindow.dispatchEvent(new CustomEvent('landing-marker', {detail:example.n}));
    return;
  }
  if (params.has('scene') && params.has('artboard')) {
    const id = params.get('booking').replace('reserve-', '');
    frame.contentWindow.dispatchEvent(new CustomEvent('landing-preview', {detail:id}));
    await import('./board-scenes.js?v=payment-add-first');
    return;
  }
  function ready(selector) {
    const find = () => document.querySelector(selector);
    if (find()) return Promise.resolve(find());
    return new Promise(resolve => {
      const observer = new MutationObserver(() => {
        const target = find();
        if (target) { observer.disconnect(); resolve(target); }
      });
      observer.observe(document.body, {childList:true, subtree:true, attributes:true});
    });
  }
  const monthly = step.includes('monthly') || step.startsWith('quick-renewal');
  if (monthly) document.querySelector('[data-tl-dropdown=booking] [data-value=Monthly]').click();
  frame.contentWindow.dispatchEvent(new CustomEvent('landing-preview', {detail:'0'}));
  const vehicle = await ready('#booking .vehicle-types [aria-checked=true]');
  if (step === 'quick-period') {
    const trigger = await ready('#start-picker');
    const scroll = trigger.closest('.booking-scroll');
    scroll.scrollTop += trigger.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 68;
    trigger.click();
    return;
  }
  if (['quick-daily','quick-monthly'].includes(step)) return;
  const withVehicle = !['quick-vehicle','quick-add'].includes(step);
  if (withVehicle) window.parkingBookingProfile = {
    usdot:'4021987',
    lastVehicle:{vehicleType:vehicle.value, 'Truck Plate #':'FL9D83K2','Trailer Plate #':'TR903','Trailer Type':'Dry Van','Driver Phone':'(555) 010-0100','Driver Email':'driver@example.com'}
  };
  const next = document.querySelector('#booking .next');
  next.click();
  if (step === 'quick-add') { document.querySelector('#booking .add-vehicle').click(); return; }
  if (step === 'quick-vehicle') return;
  if (step === 'quick-summary') { document.querySelector('#booking .order-toggle').click(); return; }
  if (step.startsWith('quick-renewal')) {
    window.parkingBookingProfile.receiptByLot = {'reserve-0': {subscriptionStarted:true}};
  }
  if (step !== 'quick-payment') window.parkingBookingProfile.savedCards = [{brand:'Visa',last4:'4242',expiry:'12/30',isDefault:true}];
  next.click();
  if (step === 'quick-payment' || step === 'quick-card') return;
  if (step === 'quick-add-card') { document.querySelector('#booking .add-card').click(); return; }
  next.click();
  if (step === 'quick-orders') next.click();
  if (['quick-cancel','quick-canceled','quick-renewal','quick-renewal-ended'].includes(step)) {
    document.querySelector('#booking [data-cancel]').click();
    if (step === 'quick-canceled' || step === 'quick-renewal-ended') document.querySelector('#booking [data-confirm-cancel]').click();
  }
})();
