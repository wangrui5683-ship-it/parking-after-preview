/*
 * /reserve-truck-parking/ — the search card, the list and the shared map
 * (PRD-20 sections 5.2–5.4 and 5.13; T19, T20).
 *
 * IT ASKS THE SERVICES ENDPOINT, AND ONLY THE TEMPLATE IS OURS. Every search is
 * /services/search/results with truck parking and Reservable ticked — the same
 * question /services/search asks — plus `surface=reserve`, which makes the
 * server draw this family's lot cards. The position ladder, the counts and the
 * empty states are that endpoint's; nothing here invents a count or a place.
 *
 * THE MAP IS services-map.js, UNCHANGED. It listens for two events and reads
 * the rows: `tp-services-asking` (a new search is out: fetch its points) and
 * `tp-services-query` (the list landed: draw). The query string in both is the
 * search without its page and without `surface`, which is exactly what
 * /services/search/points takes, so the pins and the list are one search.
 * Hovering a card lifts its pin; clicking it chooses it and the map follows.
 * A click on a pin opens that lot's details in the list's place (canvas
 * `.lp11-det`; sunny.wang 2026-11-18 ahead of Q25).
 *
 * NOTHING HERE FILTERS OR SORTS A ROW. Price and Spots open are the portal's
 * sort, sent up with the search (D15, CMO-120; Q38, 2026-11-19). Stay moves
 * which rate a card leads with, and the tier a Price sort is priced in.
 *
 * NOT IN THE ADDRESS BAR. Place and check-in are page state; the page has one
 * indexable URL (docs/truck-landing-pages.md section 4).
 *
 * THE WHOLE COUNTRY, NEAREST FIRST (PRD-20 v8 section 5.3, 2026-11-20). About
 * 180 lots can be reserved nationwide, so a circle around most places held
 * none. Every search asks for all of them (`radius=all`); the endpoint orders
 * them by distance from the point it was given and, around a place the driver
 * searched, breaks the list at SPLIT_MILES. Nothing here filters a row.
 *
 * WHERE THE POINT COMES FROM, in order: a place picked in the Where box (its
 * own position travels with its name); the browser's position, asked on
 * arrival and refused only once; the driver's IP city, server-side. With none
 * of them the lots come in the endpoint's order and the box asks for a place.
 * The position taken on arrival orders the list and draws no circle (`mine=1`
 * tells the endpoint which). A place they searched draws one, and so does Use
 * my location clicked (`mine=asked`): the driver asked about where they are,
 * so the map goes there (CMO-119, 2026-11-23).
 *
 * A COLD PAGE DOES NOT BRING BACK THE LAST PLACE PICKED (CMO-119, jessica
 * 2026-11-20): before a search the page is the country nearest the browser,
 * and only those three answers order it. A remembered town would open on its
 * circle instead, a search the driver did not make this visit. Recent stays in
 * the Where panel (services-suggest.js), one click away. A pick here is still
 * written to services-search.js's tier ③ key, so /truck-repair/ opens on it.
 */
(function () {
  'use strict';

  var ENDPOINT = '/services/search/results';
  var SERVICE = 'truck-parking-near-me';
  /* Every lot there is (ServicesController::RADIUS_ALL). */
  var RADIUS_ALL = 'all';
  /* How close the map comes to a lot whose details open (PRD-20 v8 5.3):
     the shared map's own focus zoom, past which clusters are open. */
  var DETAIL_ZOOM = 13;
  /* The circle around a searched place: the map frames it, the list breaks
     at it, the phone bar prices inside it (config truck-landing-pages
     .reserve.split_miles; PRD-20 v8 section 5.3). */
  var SPLIT_MILES = 25;
  var DEADLINE_MS = 12000;

  var form = document.querySelector('[data-tl-search]');
  var results = document.querySelector('[data-tl-results]');
  var map = document.querySelector('[data-services-map]');

  if (!form || !results) {
    return;
  }

  var where = form.querySelector('[data-services-where]');
  var whereCity = form.querySelector('[data-services-where-city]');
  var whereState = form.querySelector('[data-services-where-state]');
  var whereLat = form.querySelector('[data-services-where-lat]');
  var whereLon = form.querySelector('[data-services-where-lon]');
  var checkin = form.querySelector('[data-tl-dropdown="checkin"] [data-tl-dropdown-value]');
  var checkinDate = form.querySelector('[data-tl-checkin-date]');
  var stay = form.querySelector('[data-tl-dropdown="stay"]');

  /* `mine`: the point in the hidden fields is the browser's own position (the
     map marks it). `mineAsked`: the driver clicked Use my location for it, so
     it is a place asked and gets the circle; taken on arrival it only orders
     the list. `positioned`: the answer had a point to measure from at all. */
  var state = { serial: 0, geoRefused: false, mine: false, mineAsked: false, placeAsked: false, positioned: false, ipTown: '', gpsTown: '', within: null, nearest: null, total: 0 };

  /* "Type a city, exit or truck stop" only when nothing placed the list -- no
     position and no IP city (CMO-119 comment 1: "两者都没有时…Where 框提示").
     It used to follow a refused or failed fix, so an IP-placed list asked for
     a place too, and a browser without geolocation never did. */
  var WHERE_PLACEHOLDER = where.getAttribute('placeholder') || '';

  function writePlaceholder(data) {
    var unplaced = !!(data && data.nationwide && !data.place_asked && !data.positioned);
    where.setAttribute('placeholder', unplaced ? 'Type a city, exit or truck stop' : WHERE_PLACEHOLDER);
  }

  var RECENT_KEY = 'tp.services.recent';

  /* Remember a picked place for /truck-repair/'s next cold page (tier ③). This
     page does not read it back. A GPS fix is never stored. */
  function rememberPlace(place) {
    if (!place || typeof place.lat !== 'number' || typeof place.lon !== 'number') {
      return;
    }

    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify({
        lat: place.lat,
        lon: place.lon,
        city: place.city || '',
        state: place.state || '',
        label: place.label || ''
      }));
    } catch (error) {
      /* Private mode / quota: the current search is unaffected. */
    }
  }

  /* Where the search measures from: the point in the hidden fields (a picked
     place's own, or the browser's), else a picked town by name, else the
     typed words for the heading alone. The endpoint's IP ladder answers a
     search with none of them. */
  function wherePairs() {
    var pairs = [];

    if (whereLat.value !== '' && whereLon.value !== '') {
      pairs.push(['lat', whereLat.value], ['lon', whereLon.value]);
      if (state.mine) {
        pairs.push(['mine', state.mineAsked ? 'asked' : '1']);
      }
      if (where.value.trim() !== '' && !state.mine) {
        pairs.push(['where', where.value.trim()]);
      }
    } else if (whereCity.value !== '' && whereState.value !== '') {
      pairs.push(['where', where.value], ['where_city', whereCity.value], ['where_state', whereState.value]);
    } else if (where.value.trim() !== '') {
      pairs.push(['where', where.value.trim()]);
    }

    return pairs;
  }

  function joined(pairs) {
    return pairs.map(function (pair) {
      return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(pair[1]);
    }).join('&');
  }

  /* The search, as the endpoint and the points endpoint both read it: every
     reservable lot in the country, measured from the point. */
  function query(page) {
    var pairs = [
      ['service', SERVICE],
      ['f', 'reservable'],
      ['radius', RADIUS_ALL]
    ];

    // Price or Spots open (PRD 5.3, D15): the portal's to order. Distance is
    // its default and is not sent; Price names the Stay field's tier. Around
    // a searched place the endpoint keeps the order inside the circle only.
    if (state.sort && state.sort !== 'distance') {
      pairs.push(['sort', state.sort]);

      if (state.sort === 'price') {
        pairs.push(['price_tier', stayTier() === 'month' ? 'monthly' : 'daily']);
      }
    }

    pairs = pairs.concat(wherePairs());

    if (page > 0) {
      pairs.push(['page', String(page)]);
    }

    return joined(pairs);
  }

  function fetchJson(url) {
    var timer;
    var deadline = new Promise(function (resolve, reject) {
      timer = window.setTimeout(function () {
        reject(new Error('deadline'));
      }, DEADLINE_MS);
    });

    return Promise.race([
      window.fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }),
      deadline
    ]).then(function (response) {
      window.clearTimeout(timer);
      if (!response.ok) {
        throw new Error('status ' + response.status);
      }
      return response.json();
    });
  }

  /* " · Tonight": the Check-in field's words after the answer's count. */
  function checkinWords() {
    if (checkin.value === 'tomorrow') {
      return 'Tomorrow night';
    }
    if (checkin.value === 'date' && checkinDate.value) {
      var parts = checkinDate.value.split('-');
      var day = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return 'Tonight';
  }

  function writeCheckin() {
    var slot = results.querySelector('[data-tl-count-checkin]');

    if (slot) {
      slot.textContent = ' · ' + checkinWords();
    }
  }

  /* Which rate leads: the tier the Stay choice is priced in (Overnight and
     2 nights by the day, 1 month by the month), where the lot sells it. */
  function stayTier() {
    var chosen = stay.querySelector('[role="option"][aria-selected="true"]');
    return chosen ? chosen.getAttribute('data-tier') : 'day';
  }

  function markStay(root) {
    var tier = stayTier();

    Array.prototype.forEach.call((root || results).querySelectorAll('[data-tl-rate]'), function (box) {
      box.classList.toggle('is-lead', box.getAttribute('data-stay') === tier);
    });
  }

  /* STAY OFFERS ONLY WHAT IS SOLD HERE (PRD 5.2, S1 v6 T5): a tier no lot in
     this answer prices is left out of the menu. An answer with no lots leaves
     every tier in. A choice that drops out falls back to the first left,
     which moves the lead rate and, under Price, the order. */
  function writeStayTiers() {
    var sold = {};

    Array.prototype.forEach.call(results.querySelectorAll('[data-tl-lot] [data-tl-rate]'), function (box) {
      sold[box.getAttribute('data-stay')] = true;
    });

    var any = Object.keys(sold).length > 0;
    var options = stay.querySelectorAll('[role="option"]');
    var first = null;
    var chosenGone = false;

    Array.prototype.forEach.call(options, function (option) {
      option.hidden = any && !sold[option.getAttribute('data-tier')];
      if (!option.hidden && !first) {
        first = option;
      }
      if (option.hidden && option.getAttribute('aria-selected') === 'true') {
        chosenGone = true;
      }
    });

    if (!chosenGone || !first) {
      return;
    }

    Array.prototype.forEach.call(options, function (option) {
      option.setAttribute('aria-selected', option === first ? 'true' : 'false');
    });
    stay.querySelector('[data-tl-dropdown-value]').value = first.getAttribute('data-value');
    stay.querySelector('[data-tl-dropdown-text]').textContent = first.textContent.trim();
  }

  /* ------------------------------------------- Save (PRD 二期 25.4) -- */

  /* The bookmark is the account's Save: public/assets/locations/poi-save.js binds to its `data-tp-save`, opens the
     login wall for a signed-out visitor and saves to the account for a signed-in one, and sets `aria-pressed`
     (the card and its copy in the details are painted together). It used to be a browser-only bookmark kept in
     localStorage; nothing is read or written there any more. What this file still owns is the tooltip
     (`data-tip`), which poi-save.js knows nothing about, and the click: a press on the bookmark is not a press on
     the card behind it. */
  function syncSaveTips(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-tl-save]'), function (button) {
      button.setAttribute('data-tip', button.getAttribute('aria-pressed') === 'true' ? 'Saved' : 'Save');
    });
  }

  function watchSaveTips() {
    if (!window.MutationObserver) {
      return;
    }

    new MutationObserver(function (records) {
      Array.prototype.forEach.call(records, function (record) {
        var node = record.target;

        if (node.nodeType === 1 && node.hasAttribute('data-tl-save')) {
          syncSaveTips(node.parentNode);
        } else if (record.type === 'childList') {
          syncSaveTips(node);
        }
      });
    }).observe(document.body, { attributes: true, attributeFilter: ['aria-pressed'], childList: true, subtree: true });
  }

  /* A card's facilities: three, then "+N more" / "Show less" (canvas). */
  function toggleTags(target) {
    var button = target.closest('[data-tl-tags-more]');

    if (!button) {
      return false;
    }

    var list = button.closest('[data-tl-tags]');
    var open = !list.classList.contains('is-open');

    list.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.textContent = open ? 'Show less' : button.getAttribute('data-more');
    return true;
  }

  /* View More (canvas `.rp13-vm`): the card's photo and facts, opened in
     place; View Less closes them. */
  function toggleMore(target) {
    var button = target.closest('[data-tl-vm]');

    if (!button) {
      return false;
    }

    var body = button.parentNode.querySelector('[data-tl-vm-body]');
    var open = button.getAttribute('aria-expanded') !== 'true';

    if (body) {
      body.hidden = !open;
    }
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.querySelector('span').textContent = open ? 'View Less' : 'View More';
    return true;
  }

  /* A press on the bookmark belongs to poi-save.js; this only keeps it from falling through to the card. */
  function pressedSave(target) {
    return !!target.closest('[data-tp-save]');
  }

  /* ------------------------------------------------------- sort -- */

  /* THE PORTAL SORTS, THE PAGE ONLY ASKS (PRD 5.3; D15, CMO-120; open
     question Q38, 2026-11-19). Distance is the endpoint's default; Price and
     Spots open go up as `sort=` with the search (query()), and the portal
     orders the whole circle before it pages, so the first page is the
     cheapest or the emptiest lots in range and "Show more" continues that
     order. Price is priced in the Stay field's tier. Until 2026-11-19 the
     loaded rows were re-sorted here, which could not place a lot from a page
     not yet loaded; that is gone. */
  state.sort = 'distance';

  /* A new answer draws the menu at the sort it was asked with. */
  function writeSort() {
    var field = results.querySelector('[data-tl-dropdown="sort"]');

    if (!field) {
      return;
    }

    var chosen = null;

    Array.prototype.forEach.call(field.querySelectorAll('[role="option"]'), function (option) {
      var on = option.getAttribute('data-value') === state.sort;
      option.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) {
        chosen = option;
      }
    });

    if (chosen) {
      field.querySelector('[data-tl-dropdown-value]').value = state.sort;
      field.querySelector('[data-tl-dropdown-text]').textContent = chosen.textContent.trim();
    }
  }

  results.addEventListener('tp-tl-choice', function (event) {
    if (event.detail && event.detail.name === 'sort' && event.detail.value !== state.sort) {
      state.sort = event.detail.value;
      search();
    }
  });

  function wireRows(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-tl-lot]:not([data-tl-wired])'), function (row) {
      row.setAttribute('data-tl-wired', '');
      var id = row.getAttribute('data-services-row');
      var hover = function (on) {
        // A pin whose details are open stays grown when the pointer leaves.
        if (!on && id === state.pinnedId) {
          return;
        }
        document.dispatchEvent(new CustomEvent('tp-services-row-hover', { detail: { id: id, on: on } }));
      };
      row.addEventListener('mouseenter', function () { hover(true); });
      row.addEventListener('mouseleave', function () { hover(false); });
      row.addEventListener('focusin', function () { hover(true); });
      row.addEventListener('focusout', function () { hover(false); });
    });
  }

  /* ---------------------------------- choosing a lot (card or pin) -- */

  /* A CLICKED CARD STAYS CHOSEN, AND ITS PIN WITH IT: the map brings the pin
     to the middle and keeps it grown (services-map.js `tp-services-row-focus`,
     as on /services/search) until another card is chosen. */
  state.pinnedId = null;

  function selectRow(row) {
    Array.prototype.forEach.call(results.querySelectorAll('[data-tl-lot].is-selected'), function (other) {
      other.classList.remove('is-selected');
    });

    if (!row) {
      return;
    }

    row.classList.add('is-selected');
  }

  /* A chosen card brings its lot close, at the details' own zoom (PRD-20
     v10.4 §5.3): over the country's list a pan alone does not show which
     pin it was. */
  function focusRow(row) {
    var id = row.getAttribute('data-services-row');
    unpin();
    selectRow(row);
    document.dispatchEvent(new CustomEvent('tp-services-row-focus', { detail: { id: id } }));
    document.dispatchEvent(new CustomEvent('tp-services-row-zoom', { detail: { id: id, zoom: DETAIL_ZOOM } }));
  }

  /* A CLICKED PIN OPENS ITS LOT IN THE LIST'S PLACE (canvas `.lp11-det`,
     sunny.wang 2026-11-18; Q25). Built from the lot's own card, so it states
     nothing the card does not; the map stays where the driver left it. */
  var detail = document.querySelector('[data-tl-detail]');

  function unpin() {
    if (state.pinnedId === null) {
      return;
    }
    var id = state.pinnedId;
    state.pinnedId = null;
    document.dispatchEvent(new CustomEvent('tp-services-row-hover', { detail: { id: id, on: false } }));
  }

  function detailPart(row, selector) {
    var node = row.querySelector(selector);
    return node ? node.cloneNode(true) : null;
  }

  function detailSection(title, content) {
    var section = document.createElement('section');
    section.className = 'tp-tl-det__sec';
    if (title) {
      var heading = document.createElement('h4');
      heading.className = 'tp-tl-det__h';
      heading.textContent = title;
      section.appendChild(heading);
    }
    section.appendChild(content);
    return section;
  }

  function openDetail(row) {
    var body = detail.querySelector('[data-tl-detail-body]');
    var foot = detail.querySelector('[data-tl-detail-foot]');

    body.innerHTML = '';
    foot.innerHTML = '';

    ['.tp-tl-lot__head', '[data-tl-meta]', '.tp-tl-lot__rating', '.tp-tl-lot__photo',
      '.tp-tl-lot__avail, .tp-tl-lot__spots_full', '.tp-tl-lot__rates'].forEach(function (selector) {
      var node = detailPart(row, selector);
      if (node) {
        body.appendChild(node);
      }
    });

    // The details list every facility (canvas `.lp11-tags`, open).
    var tags = detailPart(row, '[data-tl-tags]');
    if (tags) {
      tags.classList.add('is-open');
      var tagsMore = tags.querySelector('.tp-tl-lot__tags-more');
      if (tagsMore) {
        tags.removeChild(tagsMore);
      }
      body.appendChild(detailSection('Facilities', tags));
    }

    // The card's own facts (View More's list): Spot count where the lot
    // reports a live count, Booking always; Accepted vehicles waits for the
    // truck-type field (D4). Taken from the card so the two never differ.
    var list = detailPart(row, '[data-tl-facts]');
    if (list) {
      list.className = 'tp-tl-det__dl';
      list.removeAttribute('data-tl-facts');
      body.appendChild(detailSection('', list));
    }

    // Reserve Now and Save as on the card, then Get Directions and View
    // Location Details, which only the details show (PRD v7 5.3, Q25, T37).
    var acts = detailPart(row, '.tp-tl-lot__acts');
    if (acts) {
      // The card's directions icon stays on the card: the foot has the
      // full-width Get Directions below (2026-11-20).
      var dir = acts.querySelector('[data-tl-directions]');
      if (dir) {
        acts.removeChild(dir);
      }
      foot.appendChild(acts);
    }
    var more = detailPart(row, '[data-tl-det-acts]');
    if (more) {
      more.hidden = false;
      foot.appendChild(more);
    }

    body.scrollTop = 0;
    detail.hidden = false;
    detail.focus({ preventScroll: true });
  }

  function closeDetail(returnFocus) {
    if (!detail || detail.hidden) {
      return;
    }
    // The lot stays chosen in the list (canvas: Back keeps `sel`), so its pin
    // stays grown until another card is chosen or the answer changes.
    detail.hidden = true;
    detail.querySelector('[data-tl-detail-body]').innerHTML = '';
    detail.querySelector('[data-tl-detail-foot]').innerHTML = '';

    var row = state.detailId !== null
      ? results.querySelector('[data-tl-lot][data-services-row="' + state.detailId + '"]')
      : null;
    state.detailId = null;

    // Back (or Esc) puts the map back where it was before the details opened
    // (PM 2026-11-23); a new answer or a click on the map moves on instead.
    if (returnFocus) {
      document.dispatchEvent(new CustomEvent('tp-services-view-restore'));
    }

    if (returnFocus && row) {
      var link = row.querySelector('.tp-tl-lot__name a');
      if (link) {
        link.focus({ preventScroll: true });
      }
    }
  }

  if (detail) {
    state.detailId = null;

    document.addEventListener('tp-services-pin-pick', function (event) {
      var id = event.detail && event.detail.id;
      var row = id ? results.querySelector('[data-tl-lot][data-services-row="' + id + '"]') : null;

      // A free-layer stop keeps the shared map's own click.
      if (!row) {
        return;
      }
      event.preventDefault();

      // The view the driver had, for Back to put back (PRD-20 v10.4 §5.3);
      // kept from the first pin only, not from one lot's details to the next.
      if (detail.hidden) {
        document.dispatchEvent(new CustomEvent('tp-services-view-save'));
      }
      unpin();
      selectRow(row);
      state.pinnedId = id;
      state.detailId = id;
      document.dispatchEvent(new CustomEvent('tp-services-row-hover', { detail: { id: id, on: true } }));
      // The map goes to the lot whose details open (PRD-20 v8 5.3), as it
      // does for a chosen card -- and close: the shared focus only pans
      // (services-map.js R3), so the zoom is asked for by name.
      document.dispatchEvent(new CustomEvent('tp-services-row-focus', { detail: { id: id } }));
      document.dispatchEvent(new CustomEvent('tp-services-row-zoom', { detail: { id: id, zoom: DETAIL_ZOOM } }));
      openDetail(row);
    });

    detail.addEventListener('click', function (event) {
      var reserve = event.target.closest('[data-tl-reserve]');

      if (event.target.closest('[data-tl-detail-back]')) {
        closeDetail(true);
      } else if (toggleTags(event.target) || toggleMore(event.target) || pressedSave(event.target)) {
        return;
      } else if (reserve && drawer) {
        event.preventDefault();
        openDrawer(reserve);
      }
    });

    detail.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && (!drawer || drawer.hidden)) {
        closeDetail(true);
      }
    });

    // A click on the map's own ground closes it and lets go of the chosen lot
    // (canvas `closePop`: pop, sel and hov all cleared). A drag ends in a
    // click as well, so only a press that did not move counts; pins, the
    // map's controls and the legend are not ground.
    if (map) {
      var pressAt = null;

      map.addEventListener('pointerdown', function (event) {
        pressAt = [event.clientX, event.clientY];
      });

      map.addEventListener('click', function (event) {
        var still = pressAt && Math.abs(event.clientX - pressAt[0]) < 5 && Math.abs(event.clientY - pressAt[1]) < 5;

        pressAt = null;

        if (!still || !results.querySelector('[data-tl-lot].is-selected')
          || event.target.closest('.tp-services-map__pin, .tp-services-map__legend, .gmnoprint, .gm-control-active, .gm-style-cc, button, a')) {
          return;
        }
        closeDetail(false);
        unpin();
        selectRow(null);
        document.dispatchEvent(new CustomEvent('tp-services-row-unfocus'));
      });
    }
  }

  /* THE MAP FRAMES THE PLACE OR THE COUNTRY (PRD-20 v8 section 5.3). A place
     the driver searched gets the split circle round it, and the map zooms to
     that; with no place asked there is no circle, and services-map.js frames
     every pin -- the whole country -- instead. The point still goes to the
     map either way, so it knows where the driver is. */
  function centreMap(data) {
    if (!map) {
      return;
    }

    var place = data && data.place;
    var lat = place && typeof place.lat === 'number' ? place.lat : parseFloat(whereLat.value);
    var lon = place && typeof place.lon === 'number' ? place.lon : parseFloat(whereLon.value);

    if (isFinite(lat) && isFinite(lon)) {
      map.setAttribute('data-map-lat', String(lat));
      map.setAttribute('data-map-lon', String(lon));
    }

    if (data && data.place_asked && isFinite(lat) && isFinite(lon)) {
      map.setAttribute('data-map-radius', String(SPLIT_MILES));
    } else {
      map.removeAttribute('data-map-radius');
    }

    // The driver's position is marked only when the browser gave it: a
    // searched place or the IP's town is not where the driver is.
    var mineLat = parseFloat(whereLat.value);
    var mineLon = parseFloat(whereLon.value);

    if (state.mine && isFinite(mineLat) && isFinite(mineLon)) {
      map.setAttribute('data-map-self', mineLat + ',' + mineLon);
    } else {
      map.removeAttribute('data-map-self');
    }
  }

  function failed() {
    results.innerHTML = '<div class="tp-tl-res__empty" role="status" data-tl-empty="unavailable">'
      + '<p class="tp-tl-res__empty-title">Search is unavailable, try the map</p>'
      + '<p class="tp-tl-res__empty-body"><a class="tp-site-link" href="/services/search?service=' + SERVICE + '">Open the truck parking map</a></p>'
      + '</div>';
    results.setAttribute('aria-busy', 'false');
  }

  /* A new question: the list is replaced and the map re-asked. */
  function search() {
    var mine = ++state.serial;
    var key = query(0);

    results.setAttribute('aria-busy', 'true');
    results.classList.add('is-loading');

    window.tpServicesAsked = key;
    document.dispatchEvent(new CustomEvent('tp-services-asking', { detail: { query: key } }));

    fetchJson(ENDPOINT + '?surface=reserve&' + key).then(function (data) {
      if (mine !== state.serial) {
        return;
      }

      // What the country's answer says about the circle (PRD-20 v8 5.3): a
      // place asked or not, how many lots inside it, how far the nearest is.
      // Not searched, the same two numbers are around the driver's position
      // or IP city (`positioned`); the IP's town names it, a GPS fix has none.
      // A browser fix outside the US was dropped by the endpoint (PRD-20 v10.4
      // §5.3): the answer is the no-position one, so the box lets go of it and
      // the map draws no driver (centreMap reads these fields).
      if (data.outside_us && state.mine) {
        whereLat.value = '';
        whereLon.value = '';
        where.value = '';
        where.removeAttribute('data-services-filled');
        state.mine = false;
        state.mineAsked = false;
        state.gpsTown = '';
      }
      state.placeAsked = !!data.place_asked;
      state.positioned = !!data.positioned;
      writePlaceholder(data);
      state.ipTown = data.geo_src === 'ip' && data.geo_label ? String(data.geo_label).split(', ')[0] : '';
      state.within = typeof data.within === 'number' ? data.within : null;
      state.nearest = data.nearest_mi || null;
      state.total = data.total || 0;

      closeDetail(false);
      // A new answer: no lot is chosen (the same lot's pin may be reused).
      unpin();
      results.innerHTML = data.html && data.html.results ? data.html.results : '';
      results.classList.remove('is-loading');
      results.setAttribute('aria-busy', 'false');
      writeCheckin();
      writeStayTiers();
      markStay();
      wireRows(results);
      writeSort();
      centreMap(data);
      state.place = data.place || null;
      writeBar(data);
      applyFree();

      document.dispatchEvent(new CustomEvent('tp-services-query', { detail: { query: key } }));
    }).catch(function () {
      if (mine === state.serial) {
        results.classList.remove('is-loading');
        failed();
      }
    });
  }

  /* More of the same answer: appended, the map already has every point. */
  function more(button) {
    var page = Number(button.getAttribute('data-tl-more'));
    var holder = button.closest('.tp-tl-res__more');

    button.disabled = true;

    fetchJson(ENDPOINT + '?surface=reserve&' + query(page)).then(function (data) {
      var scratch = document.createElement('div');
      scratch.innerHTML = data.html && data.html.results ? data.html.results : '';

      // TWO LISTS, ONE EACH SIDE OF THE CIRCLE'S EDGE (PRD-20 v8 5.3). A page
      // appends its rows to the list they belong to; the page the edge falls
      // on brings the break and the far list with it, placed above Show more.
      // A page past the edge carries no split of its own, so once the far list
      // exists its rows go there, never back above the break / free layer.
      Array.prototype.forEach.call(scratch.querySelectorAll('[data-tl-cards]'), function (fromList) {
        var far = fromList.hasAttribute('data-tl-cards-far') || !!results.querySelector('[data-tl-cards-far]');
        var target = results.querySelector(far ? '[data-tl-cards-far]' : '[data-tl-cards]:not([data-tl-cards-far])');

        if (!target) {
          var brk = scratch.querySelector('[data-tl-break]');
          if (far && brk && !results.querySelector('[data-tl-break]')) {
            holder.parentNode.insertBefore(brk, holder);
          }
          target = document.createElement('ul');
          target.className = fromList.className;
          target.setAttribute('data-tl-cards', '');
          if (far) {
            target.setAttribute('data-tl-cards-far', '');
          }
          holder.parentNode.insertBefore(target, holder);
        }

        Array.prototype.forEach.call(fromList.querySelectorAll('[data-tl-lot]'), function (row) {
          target.appendChild(row);
        });
      });

      var next = scratch.querySelector('.tp-tl-res__more');
      if (next) {
        holder.parentNode.replaceChild(next, holder);
      } else {
        holder.parentNode.removeChild(holder);
      }

      writeStayTiers();
      markStay();
      wireRows(results);
      writeBar(null);
      document.dispatchEvent(new CustomEvent('tp-services-query', { detail: { query: query(0) } }));
    }).catch(function () {
      button.disabled = false;
    });
  }

  /* The browser's own position becomes the point (`mine`). `asked` is Use my
     location clicked: the map flies to the driver and draws the circle, as
     for a searched place. On arrival the list is only ordered from it. The
     box reads a status, not a place (as services-search.js writeWhere does):
     focusing it again clears it and offers the panel, instead of asking the
     suggest endpoint for the words "Current location". */
  function usePosition(position, asked) {
    whereCity.value = '';
    whereState.value = '';
    whereLat.value = position.coords.latitude.toFixed(3);
    whereLon.value = position.coords.longitude.toFixed(3);
    where.value = 'Current location';
    where.setAttribute('data-services-filled', 'status');
    state.mine = true;
    state.mineAsked = !!asked;
    state.gpsTown = '';
    search();
    nameTheFix(whereLat.value, whereLon.value);
  }

  /* "Current location · {City, ST}" (PRD-20 v10.4 §5.2, as /truck-repair/):
     the fix is only coordinates, so the town comes from the reverse-geocode
     route the services map already uses. Written only while the box still
     holds this fix; nothing named (the sea, outside the US) leaves "Current
     location" alone. The town also names the phone bar ("near {city}"). */
  function nameTheFix(lat, lon) {
    fetchJson('/services/reverse-geocode?lat=' + encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon)).then(function (data) {
      var label = data && data.label ? String(data.label) : '';
      if (!label || !state.mine || whereLat.value !== lat || whereLon.value !== lon) {
        return;
      }
      where.value = 'Current location \u00b7 ' + label;
      state.gpsTown = label.split(', ')[0];
      writeBar(null);
    }).catch(function () {
      // The box keeps "Current location"; the bar says "nearby".
    });
  }

  /* Only a refusal is remembered as one. A timeout or an unavailable fix
     (macOS Location Services off for the browser) is not the driver saying
     no, and used to leave Use my location dead until a reload. What the box
     says is the answer's to decide (writePlaceholder): the IP city may still
     have placed the list. */
  function refusedPosition(error) {
    if (error && error.code === 1) {
      state.geoRefused = true;
    }
  }

  /* A fix up to a minute old will do, as on arrival (locateOnArrival): the
     browser keeps its last one in memory, and a fresh one can take tens of
     seconds (45 s measured 2026-11-23, macOS Wi-Fi positioning), with nothing
     on the page moving meanwhile. A minute at highway speed is about a mile,
     against a 25 mi circle. */
  function askPosition() {
    navigator.geolocation.getCurrentPosition(function (position) {
      usePosition(position, true);
      showResults();
    }, function (error) {
      refusedPosition(error);
      where.focus();
    }, { timeout: 10000, maximumAge: 60000 });
  }

  /* "Use my location", from the Where panel. The browser's permission is read
     first, as services-hub.js's gate() does: `denied` is the one state in
     which asking draws no prompt, so only then does the box take the answer
     instead. A dismissed prompt is reported as a refusal but leaves the
     permission at `prompt`, so the click asks again. The page's own memory of
     a refusal counts only where the Permissions API cannot be read. */
  function locate(event) {
    event.preventDefault();

    if (!navigator.geolocation) {
      where.focus();
      return;
    }

    var permissions = navigator.permissions;

    if (!permissions || typeof permissions.query !== 'function') {
      if (state.geoRefused) {
        where.focus();
        return;
      }
      askPosition();
      return;
    }

    permissions.query({ name: 'geolocation' }).then(function (status) {
      if (status.state === 'denied') {
        refusedPosition({ code: 1 });
        where.focus();
        return;
      }
      askPosition();
    }, askPosition);
  }

  /* ON ARRIVAL, THE DRIVER'S OWN POSITION (PRD-20 v8 section 5.3): the page
     opens on the whole country nearest the browser. The first answer is not
     kept waiting on the permission prompt -- it goes out at once on the IP
     ladder, and the position re-asks when it lands. Only when nothing else
     named a place: a URL's place is the driver's own choice. A refusal
     leaves the IP answer and asks for a place in the box. */
  function locateOnArrival() {
    if (!navigator.geolocation || whereLat.value !== '' || whereCity.value !== '' || where.value.trim() !== '') {
      return;
    }

    navigator.geolocation.getCurrentPosition(function (position) {
      // The driver typed or picked while the prompt was up: their place wins.
      if (whereLat.value !== '' || whereCity.value !== '' || where.value.trim() !== '') {
        return;
      }
      usePosition(position);
    }, refusedPosition, { timeout: 8000, maximumAge: 60000 });
  }

  /* Find a Spot answers below the fold: on a laptop only the count line of
     the results shows under the card, so a first-time driver read the press
     as nothing happening (2026-11-24). Going there as the search goes out
     shows the loading state, and an error, as well as the answer. A new
     place does the same — a suggestion picked in Where, Use my location
     (user 2026-11-24) — but not the fix taken on arrival, nobody asked.
     Only when the list is not already mostly on screen. */
  function showResults() {
    var section = document.querySelector('[data-tl-results-section]');
    if (!section || !section.scrollIntoView) {
      return;
    }
    var top = section.getBoundingClientRect().top;
    if (top >= 0 && top <= window.innerHeight * 0.4) {
      return;
    }
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    search();
    showResults();
  });

  // Typing a new place drops the position a previous pick or GPS left behind.
  where.addEventListener('input', function () {
    whereLat.value = '';
    whereLon.value = '';
    state.mine = false;
    state.mineAsked = false;
  });

  // A pick from the panel is a new question (services-suggest.js announces it).
  document.addEventListener('tp-services-place', function (event) {
    rememberPlace(event.detail);
    state.mine = false;
    state.mineAsked = false;
    search();
    showResults();
  });

  // The card's dropdowns (search-card.js). Neither changes which lots are
  // listed, so neither asks again.
  form.addEventListener('tp-tl-choice', function (event) {
    var name = event.detail && event.detail.name;

    if (name === 'checkin') {
      if (checkin.value === 'date') {
        if (!checkinDate.value) {
          checkinDate.valueAsDate = new Date();
        }
        try {
          checkinDate.showPicker();
        } catch (error) {
          checkinDate.focus();
        }
      }
      writeCheckin();
    } else if (name === 'stay') {
      markStay();
      // Price is priced in the Stay's tier, and the portal sorted on the
      // old one: ask again.
      if (state.sort === 'price') {
        search();
      }
    }
  });

  // A picked date names the field: "Nov 20" in place of "Pick a date".
  checkinDate.addEventListener('change', function () {
    var text = form.querySelector('[data-tl-dropdown="checkin"] [data-tl-dropdown-text]');
    if (checkinDate.value) {
      text.textContent = checkinWords();
    }
    writeCheckin();
  });

  document.addEventListener('click', function (event) {
    var target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    var geo = target.closest('[data-services-geo]');
    if (geo && form.contains(geo)) {
      locate(event);
      return;
    }

    var moreButton = target.closest('[data-tl-more]');
    if (moreButton && results.contains(moreButton)) {
      more(moreButton);
    }
  });

  /* THE HERO ANIMATION LOADS WHERE IT IS SHOWN. Desktop only (>= 1100px, as
     the canvas draws it), and not at all where motion is reduced: the poster
     stands in. The sources wait in data-src so a phone never downloads them. */
  var video = document.querySelector('[data-tl-hero-video]');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia('(min-width: 1100px)');

  function playHero() {
    if (!video || still.matches || !wide.matches || video.getAttribute('data-tl-loaded')) {
      return;
    }
    video.setAttribute('data-tl-loaded', '');
    Array.prototype.forEach.call(video.querySelectorAll('source[data-src]'), function (source) {
      source.src = source.getAttribute('data-src');
    });
    video.load();
    var playing = video.play();
    if (playing && playing.catch) {
      playing.catch(function () {});
    }
  }

  if (video) {
    playHero();
    wide.addEventListener('change', playHero);
    still.addEventListener('change', function () {
      if (still.matches) {
        video.pause();
      } else {
        playHero();
      }
    });
  }

  /* ------------------------------------------------ free layer (T21) -- */

  /* THE SECOND QUESTION: truck stops with overnight parking around the same
     place, inside the split circle (PRD 5.5; v8 5.3). Off by default; once
     switched on it stays on for every new search until switched off. Its rows
     carry `data-map-extra`, which services-map.js draws as grey pins beside
     the price pins. Goes up bare: another category's search, and the portal
     refuses a lot sort off truck parking. Asked around a searched place, or,
     not searched, around the driver's position or IP city (the same hidden
     fields, or none and the server's IP ladder; v8 effect draft, 2026-11-23).
     The country's answer with no point at all carries no switch. */
  state.freeOn = false;

  function freeQuery() {
    return joined([
      ['service', 'truck-stops'],
      ['f', 'overnightParking'],
      ['radius', String(SPLIT_MILES)]
    ].concat(wherePairs()));
  }

  function redrawMap() {
    document.dispatchEvent(new CustomEvent('tp-services-query', { detail: { query: window.tpServicesAsked } }));
  }

  function applyFree() {
    var toggle = results.querySelector('[data-tl-free-toggle]');
    var slot = results.querySelector('[data-tl-free-slot]');

    if (toggle) {
      toggle.setAttribute('aria-checked', state.freeOn ? 'true' : 'false');
    }

    if (!slot) {
      return;
    }

    if (!state.freeOn) {
      slot.innerHTML = '';
      redrawMap();
      return;
    }

    var mine = state.serial;
    slot.setAttribute('aria-busy', 'true');

    fetchJson(ENDPOINT + '?surface=reserve-free&' + freeQuery()).then(function (data) {
      if (mine !== state.serial || !state.freeOn) {
        return;
      }
      slot.innerHTML = data.html && data.html.results ? data.html.results : '';
      slot.setAttribute('aria-busy', 'false');
      redrawMap();
    }).catch(function () {
      slot.setAttribute('aria-busy', 'false');
      slot.innerHTML = '';
    });
  }

  /* ---------------------------------------------- Reserve drawer (T22) -- */

  var drawer = document.querySelector('[data-tl-drawer]');
  var drawerOpener = null;

  function closeDrawer() {
    if (!drawer || drawer.hidden) {
      return;
    }
    drawer.hidden = true;
    document.documentElement.style.overflow = '';
    if (drawerOpener) {
      drawerOpener.focus();
      drawerOpener = null;
    }
  }

  function openDrawer(link) {
    var place = state.place && state.place.label ? ' from ' + state.place.label : '';
    var price = link.getAttribute('data-tl-reserve-price');
    var distance = link.getAttribute('data-tl-reserve-distance');

    drawer.querySelector('[data-tl-drawer-name]').textContent = link.getAttribute('data-tl-reserve-name') || '';
    drawer.querySelector('[data-tl-drawer-meta]').textContent = [price, distance ? distance + place : '']
      .filter(Boolean).join(' \u00b7 ');

    drawerOpener = link;
    drawer.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    drawer.querySelector('[role="dialog"]').focus();
  }

  if (drawer) {
    drawer.addEventListener('click', function (event) {
      if (event.target.closest('[data-tl-drawer-close]')) {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (drawer.hidden) {
        return;
      }

      if (event.key === 'Escape') {
        closeDrawer();
        return;
      }

      // Focus stays in the drawer while it is open.
      if (event.key === 'Tab') {
        var focusable = Array.prototype.filter.call(
          drawer.querySelectorAll('a[href], button, input'),
          function (el) { return !el.disabled && el.getClientRects().length; }
        );
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------- phone bar (T23) -- */

  /* "From $X / night · {n} lots near {city}" (PRD 5.8, by the canvas; D26;
     v8 2026-11-20). X is the lowest day rate inside the split circle and n
     the lots in it; with none inside, "Nearest lot {d} mi away" and no price.
     The circle is round the place asked, or, not searched, round the driver's
     position or IP city (PRD 5.8 and CMO-119 comment 4 do not limit it to a
     search; 2026-11-23). {city} is the place asked or the IP's town; a GPS
     fix has no name, so "nearby". With no point at all it is the country:
     "{N} lots nationwide" and no price (v8 effect draft). The button, Reserve
     Now (Q39, T37), scrolls to the list and chooses nothing. */
  var bar = document.querySelector('[data-tl-bar]');

  function writeBar(data) {
    if (!bar) {
      return;
    }

    var lots = results.querySelectorAll('[data-tl-lot]');
    var lowest = null;
    // Inside the circle only: the near list. With no point, no price at all.
    var circle = state.placeAsked || state.positioned;
    var scope = circle ? results.querySelector('[data-tl-cards]:not([data-tl-cards-far])') : null;

    if (scope) {
      Array.prototype.forEach.call(scope.querySelectorAll('[data-tl-rate][data-stay="day"] [data-tl-rate-price]'), function (price) {
        var value = parseFloat(price.textContent.replace(/[^0-9.]/g, ''));
        if (!isNaN(value) && (lowest === null || value < lowest.value)) {
          lowest = { value: value, text: price.textContent.trim() };
        }
      });
    }

    if (!lots.length) {
      bar.hidden = true;
      reserveBarSpace();
      return;
    }

    if (data) {
      state.barTotal = data.total;
    }

    // The answer names its place as "Dallas, TX"; the bar says the town.
    // A browser fix names its own town once reverse-geocoded (nameTheFix),
    // searched or not; else the place asked, or the IP's town.
    var city = state.mine && state.gpsTown
      ? state.gpsTown
      : (state.placeAsked
        ? (state.place && state.place.label ? String(state.place.label).split(', ')[0] : '')
        : state.ipTown);
    var total = state.barTotal || lots.length;
    var price = bar.querySelector('[data-tl-bar-price]');
    var count = bar.querySelector('[data-tl-bar-count]');

    if (circle && state.within === 0) {
      price.textContent = '';
      count.textContent = state.nearest ? 'Nearest lot ' + state.nearest + ' mi away' : 'No lots nearby';
    } else if (circle) {
      price.textContent = lowest ? 'From ' + lowest.text + ' / night' : '';
      count.textContent = state.within + (state.within === 1 ? ' lot' : ' lots') + (city ? ' near ' + city : ' nearby');
    } else {
      price.textContent = '';
      count.textContent = total + (total === 1 ? ' lot' : ' lots') + ' nationwide';
    }
    bar.hidden = false;
    reserveBarSpace();
  }

  // The bar is fixed over the foot of the page: the page keeps its height
  // clear, so the footer's last line is never under it. Phones only.
  var phoneBar = window.matchMedia('(max-width: 809px)');

  function reserveBarSpace() {
    document.body.style.paddingBottom = bar && !bar.hidden && phoneBar.matches ? bar.offsetHeight + 'px' : '';
  }

  phoneBar.addEventListener('change', reserveBarSpace);

  if (bar) {
    bar.addEventListener('click', function (event) {
      if (event.target.closest('[data-tl-bar-go]')) {
        var list = document.querySelector('[data-tl-results-section]');
        if (list) {
          list.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  }

  results.addEventListener('click', function (event) {
    var toggle = event.target.closest('[data-tl-free-toggle]');
    var reserve = event.target.closest('[data-tl-reserve]');

    if (toggle) {
      state.freeOn = !state.freeOn;
      applyFree();
    } else if (toggleTags(event.target) || toggleMore(event.target) || pressedSave(event.target)) {
      return;
    } else if (reserve && drawer) {
      event.preventDefault();
      openDrawer(reserve);
    } else {
      // Anywhere on a card that is not one of its own links, buttons or form.
      var row = event.target.closest('[data-tl-lot]');
      if (row && !event.target.closest('a, button, form')) {
        focusRow(row);
      }
    }
  });

  watchSaveTips();
  search();
  locateOnArrival();
})();
