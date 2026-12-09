(() => {
  const $ = selector => document.querySelector(selector);
  const variant = Number(document.documentElement.dataset.photoStudy);
  const form = $('#preview-settings');
  const layout = $('.tp-services-provider__layout');
  const intro = $('.tp-services-provider__intro');
  const rail = $('#poi-reservation');
  const gallery = document.createElement('div');
  gallery.className = 'study-gallery';
  gallery.setAttribute('role','region');
  gallery.setAttribute('aria-label','Parking photos');
  const gallerySource = $('#poi-gallery');
  const examples = [1,2,3].map(i => 'poi-assets/lot-photos/albany-'+i+'.webp');
  const businessPhotos=document.documentElement.hasAttribute('data-business-photos');
  let photoTotal=0;
  function placeholder(){
    const tile=element('img','study-image study-placeholder');
    tile.alt='Parking photo unavailable';
    tile.src='poi-assets/lot-photos/truck-parking-placeholder-soft-trees.svg';
    return tile;
  }
  let selected = 0;
  let images = [];
  let reference = false;

  function element(tag, cls, text){
    const node = document.createElement(tag);
    node.className = cls;
    if(text)node.textContent = text;
    return node;
  }
  function photo(index){
    if(businessPhotos && !images[index])return placeholder();
    const image = element('img','study-image');
    image.alt = (reference && examples.includes(images[index])?'Example parking photo':$('#tp-main h1').textContent)+' · '+(index+1);
    image.src = images[index];
    image.onerror = () => {
      image.onerror=null;
      if(businessPhotos){image.replaceWith(placeholder());return}
      image.src=examples[index % examples.length];
      image.alt='Example parking photo';
      const credit=gallery.querySelector('.study-credit');
      if(credit)credit.hidden=false;
    };
    return image;
  }
  function button(label, cls, action){
    const node = element('button',cls);
    node.type='button';
    node.setAttribute('aria-label',label);
    node.onclick=action;
    return node;
  }
  function showAllPhotos(label,total,makePhoto){
    if(!total)return;
    const dialog=element('dialog','study-lightbox');
    dialog.setAttribute('aria-label',label);
    const frame=element('div','study-lightbox-image');
    frame.setAttribute('aria-live','polite');
    let index=0;
    function show(offset){
      index=(index+offset+total)%total;
      frame.replaceChildren(makePhoto(index));
      frame.setAttribute('aria-label','Photo '+(index+1)+' of '+total);
    }
    function control(label,position,icon,action){
      const node=button(label,'study-lightbox-control '+position,action);
      node.innerHTML=window.ParkingSite.icon(icon);
      return node;
    }
    const close=control('Close photos','close','close',()=>dialog.close());
    dialog.append(frame,close);
    if(total>1){
      dialog.append(control('Previous photo','prev','chevron-left',()=>show(-1)),
        control('Next photo','next','chevron-right',()=>show(1)));
      dialog.onkeydown=event=>{
        if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
          event.preventDefault();
          show(event.key==='ArrowLeft'?-1:1);
        }
      };
    }
    dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
    document.body.append(dialog);
    show(0);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.showModal();
  }
  const driverAll=$('#poi-review-photos .study-all-photos');
  if(driverAll)driverAll.onclick=()=>{
    const thumbs=document.querySelectorAll('.poi-review-thumbnails img');
    showAllPhotos(driverAll.textContent,thumbs.length,i=>{
      const img=element('img','study-image');
      img.src=thumbs[i].src;
      img.alt='Driver photo '+(i+1);
      return img;
    });
  };
  function draw(){
    if(variant===4){
      gallery.replaceChildren(...images.slice(0,3).map((_,index)=>photo(index)));
      return;
    }
    const stage=element('div','study-stage');
    const track=element('div','study-track');
    const credit=element('small','study-credit','Illustrative parking photos');
    credit.hidden=!reference;
    const count=element('span','study-count');
    const thumbs=element('div','study-thumbs');
    const prev=button('Previous photo','study-arrow prev',()=>choose(selected-1));
    const next=button('Next photo','study-arrow next',()=>choose(selected+1));
    prev.innerHTML=window.ParkingSite.icon('chevron-left');
    next.innerHTML=window.ParkingSite.icon('chevron-right');
    const tileStep=()=>track.children.length>1 ? track.children[1].offsetLeft-track.firstElementChild.offsetLeft : track.firstElementChild.offsetWidth;
    function choose(index){
      selected=Math.max(0,Math.min(index,images.length-1));
      count.textContent=(selected+1)+' / '+images.length;
      if(variant===1){
        track.scrollTo({left:selected*tileStep(),behavior:'smooth'});
      }else{
        track.replaceChildren(photo(selected));
        Array.from(thumbs.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
      }
      prev.disabled=selected===0;next.disabled=selected===images.length-1;
    }
    if(variant===1){
      // Leave two and a half tiles visible, including at the end of the strip.
      images.forEach((_,i)=>track.append(photo(i)));
      prev.onclick=()=>track.scrollBy({left:-tileStep(),behavior:'smooth'});
      next.onclick=()=>track.scrollBy({left:tileStep(),behavior:'smooth'});
      function limits(){prev.disabled=track.scrollLeft<=1;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-1}
      track.onscroll=limits;
      requestAnimationFrame(limits);
    }else if(variant===3){
      images.forEach((_,i)=>{
        const b=button('Show photo '+(i+1),'study-thumb',()=>choose(i));
        b.append(photo(i));thumbs.append(b);
      });
    }
    stage.append(track,prev,next);
    if(variant!==1)stage.append(count);
    gallery.replaceChildren(stage);
    if(variant===3)gallery.append(thumbs);
    if(businessPhotos){
      const heading=element('div','study-gallery-heading');
      const label='All '+photoTotal+(photoTotal===1?' photo':' photos');
      const all=button(label,'study-all-photos',()=>showAllPhotos(label,photoTotal,photo));
      all.textContent=label;
      all.setAttribute('aria-haspopup','dialog');
      all.disabled=photoTotal===0;
      heading.append(element('h2','','Photos from this business'),all);
      gallery.prepend(heading);
    }else if(variant===1)gallery.append(credit);
    choose(0);
  }
  const lot=()=>window.parkingPoiLots[Number(form.elements.lot.value)||0];
  function refreshPhotos(){
    const data=lot();
    const merchant=[...new Set([data.entryPhoto,...(data.galleryImageUrls||[])].filter(Boolean))];
    const actual=Number(form.elements.lot.value)===1?examples:merchant;
    if(businessPhotos){
      const sample=Number(form.elements.lot.value)===0;
      const available=data.galleryCover?[data.galleryCover,...actual.filter(url=>url!==data.galleryCover)]:actual;
      photoTotal=data.photoCount ?? (sample?3:available.length);
      images=Array.from({length:Math.max(3,photoTotal)},(_,i)=>available[i]);
      draw();
      return;
    }
    const extraCount=actual.length===0?3:(variant===1 || variant===4)?Math.max(0,3-actual.length):0;
    reference=extraCount>0;
    images=[...actual,...examples.filter(url=>!actual.includes(url)).slice(0,extraCount)];
    draw();
  }

  if(variant===1)intro.append(gallery);
  if(variant===4)intro.before(gallery);
  if(variant===2){
    const host=$('#poi-booking-host');
    const reserve=button('Reserve','tp-site-button tp-site-button_component tp-site-button_variant-primary tp-site-button_surface-light study-reserve',()=>{
      rail.dataset.overview='false';
      host.querySelector('.study-pricing-header .booking-back').focus({preventScroll:true});
    });
    reserve.textContent='Reserve';
    rail.prepend(gallery);
    rail.append(reserve);

    function setupPricingHeader(){
      const booking=host.querySelector('#booking');
      if(!booking)return;
      const pricingRow=booking.querySelector('.booking-step-one > .line');
      const title=element('h2','',pricingRow.querySelector('h3').textContent);
      const header=element('div','booking-topbar study-pricing-header');
      const back=booking.querySelector('.booking-back').cloneNode(true);
      back.setAttribute('aria-label','Back to rates');
      back.onclick=()=>{
        rail.dataset.overview='true';
        reserve.focus({preventScroll:true});
      };
      pricingRow.querySelector('h3').replaceWith(title);
      header.append(back,pricingRow);
      booking.querySelector('.booking-scroll').before(header);
      rail.dataset.overview='true';
    }
    setupPricingHeader();
    new MutationObserver(setupPricingHeader).observe(host,{childList:true});
  }
  if(variant===3){
    const hero=element('div','study-hero');
    layout.before(hero);
    hero.append(intro,gallery,rail);
  }
  refreshPhotos();
  new MutationObserver(refreshPhotos).observe(gallerySource,{childList:true});
})();
