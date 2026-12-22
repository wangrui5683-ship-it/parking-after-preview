// The second board arranges the live listing, its form and its maps without copying POI data.
import { setupBooking } from './parking-second-booking.js?v=phone-drawer-1';
import { setupNearby } from './parking-second-nearby.js?v=poi-nearby-1';

function block(name, ...children) {
  const node = document.createElement('div');
  node.className = name;
  node.append(...children);
  return node;
}

// Let CSS handle scrolling. Measure again only when content changes size,
// including changes to the booking form, ads or expanded reviews.
function measureGalleryColumns(plan, rail, more) {
  const observer = new ResizeObserver(entries => {
    for (const {target, borderBoxSize} of entries) {
      const key = target === rail ? '--rail-height' : '--more-height';
      plan.style.setProperty(key, borderBoxSize[0].blockSize + 'px');
    }
  });
  observer.observe(rail, {box:'border-box'});
  observer.observe(more, {box:'border-box'});
}

function sectionIndex(sections, labels) {
  const nav = document.createElement('nav');
  nav.className = 'atlas-index';
  nav.setAttribute('aria-label', 'On this page');
  const title = document.createElement('strong');
  title.textContent = 'On this page';
  nav.append(title);
  const links = sections.map((section,linksIndex) => {
    const heading = section.querySelector('h2');
    if (!section.id) section.id = heading.id + '-section';
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.textContent = labels?.[linksIndex] || heading.textContent;
    nav.append(link);
    return link;
  });
  function update() {
    const visible = sections.filter(s => !s.hidden);
    const active = visible.findLast(s => s.getBoundingClientRect().top < 150) || visible[0];
    links.forEach((link,i) => {
      link.hidden = sections[i].hidden;
      if (sections[i] === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  let pending = false;
  function queue() {
    if (!pending) requestAnimationFrame(() => { pending = false; update(); });
    pending = true;
  }
  window.addEventListener('scroll',queue,{passive:true});
  const observer = new ResizeObserver(queue);
  sections.forEach(node => observer.observe(node));
  queue();
  return nav;
}

export function mountParkingGuide(main, detailGallery = null) {
  const layout = document.documentElement.dataset.parkingLayout;
  const atlas = layout === 'atlas';
  const services = document.documentElement.hasAttribute('data-services-demo');
  const get = selector => main.querySelector(selector);
  const intro = get('.tp-services-provider__intro');
  const name = intro.querySelector('h1');
  const rating = get('#poi-rating-summary');
  const crumbs = get('.tp-services-provider__crumbs-band');
  const actions = get('.poi-actions');
  const description = get('[data-lot-description]');
  const facts = get('#poi-lot-facts');
  const gallery = detailGallery || get('.study-gallery');
  const source = get('#poi-photos');
  const banner = get('#poi-listing-banner');
  const booking = get('#poi-reservation');
  const stay = get('[aria-labelledby="poi-stay-heading"]');
  const amenities = get('[aria-labelledby="poi-amenities-heading"]');
  const address = get('[aria-labelledby="poi-address-heading"]');
  const map = block('guide-map',get('#poi-map'),get('.poi-map-fallback'));
  const routes = get('.poi-address-actions');
  const addressFields = get('.poi-address-list');
  const questions = get('#poi-qa');
  const reviews = get('#poi-reviews');
  const photos = get('#poi-review-photos');
  const stats = get('.tpl-slot-reviews__head');
  const reviewList = get('#poi-review-list');
  const pager = get('#poi-review-pages');
  const reviewAction = get('.tpl-slot-reviews__app');
  const lots = get('[aria-labelledby="poi-nearby-heading"]');
  const places = get('[aria-labelledby="poi-around-heading"]');
  const app = get('.tpl-detail-main');
  const note = get('.tpl-slot-footnote');
  const ads = block('compare-ads', ...main.querySelectorAll('.tpl-detail-ad'));
  ads.setAttribute('role', 'complementary');
  ads.setAttribute('aria-label', 'Advertisements');
  const tools = block('second-tools',actions);
  const toolbar = block('second-toolbar',crumbs);
  const slot = block('second-entry-slot');
  const shell = (...items) => block('second-wrap', ...items);
  const nearby = block('compare-nearby', lots, places);
  const reviewsHeader = get('#poi-reviews-heading');
  const contact = block('second-contact',addressFields,routes);

  if (!document.documentElement.hasAttribute('data-parking-renewed')) {
    address.append(block('second-directions',map,contact));
    intro.replaceChildren(rating,name,facts,description,slot);
    const hero = block('atlas-hero',block('atlas-media',gallery,tools),intro);
    const sections = [stay,amenities,address,reviews,questions,lots,places];
    const index = sectionIndex(sections);
    reviews.replaceChildren(reviewsHeader,stats,photos,reviewList,pager,reviewAction);
    const reading = block('atlas-reading',stay,amenities,address,reviews,questions,nearby,app,note);
    const sidebar = block('atlas-sidebar',index,ads);
    main.replaceChildren(shell(toolbar,banner,hero,block('atlas-spread',sidebar,reading)),source);
    slot.append(setupBooking(booking,layout));
    return;
  }

  main.classList.add('parking-renewed');
  // Show the confirmed conditions once. Keep capacity and the live-parking link
  // as well as the original summary when facility data is absent.
  if (!services) get('#poi-amenities-heading').textContent = 'Parking Amenities';
  get('#tpl-appband-heading').textContent = 'Route to This Lot';
  get('[data-claim-location] a').textContent = 'Claim This Lot';
  const actionsByName = atlas && document.documentElement.dataset.parkingTheme === 'system';
  if (services) {
    if (document.documentElement.dataset.demoGallery === 'regular') {
      intro.replaceChildren(name,rating,facts,description,actions);
    } else {
      intro.replaceChildren(rating,name,facts,description,actions);
    }
  } else if (atlas) {
    const title = actionsByName ? block('atlas-title',name,tools) : name;
    intro.replaceChildren(title,block('lot-identity',facts,rating));
  } else intro.replaceChildren(block('lot-identity',name,rating),facts);
  if (!actionsByName) toolbar.append(tools);
  const overview = block('lot-overview',stay,amenities);
  const discovery = block('lot-discovery',nearby);
  if (!services) discovery.append(ads);
  const notes = block('lot-bottom',discovery,app,note);
  address.append(services ? block('second-directions',map,contact) : block('second-directions',contact,map));
  const feedback = block('lot-feedback',block('lot-scores',stats,photos),block('lot-entries',reviewList,pager));
  reviews.replaceChildren(reviewsHeader,feedback,reviewAction);
  if (atlas) {
    if (services) {
      const galleryLayout = document.documentElement.hasAttribute('data-demo-gallery');
      const heading = block('services-heading',intro);
      const rail = block('services-rail',slot,ads);
      const reading = block('atlas-reading services-details',overview,address);
      const more = block('atlas-reading services-more',reviews,notes);
      const media = block('services-media',...(gallery ? [gallery] : []));
      if (galleryLayout) {
        media.classList.add('second-wrap','listing-gallery');
        media.prepend(banner);
        const identity = block('services-media listing-intro',block('services-mast',heading),stay);
        reading.append(questions);
        const plan = block('second-wrap services-plan',identity,rail,reading,more);
        const content = block('services-content',media,plan);
        main.replaceChildren(block('services-lead',toolbar,content),source);
        if (document.documentElement.dataset.demoGallery === 'regular') {
          get('#poi-questions').after(get('#poi-ask'),get('#poi-question-form'));
          measureGalleryColumns(plan,rail,more);
          // Non-bookable pages share the full-width gallery but have no booking controls.
          if (detailGallery) {
            document.querySelector('.poi-mobile-book')?.remove();
            return;
          }
        }
      } else {
        media.append(stay);
        notes.before(questions);
        const mast = block('services-mast',shell(heading));
        const content = block('services-content',mast,block('second-wrap services-plan',media,rail,reading,more));
        main.replaceChildren(block('services-lead',toolbar,shell(banner),content),source);
      }
      const mapPlacement = () => {
        if (gallery.querySelector('.parking-photo-grid')?.contains(map)) return;
        const target = gallery.querySelector('.guide-photo-grid')?.hidden ? media : contact.parentElement;
        if (map.parentElement === target) return;
        if (target === media && galleryLayout) gallery.before(map);
        else target.prepend(map);
      };
      new MutationObserver(mapPlacement).observe(gallery,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
    } else {
      const index = sectionIndex([overview,address,reviews,questions,discovery],['Amenities','Location & gate','Reviews','Q&A','Nearby']);
      const menu = block('atlas-nav',shell(index));
      const hero = shell(block('atlas-hero',toolbar,banner,block('atlas-heading',intro,slot),gallery));
      amenities.querySelector('.tp-services-provider__section-head').append(description);
      main.replaceChildren(hero,menu,shell(block('atlas-reading',overview,address,reviews,questions),notes),source);
    }
  } else {
    const mast = block('voyage-mast',toolbar,banner,intro);
    const hero = block('voyage-hero',gallery);
    // With no imagery, give the live lot map the gallery's place. Use the
    // same map instance so zoom, fallback and the selected marker still work.
    const placeMap = () => {
      const target = gallery.querySelector('.guide-photo-grid')?.hidden ? hero : address.querySelector('.second-directions');
      if (target !== map.parentElement) target.append(map);
    };
    new MutationObserver(placeMap).observe(gallery,{subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
    const body = block('voyage-reading',hero,overview,address,reviews,questions);
    const plan = block('voyage-planning',body,slot);
    stay.querySelector('h2').after(description);
    main.replaceChildren(shell(mast,plan,notes),source);
  }
  // The shared mobile fallback points at a different demo lot. Both layouts
  // use this page's reservation instance, including in a narrow Play window.
  document.querySelector('.poi-mobile-book')?.remove();
  const entry = setupBooking(booking,services ? 'services' : layout);
  slot.append(entry);
  if (booking && !services) {
    const sticky = document.createElement('button');
    sticky.className = 'lot-quick-book';
    sticky.type = 'button';
    sticky.innerHTML = '<span>Reserve Now</span>';
    const rateText = document.createElement('strong');
    const quickBar = atlas ? block('atlas-quick',rateText,sticky) : sticky;
    if (atlas) get('.atlas-index').after(quickBar);
    else {
      sticky.prepend(rateText);
      main.append(sticky);
    }
    sticky.onclick = () => {
      if (atlas) entry.querySelector('.second-reserve').click();
      else {
        slot.scrollIntoView({block:'start'});
        slot.querySelector('[aria-checked=true]')?.focus({preventScroll:true});
      }
    };
    function refreshQuickBook() {
      if (atlas) {
        const prices = entry.querySelectorAll('.second-booking-prices:not([hidden]) [data-from-rate]:not([hidden])');
        rateText.textContent = prices.length ? 'From ' + [...prices].map(rate =>
          rate.querySelector('strong').textContent + (rate.dataset.fromRate === 'd' ? '/day' : '/month')
        ).join(' · ') : '';
      } else {
        rateText.textContent = booking.querySelector('.rates [aria-checked=true] .rate-line')?.textContent || '';
      }
      const stock = booking.querySelector('[data-stock]')?.textContent || '';
      sticky.disabled = stock.startsWith('0 ');
      sticky.querySelector('span').textContent = sticky.disabled ? 'Sold out'
        : stock.includes('unavailable') ? 'Check availability' : 'Reserve Now';
    }
    new MutationObserver(refreshQuickBook).observe(booking,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-checked']});
    refreshQuickBook();
    const observer = new IntersectionObserver(([target])=>{
      quickBar.classList.toggle('is-visible',!target.isIntersecting && target.boundingClientRect.bottom <= 0);
    });
    observer.observe(slot);
  }
  setupNearby(main);
}
