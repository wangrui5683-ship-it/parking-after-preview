// Public Truck Parking location, without a Parking inventory or a web booking form.
// The reference is the Locations detail template, not the paid-lot demo fixture.
(() => {
  if (window.frameElement?.dataset.parkingOrdinary !== '1') return;
  document.documentElement.dataset.parkingOrdinary = '';
  const $ = selector => document.querySelector(selector);
  const {button,icon} = window.ParkingSite;
  const lot = window.parkingPoiLots[0];
  Object.assign(lot,{
    addr:'918 S Albany St, Los Angeles, CA 90015', lat:34.0487, lng:-118.2699,
    introFact:'', m:'Los Angeles, CA', pp:'', galleryCover:null, entryPhoto:null,
    galleryImageUrls:[], listingTier:'free', left:null, vt:[], isClaimed:false,
    claimUrl:'https://truckerpath.com/truckerpath-business',
    feedback:{score:1,count:0,reviews:[]}
  });
  Object.assign(lot.moduleData,{
    source:'locations-detail-11274444', highway:null, phone:'2484940159',
    alwaysOpen:false, accessMode:null, nearby:[],
    amenities:{status:'ok',items:[
      ...['overnightParking','lightedParking','petFriendly'].map(key=>({key,available:true})),
      ...['atm','faxScan','laundry','transfloExpress','wifi','convenienceStore','rvDumpStation','gym','pool'].map(key=>({key,available:null}))
    ]}
  });
  window.ParkingPoiPrototype.nearby = [];
  $('#poi-nearby').dataset.layout = 'local';

  window.completeParkingOrdinary = () => {
    // Keep the gallery aligned with the contact column under the shared page heading.
    const media = $('.listing-gallery');
    media.classList.remove('second-wrap');
    $('.listing-intro').prepend(media);
    $('#poi-photos')?.remove();
    $('[data-lot-description]').hidden = true;
    const category = $('a[data-state-name]').cloneNode(false);
    category.className='ordinary-category tp-site-link';
    category.textContent='Truck Parking in California';
    $('.services-heading').prepend(category);
    const appLink = $('.poi-address-actions a:last-child');
    const directionIcon = $('.poi-route svg')?.outerHTML || icon('directions');
    $('.poi-route').remove();
    appLink.textContent='Truck-safe route in the app';
    appLink.insertAdjacentHTML('afterbegin',directionIcon);
    appLink.classList.remove('gallery-outline','tp-site-button_variant-secondary');
    button(appLink);
    $('#poi-qa-heading').textContent='Questions & answers';
    $('#poi-reviews-heading').textContent='What do drivers say?';
    const rail = document.createElement('aside');
    rail.className='ordinary-contact';
    rail.setAttribute('aria-label','Directions and contact');
    const directions = appLink.cloneNode(true);
    directions.textContent='Truck-safe directions';
    directions.insertAdjacentHTML('afterbegin',directionIcon);
    const call = document.createElement('a');
    call.href=$('#poi-call').href;
    call.innerHTML=icon('call-outlined')+'<span>Call</span>';
    call.setAttribute('aria-label','Call Aligned Pathways Parking');
    button(call,'secondary');
    const open = document.createElement('a');
    open.href=appLink.href+'_rail';
    open.target='_blank';
    open.rel='noopener';
    open.className='tp-site-link';
    open.innerHTML='Open in Trucker Path'+icon('chevron-right');
    rail.append(directions,call,open);
    $('.second-entry-slot').replaceWith(rail);
  };
})();
