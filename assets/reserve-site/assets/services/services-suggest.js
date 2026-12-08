/*
 * Suggestions for the Where field, on both Services pages.
 *
 * ONE FILE, TWO PAGES. The hub's search card and the results view's toolbar are
 * the same control in two places. Written twice they would drift, and the first
 * symptom would be a driver learning the box behaves differently depending on
 * which page they are on.
 *
 * PURE ENHANCEMENT. Both inputs sit inside real GET forms that already work:
 * type, press Enter, the server reads `where` and answers. Everything here —
 * the panel, the combobox roles, the keyboard handling — is created by script
 * and therefore does not exist without it. A `role="combobox"` rendered server
 * side would be a promise of a list that may never open, which is worse for
 * someone on a screen reader than a plain text field.
 *
 * WHAT A SELECTION CARRIES. A city suggestion fills the visible box with its
 * label AND two hidden fields with its slugs, so the server is told which place
 * was meant rather than left to parse the words back. Editing the box clears
 * them, because a box reading "Denver" that still submits Cheyenne is worse
 * than one that submits nothing.
 */
(function () {
  'use strict';

  var ENDPOINT = '/services/autocomplete';

  /*
   * NO MINIMUM QUERY LENGTH — page owner, 2026-09-20.
   *
   * There was a three-character floor here, copied from poi-search.js rather
   * than chosen. It was never a product requirement: the design canvas's
   * panel is four fixed rows that open on focus and never query, and no
   * threshold appears in the PRD or the delivery plan. What it produced was a
   * box that took one or two letters and did nothing visible, which reads as a
   * box that fires only sometimes.
   *
   * The debounce is what keeps this cheap. A single letter is one request
   * 180ms after the driver stops, not one per keystroke, and the endpoint caps
   * what comes back.
   *
   * KNOWN INCONSISTENCY: the Locations box (poi-search.js) still has its
   * floor. Two search boxes on one site that behave differently is the thing
   * the copied constant was avoiding; changing that one is a Locations release
   * with its own acceptance gate, so it is a separate decision.
   */
  var DEBOUNCE_MS = 180;
  var SLOW_FEEDBACK_MS = 1200;

  /*
   * WHAT EACH ROW IS, IN THE DRIVER'S WORDS.
   *
   * There used to be two labels and five kinds of row, so a postcode and an
   * interstate both came back reading "City". A label that is wrong is worse
   * than no label: it is the only thing on the row claiming to say what the
   * row is.
   *
   * `place` is the honest name for a fallback row we could not resolve to a
   * city — the geocoder answers at street and postcode level, and some of what
   * it returns is genuinely neither.
   */
  var KIND_LABELS = {
    city: 'City',
    exit: 'Exit',
    service: 'Service',
    shop: 'Shop',
    place: 'Place',
    address: 'Address'
  };

  /*
   * THE PANEL IS GROUPED NOW (PRD 4566155316 P1-2, 2026-10-16).
   *
   * The endpoint orders the kinds by what was typed — a town leads with the
   * town, a brand with the nearest stores — and names each row's `group`. A
   * heading goes above each run, and the per-row kind label goes: the heading
   * already says it. A shop row keeps a label, but its own category ("Truck
   * repair", "Walmart stores"), not "Shop" for a hotel. A response without
   * groups (an older endpoint) is drawn as before, under one heading.
   */
  // `shop` and `place` are both our POIs, split by detail template
  // (2026-10-16): repair, tire, wash and dealer are shops; truck stops,
  // parking, scales, fuel and the rest are places. HERE's rows are addresses.
  var GROUP_HEADINGS = {
    city: 'Cities',
    exit: 'Exits',
    shop: 'Shops',
    place: 'Places',
    address: 'Addresses',
    recent: 'Recent'
  };

  /*
   * THE LAST FEW PLACES PICKED, for a box that asks to show them
   * (`data-services-recents`: /reserve-truck-parking/, canvas
   * CMO114-Reserve-Parking `Recent` under Use my location). Written on every
   * pick on every page, shown only where a box opts in, so no other page's
   * panel changes. Not `tp.services.recent`, which is one place and the
   * search pages' cold-start tier; this is a short list for the panel.
   */
  var RECENTS_KEY = 'tp.services.recents';
  var RECENTS_MAX = 3;

  function readRecents() {
    try {
      var rows = JSON.parse(window.localStorage.getItem(RECENTS_KEY) || '[]');
      return Array.isArray(rows) ? rows.filter(function (row) { return row && row.label; }) : [];
    } catch (error) {
      return [];
    }
  }

  function rememberRecent(row) {
    var keep = {
      label: row.label,
      kind: row.kind || '',
      city: row.city || '',
      state: row.state || '',
      lat: typeof row.lat === 'number' ? row.lat : null,
      lon: typeof row.lon === 'number' ? row.lon : null
    };
    var rows = readRecents().filter(function (each) { return each.label !== keep.label; });

    rows.unshift(keep);

    try {
      window.localStorage.setItem(RECENTS_KEY, JSON.stringify(rows.slice(0, RECENTS_MAX)));
    } catch (error) {
      /* Private mode: the pick itself is unaffected. */
    }
  }

  function init() {
    var inputs = document.querySelectorAll('[data-services-where]');

    for (var i = 0; i < inputs.length; i++) {
      enhance(inputs[i], i);
    }
  }

  function enhance(input, index) {
    if (input.getAttribute('data-services-suggest-ready') === 'true') {
      return;
    }

    input.setAttribute('data-services-suggest-ready', 'true');

    var form = input.form;
    var panelId = 'tp-services-suggest-' + index;
    var showRecents = input.getAttribute('data-services-recents') !== null;
    var host = input.parentNode;

    var state = {
      open: false,
      activeIndex: -1,
      rows: [],
      serial: 0,
      // WHICH QUERY THE RENDERED ROWS ANSWER, or null when they answer none.
      // It used to be set to whatever had just been typed, which made it a
      // record of the question rather than of the answer — and nothing read
      // it. The focus handler reads it now, to tell "these rows are still the
      // answer to what is in the box" from "these rows are left over".
      lastQuery: null,
      // WHERE THE VISITOR IS, for nearest-first shops and exits (2026-10-16).
      // Read from the form's position fields before typing clears them —
      // they hold the page's search point, or the place last picked.
      near: null,
      debounce: null,
      slowTimer: null,
      controller: null,
      blurTimer: null,
      // Rows Luna put here a moment ago (the show event below): the focus
      // that follows is its own, and must not re-ask the endpoint over them.
      handedOver: false,
    };

    /* ------------------------------------------------------------ build -- */

    var panel = document.createElement('div');
    panel.className = 'tp-services-suggest';
    panel.hidden = true;

    // Outside the listbox on purpose: it is an action, not one of the options,
    // and a listbox whose children are not all options is a listbox that reads
    // wrong.
    //
    // THE HREF IS A FALLBACK, NOT THE DESTINATION. services-hub.js claims this
    // row through `data-services-geo` and rebuilds where it goes from the
    // search card, so the category and radius on screen travel with the
    // granted position. This value only stands if that script never runs —
    // and this row only exists because it did, so in practice it never does.
    // It is here so the element is never a dead anchor.
    var geo = document.createElement('a');
    geo.className = 'tp-services-suggest__geo';
    geo.href = '/services/search';
    geo.setAttribute('data-services-geo', '');

    // THE ICON IS RENDERED BY components.site.icon, NOT DRAWN HERE. This panel
    // is built entirely by script, so it cannot include a Blade partial — and
    // AGENTS.md forbids a page-local inline SVG for an icon the registry
    // already holds. The page renders one into a hidden <template> and this
    // clones it, so there is still exactly one renderer.
    var icon = document.querySelector('[data-services-icon="my-location"]');

    if (icon && icon.content) {
      geo.appendChild(icon.content.cloneNode(true));
    }

    var geoText = document.createElement('span');
    geoText.textContent = 'Use my location';
    geo.appendChild(geoText);

    var list = document.createElement('ul');
    list.id = panelId;
    list.className = 'tp-services-suggest__list';
    list.setAttribute('role', 'listbox');

    var status = document.createElement('p');
    status.className = 'tp-services-suggest__status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.hidden = true;

    /*
     * THE RULE BETWEEN THE ACTION AND THE ANSWERS.
     *
     * The design source draws it as its own 1px element with air on both
     * sides, and `.tp-services-suggest__rule` has said so since the panel was
     * written — but nothing ever created it, so the separation came from a
     * border hung off the row above, one weight heavier than the source's.
     * A stylesheet rule that matches the source and never renders is worse
     * than no rule: it reads, to the next person, as the thing already done.
     *
     * `aria-hidden`, because a screen reader is told what these rows are by
     * the listbox and the action; a line is for the eye only.
     */
    var rule = document.createElement('div');
    rule.className = 'tp-services-suggest__rule';
    rule.setAttribute('aria-hidden', 'true');

    // The row's work is done by whoever listens for `data-services-geo` (the
    // hub fills the card, the results view searches); the panel just goes.
    //
    // AND SO DOES ANY QUESTION STILL IN FLIGHT. Focusing a box that holds
    // unmarked words (a `?where=` the page was opened with) asks the suggest
    // endpoint; if that answer lands after this click, lookup() reopens the
    // panel with rows for the words the position just replaced, over the
    // results it asked for. Measured on /reserve-truck-parking/ 2026-11-19:
    // the answer took ~1.7s and arrived after the click.
    geo.addEventListener('click', function () {
      cancel();
      close();
    });

    panel.appendChild(geo);
    panel.appendChild(rule);
    panel.appendChild(list);
    panel.appendChild(status);
    host.appendChild(panel);

    // Built empty, so the rule starts hidden; every later write through
    // render() / setStatus() keeps it in step.
    syncRule();

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-haspopup', 'listbox');
    input.setAttribute('aria-controls', panelId);
    input.setAttribute('autocomplete', 'off');

    var hiddenState = form ? form.querySelector('[data-services-where-state]') : null;
    var hiddenCity = form ? form.querySelector('[data-services-where-city]') : null;
    var hiddenLat = form ? form.querySelector('[data-services-where-lat]') : null;
    var hiddenLon = form ? form.querySelector('[data-services-where-lon]') : null;
    var serviceSelect = form ? form.querySelector('select[name="service"]') : null;
    // The category the page is on: the hub's select, or the results page's
    // hidden field. Sent with every lookup so a chosen category narrows the
    // shop rows (PRD P0-4).
    var serviceField = form ? form.querySelector('[name="service"]') : null;

    /* ------------------------------------------------------------- read -- */

    /* ----------------------------------------------------------- render -- */

    /*
     * THE RULE ONLY DIVIDES THINGS THAT ARE BOTH PRESENT.
     *
     * The panel opens on an empty box now, and an empty box has nothing to
     * suggest — so the panel is the action row alone, and a separator under it
     * would be a line with nothing on the far side. Called by both writers
     * below rather than by their callers, so a new caller cannot forget it.
     */
    function syncRule() {
      rule.hidden = !list.firstChild && status.hidden;
    }

    function setStatus(message) {
      if (!message) {
        status.hidden = true;
        status.textContent = '';
        syncRule();

        return;
      }

      status.textContent = message;
      status.hidden = false;
      syncRule();
    }

    function heading(text) {
      var li = document.createElement('li');

      // Presentation, not an option: it must not be counted, focused, or
      // announced as something selectable.
      li.setAttribute('role', 'presentation');
      li.className = 'tp-services-suggest__label';
      li.textContent = text;

      return li;
    }

    function option(row, position) {
      var li = document.createElement('li');

      li.id = panelId + '-option-' + position;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.className = 'tp-services-suggest__item';

      // THE APP'S TWO LINES (page owner, 2026-10-13): the thing itself, then
      // where it is. A row from an endpoint that sends no `title` keeps its
      // one-line label; one with nothing more to say draws no second line.
      var text = document.createElement('span');
      text.className = 'tp-services-suggest__text';

      var title = document.createElement('span');
      title.className = 'tp-services-suggest__title';
      title.textContent = row.title || row.label;
      text.appendChild(title);

      if (row.address) {
        var address = document.createElement('span');
        address.className = 'tp-services-suggest__address';
        address.textContent = row.address;
        text.appendChild(address);
      }

      li.appendChild(text);

      // A kind this file has no name for gets no label rather than an empty
      // element, which is a column of whitespace pretending to be information.
      // Under a group heading only a shop keeps one, and it is its category.
      var label = row.group
        ? ((row.kind === 'shop' || row.kind === 'place') ? (row.categoryLabel || '') : '')
        : (KIND_LABELS[row.kind] || '');

      if (label) {
        var kind = document.createElement('span');
        kind.className = 'tp-services-suggest__kind';
        kind.textContent = label;
        li.appendChild(kind);
      }

      // mousedown, not click: blur fires first and would close the panel out
      // from under the pointer.
      li.addEventListener('mousedown', function (event) {
        event.preventDefault();
        choose(row);
      });

      li.addEventListener('mouseenter', function () {
        setActive(position, false);
      });

      return li;
    }

    /* What an empty box shows under Use my location: its recent places, where
       it asked for them, and nothing otherwise. */
    function idleRows() {
      if (!showRecents) {
        return [];
      }
      return readRecents().map(function (row) {
        return {
          label: row.label,
          kind: row.kind,
          city: row.city,
          state: row.state,
          lat: row.lat,
          lon: row.lon,
          group: 'recent'
        };
      });
    }

    function render(rows) {
      while (list.firstChild) {
        list.removeChild(list.firstChild);
      }

      state.rows = [];
      state.activeIndex = -1;
      input.removeAttribute('aria-activedescendant');

      if (rows.length) {
        var lastGroup = null;

        rows.forEach(function (row, index) {
          var group = row.group && GROUP_HEADINGS[row.group] ? row.group : '';

          if (index === 0 || group !== lastGroup) {
            list.appendChild(heading(group ? GROUP_HEADINGS[group] : 'Suggestions'));
            lastGroup = group;
          }

          list.appendChild(option(row, state.rows.length));
          state.rows.push(row);
        });
      }

      syncRule();
    }

    function setActive(next, scroll) {
      var options = list.querySelectorAll('[role="option"]');

      if (!options.length) {
        return;
      }

      // Wraps, so holding an arrow key cannot strand the caret at an end.
      if (next < 0) {
        next = options.length - 1;
      } else if (next >= options.length) {
        next = 0;
      }

      for (var i = 0; i < options.length; i++) {
        options[i].setAttribute('aria-selected', i === next ? 'true' : 'false');
      }

      state.activeIndex = next;
      input.setAttribute('aria-activedescendant', options[next].id);

      if (scroll !== false && options[next].scrollIntoView) {
        options[next].scrollIntoView({ block: 'nearest' });
      }
    }

    function open() {
      panel.hidden = false;
      state.open = true;
      input.setAttribute('aria-expanded', 'true');
    }

    function close() {
      panel.hidden = true;
      state.open = false;
      state.activeIndex = -1;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }

    /* ----------------------------------------------------------- choose -- */

    /*
     * TWO THINGS A ROW CAN BE, AND THEY DO NOT DO THE SAME THING.
     *
     *   shop     a business, so it is a destination — go to its page
     *   service  not a place, so it sets the Service control and leaves the
     *            Where box alone
     *
     * Everything else is a place and fills the box. Sending a driver who picked
     * a named shop back through a search for its own name would be the long way
     * round to a page we can link to directly.
     */
    function choose(row) {
      /*
       * SAY WHICH KIND OF ROW WAS PICKED (CMO-151, web tracking).
       *
       * The rows are built here, in script, so nothing outside this file can tell a city
       * from an exit from a shop -- and a shop navigates away a line below, which is why this
       * comes first. tp-track.js listens; with no token configured nothing does.
       */
      try {
        document.dispatchEvent(new CustomEvent('tp-services-where', { detail: { kind: row.kind } }));
      } catch (error) { /* no CustomEvent constructor */ }

      // A POI -- shop or place -- is a destination: its own page.
      if ((row.kind === 'shop' || row.kind === 'place') && row.href) {
        close();
        window.location.href = new URL(row.href, form ? form.action : location.href).href;
        return;
      }

      if (row.kind === 'service') {
        // A service is not a place: it belongs in the Service control, and the
        // Where box keeps whatever the driver was typing.
        if (serviceSelect) {
          serviceSelect.value = row.key;

          // So anything listening to the control — the results view re-filters
          // on change — hears it.
          serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }

        close();
        input.blur();

        return;
      }

      input.value = row.label;

      /*
       * AND SAYS THE PAGE WROTE IT — CMO-25 third section item 03, 2026-09-24.
       *
       * The label is not a query. Measured on the live endpoint: `Chicago`
       * answers 9 rows and `Chicago, IL` answers 0; `Lexington` 20 and
       * `Lexington, KY` 0 — the numbers the focus handler below used to record
       * as a trade knowingly made. The attribute is what lets it stop making
       * that trade. See writeWhere() in services-search.js, which marks the
       * other six values this box can be given.
       *
       * `place`, not `status`: a town the driver chose is worth leaving on
       * screen, so focus selects it rather than clearing it.
       */
      input.setAttribute('data-services-filled', 'place');

      // THE PICK ENDS THE QUESTION IT CAME FROM. The rows still in the list
      // answer the prefix that was typed, not the label now in the box;
      // claiming otherwise would let a later focus reopen them underneath text
      // they no longer match. This used to record the label as the query those
      // rows answered, which was exactly that claim.
      render([]);
      state.lastQuery = null;

      /*
       * TWO WAYS TO SAY WHERE, AND EXACTLY ONE OF THEM PER PICK.
       *
       *   city   the upstream's own spelling of a town, which its `city`
       *          filter matches exactly — a typed "cheyenne" answers nothing
       *   exit   a point on a road. There is no town to resolve — the row is
       *          "I-80 Exit 112, Morris" — so the position travels instead.
       *
       * ServicesController::resolveSearch() sends the search one or the other
       * and says why: sending both would leave which one the upstream honoured
       * up to the upstream. So each pick writes its own pair and blanks the
       * other, and a second pick cannot inherit half of the first.
       *
       * BOTH TRAVEL WHEN A ROW HAS BOTH, and every city row does — the endpoint
       * sends coordinates on all three kinds. Which one the search is asked
       * with is decided in ServicesController::resolveSearch(), where the
       * answer is: a named town is asked by name, because those coordinates are
       * not always inside the state the row names — measured on the live
       * endpoint, `Los Angeles, OK` answers with a position in California.
       *
       * Carrying it anyway is what lets everything else on the page have it:
       * the map opens on the town instead of waiting for the first row to come
       * back, and a copied URL says where it was about. Deciding by leaving it
       * out would have meant deciding for all of them.
       *
       * The slugs and the coordinates are what the server acts on; the label is
       * what the driver reads. Keeping all three means none has to be derived
       * from another.
       */
      var named = !!(row.city && row.state);
      var hasPosition = typeof row.lat === 'number' && typeof row.lon === 'number';

      if (hiddenState) {
        hiddenState.value = named ? row.state : '';
      }

      if (hiddenCity) {
        hiddenCity.value = named ? row.city : '';
      }

      if (hiddenLat) {
        hiddenLat.value = hasPosition ? row.lat : '';
      }

      if (hiddenLon) {
        hiddenLon.value = hasPosition ? row.lon : '';
      }

      /*
       * THE BOX LETS GO WHEN A ROW IS TAKEN — page owner, 2026-09-22.
       *
       * A pick is an answer, not the start of another question, so the caret
       * leaves with the panel. It used to be handed back (`input.focus()`),
       * which is why `state.justPicked` existed at all: the panel would
       * otherwise reopen over the choice that had just closed it. Blurring
       * removes the reopen and the flag together — there is no focus left to
       * suppress.
       */
      close();
      input.blur();

      // A different place is a different question. Announced rather than acted
      // on, because this control is on two pages and only one of them has an
      // answer to change: the hub's box waits for Search, the results view
      // asks again. Nothing here needs to know which page it is on.
      //
      // THE POSITION IS PART OF THE ANNOUNCEMENT. The results view holds its
      // own lat/lon — from the address bar, or from the browser — and it
      // prefers them over a named town. Without the pick's own coordinates in
      // here, choosing an exit would re-ask the same question from wherever the
      // page already was. `null` is not "no change": it says this place has no
      // position, so the town below is what to use.
      rememberRecent(row);

      document.dispatchEvent(new CustomEvent('tp-services-place', {
        detail: {
          label: row.label,
          state: named ? row.state : '',
          city: named ? row.city : '',
          lat: hasPosition ? row.lat : null,
          lon: hasPosition ? row.lon : null,
          // Which of the two the results view should ask with. Same rule as the
          // server's, stated once here rather than re-derived there.
          named: named
        }
      }));
    }

    function rememberNear() {
      if (!hiddenLat || !hiddenLon || hiddenLat.value === '' || hiddenLon.value === '') {
        return;
      }

      var lat = parseFloat(hiddenLat.value);
      var lon = parseFloat(hiddenLon.value);

      if (isFinite(lat) && isFinite(lon)) {
        state.near = { lat: lat, lon: lon };
      }
    }

    function clearResolvedPlace() {
      rememberNear();

      if (hiddenState) {
        hiddenState.value = '';
      }

      if (hiddenCity) {
        hiddenCity.value = '';
      }

      // The position goes with them. A box edited after an exit was picked is a
      // box that no longer names that exit, and a coordinate left behind would
      // search the old one under the new words.
      if (hiddenLat) {
        hiddenLat.value = '';
      }

      if (hiddenLon) {
        hiddenLon.value = '';
      }
    }

    /* ------------------------------------------------------------ fetch -- */

    function cancel() {
      window.clearTimeout(state.debounce);
      window.clearTimeout(state.slowTimer);
      state.serial++;

      if (state.controller) {
        state.controller.abort();
        state.controller = null;
      }

      input.removeAttribute('aria-busy');
    }

    function lookup(query) {
      var serial = ++state.serial;

      state.controller = window.AbortController ? new window.AbortController() : null;
      input.setAttribute('aria-busy', 'true');

      state.slowTimer = window.setTimeout(function () {
        if (serial === state.serial) {
          setStatus('Still looking…');
        }
      }, SLOW_FEEDBACK_MS);

      var url = ENDPOINT + '?input=' + encodeURIComponent(query);

      if (serviceField && serviceField.value) {
        url += '&service=' + encodeURIComponent(serviceField.value);
      }

      rememberNear();

      if (state.near) {
        url += '&lat=' + encodeURIComponent(state.near.lat) + '&lon=' + encodeURIComponent(state.near.lon);
      }

      window.fetch(url, {
        credentials: 'omit',
        signal: state.controller ? state.controller.signal : undefined
      }).then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }

        return response.json();
      }).then(function (data) {
        // Stale responses lose. Typing outruns the network, and the answer to
        // a query nobody is still typing must not replace the current one.
        if (serial !== state.serial) {
          return;
        }

        window.clearTimeout(state.slowTimer);
        input.removeAttribute('aria-busy');

        // Explicitly not assuming a list came back.
        var rows = Object.prototype.toString.call(data) === '[object Array]' ? data : [];

        render(rows);
        state.lastQuery = query;

        if (!rows.length) {
          setStatus('No matches. Type a city, or press Search.');
        } else {
          setStatus('');
        }

        open();
      }).catch(function (error) {
        if (error && error.name === 'AbortError') {
          return;
        }

        if (serial !== state.serial) {
          return;
        }

        window.clearTimeout(state.slowTimer);
        input.removeAttribute('aria-busy');

        // The box still works: whatever is typed submits. Say that rather than
        // an error the driver can do nothing about.
        render([]);
        state.lastQuery = null;
        setStatus('Suggestions unavailable — press Search to use what you typed.');
        open();
      });
    }

    /* ------------------------------------------------------------ wire --- */

    input.addEventListener('input', function () {
      cancel();
      clearResolvedPlace();

      // THE BOX IS THE DRIVER'S AGAIN. Whatever this page had written in it is
      // now something they are editing, so it stops being a label and becomes
      // a question like any other — see the focus handler below.
      input.removeAttribute('data-services-filled');

      var query = input.value.trim();

      /*
       * THE OLD ANSWER GOES WITH THE OLD QUESTION.
       *
       * The rows on screen belong to whatever was in the box one keystroke
       * ago. Leaving them there through the debounce and the round trip left
       * a window — 180ms plus the network — in which the panel offered
       * suggestions for text the driver had already changed, and clicking one
       * or pressing Enter on it filled the hidden fields with a place that
       * did not match the box. It read as the box firing "sometimes": it had
       * fired, for the previous word.
       */
      render([]);
      state.lastQuery = null;

      // An empty box is not a question. Everything else is. A box that keeps
      // recent places shows them again instead of closing.
      if (query === '') {
        setStatus('');

        if (showRecents && readRecents().length) {
          render(idleRows());
          open();
        } else {
          close();
        }

        return;
      }

      // Named before the request goes out, because the request is 180ms away
      // and an empty panel with no caption reads as "no matches".
      setStatus('Looking…');
      open();

      state.debounce = window.setTimeout(function () {
        lookup(query);
      }, DEBOUNCE_MS);
    });

    // A NEW CATEGORY IS A NEW QUESTION (PRD P0-4). The shop rows are narrowed
    // by it, so rows asked for under the old one are re-asked while the panel
    // is open, rather than left answering a category no longer chosen.
    if (serviceSelect) {
      serviceSelect.addEventListener('change', function () {
        var query = input.value.trim();

        if (!state.open || query === '') {
          return;
        }

        cancel();
        lookup(query);
      });
    }

    rememberNear();

    // The pointer-focus rule (the quiet-focus attribute) is NOT here. It is an inline
    // script under the search form in hub.blade.php, armed before this file
    // can have loaded — see the note there for why.
    input.addEventListener('blur', function () {
      // Delayed, so a mousedown on the panel is caught before the panel goes.
      state.blurTimer = window.setTimeout(close, 140);
    });


    input.addEventListener('focus', function () {
      if (state.handedOver) {
        state.handedOver = false;
        window.clearTimeout(state.blurTimer);
        return;
      }

      /*
       * A PENDING BLUR IS STALE THE MOMENT THIS RUNS.
       *
       * `blur` does not close the panel itself — it schedules the close 140ms
       * out, so a mousedown landing on a row is caught before the row goes.
       * Only that mousedown cancelled the timer, which was enough while a blur
       * was always followed by the pointer going somewhere else.
       *
       * IT IS NOT ENOUGH WHEN THE BOX IS HANDED THE CARET BACK. Reported
       * 2026-09-23: type something, press "Use my location", refuse the
       * browser's prompt, and the panel appears and then vanishes on its own.
       * The click blurred the box and armed the timer; the refusal path calls
       * `where.focus()` to put the cursor where the other answer is typed
       * (services-hub.js, stayHere), which opens the panel; ~140ms later the
       * timer from before the refusal fires and closes it.
       *
       * Only the refused path shows it, because it is the only one that
       * refocuses this box instead of leaving the page.
       *
       * A focus event means the box has the caret NOW, so any close scheduled
       * before it is answering a question that has been overtaken.
       */
      window.clearTimeout(state.blurTimer);

      /*
       * NO GUARD FOR THE PICK ANY MORE.
       *
       * There used to be a `justPicked` flag here, because choosing a row
       * handed the caret straight back and that focus would reopen the panel
       * the pick had just closed. A pick blurs the box now (page owner,
       * 2026-09-22), so there is no focus to suppress and no flag to keep in
       * step with it.
       */

      /*
       * FOCUS ALWAYS OPENS THE PANEL — page owner, 2026-09-22.
       *
       * Four rules, and they are the whole handler:
       *
       *   empty box       open, ask nothing
       *   typing          ask (the input handler above)
       *   a page label    open, ask nothing — the branch below
       *   box with text   open AND ask for what is in it
       *
       * WHAT THIS REPLACED, so nobody re-derives it: a box holding a place
       * taken from this panel used to open WITHOUT asking, and a box whose
       * text still matched the last answer re-showed that answer instead of
       * asking. Both are gone; focus asks.
       */

      /*
       * EXCEPT WHEN THE WORDS ARE OURS — CMO-25 third section item 03,
       * 2026-09-24.
       *
       * Seven places put a value in this box without a driver typing it: six
       * in services-search.js (see writeWhere(), which documents them) and the
       * pick above. Every one of them is a label describing the search that is
       * already running, and NONE of them is a question this endpoint can
       * answer. Measured 2026-09-24:
       *
       *   Lexington                      20 rows    Chicago         9 rows
       *   Current location                0         Chicago, IL     0
       *   Current location · Lexington    0         Lexington, KY   0
       *   35.178, -88.138                 0         Savannah, TN    0
       *
       * So the box said "No matches" under the driver's own position, and
       * typing without clearing it first sent `Current locationL`. The
       * `Chicago, IL` half of that was recorded a few lines down as a trade
       * made knowingly; it is not a trade any more.
       *
       * TWO KINDS, AND THEY DIFFER ONLY IN WHAT HAPPENS TO THE TEXT:
       *
       *   status   "Current location", or the coordinates a drag fell back to.
       *            Not a place name. The brief asks for these to be gone when
       *            the box is entered again, and nothing is lost: the search
       *            is held in the page's own state, not in these words.
       *   place    a real town. Selected instead, so one keystroke replaces
       *            the whole label and no keystroke leaves it standing —
       *            clearing it would leave an empty box over a list of results
       *            from a town it no longer names.
       *
       * NEITHER ASKS, so both take the empty box's path below.
       */
      var filled = input.getAttribute('data-services-filled');

      if (filled !== null) {
        if (filled === 'place') {
          input.select();
        } else {
          input.value = '';

          // The words are gone, so the mark on them is meaningless. Removed
          // here rather than on the next keystroke because an empty box is
          // already an empty box, whoever emptied it.
          input.removeAttribute('data-services-filled');
        }

        cancel();
        render(idleRows());
        state.lastQuery = null;
        setStatus('');
        open();

        return;
      }

      var query = input.value.trim();

      /*
       * AN EMPTY BOX IS NOT A QUESTION, BUT IT IS STILL A PANEL.
       *
       * "Use my location" is the one row that works before anything is typed,
       * and it is why this opens at all. Nothing is asked and nothing is
       * claimed; the separator under the action hides itself, because there is
       * nothing on the far side of it — see syncRule().
       */
      if (query === '') {
        cancel();
        render(idleRows());
        state.lastQuery = null;
        setStatus('');
        open();

        return;
      }

      /*
       * AND A BOX WITH WORDS IN IT ASKS, EVERY TIME.
       *
       * The rows already on screen answer whatever was in the box when they
       * arrived, and this handler cannot tell that from a box edited since.
       * Asking again costs one request; showing a stale answer as current is a
       * wrong one.
       *
       * ⚠️ THIS USED TO SWALLOW THE PICK'S OWN LABEL TOO, and no longer does.
       * The suggest upstream answers nothing for one: `Chicago` returns 9 rows
       * and `Chicago, IL` returns 0; `Dallas` 12 and `Dallas, TX` 0 (measured
       * 2026-09-22, Confluence CT/4474830867 item 36). A driver who picked a
       * town, clicked away and clicked back was shown "No matches" under the
       * town they had just chosen, and that was recorded here as a trade made
       * knowingly.
       *
       * The branch above takes it now — a picked label is marked, so it never
       * reaches this line. What is left here is text a driver typed, which is
       * the only thing this endpoint was ever able to answer.
       */
      cancel();
      render([]);
      state.lastQuery = null;
      setStatus('Looking…');
      open();

      state.debounce = window.setTimeout(function () {
        lookup(query);
      }, DEBOUNCE_MS);
    });

    panel.addEventListener('mousedown', function () {
      window.clearTimeout(state.blurTimer);
    });

    /*
     * LUNA HANDS OVER A PLACE IT COULD NOT PIN DOWN (services-luna.js, 2026-11-05).
     *
     * "Gary" is a town in two states; "Georgia" is a state; a misspelt town is
     * nothing the index knows. The portal does not guess and does not spend
     * its one question on it: it sends the words, and the places they may
     * mean, and this box does what it does for any typed words -- shows rows
     * and takes a pick. choose() then writes the hidden fields and announces
     * the place, exactly as for a row the driver found by typing.
     *
     * With rows: they are rendered as sent (the portal shapes them like this
     * endpoint's), the one nearest the driver is highlighted, never chosen.
     * Without rows: the words are typed in and the endpoint is asked, as a
     * keystroke would. Either way the box takes focus so the panel behaves
     * (blur closes it) -- and the focus handler is told not to re-ask over
     * the rows just rendered.
     */
    document.addEventListener('tp-services-suggest-show', function (event) {
      var detail = event && event.detail;

      if (!detail || detail.target !== input) {
        return;
      }

      window.clearTimeout(state.blurTimer);
      cancel();
      clearResolvedPlace();
      input.removeAttribute('data-services-filled');
      input.value = detail.query || '';

      var query = input.value.trim();
      var rows = detail.rows || [];

      render([]);
      state.lastQuery = null;
      state.handedOver = true;

      if (!rows.length) {
        if (query === '') {
          setStatus('');
          open();
        } else {
          setStatus('Looking…');
          open();
          lookup(query);
        }
        input.focus();
        return;
      }

      render(rows);
      state.lastQuery = query;
      setStatus(detail.note || '');
      open();

      if (typeof detail.active === 'number' && detail.active >= 0) {
        setActive(detail.active, false);
      }
      input.focus();
    });

    input.addEventListener('keydown', function (event) {
      var key = event.key;

      if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (!state.rows.length) {
          return;
        }

        event.preventDefault();

        if (!state.open) {
          open();
        }

        setActive(state.activeIndex + (key === 'ArrowDown' ? 1 : -1));
        return;
      }

      if (key === 'Enter') {
        // Only intercepted when something is highlighted. With nothing chosen,
        // Enter submits the form — which is what a driver who typed a city and
        // pressed Enter meant.
        if (state.open && state.activeIndex >= 0 && state.rows[state.activeIndex]) {
          event.preventDefault();
          choose(state.rows[state.activeIndex]);
        }

        return;
      }

      if (key === 'Escape' || key === 'Esc') {
        if (state.open) {
          event.preventDefault();
          cancel();
          close();
        }

        return;
      }

      if (key === 'Tab') {
        close();
      }
    });

    if (form) {
      form.addEventListener('submit', function () {
        cancel();

        /*
         * AN EMPTY FIELD IS NOT AN ANSWER, SO IT DOES NOT TRAVEL.
         *
         * Only one of the two pairs is ever filled, so a plain submit would put
         * the other one on the address bar as `where_state=&where_city=` or
         * `lat=&lon=` — parameters that say nothing, on a URL a driver may copy
         * or share. A disabled control is not submitted, which is the smallest
         * way to leave them out without the form having to be rebuilt by hand.
         *
         * Not restored: the page is navigating away. The results view renders
         * its own copy of these fields from the query it was given.
         */
        var hidden = [hiddenState, hiddenCity, hiddenLat, hiddenLon];

        for (var i = 0; i < hidden.length; i++) {
          if (hidden[i] && hidden[i].value === '') {
            hidden[i].disabled = true;
          }
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // So a page that replaces its own markup can re-run this. enhance() is
  // idempotent per input.
  window.TPServicesSuggest = { init: init };
})();
