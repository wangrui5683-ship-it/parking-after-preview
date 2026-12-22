// The listing advertises the two starting prices, regardless of the vehicle
// and booking period chosen inside the drawer.
function updateAtlasSummary(entry, step) {
  const stock = step.querySelector('[data-stock]').textContent;
  const index = document.getElementById('preview-settings').elements.lot.value;
  // Date, rate and quantity updates inside the drawer leave this summary alone.
  if (entry.dataset.lot === index && entry.dataset.stock === stock) return;
  entry.dataset.lot = index;
  entry.dataset.stock = stock;
  const lot = window.parkingPoiLots[index];
  const unavailable = stock.includes('unavailable');
  const prices = entry.querySelector('.second-booking-prices');
  for (const item of prices.querySelectorAll('[data-from-rate]')) {
    const rates = lot.vt.map(type => type[item.dataset.fromRate]).filter(Number.isFinite);
    item.hidden = !rates.length;
    if (!rates.length) continue;
    const lowest = Math.min(...rates);
    item.querySelector('strong').textContent = lowest.toLocaleString('en-US',{
      style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(lowest) ? 0 : 2
    });
  }
  prices.hidden = unavailable || !prices.querySelector('[data-from-rate]:not([hidden])');
  entry.querySelector('.atlas-availability span').textContent = stock.replace(/^1 spaces /,'1 space ');
  const reserve = entry.querySelector('.second-reserve');
  reserve.disabled = stock.startsWith('0 ');
  reserve.firstChild.textContent = reserve.disabled ? 'Sold out' : unavailable ? 'Check availability' : 'Reserve Now';
}

// Both designs use the original #booking instance. The promoted preview keeps its compact trigger.
export function setupBooking(booking,layout) {
  const entry = document.createElement('div');
  entry.className = layout === 'services' ? 'services-booking' : 'second-booking-entry';
  if (!booking) {
    entry.hidden = true;
    return entry;
  }
  const main = document.getElementById('tp-main');
  const renewed = main.classList.contains('parking-renewed');
  const standardParking = document.documentElement.dataset.demoGallery === 'regular';
  const inline = layout === 'voyage' || layout === 'services';
  const layer = document.createElement('div');
  layer.className = 'second-booking-layer';
  layer.hidden = true;
  layer.innerHTML = `
    <div id="second-booking-drawer" role="dialog" aria-modal="true" aria-labelledby="second-booking-title">
      <div class="second-drawer-bar">
        <h2 id="second-booking-title"></h2>
        <button type="button" aria-label="Close reservation">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>
        </button>
      </div>
    </div>`;
  const drawer = layer.firstElementChild;
  const closeButton = drawer.querySelector('button');
  const title = drawer.querySelector('h2');
  const mobile = matchMedia('(max-width: 768px)');
  let opener;
  let inactive = [];
  main.append(layer);
  if (inline) entry.append(booking);
  else drawer.append(booking);

  function openDrawer(button) {
    if (!layer.hidden || (!renewed && mobile.matches)) return;
    opener = button;
    if (inline) {
      entry.style.minHeight = entry.offsetHeight + 'px';
      drawer.append(booking);
    }
    inactive = [...main.children, ...document.querySelectorAll('body > header, body > footer, .poi-preview-bar')]
      .filter(el => el !== layer && !el.inert);
    for (const el of inactive) el.inert = true;
    layer.hidden = false;
    document.addEventListener('keydown', onKey);
    closeButton.focus({preventScroll:true});
  }

  function closeDrawer() {
    if (layer.hidden) return;
    layer.hidden = true;
    for (const el of inactive) el.inert = false;
    inactive = [];
    document.removeEventListener('keydown', onKey);
    if (inline) {
      if (booking.querySelector('.showing-receipt')) booking.querySelector('.dismiss')?.click();
      else {
        if (booking.querySelector('.booking-payment:not([hidden])')) booking.querySelector('.booking-back').click();
        if (booking.querySelector('.booking-step-one[hidden]')) booking.querySelector('.booking-back').click();
      }
      entry.append(booking);
      entry.style.minHeight = '';
    }
    const target = opener?.getClientRects().length ? opener : entry.querySelector('.second-reserve');
    target?.focus({preventScroll:true});
  }

  function onKey(event) {
    if (event.defaultPrevented || event.key !== 'Escape') return;
    if (drawer.querySelector('dialog[open], .order-toggle[aria-expanded="true"]') ||
        document.querySelector('.bk-popup[data-state="open"]')) return;
    event.preventDefault();
    closeDrawer();
  }
  closeButton.onclick = closeDrawer;
  layer.addEventListener('click', event => {
    if (event.target === layer) closeDrawer();
  });
  if (!renewed) mobile.addEventListener('change',closeDrawer);

  if (!inline) {
    const summary = renewed ? `
      <div class="atlas-quote">
        <div class="second-booking-prices">
          <span data-from-rate="d"><span>Daily from</span><strong></strong></span>
          <span data-from-rate="m"><span>Monthly from</span><strong></strong></span>
        </div>
        <div class="atlas-availability" role="status">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
            <rect x="2.25" y="2.25" width="15.5" height="15.5" rx="4"/>
            <path d="M8 14V6h2.8a2.5 2.5 0 0 1 0 5H8"/>
          </svg>
          <span></span>
        </div>
      </div>` : `
      <div class="second-booking-prices">
        <button type="button" data-cycle="Daily Rate"><strong></strong><span></span></button>
        <button type="button" data-cycle="Monthly Rate"><strong></strong><span></span></button>
      </div>`;
    entry.innerHTML = summary + `
      <button type="button" class="second-reserve" aria-controls="second-booking-drawer" aria-haspopup="dialog">
        Reserve Now
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
      </button>`;
    if (!renewed) entry.insertAdjacentHTML('beforeend','<p class="second-booking-message" role="status" hidden></p>');
    for (const button of entry.querySelectorAll('[data-cycle]')) {
      button.setAttribute('aria-controls',drawer.id);
      button.setAttribute('aria-haspopup','dialog');
      button.onclick = () => {
        restartQuote();
        openDrawer(button);
        const control = booking.querySelector('.rates [value="'+button.dataset.cycle+'"]');
        control?.focus();
        control?.click();
      };
    }
    const reserve = entry.querySelector('.second-reserve');
    reserve.onclick = () => openDrawer(document.activeElement?.matches('.lot-quick-book') ? document.activeElement : reserve);
  } else {
    // The phone dock opens the same drawer one step earlier, at pricing.
    entry.addEventListener('open-reservation', event => openDrawer(event.detail));
    mobile.addEventListener('change', () => {
      if (opener?.closest('.phone-dock')) closeDrawer();
    });
    booking.addEventListener('click', event => {
      const next = event.target.closest('.next');
      if (next && !next.disabled && layer.hidden) openDrawer(next);
    },true);
  }

  function restartQuote() {
    if (booking.querySelector('.booking-payment:not([hidden])')) booking.querySelector('.booking-back').click();
    if (booking.querySelector('.booking-topbar:not([hidden])')) booking.querySelector('.booking-back').click();
  }

  function updateEntry() {
    const step = booking.querySelector('.booking-step-one');
    if (!step) return;
    title.textContent = main.querySelector('h1').textContent;
    if (renewed && !standardParking) {
      const summary = booking.querySelector('[data-booking-summary]');
      if (summary?.textContent.endsWith('not include tax')) {
        summary.textContent = summary.textContent.replace('not include tax','before tax');
      }
    }
    if (inline) {
      if (!step.hidden && !layer.hidden && !opener?.closest('.phone-dock')) closeDrawer();
      if (!step.hidden) prepareInline(step, booking, layout, standardParking);
      return;
    }
    if (renewed) return updateAtlasSummary(entry,step);
    for (const price of entry.querySelectorAll('[data-cycle]')) {
      const rate = step.querySelector('.rates [value="'+price.dataset.cycle+'"]');
      const amount = rate?.querySelector('.rate-line strong')?.textContent;
      price.hidden = !amount;
      if (!amount) continue;
      const unit = rate.querySelector('.rate-line > span').textContent.replace('/', '/ ');
      price.querySelector('strong').textContent = amount;
      price.querySelector('span').textContent = unit;
      const current = rate.getAttribute('aria-checked') === 'true';
      price.classList.toggle('is-current', current);
      price.setAttribute('aria-label', price.dataset.cycle + ' ' + amount + ' ' + unit);
    }
    const message = entry.querySelector('.second-booking-message');
    message.textContent = step.querySelector('[data-message]').textContent;
    message.hidden = !message.textContent;
  }
  const observer = new MutationObserver(updateEntry);
  observer.observe(booking, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['aria-checked','hidden']});
  updateEntry();
  return entry;
}

function prepareInline(step, booking, layout, standardParking) {
  if (layout === 'services') {
    // Keep hours and inventory notices inline with their original controls.
    const refresh = step.querySelector('[data-refresh]');
    refresh.parentElement.querySelector('h3').id = 'services-booking-heading';
    if (!standardParking && refresh.querySelector('.refresh-detail')) {
      refresh.querySelector('span').textContent = 'Refresh';
      refresh.setAttribute('aria-label','Refresh pricing and inventory');
      window.ParkingSite.button(booking.querySelector('.next'));
    }
    booking.querySelector('#booking').setAttribute('aria-labelledby','services-booking-heading');
  } else if (!step.querySelector('.booking-info')) {
    // Match keyboard traversal to the rate-first layout.
    const rates = step.querySelector('[data-control="rates"]');
    step.querySelector('#vehicle-label').before(rates.previousElementSibling,rates);
    const details = document.createElement('details');
    details.className = 'booking-info';
    details.innerHTML = '<summary>Hours and booking details</summary>';
    const info = step.querySelector('section');
    const refresh = step.querySelector('[data-refresh]');
    refresh.setAttribute('aria-label','Refresh availability');
    refresh.querySelector('span').textContent = 'Refresh';
    refresh.parentElement.querySelector('h3').textContent = 'Availability';
    const inventory = refresh.parentElement;
    details.append(info,step.querySelector('[data-end-note]'), step.querySelector('[data-monthly-start]'),step.querySelector('[data-stock] + p'));
    const extras = document.createElement('div');
    extras.className = 'booking-extras';
    extras.append(details,inventory);
    step.append(extras);
    step.querySelector('#spaces-label').firstChild.textContent = 'Spaces to book';
    const next = booking.querySelector('.next');
    next.classList.add('second-reserve');
    inventory.classList.add('lot-refresh');
  }
  const next = booking.querySelector('.next');
  next.setAttribute('aria-haspopup','dialog');
  // The regular gallery uses the action labels supplied by the Parking form.
  if (standardParking) return;
  const action = step.querySelector('[data-stock]').textContent.startsWith('0 ') ? 'Sold out' : 'Reserve Now';
  if (next.firstChild.textContent !== action) next.firstChild.textContent = action;
  // Preserve full date text for assistive technology and the full date picker.
  const picker = step.querySelector('[data-control="start"] button');
  if (picker && layout !== 'services') {
    const date = picker.textContent;
    const compact = date.replace(/, (\d{4}) – (.+), \1/, ' – $2, $1');
    picker.dataset.caption = compact;
    picker.title = date;
  }
}
