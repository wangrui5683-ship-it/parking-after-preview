/*
 * CMO-269 / PRD $5 T7 — Desktop (fine pointer): first Call press copies the
 * number, shows it under the button, flashes "Number copied", and does not
 * follow `tel:`. Coarse / touch-primary still dials on the first press
 * (call-pointer.js). Second fine press follows the link.
 */
(function (global) {
  'use strict';

  if (global.tpCallActions) {
    return;
  }

  var doc = global.document;
  var FEEDBACK_MS = 3000;
  var COPIED_HIDE = new WeakMap();
  var SELECTORS = [
    '[data-services-call]',
    '[data-provider-call]',
    'a[data-provider-phone]',
    '[data-truck-repair-triage-call][data-services-call]'
  ];

  function dialOnFirstPress() {
    return global.tpCallPointer && global.tpCallPointer.dialOnFirstPress();
  }

  function shownAttr(el) {
    if (el.hasAttribute('data-services-call')) {
      return 'data-services-call-shown';
    }

    if (el.hasAttribute('data-provider-call')) {
      return 'data-provider-call-shown';
    }

    return 'data-provider-phone-shown';
  }

  function phoneNumber(el) {
    return el.getAttribute('data-services-call')
      || el.getAttribute('data-provider-call')
      || el.getAttribute('data-provider-phone')
      || '';
  }

  function modifierClick(event) {
    return event.button !== 0 || event.metaKey || event.ctrlKey
      || event.shiftKey || event.altKey;
  }

  function stack(el) {
    return el.closest('[data-call-stack]');
  }

  function feedbackRoot(el) {
    var root = stack(el);
    var kids;
    var i;

    if (!root) {
      return null;
    }

    if (typeof root.querySelector === 'function') {
      return root.querySelector('[data-call-feedback]');
    }

    kids = root.children || [];

    for (i = 0; i < kids.length; i += 1) {
      if (kids[i].hasAttribute && kids[i].hasAttribute('data-call-feedback')) {
        return kids[i];
      }
    }

    return null;
  }

  function copyFallback(text) {
    try {
      var field = doc.createElement('textarea');

      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.left = '-9999px';
      doc.body.appendChild(field);
      field.select();
      var ok = doc.execCommand('copy');
      doc.body.removeChild(field);

      return ok;
    } catch (error) {
      return false;
    }
  }

  function copyToClipboard(text, done) {
    if (!text) {
      done(false);
      return;
    }

    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(function () {
        done(true);
      }, function () {
        done(copyFallback(text));
      });

      return;
    }

    done(copyFallback(text));
  }

  function showCopiedLine(line) {
    if (!line) {
      return;
    }

    line.hidden = false;

    var prior = COPIED_HIDE.get(line);

    if (prior) {
      global.clearTimeout(prior);
    }

    COPIED_HIDE.set(line, global.setTimeout(function () {
      line.hidden = true;
    }, FEEDBACK_MS));
  }

  function selectPhoneLine(phoneLine) {
    var selection;
    var range;

    if (!phoneLine || !doc || !doc.createRange || !global.getSelection) {
      return;
    }

    selection = global.getSelection();

    if (!selection) {
      return;
    }

    range = doc.createRange();
    range.selectNodeContents(phoneLine);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  /*
   * copiedOk: true after a clipboard write, false after a refusal, omitted while
   * the number is shown and the write is still in flight (CMO-253 QA #19).
   */
  function showFeedback(el, number, copiedOk) {
    var panel = feedbackRoot(el);

    if (!panel || !number) {
      return;
    }

    var phoneLine = panel.querySelector('[data-call-phone-line]');
    var copiedLine = panel.querySelector('[data-call-copied-line]');

    if (phoneLine) {
      phoneLine.textContent = number;
    }

    panel.hidden = false;

    if (copiedLine && copiedOk !== true) {
      copiedLine.hidden = true;

      if (COPIED_HIDE.has(copiedLine)) {
        global.clearTimeout(COPIED_HIDE.get(copiedLine));
        COPIED_HIDE.delete(copiedLine);
      }
    }

    if (copiedOk === true) {
      showCopiedLine(copiedLine);
    } else if (copiedOk === false) {
      selectPhoneLine(phoneLine);
    }
  }

  function fillProviderValue(el, number) {
    var value = doc && typeof doc.querySelector === 'function'
      ? doc.querySelector('[data-provider-phone-value]')
      : null;

    if (!value || !number) {
      return;
    }

    if (el.getAttribute('data-provider-phone-reveal') === 'self') {
      return;
    }

    var href = el.getAttribute('href') || el.getAttribute('data-provider-phone-href');

    if (!href) {
      value.textContent = number;
      return;
    }

    var link = doc.createElement('a');

    link.setAttribute('href', href);
    link.textContent = number;
    value.textContent = '';
    value.appendChild(link);
  }

  function onFirstFinePress(el, event) {
    var number = phoneNumber(el);
    var shown = shownAttr(el);

    if (el.getAttribute(shown)) {
      el.removeAttribute('data-call-copy-step');
      el.removeAttribute('data-tp-phone-result');
      return;
    }

    if (dialOnFirstPress()) {
      return;
    }

    if (modifierClick(event)) {
      return;
    }

    event.preventDefault();
    showFeedback(el, number);
    fillProviderValue(el, number);
    el.setAttribute(shown, '1');
    copyToClipboard(number, function (ok) {
      el.setAttribute('data-tp-phone-result', ok ? 'copy' : 'reveal');

      if (ok) {
        el.setAttribute('data-call-copy-step', '1');
      } else {
        el.removeAttribute('data-call-copy-step');
      }

      showFeedback(el, number, ok);
    });
  }

  function findCallControl(target) {
    var i;
    var el;

    if (!target || !target.closest) {
      return null;
    }

    for (i = 0; i < SELECTORS.length; i += 1) {
      el = target.closest(SELECTORS[i]);

      if (el) {
        return el;
      }
    }

    return null;
  }

  function onClick(event) {
    var el = findCallControl(event.target);

    if (!el || event.defaultPrevented) {
      return;
    }

    onFirstFinePress(el, event);
  }

  global.tpCallActions = {
    copyToClipboard: copyToClipboard,
    showFeedback: showFeedback,
    phoneNumber: phoneNumber
  };

  if (doc && doc.addEventListener) {
    // Capture so `tel:` does not win before preventDefault (Locations city cards, QA #3).
    doc.addEventListener('click', onClick, true);
  }
})(window);