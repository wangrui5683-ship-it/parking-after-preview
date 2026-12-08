function parkingLunaFilters(extras) {
  const filters = [];
  if (extras.price != null) filters.push(['price', 'Up to $' + extras.price + '/day']);
  if (extras.sortPrice) filters.push(['sortPrice', 'Sort by price']);
  for (const [key, unit] of [['days', 'day'], ['spaces', 'space']]) {
    const quantity = extras[key];
    if (quantity) filters.push([key, quantity + ' ' + unit + (Number(quantity) === 1 ? '' : 's') + ' · set when you book']);
  }
  return filters;
}

(() => {
  if (document.documentElement.classList.contains('quick-map-view')) return;
  const messages = {
    idle: '',
    typing: '',
    listening: 'Go ahead, Luna is listening — say what you need and where you are.',
    parsing: 'Reading your request…',
    parsed: '',
    ask: 'Where do you want to park? A city, an exit or a truck stop works.',
    error: 'Luna couldn’t find a parking request. Try “truck parking near Dallas tomorrow”.',
    busy: 'Luna is busy. You can still search using the four fields below.'
  };

  function present(row, state, message = messages[state]) {
    row.dataset.state = state;
    const feedback = row.querySelector('.luna-feedback');
    feedback.hidden = !message || state === 'listening';
    feedback.textContent = feedback.hidden ? '' : message;
    row.querySelector('.luna-listen').textContent = state === 'listening' ? message : '';
    row.querySelector('.tp-services-luna__bars').classList.remove('is-live');
    row.querySelector('[data-luna-wand]').disabled = state !== 'typing' || !row.querySelector('textarea').value.trim();
    const voice = row.querySelector('[data-luna-mic]');
    voice.setAttribute('aria-label', state === 'listening' ? 'Stop listening' : 'Speak to Luna');
    voice.setAttribute('aria-pressed', String(state === 'listening'));
  }

  function showExtras(list, extras) {
    const filters = parkingLunaFilters(extras);
    list.replaceChildren(...filters.map(([, label]) => {
      const item = document.createElement('li');
      item.textContent = label;
      return item;
    }));
    list.closest('.luna-more-filters').hidden = !filters.length;
  }

  const numbers = {one:1,two:2,three:3,four:4,five:5,six:6,seven:7};
  const gallery = document.querySelector('[data-luna-examples]');
  if (gallery) {
    renderStateBoard(gallery);
    return;
  }

  async function renderStateBoard(gallery) {
    const response = await fetch('reserve-truck-parking-after.html', {cache:'no-cache'});
    if (!response.ok) throw new Error('Unable to load the Ask Luna component');
    const source = document.createElement('template');
    source.innerHTML = await response.text();
    const searchCard = source.content.querySelector('.tp-tl-search-card');
    const exampleQuery = 'truck and trailer near Ontario, CA, tomorrow for 3 days';
    const examples = [
      ['Idle', 'idle', ''],
      ['Typing', 'typing', 'Truck and trailer near Ontario, CA'],
      ['Listening', 'listening', 'I need a spot for my truck and trailer'],
      ['Reading request', 'parsing', exampleQuery],
      ['Fields filled', 'parsed', exampleQuery],
      ['Price limit and sorting', 'parsed', 'Truck parking near Dallas under $50 a day, cheapest first'],
      ['Location needed', 'ask', 'need a spot for my truck and trailer tonight'],
      ['Request not understood', 'error', 'How much does fuel cost?'],
      ['Temporarily busy', 'busy', 'Truck parking near Dallas']
    ];
    for (const [index, [title, state, query]] of examples.entries()) {
      const article = document.createElement('article');
      if (state === 'ask') article.id = 'location-needed';
      const heading = document.createElement('h3');
      heading.textContent = title;
      const wrap = searchCard.parentElement.cloneNode(false);
      const card = searchCard.cloneNode(true);
      const row = card.querySelector('.landing-luna');
      const form = card.querySelector('[data-tl-search]');
      // Each instance needs its own label targets, panel IDs and SVG paint servers.
      const prefix = 'luna-state-' + index + '-';
      for (const el of card.querySelectorAll('[id]')) el.id = prefix + el.id;
      for (const attr of ['for', 'aria-controls', 'aria-labelledby']) {
        for (const el of card.querySelectorAll('[' + attr + ']')) {
          const ids = el.getAttribute(attr).split(/\s+/);
          el.setAttribute(attr, ids.map(id => prefix + id).join(' '));
        }
      }
      for (const attr of ['stroke', 'fill']) {
        for (const el of card.querySelectorAll('[' + attr + '^="url(#"]')) {
          el.setAttribute(attr, el.getAttribute(attr).replace('url(#', 'url(#' + prefix));
        }
      }
      card.inert = true;
      wrap.append(card);
      article.append(heading, wrap);
      gallery.append(article);
      row.querySelector('textarea').value = query;
      present(row, state);
      const result = parse(state === 'parsed' ? query : '');
      form.elements.checkin_date.value = result.day;
      const picker = form.querySelector('[data-landing-date]');
      BookingUI.mountLandingDate(picker, form.elements.checkin_date, picker.parentElement.querySelector('label').htmlFor);
      if (state === 'parsed') {
        form.elements.where.value = result.place;
        for (const [field, value] of [['booking', result.cycle], ['vehicle', result.vehicle]]) {
          if (!value) continue;
          const dropdown = form.querySelector('[data-tl-dropdown="' + field + '"]');
          const option = dropdown.querySelector('[data-value="' + value + '"]');
          form.elements[field].value = value;
          dropdown.querySelector('[aria-selected="true"]').setAttribute('aria-selected', 'false');
          option.setAttribute('aria-selected', 'true');
          dropdown.querySelector('[data-tl-dropdown-text]').textContent = option.querySelector('span').textContent;
        }
        showExtras(form.querySelector('.luna-extras'), result);
      }
      if (state === 'listening') {
        row.querySelector('.luna-listen').textContent = query;
        row.querySelector('.tp-services-luna__bars').classList.add('is-live');
      }
    }
    if (location.hash === '#location-needed') gallery.querySelector('#location-needed').scrollIntoView();
  }

  const form = document.querySelector('[data-tl-search]');
  const group = document.querySelector('.tp-tl-search-card .landing-luna');
  const input = group.querySelector('textarea');
  const mic = group.querySelector('[data-luna-mic]');
  const wand = group.querySelector('[data-luna-wand]');
  const extraList = form.querySelector('.luna-extras');
  function count(query, unit) {
    const matches = query.match(new RegExp('\\b(\\d{1,3}|one|two|three|four|five|six|seven)\\s+(?:' + unit + ')\\b', 'i'));
    return matches ? Number(matches[1]) || numbers[matches[1].toLowerCase()] : null;
  }
  function parse(query) {
    const match = query.match(/\b(?:near|around|in|at)\s+(.+?)(?=,?\s+(?:today|tonight|tomorrow|under|for|with|on|cheapest|below|up to)\b|$)/i);
    const namedPlace = match?.[1].replace(/[, .]+$/,'');
    const place = /^(?:me|here|my (?:current )?location)$/i.test(namedPlace) ? undefined : namedPlace;
    const vehicle = /truck\s*(?:and|\+)\s*trailer|tractor.trailer|53.footer|\brig\b/i.test(query) ? 'TRUCK_TRAILER' :
      /trailer only|drop my trailer/i.test(query) ? 'TRAILER_ONLY' :
      /truck only|bobtail|box truck|just the tractor/i.test(query) ? 'TRUCK_ONLY' : null;
    const days = count(query,'days?|nights?') || (/\ba week\b/i.test(query) ? 7 : null);
    const spaces = count(query,'spaces?|spots?');
    const cycle = /month/i.test(query) ? 'Monthly' : /daily|days?|tonight|night|week/i.test(query) ? 'Daily' : null;
    const relative = query.match(/\b(today|tomorrow|tonight)\b/i);
    const explicit = query.match(/\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4}\b/i);
    const date = explicit ? new Date(explicit[0]) : new Date();
    if (!explicit && relative?.[1].toLowerCase() === 'tomorrow') date.setDate(date.getDate()+1);
    const price = query.match(/(?:under|below|up to)\s*\$\s*(\d+(?:\.\d{1,2})?)/i);
    const sortPrice = /cheapest|lowest price|sort by price/i.test(query);
    return {
      query, place, vehicle, days, spaces, cycle,
      day:Number.isFinite(date.getTime()) ? new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10) : null,
      price:price ? Number(price[1]) : null, sortPrice,
      relevant:Boolean(vehicle || cycle || place || price || /\b(?:park|parking|spot|spaces?)\b/i.test(query))
    };
  }

  function choose(field, value) {
    const option = form.querySelector('[data-tl-dropdown="' + field + '"] [data-value="' + value + '"]');
    option.click();
  }
  let pending = null;
  let requestVersion = 0;
  function setExtras(result = {}) {
    for (const key of ['days','spaces','price','sortPrice']) {
      if (result[key] != null && result[key] !== false) form.dataset[key] = String(result[key]);
      else delete form.dataset[key];
    }
    showExtras(extraList, form.dataset);
  }
  function apply(result) {
    if (!result.day || result.day < form.elements.checkin_date.min) {
      present(group,'error','Choose today or a future check-in date.');
      return;
    }
    const where = form.elements.where;
    if (where.value !== result.place) {
      delete where.dataset.deviceLocation;
      for (const field of ['where_city','where_state','lat','lon']) form.elements[field].value = '';
    }
    where.value = result.place;
    where.setAttribute('data-services-filled','place');
    choose('booking', result.cycle || 'All');
    choose('vehicle', result.vehicle || 'All');
    form.elements.checkin_date.value = result.day;
    form.elements.checkin_date.dispatchEvent(new Event('input', {bubbles:true}));
    setExtras(result);
    present(group,'parsed');
  }

  function readRequest(text) {
    if (pending && text !== pending.query) {
      const appended = text.startsWith(pending.query);
      const reply = (appended ? text.slice(pending.query.length) : text).replace(/^[\s,;]+/, '');
      const parsed = parse(reply);
      // A city-only reply supplements the original request, including a dictated reply.
      let place = parsed.place;
      if (!/^(?:near|around|in|at)\s+/i.test(reply)) {
        place = !parsed.relevant && /^[\p{L}\d][\p{L}\d\s.,'’#-]*$/u.test(reply) ? reply : null;
      }
      if (place) return {...pending, place, query:appended ? text : pending.query + ' near ' + place};
    }
    return parse(text);
  }

  async function run() {
    const text = input.value.trim();
    if (!text || group.dataset.state === 'parsing') return;
    const result = readRequest(text);
    input.value = result.query;
    pending = null;
    const version = ++requestVersion;
    present(group,'parsing');
    result.place ||= form.elements.where.value.trim();
    let devicePlace, locationError;
    if (result.relevant && !result.place) {
      pending = result;
      try { devicePlace = await readParkingDevicePlace(); }
      catch (error) { locationError = error; }
    } else {
      await new Promise(resolve => setTimeout(resolve, 380));
    }
    if (version !== requestVersion) return;
    if (!result.relevant) return present(group,'error');
    result.place ||= form.elements.where.value.trim();
    if (!result.place && devicePlace) {
      fillParkingDevicePlace(form, devicePlace);
      result.place = devicePlace.label;
    }
    if (!result.place) {
      if (locationError?.code === 1) return present(group,'ask');
      return present(group,'error','Location unavailable. Enter a city, exit or truck stop.');
    }
    pending = null;
    apply(result);
  }

  input.addEventListener('input', () => {
    requestVersion++;
    setExtras();
    present(group, input.value.trim() ? 'typing' : 'idle');
  });
  wand.addEventListener('click', run);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && !wand.disabled) {
      event.preventDefault();
      run();
    }
  });
  form.addEventListener('submit', () => {
    const place = form.elements.where.value.trim();
    if (pending && place && input.value.trim() === pending.query) {
      requestVersion++;
      apply({...pending, place});
      pending = null;
    }
    showExtras(extraList, form.dataset);
  }, true);
  form.addEventListener('luna-filters-change', () => showExtras(extraList, form.dataset));
  let speech = null;
  mic.addEventListener('click', () => {
    if (speech) { speech.stop(); return; }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return present(group,'error','Voice input is unavailable. Type your request instead.');
    requestVersion++;
    const session = new Recognition();
    speech = session;
    session.lang = 'en-US';
    session.interimResults = true;
    present(group,'listening');
    const bars = group.querySelector('.tp-services-luna__bars');
    session.onaudiostart = () => bars.classList.add('is-live');
    session.onresult = event => {
      bars.classList.add('is-live');
      input.value = Array.from(event.results, row => row[0].transcript).join(' ');
      group.querySelector('.luna-listen').textContent = input.value || messages.listening;
      if (event.results[event.results.length-1].isFinal) run();
    };
    session.onerror = event => present(group,event.error === 'network' || event.error === 'service-not-allowed' ? 'busy' : 'error',
      event.error === 'not-allowed' ? 'Microphone access is off. Type your request instead.' : 'Voice input is unavailable. You can type your request.');
    session.onend = () => {
      speech = null;
      if (group.dataset.state === 'listening') present(group,input.value.trim() ? 'typing' : 'idle');
    };
    try { session.start(); }
    catch { speech = null; present(group,'busy'); }
  });
  present(group,'idle');
})();
