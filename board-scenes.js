(async () => {
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  if (!params.has('artboard')) {
    const launch = document.createElement('button');
    launch.id='parking-board-entry';launch.type='button';launch.textContent='画板视图';
    const dialog=document.createElement('dialog');dialog.id='parking-board-view';
    dialog.setAttribute('aria-label','After 视图');
    let board;
    launch.onclick=async ()=>{
      dialog.showModal();
      if (!board) {
        const host=document.createElement('div');
        dialog.append(host);
        const root=host.attachShadow({mode:'open'});
        root.append(document.querySelector('#parking-board-template').content.cloneNode(true));
        const script=params.get('flow')==='poi-details-demo'
          ? import('./poi-demo-board.js?v=poi-divider-568')
          : import('./board.js?v=parking-five-1210');
        // Measure artboards only once the shadow root has its final board geometry.
        const styles=['detail-style-exploration','detail-style-exploration-2','poi-details-demo'].includes(params.get('flow'))
          ? Array.from(root.querySelectorAll('link[rel="stylesheet"]'), link => link.sheet || new Promise(resolve => {
              link.onload=link.onerror=resolve;
            }))
          : [];
        board=Promise.all([script,...styles]).then(([{initBoard}])=>initBoard(root,()=>dialog.close()));
      }
      await board;
    };
    const top=document.createElement('div'),nav=document.createElement('nav');
    top.id='parking-review-top';nav.className='review-views';nav.setAttribute('aria-label','预览视图');
    const page=document.createElement('span');page.textContent='页面预览';page.setAttribute('aria-current','page');
    nav.append(page,launch);top.append(nav);document.body.prepend(top);document.body.append(dialog);
    if(params.get('view')==='board')launch.click();
  }
  if(!scene)return;
  const one=selector=>document.querySelector(selector);
  // A frame can be offscreen. DOM mutations still run when animation frames are throttled.
  function ready(selector) {
    const el=one(selector);
    if(el)return Promise.resolve(el);
    return new Promise(resolve=>{
      const watcher=new MutationObserver(()=>{
        const target=one(selector);
        if(target){watcher.disconnect();resolve(target)}
      });
      watcher.observe(document.body,{subtree:true,childList:true,attributes:true});
    });
  }
  function centerRow(row){
    const list=one('.tp-services-list');
    list.scrollTop+=row.getBoundingClientRect().top-list.getBoundingClientRect().top-16;
  }
  function frameField(field){
    const receipt=field.closest('.receipt-booked .booking-payment');
    const scroll=one('.booking-scroll');
    scroll.scrollTop+=field.getBoundingClientRect().top-scroll.getBoundingClientRect().top-(receipt ? 64 : 72);
  }
  if(!params.has('booking')){
    const targets={ordinary:'[data-parking-kind=free]',paid:'[data-parking-kind=onsite]',tooltip:'[data-services-row="11113581"]',reservable:'#lot-11280844',dual:'#lot-11158094',photo:'#lot-11281491',discount:'#lot-11281491',full:'[data-parking-kind=full]',low:'#lot-11280844'};
    const row=targets[scene] && one(targets[scene]);
    if(row)row.dataset.boardLot='';
    if(row){
      if(scene==='low'){
        row.dataset.left='3';
        const label=row.querySelector('.tp-services-lot__avail-label');label.dataset.stockState='low';label.textContent='3 spaces left today';
      }
      centerRow(row);
      if(scene==='tooltip'){
        await document.fonts.ready;
        // Let the scroll event that dismisses old tooltips run before opening this one.
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        row.querySelector('.tp-services-lot__name').dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));
      }
    }
    if(scene==='results-tablet' || scene==='results-phone-map')one('[data-services-view-set=map]').click();
    if(scene==='list' || scene==='results-phone-list')one('[data-services-view-set=list]').click();
    if(scene==='filter')one('input[value=reservable]').click();
    if(scene==='stock')one('#showStockStates').click();
  } else {
    await ready('#booking [data-plus]');
    const monthlyReceipt=scene.startsWith('booked-monthly');
    const renewalEnded=scene==='booked-monthly-renewal-ended';
    const canceledReceipt=scene==='booked-monthly-cancel-complete' || scene==='booked-cancel-result';
    const cancelScene=scene.startsWith('booked-cancel') || scene.startsWith('booked-monthly-cancel') || renewalEnded;
    const proratedCancel=scene==='booked-monthly-cancel-prorated';
    const activeCancel=scene==='booked-monthly-cancel' || scene==='booked-monthly-cancel-active' || renewalEnded;
    const paidMonthlyExample=scene==='booked-monthly' || scene==='booked-monthly-details';
    if(monthlyReceipt || scene.startsWith('monthly')){
      one('.rates [value="Monthly Rate"]').click();
      await ready('.rates [value="Monthly Rate"][aria-checked=true]');
    }
    if(monthlyReceipt || scene==='monthly-full-order' || scene==='monthly-order'){
      const start=one('#bk-start');
      const date=(scene==='monthly-order' || scene==='booked-monthly-prorated')?'2027-01-13':'2027-01-01';
      start.value=(proratedCancel?'2026-05-22':activeCancel || paidMonthlyExample?'2026-05-01':date)+start.value.slice(10);
      start.dispatchEvent(new Event('input'));
    }
    if(scene==='trailer'){
      one('.vehicle-types [value="Trailer Only"]').click();
      await ready('.vehicle-types [value="Trailer Only"][aria-checked=true]');
    }
    if(['spaces','multi','booked-fleet'].includes(scene))one('#booking [data-plus]').click();
    if(scene==='hours'){
      (await ready('.bk-hours')).click();
      await ready('[data-week] > div:nth-child(7)');
    }
    if(['monthly-date','monthly-selected'].includes(scene)){
        const start=one('#bk-start');
        start.value='2027-01-13'+start.value.slice(10);
        start.dispatchEvent(new Event('input'));
        frameField(await ready('#start-picker'));
    }
    if(['period','monthly-date'].includes(scene)){
      const picker=await ready('#start-picker');
      if(params.has('fragment')){
        // Leave room below the field so the open calendar sits below its label on the board.
        picker.closest('main').style.marginBottom='50vh';
      }
      frameField(picker);picker.click();
      await ready('.period-pop, .range-sheet[open]');
    }
    if(!['daily','daily-rate','rate-discount','hours','period','monthly','monthly-date','monthly-selected','spaces'].includes(scene)){
      const vehicle=(plate,vehicleType='Box Truck')=>({
        vehicleType,'Truck Plate #':plate,'Trailer Plate #':'TR-'+plate,'Trailer Type':'Dry Van',
        'Driver Phone':'(555) 010-0100','Driver Email':'driver@example.com'
      });
      const first=vehicle('FL9D83K2'),second=vehicle('FL903'),other=vehicle('6LIK274','Truck + Trailer');
      const saved={trailer:[vehicle('FL903','Trailer Only')],single:[first],edit:[first],radio:[first,second],multi:[first,second,other],mismatch:[other]};
      const booked=scene.startsWith('booked');
      if(booked)first['Driver Email']='alex.driver@example.com';
      const payment=booked || scene.startsWith('payment');
      if(payment)saved[scene]=scene==='booked-fleet'?[first,second]:[first];
      if(saved[scene])window.parkingBookingProfile={usdot:'4021987',savedVehicles:saved[scene]};
      one('#booking .next').click();
      if(payment){
        if(scene==='booked-fleet')document.querySelectorAll('.vehicle-record input:enabled:not(:checked)').forEach(input=>input.click());
        if(booked)window.parkingBookingProfile.receiptByLot={[params.get('booking')]:{
          gateCode:scene.endsWith('-staff') ? null : '3741',
          coupon:1,tax:1,refundNote:monthlyReceipt?'Cancelled before the subscription starts. Full refund applies.':'Cancelled >2 hrs before check-in. Full refund applies.'
        }};
        if(monthlyReceipt){
          const fields=window.parkingBookingProfile.receiptByLot[params.get('booking')];
          const startDate=new Date(one('#bk-start').value.slice(0,10)+'T12:00:00');
          const dateLabel=startDate.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
          const recordedAt=dateLabel+' at 8:00 PM';
          if(!cancelScene)Object.assign(fields,{createdOn:recordedAt,paidOn:recordedAt,checkIn:recordedAt});
          if(proratedCancel || activeCancel){
            const paid=proratedCancel?'2026-05-21':'2026-05-01';
            const stamp=proratedCancel?'May 21, 2026 at 8:00 PM':recordedAt;
            Object.assign(fields,{createdOn:stamp,paidOn:stamp,paymentDate:paid,checkIn:dateLabel,
              subscriptionStarted:activeCancel,subscriptionStatus:activeCancel?'Active':'Scheduled'});
          }
          if(scene==='booked-monthly-prorated')fields.subscriptionStarted=true;
          if(paidMonthlyExample){
            Object.assign(fields,{orderNumber:'TP20250101129812',subscriptionStatus:'Active',recurringTotal:401});
          }
        }
        if(cancelScene){
          const fields=window.parkingBookingProfile.receiptByLot[params.get('booking')];
          fields.tax=0;fields.coupon=0;
          if(scene.endsWith('-late') || canceledReceipt){
            fields.cancellationFee=5;
            fields.refundNote='Cancelled within 2 hrs. Late fee applies.';
          }else if(scene.endsWith('-none')){
            fields.cancellationFee=90;
            fields.refundNote='Check-in time has passed. No refund available.';
          }else if(scene.endsWith('-failed')){
            let firstAttempt=true;
            window.parkingBookingProfile.cancelOrder=async()=>{
              if(firstAttempt){firstAttempt=false;throw new Error('Preview cancellation failed')}
            };
          }
        }
        if(scene!=='payment' && scene!=='payment-errors'){
          const visa={brand:'Visa',funding:'credit',last4:'4242',expiry:'12/30',isDefault:true};
          const mastercard={brand:'Mastercard',funding:'debit',last4:'4444',expiry:'04/31'};
          window.parkingBookingProfile.savedCards=scene==='payment-single'?[visa]:[visa,mastercard];
        }
        one('#booking .next').click();
        if(booked)one('#booking .next').click();
        if(booked && (scene.endsWith('-lot') || scene==='booked-tip'))one('.receipt-location details').open=true;
        if(scene==='booked-saved')one('[data-save]').click();
        if(scene==='booked-compact')one('.booking-scroll').scrollTop=210;
        if(cancelScene)one('[data-cancel]').click();
        if(cancelScene && scene.endsWith('-failed'))one('[data-confirm-cancel]').click();
        if(canceledReceipt){
          one('[data-confirm-cancel]').click();
          await ready('.canceled-intro');
        }
        if(renewalEnded){
          one('[data-confirm-cancel]').click();
          await ready('#booking:not(:has(dialog[open])) .receipt-plan');
        }
        if(scene==='payment-add' || scene==='payment-errors')one('.add-card').click();
        if(scene==='payment-errors')one('.booking-payment dialog[open] form').requestSubmit();
      }
      if(scene==='add' || scene==='vehicle-errors')one('.add-vehicle').click();
      if(scene==='vehicle-errors')one('.vehicle-dialog form').requestSubmit();
      if(scene==='fleet-error'){one('[name=usdot]').value='';one('#booking .next').click();}
      if(scene==='edit')one('.vehicle-record button').click();
      if(scene==='radio')one('.vehicle-record input').click();
      if(scene==='multi')document.querySelectorAll('.vehicle-record input:enabled').forEach(el=>el.click());
      if(scene.endsWith('order'))one('.order-toggle').click();
      if(scene==='upload-hover')one('.bk-drop').toggleAttribute('data-preview-hover',true);
      if(scene==='upload-drag')one('.bk-drop').dispatchEvent(new DragEvent('dragover',{cancelable:true}));
      if(['upload-default','upload-hover','upload-drag'].includes(scene))frameField(one('.bk-bulk'));
      if(['file-error','import','import-xlsx','upload-empty','upload-pending'].includes(scene)){
        const fields=[...document.querySelectorAll('.vehicle-dialog input')];
        const header=fields.map(el=>el.parentElement.textContent.replace('*',''));
        const csv=header.join(',')+'\n'+fields.map(el=>first[el.name]||'').join(',');
        let file;
        if(scene==='import-xlsx'){
          const response=await fetch('assets/vehicles-example.xlsx');
          file=new File([await response.blob()],'vehicles.xlsx');
        }else if(scene==='upload-empty'){
          file=new File([header.join(',')],'vehicle-template-truck-trailer (4).csv');
        }else{
          file=new File([csv],scene==='file-error'?'vehicles.txt':'vehicles.csv');
          if(scene==='upload-pending'){
            // Pause a sample read at 35% on the board; Play continues with the remaining bytes.
            const bytes=new TextEncoder().encode(csv), split=Math.round(bytes.length*.35);
            let timer;
            file.stream=()=>new ReadableStream({
              start(controller){
                controller.enqueue(bytes.subarray(0,split));
                if(!params.has('fragment'))timer=setTimeout(()=>{
                  controller.enqueue(bytes.subarray(split));controller.close();
                },2500);
              },
              cancel(){clearTimeout(timer)}
            });
          }
        }
        const transfer=new DataTransfer();transfer.items.add(file);
        const input=one('.bk-drop input');input.files=transfer.files;input.dispatchEvent(new Event('change'));
        if(scene==='upload-pending'){
          await ready('[data-upload-progress]:not([hidden])');
          frameField(one('.bk-bulk'));
        }else if(scene==='import' || scene==='import-xlsx'){
          await ready('[data-upload-result]:not([hidden])');
          frameField(one('.bk-bulk'));
        }else await ready('.upload-error-dialog[open]');
      }
    }
  }
  // Measure the actual controls after the scene is composed. The parent crops its
  // fixed-size HTML viewport to these bounds; Play still uses the complete page.
  if(params.has('fragment')){
    const booking='#booking ';
    const vehicleList=booking+'.vehicle-list';
    const fragments={
      'booked-monthly-lot':'.receipt-location','booked-monthly-gate':'.receipt-entry','booked-monthly-staff':'.receipt-entry','booked-monthly-details':'.receipt-details, .receipt-plan','booked-monthly-plan':'.receipt-plan',
      'booked-header':'#booking .booking-scroll>header','booked-compact':'#booking .booking-scroll>header',
      'booked-lot-closed':'.receipt-location','booked-saved':'.receipt-location','booked-tip':'.receipt-location, #poi-name-tooltip',
      'booked-fleet':'.receipt-vehicles','booked-footer':'#booking footer','booked-offer':'.routing-offer',
      'booked-dates':'.receipt-dates','booked-monthly-prorated':'.receipt-details, .receipt-plan',
      'booked-gate':'.receipt-entry','booked-staff':'.receipt-entry','booked-lot':'.receipt-location','booked-details':'.receipt-details','booked-vehicles':'.receipt-vehicles',
      list:'[data-services-row]',filter:'.review-reservable',legend:'.tp-services-map__legend',
      tooltip:'[data-board-lot], #poi-name-tooltip',stock:'#reviewStockStates',
      hours:'#booking section:has(.bk-hours)',
      period:'label[for=start-picker], #start-picker, .period-pop',
      'daily-rate':'.rates','rate-discount':'.rates',monthly:'.rates','monthly-date':'label[for=start-picker], #start-picker, .period-pop',
      'monthly-selected':'label[for=start-picker], #start-picker, [data-monthly-start]',
      spaces:'#spaces-label, .stepper, #spaces-stock',
      'vehicle-errors':'.vehicle-dialog[open]', 'fleet-error':'.bk-fleet', 'payment-errors':'.booking-payment dialog[open]',
      'vehicle-empty':'.add-vehicle',single:vehicleList,radio:vehicleList,multi:vehicleList,mismatch:'.vehicle-item.unsupported',
      trailer:vehicleList,edit:'.vehicle-dialog[open]',add:'.vehicle-dialog[open]',
      'upload-default':'.bk-bulk','upload-hover':'.bk-bulk','upload-drag':'.bk-bulk','upload-pending':'.bk-bulk',import:'.bk-bulk','import-xlsx':'.bk-bulk',
      'upload-empty':'.upload-error-dialog[open]','file-error':'.upload-error-dialog[open]',
      order:'.order-sheet, .reservation-summary','monthly-order':'.order-sheet, .reservation-summary','monthly-full-order':'.order-sheet, .reservation-summary',
      'payment-single':'.payment-cards','payment-multi':'.payment-cards','payment-add':'.booking-payment dialog[open]'
    };
    const selector=scene==='booked-cancel-result' ? '.canceled-intro'
      : scene==='booked-monthly-renewal-ended' ? '.receipt-plan'
      : (scene.startsWith('booked-cancel') || scene.startsWith('booked-monthly-cancel')) ? '.receipt-cancel[open]' : fragments[scene] || '[data-board-lot]';
    const fragment=await ready(scene==='booked-tip'?'.receipt-location':selector);
    if(scene.startsWith('booked-') && fragment.closest('.booking-payment') && !fragment.matches('dialog'))frameField(fragment);
    if(params.has('quickStep') && fragment.closest('.booking-scroll') && !fragment.closest('dialog, [role=dialog]') && !['period','monthly-date'].includes(scene)) {
      frameField(fragment);
    }
    if(scene==='booked-tip'){
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      one('.receipt-location [data-field=address]').dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));
    }
    function measure(){
      const frame=window.frameElement;
      if(!frame || frame.closest('.is-playing'))return;
      let nodes=[...document.querySelectorAll(selector)];
      if(scene==='list')nodes=nodes.slice(0,1);
      if(scene==='vehicle-empty')nodes=[nodes[0].closest('section')];
      nodes.forEach(node=>node.setAttribute('data-inspect-root',''));
      const rects=nodes.map(n=>n.getBoundingClientRect()).filter(r=>r.width && r.height);
      if(!rects.length)return;
      const x=Math.max(0,Math.floor(Math.min(...rects.map(r=>r.left))));
      const y=Math.max(0,Math.floor(Math.min(...rects.map(r=>r.top))));
      const right=Math.min(innerWidth,Math.ceil(Math.max(...rects.map(r=>r.right))));
      const bottom=Math.min(innerHeight,Math.ceil(Math.max(...rects.map(r=>r.bottom))));
      if(right>x && bottom>y)frame.dispatchEvent(new CustomEvent('board-fragment',{detail:{x,y,width:right-x,height:bottom-y}}));
    }
    const observation=new ResizeObserver(measure);
    document.querySelectorAll(selector).forEach(node=>observation.observe(node));
    measure();document.fonts.ready.then(measure);
    window.addEventListener('resize',measure);
  }
  document.documentElement.dataset.boardScene=scene;
})();
