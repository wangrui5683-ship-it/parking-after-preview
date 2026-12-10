function parkingHours(text) {
  const template = document.querySelector('#reservable-template').content;
  const status = template.querySelector('.tp-services-row__open').cloneNode(true);
  const [state, ...hours] = text.trim().split(/\s+/);
  status.classList.toggle('tp-services-row__open_open', /^open$/i.test(state));
  status.classList.toggle('tp-services-row__open_closed', /^closed$/i.test(state));
  status.querySelector('.tp-services-row__open-state').textContent = state;
  status.querySelector('.tp-services-row__open-detail').textContent = hours.join(' ');
  return status;
}

(() => {
  const scope = document.querySelector('[data-sc="0"]');
  for (const original of scope.querySelectorAll('.lscroll article.lc')) {
    const reserve = original.querySelector('[data-drw]');
    const card = document.querySelector(reserve ? '#reservable-template' : '#ordinary-template').content.firstElementChild.cloneNode(true);
    const read = selector => original.querySelector(selector)?.textContent.trim();
    for(const attr of [...card.attributes]) if(attr.name.startsWith('data-') || attr.name==='id') card.removeAttribute(attr.name);
    card.classList.add(...original.classList);card.hidden=original.hidden;
    Object.assign(card.dataset,original.dataset);
    const title=card.querySelector('.tp-services-lot__name');
    title.textContent=read('.lc-n');title.classList.add('lc-n');title.href='#results';title.removeAttribute('target');title.removeAttribute('title');title.dataset.open='1';
    const meta=card.querySelector('.tp-services-lot__meta');
    const rating=meta.querySelector('.tp-data-rating');
    const score=read('.sc-r'); const open=read('.lc-open');
    const info=original.querySelector('.lc-m').cloneNode(true);
    info.querySelectorAll('.sc-r,.lc-open').forEach(e=>e.remove());
    const text=info.textContent.split('·').map(t=>t.trim()).filter(Boolean).join(' · ');
    meta.replaceChildren();
    if(score && rating){rating.querySelector('.tp-data-rating__value').textContent=Number(score).toFixed(1);rating.setAttribute('aria-label',score+' out of 5');meta.append(rating)}
    if(open) meta.append(parkingHours(open));
    const location=document.createElement('span');location.textContent=text;meta.append(location);meta.classList.add('lc-m');
    for(const item of [...meta.children].slice(1)){const dot=document.createElement('span');dot.textContent='·';dot.className='tp-services-row__dot';item.before(dot)}
    const actions=card.querySelector('.tp-services-lot__actions');
    const [primary,detail]=actions.querySelectorAll('a');
    for(const link of [primary,detail]){link.href='#results';link.removeAttribute('target')}
    detail.dataset.open='1';
    if(reserve){
      primary.dataset.drw=reserve.dataset.drw;primary.classList.add('lc-pb');
      const qty=Number(original.dataset.l);
      const avail=card.querySelector('.tp-services-lot__avail-label');
      avail.textContent=qty===0?'None left today':qty+' '+(qty===1?'space':'spaces')+' left today';
      avail.dataset.stockState=qty===0?'full':qty<=3?'low':'available';
      const prices=card.querySelector('.review-rates');
      prices.classList.add('lc-rt');
      const template=prices.querySelector('.review-rate-row');prices.replaceChildren();
      original.querySelectorAll('.lc-rt>span').forEach(rate=>{
        const line=template.cloneNode(true);
        line.querySelector('.review-rate-label').textContent=rate.querySelector('em').textContent+' Rate';
        line.querySelector('.review-rate-value').innerHTML='<strong class="review-rate-amount"></strong>';
        line.querySelector('strong').textContent=rate.querySelector('b').textContent.replace(/^from\s*/i,'');
        prices.append(line);
      });
    }else primary.dataset.route='1';
    const save=actions.querySelector('button');save.classList.add('save');save.dataset.lot=title.textContent;save.setAttribute('aria-label','Save '+title.textContent);
    save.querySelectorAll('span').forEach(label=>{label.textContent='Save '+title.textContent});
    save.setAttribute('data-tp-save-title',title.textContent);
    card.querySelectorAll('.review-entry-photo,.tp-services-lot__photo').forEach(e=>e.remove());
    original.replaceWith(card);
  }
  scope.addEventListener('click',e=>{if(e.target.closest('a[href="#results"]')) e.preventDefault()});
})();

// The lot list is embedded in the map rail. Its account and photo dialogs use
// the landing page viewport just like the shared reservation dialogs.
(() => {
  const frame = window.frameElement;
  if (!frame) return;
  const host = frame.ownerDocument.defaultView;
  const desktop = host.matchMedia('(min-width: 810px)');
  const root = document.documentElement;
  // The frame is only as wide as the list. Use the host breakpoint for card gutters.
  const syncRail = () => root.classList.toggle('with-map-rail', desktop.matches);
  syncRail();
  desktop.addEventListener('change', syncRail);
  if (!frame.showPopover) return;
  const overlays = [...document.querySelectorAll('.ovl')];
  function update() {
    const open = desktop.matches && overlays.some(el => !el.hidden && el.getClientRects().length);
    if (open) {
      const rail = frame.parentElement.getBoundingClientRect();
      for (const [key, value] of Object.entries({top:rail.top, left:rail.left, width:rail.width, height:rail.height})) {
        root.style.setProperty('--rail-' + key, value + 'px');
      }
      root.classList.add('desktop-list-dialog');
      if (!frame.matches(':popover-open')) {
        frame.popover = 'manual';
        frame.showPopover();
      }
    } else if (frame.hasAttribute('popover')) {
      frame.hidePopover();
      frame.removeAttribute('popover');
      root.classList.remove('desktop-list-dialog');
    }
  }
  const observer = new MutationObserver(update);
  for (const el of overlays) observer.observe(el, {attributes:true, attributeFilter:['hidden']});
  desktop.addEventListener('change', update);
  host.addEventListener('resize', update);
  host.addEventListener('scroll', () => { if (root.classList.contains('desktop-list-dialog')) update(); }, {passive:true});
})();

(() => {
  const sort = document.querySelector('.quick-sort');
  const trigger = sort.querySelector('#quick-sort-trigger');
  const menu = sort.querySelector('[role="listbox"]');
  const value = sort.querySelector('#srtSel');
  const options = [...menu.querySelectorAll('[role="option"]')];

  function setOpen(open, restoreFocus = false) {
    menu.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    if (open) menu.querySelector('[aria-selected="true"]').focus();
    else if (restoreFocus) trigger.focus();
  }

  value.addEventListener('change', () => {
    for (const option of options) {
      const selected = option.dataset.value === value.value;
      option.setAttribute('aria-selected', String(selected));
      if (selected) sort.querySelector('#quick-sort-value').textContent = option.textContent.trim();
    }
  });
  // Apply the initial Spaces Left order after replacing the prototype cards.
  value.dispatchEvent(new Event('change'));
  trigger.addEventListener('click', () => setOpen(menu.hidden));
  menu.addEventListener('click', event => {
    const option = event.target.closest('[role="option"]');
    if (!option) return;
    value.value = option.dataset.value;
    value.dispatchEvent(new Event('change'));
    setOpen(false, true);
  });
  sort.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      setOpen(false, true);
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (menu.hidden) return setOpen(true);
    const index = options.indexOf(document.activeElement);
    const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
    options[next].focus();
  });
  sort.addEventListener('focusout', event => {
    if (!sort.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!sort.contains(event.target)) setOpen(false);
  });
})();

(() => {
  const list = document.getElementById('lcol0');
  const shell = window.frameElement;
  let bookingId, opener, detailName, detailOpener;
  let saveObserver;
  function detailRating(score) {
    const badge = document.querySelector('#reservable-template').content.querySelector('.tp-data-rating').cloneNode(true);
    const value = Number(score).toFixed(1);
    badge.querySelector('.tp-data-rating__value').textContent = value;
    badge.setAttribute('aria-label', value + ' out of 5');
    return badge;
  }

  function driverReviews(lot) {
    const feedback = lot.feedback;
    const section = document.createElement('section');
    section.className = 'lot-detail-reviews';
    const heading = document.createElement('h3');
    heading.textContent = 'Driver Reviews';
    if (feedback?.count != null) {
      const total = document.createElement('span');
      total.textContent = ' (' + feedback.count + ')';
      heading.append(total);
    }
    section.append(heading);
    const visibleReviews = (feedback?.reviews || []).slice(0, 3);
    if (!visibleReviews.length) {
      const empty = document.createElement('p');
      empty.className = 'lot-review-empty';
      empty.textContent = feedback?.count === 0 ? 'No written reviews yet.' : 'No written reviews available.';
      section.append(empty);
      return section;
    }
    const list = document.createElement('ul');
    for (const review of visibleReviews) {
      const item = document.createElement('li');
      const head = document.createElement('div');
      head.className = 'lot-detail-review-head';
      const author = document.createElement('strong');
      author.textContent = review.name || 'Trucker Path driver';
      head.append(author);
      if (review.score != null) head.append(detailRating(review.score));
      if (review.date) {
        const date = document.createElement('small');
        date.textContent = review.date;
        head.append(date);
      }
      const text = document.createElement('p');
      text.textContent = review.text;
      item.append(head, text);
      list.append(item);
    }
    section.append(list);
    if (feedback.count > visibleReviews.length) {
      const more = document.createElement('a');
      more.href = new URL(lot.detailPath + '#tp-provider-reviews', 'https://truckerpath.com').href;
      more.className = 'tp-site-link';
      more.textContent = 'View all ' + feedback.count + ' reviews';
      more.target = '_blank';
      more.rel = 'noopener';
      section.append(more);
    }
    return section;
  }
  window.renderLandingLotDetails = (card, lot) => {
    const body = document.getElementById('dBody');
    const footer = document.getElementById('dFoot');
    document.getElementById('lot-detail-title').textContent = lot.n;
    const summary = document.createElement('section');
    summary.className = 'lot-detail-summary tp-services-lot tp-services-lot_paid';
    const content = card.querySelector('.tp-services-lot__body').cloneNode(true);
    content.querySelector('.tp-services-lot__head').remove();
    content.querySelector('.tp-services-lot__actions').remove();
    summary.append(content);
    const actions = card.querySelector('.tp-services-lot__actions').cloneNode(true);
    actions.querySelector('.parking-card-directions')?.remove();
    const secondary = actions.querySelector('[data-open]');
    const reserve = actions.querySelector('[data-drw]') || secondary.cloneNode(false);
    const location = new URL(lot.detailPath, 'https://truckerpath.com');
    const directions = secondary.cloneNode(true);
    directions.removeAttribute('data-open');
    directions.setAttribute('data-route', '');
    directions.href = 'https://truckerpath.com/truck-route-planner/result?' + new URLSearchParams({d:lot.addr,dlat:lot.lat,dlng:lot.lng});
    directions.onclick = event => event.preventDefault();
    directions.textContent = 'NAVIGATE';
    secondary.removeAttribute('data-open');
    secondary.href = location.href;
    secondary.textContent = 'VIEW DETAILS';
    reserve.textContent = 'RESERVE NOW';
    const links = document.createElement('div');
    links.className = 'tp-services-lot__actions lot-detail-links';
    const save = actions.querySelector('button');
    links.append(directions, secondary, save);
    footer.dataset.lotId = reserve.dataset.drw;
    footer.replaceChildren(links, actions);
    const sourceSave = card.querySelector('.tp-services-lot__save');
    save.classList.remove('save');
    save.onclick = () => sourceSave.click();
    const syncSave = () => {
      save.setAttribute('aria-pressed', sourceSave.getAttribute('aria-pressed'));
      save.setAttribute('aria-label', sourceSave.getAttribute('aria-label'));
    };
    saveObserver?.disconnect();
    saveObserver = new MutationObserver(syncSave);
    saveObserver.observe(sourceSave, {attributes:true, attributeFilter:['aria-label','aria-pressed']});
    syncSave();
    secondary.target = '_blank';
    secondary.rel = 'noopener';
    const detailSections = [summary];
    if (lot.entryPhoto && !summary.querySelector('.tp-services-lot__hero')) {
      const photo = document.createElement('a');
      photo.className = 'lot-detail-photo';
      photo.href = location.href + '#entry-photos';
      photo.target = '_blank';
      photo.rel = 'noopener';
      const img = document.createElement('img');
      img.src = lot.entryPhoto;
      img.alt = 'Entry to ' + lot.n;
      const count = document.createElement('span');
      count.textContent = '1 Photo';
      const media = document.createElement('div');
      img.onerror = () => media.remove();
      photo.append(img, count);
      media.append(photo);
      detailSections.push(media);
    }
    const facts = document.createElement('dl');
    facts.className = 'tp-tl-det__dl lot-detail-facts';
    const cycles = new Set(lot.vt.flatMap(v => [v.d != null && 'Daily', v.m != null && 'Monthly'].filter(Boolean)));
    for (const [label, value] of [
      ['Address', lot.addr], ['Amenities', lot.facilities?.join(' · ') || 'No amenities listed'],
      ['Entry', 'Gate code, sent when you pay'], ['Booking', [...cycles].join(' / ')],
      ['Vehicle Type', lot.vt.map(v => v.l).join(' · ')]
    ]) {
      const term = document.createElement('dt'), description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      const pair = document.createElement('div');
      pair.append(term, description);
      facts.append(pair);
    }
    body.replaceChildren(...detailSections, facts, driverReviews(lot));
  };
  const notify = (type, detail) => shell?.dispatchEvent(new CustomEvent(type, {detail}));
  function selectDetails(id) {
    detailOpener = cardLink(id)?.closest('.tp-services-lot')?.querySelector('[data-open]');
    window.openLandingLotDetails(id);
    detailName = window.reserveLandingLots[id].n;
    notify('parking-selection', detailName);
  }
  window.addEventListener('landing-marker', event => {
    const id = window.reserveLandingLots.findIndex(lot => lot.n === event.detail);
    if (id < 0) return;
    if (bookingId != null) {
      history.replaceState(null, '', location.pathname + location.search);
      render();
    }
    selectDetails(id);
  });
  document.getElementById('dBack').addEventListener('click', () => {
    detailName = null;
    notify('parking-selection', null);
    detailOpener?.focus({preventScroll:true});
  });
  const cardLink = id => [...list.querySelectorAll('#pane-list .tp-services-lot [data-drw]')]
    .filter(link => link.dataset.drw === String(id))
    .sort((a,b) => Number(Boolean(b.offsetParent)) - Number(Boolean(a.offsetParent)))[0];

  function render() {
    const id = history.state?.landingBooking;
    if (id == null) {
      if (bookingId != null) {
        bookingId = null;
        notify('parking-booking-close');
        notify('parking-selection', detailName);
        list.inert = false;
        opener?.focus({preventScroll:true});
      }
      return;
    }
    if (bookingId === String(id)) return;
    const lot = window.reserveLandingLots[id];
    const link = cardLink(id);
    if (!lot || !link) return;
    const row = link.closest('.tp-services-lot').cloneNode(true);
    row.dataset.servicesRow = 'reserve-' + id;
    row.dataset.name = lot.n;
    row.dataset.left = lot.left;
    const form = window.frameElement?.ownerDocument.querySelector('[data-tl-search]');
    const bookmarks = [...list.querySelectorAll('.tp-services-lot')]
      .filter(card => card.querySelector('[data-drw]')?.dataset.drw === String(id))
      .map(card => card.querySelector('.tp-services-lot__save'));
    bookingId = String(id);
    const context = {
      row, lot,
      city: lot.addr.match(/([^,]+, [A-Z]{2})\s+\d{5}/)?.[1].trim() || '',
      date: form?.elements.checkin_date.value,
      cycle: form?.elements.booking.value,
      vehicle: form?.elements.vehicle.value,
      savedLots: {
        has: () => bookmarks[0]?.getAttribute('aria-pressed') === 'true',
        toggle() {
          const selected = !this.has();
          for (const button of bookmarks) button.setAttribute('aria-pressed', String(selected));
        }
      },
      close: () => {
        if (!history.state?.quickStepPreview) return history.back();
        history.replaceState(null, '', location.pathname + location.search);
        render();
      }
    };
    list.inert = true;
    notify('parking-booking-open', context);
  }
  window.addEventListener('click', event => {
    const card = event.target.closest('#lcol0 .tp-services-lot');
    const detail = card && (event.target.closest('[data-open]') || !event.target.closest('a,button,input'));
    if (detail) {
      const reserve = card.querySelector('[data-drw]');
      if (reserve) {
        event.preventDefault();
        event.stopImmediatePropagation();
        selectDetails(reserve.dataset.drw);
        return;
      }
    }
    const button = event.target.closest('#lcol0 [data-drw]');
    if (!button || !cardLink(button.dataset.drw)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    opener = button;
    history.pushState({landingBooking: button.dataset.drw}, '', '#reserve-' + button.dataset.drw);
    render();
  }, true);
  window.addEventListener('landing-preview', event => {
    opener = cardLink(event.detail);
    history.replaceState({landingBooking:event.detail, quickStepPreview:true}, '', location.href);
    render();
  });
  window.addEventListener('popstate', render);
  window.addEventListener('landing-search', () => {
    detailName = null;
    if (bookingId == null) return;
    history.replaceState(null, '', location.pathname + location.search);
    render();
  });
  render();
})();
