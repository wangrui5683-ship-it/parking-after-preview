/*
 * Ask a question and write an answer, on the Locations detail page and the services provider
 * page (CMO-93 phase 2, PRD 25.8).
 *
 * WHAT IT DOES. The "Questions & answers" card ships the read-only questions and, for a place with a
 * real ident, two things that need an account: a composer under the heading ("Ask a question") and,
 * inside each question that has an id, an editor ("Write an answer"). Both ship `hidden`. This file
 *   - shows a card that has no questions yet (it ships `hidden` whole, so a crawler sees nothing in it);
 *   - opens and closes the composers;
 *   - on Post, asks a signed-out visitor to sign in FIRST and posts once they are through (the
 *     draft stays where it is while the wall is up, and when it is dismissed);
 *   - sends the question or answer to the portal and says what happened.
 *
 * WHY THE PAGE IS NOT PERSONALISED BY THE SERVER. These pages sit behind CloudFront and are rendered
 * without a user (see App\Http\Controllers\AccountController), so the markup cannot know who may
 * post. Same rule as poi-save.js.
 *
 * A POSTED QUESTION IS NOT SHOWN AT ONCE. It is reviewed first (the portal's question client says
 * so), so this does not add it to the list; it closes the composer and says it was sent. A banned
 * account answers 200 with the message `banned` and nothing is saved, which is a failure here, not a
 * success: the reply's code alone is not the verdict.
 *
 * THE VISITOR'S OWN ANSWERS (QA issue #22 3). Each answer ships with its `answerId`; when someone is signed in,
 * `markOwn()` asks the portal once for "my answers at this place" (GET qa/mine?type=2&placeId=) and, for the
 * answers whose id is in that list, writes "You" where the name is and shows the edit and delete icons. Edit
 * and delete use the same portal calls My Q&A uses (POST qa/answer with an answerId, POST qa/answer/delete); the
 * downstream refuses anyone else's. Nothing here is drawn for a signed-out visitor.
 *
 * ES5 ON PURPOSE: tools/minify-locations.js uses UglifyJS, which rejects `let`, `const` and arrow
 * functions and fails the whole build.
 *
 * ONE LISTENER PER EVENT, ON `document`. Locations replaces the whole of `#tp-main` on every client
 * transition, which would kill a listener on a button; delegated ones survive. The portal calls go
 * through `TPAccount.portal()` (account-session.js), which holds the only copy of the headers.
 */
(function () {
  'use strict';

  var QUESTION_PATH = '/web-api/account/qa/question';
  var ANSWER_PATH = '/web-api/account/qa/answer';
  var MINE_PATH = '/web-api/account/qa/mine';
  var DELETE_ANSWER_PATH = '/web-api/account/qa/answer/delete';
  // The design's own words, for an empty post and for every failure (phase-2 review, `perform`).
  var EMPTY = 'Add your question or answer before posting.';
  // PRD 25.8.3: a yes / no question must be answered Yes or No (QA issue #26); words stay optional.
  var PICK = 'Please select Yes or No.';
  var FAILURE = 'We couldn’t save your change. Nothing was changed. Please try again.';

  var noticeNode = null;
  var noticeTimer = null;

  // Local 08 board only. Each specimen has its own in-memory account.
  var study = document.documentElement.getAttribute('data-specimen') === 'questions' || document.documentElement.hasAttribute('data-poi-sample');
  function account(node) {
    if (study) return node.closest('[data-tp-qa]').previewAccount;
    return window.TPAccount || null;
  }

  function $(root, selector) {
    return root.querySelector(selector);
  }

  /* ------------------------------------------------------------------ */
  /* The notice                                                          */
  /* ------------------------------------------------------------------ */

  /** One success notice, created on first use, gone after a few seconds or on Dismiss. */
  function notice(message) {
    if (!noticeNode) {
      noticeNode = document.createElement('div');
      noticeNode.className = 'tpl-save-notice tpl-save-notice_ok';
      noticeNode.setAttribute('role', 'status');
      var text = document.createElement('p');
      text.className = 'tpl-save-notice__text';
      var dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.className = 'tpl-save-notice__dismiss';
      dismiss.textContent = 'Dismiss';
      dismiss.addEventListener('click', function () {
        noticeNode.hidden = true;
      });
      noticeNode.appendChild(text);
      noticeNode.appendChild(dismiss);
      document.body.appendChild(noticeNode);
    }
    noticeNode.firstChild.textContent = message;
    noticeNode.hidden = false;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(function () {
      noticeNode.hidden = true;
    }, 6000);
  }

  /* ------------------------------------------------------------------ */
  /* The forms                                                           */
  /* ------------------------------------------------------------------ */

  function showError(form, message) {
    var node = $(form, '[data-tp-qa-error]');
    if (!node) return;
    if (study) node.classList.toggle('qa-choice-error', message === PICK);
    node.textContent = message || '';
    node.hidden = !message;
  }

  function choices(form) {
    return form.querySelectorAll('[data-tp-qa-choice]');
  }

  function chosen(form) {
    var list = choices(form);
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute('aria-pressed') === 'true') {
        return Number(list[i].getAttribute('data-tp-qa-choice'));
      }
    }
    return 0;
  }

  function resetForm(form) {
    var area = $(form, 'textarea');
    if (area) area.value = '';
    var list = choices(form);
    for (var i = 0; i < list.length; i++) list[i].setAttribute('aria-pressed', 'false');
    showError(form, '');
  }

  function openForm(form) {
    if (form.getAttribute('data-tp-qa-form') === 'answer') {
      // A toggle's state belongs in the markup the first time it is shown.
      var list = choices(form);
      for (var i = 0; i < list.length; i++) {
        if (!list[i].hasAttribute('aria-pressed')) list[i].setAttribute('aria-pressed', 'false');
      }
    }
    form.hidden = false;
    var area = $(form, 'textarea');
    if (area && area.focus) area.focus();
  }

  function closeForm(form) {
    resetForm(form);
    form.hidden = true;
    var root = form.closest('[data-tp-qa]');
    if (form.getAttribute('data-tp-qa-form') === 'question' && root) {
      var ask = $(root, '[data-tp-qa-ask]');
      if (ask) {
        ask.setAttribute('aria-expanded', 'false');
        if (ask.focus) ask.focus({ preventScroll: true });
      }
    } else {
      var reply = form.closest('[data-tp-qa-reply]');
      var write = reply && $(reply, '[data-tp-qa-write]');
      if (write) {
        write.hidden = false;
        if (write.focus) write.focus({ preventScroll: true });
      }
    }
  }

  function setBusy(form, busy) {
    var submit = $(form, '[data-tp-qa-submit]');
    if (busy) form.setAttribute('aria-busy', 'true');
    else form.removeAttribute('aria-busy');
    if (submit) submit.disabled = !!busy;
  }

  /* ------------------------------------------------------------------ */
  /* Posting                                                             */
  /* ------------------------------------------------------------------ */

  function verdict(reply) {
    // The code says the request got through; `banned` says nothing was kept.
    if (!reply || reply.code !== 200) return false;
    return String(reply.message || '').toLowerCase() !== 'banned';
  }

  /*
   * Events (PRD 二期 E). `TPTrack` is analytics/tp-track.js's door; a page without it, or without a token, sends
   * nothing and nothing here depends on it.
   */
  function track(name, props) {
    if (window.TPTrack && typeof window.TPTrack.track === 'function') {
      window.TPTrack.track(name, props);
    }
  }

  function send(form, root, text, sign) {
    var a = account(form);
    var kind = form.getAttribute('data-tp-qa-form');
    var request;
    if (kind === 'question') {
      request = a.portal('POST', QUESTION_PATH, {
        ident: Number(root.getAttribute('data-tp-qa')),
        question: text
      });
    } else {
      var body = { questionId: Number(form.getAttribute('data-tp-qa-question')) };
      if (text) body.answer = text;
      if (sign) body.answerSign = sign;
      request = a.portal('POST', ANSWER_PATH, body);
    }

    return request.then(
      function (reply) {
        if (!verdict(reply)) {
          showError(form, FAILURE);
          return false;
        }
        closeForm(form);
        notice(kind === 'question'
          ? 'We\u2019ll post the answer right here. Get the app to be notified.'
          : 'Answer sent.');
        // Only a post the portal kept: not a click, not a request that failed or was refused as `banned`.
        var poi = Number(root.getAttribute('data-tp-qa'));
        if (kind === 'question') {
          track('Ask Question Submit', { poi_id: poi });
        } else {
          track('Post Answer Submit', { poi_id: poi, 'Answer Type': sign ? 'yes_no' : 'text' });
        }
        return true;
      },
      function () {
        showError(form, FAILURE);
        return false;
      }
    );
  }

  function submit(form) {
    if (form.getAttribute('aria-busy') === 'true') return;
    var root = form.closest('[data-tp-qa]');
    var a = account(form);
    if (!root || !a || !a.portal) return;

    var kind = form.getAttribute('data-tp-qa-form');
    var area = $(form, 'textarea');
    var text = area ? area.value.replace(/^\s+|\s+$/g, '') : '';
    var sign = kind === 'answer' ? chosen(form) : 0;

    // A question needs words. An answer to a yes / no question needs Yes or No (words optional); an
    // answer to any other question needs words (PRD 25.8.3, QA issues #21 / #26). Nothing is sent
    // otherwise, and a signed-out visitor is not sent to the wall for a post that could not go anyway.
    var yesNo = kind === 'answer' && form.getAttribute('data-tp-qa-yesno') === '1';
    if (yesNo && !sign) {
      showError(form, PICK);
      return;
    }
    if (!yesNo && !text) {
      showError(form, EMPTY);
      return;
    }
    showError(form, '');

    var through = a.isSignedIn()
      ? Promise.resolve({ outcome: 'already_signed_in' })
      : a.openWall({
          reason: kind === 'question' ? 'ask_question' : 'answer_question',
          placeName: root.getAttribute('data-tp-qa-title') || ''
        });

    setBusy(form, true);
    through
      .then(function (result) {
        if (!result || (result.outcome !== 'signed_in' && result.outcome !== 'already_signed_in')) {
          // Closed the wall, or the page is leaving for /login: nothing was sent, and the
          // draft is exactly where it was.
          return;
        }
        return send(form, root, text, sign).then(function (done) {
          // The wall is only worth counting when the thing the visitor pressed then actually landed
          // (`Action Completed`): a sign-up whose post did not stick is not a success.
          if (result.outcome === 'signed_in') {
            track('Wall Action Completed', {
              'Wall Reason': kind === 'question' ? 'ask_question' : 'answer_question',
              'Is New Account': !!result.isNewAccount,
              'Action Completed': done === true
            });
          }
        });
      })
      .then(
        function () {
          setBusy(form, false);
        },
        function () {
          setBusy(form, false);
        }
      );
  }

  /* ------------------------------------------------------------------ */
  /* The visitor's own answers (QA issue #22 3)                          */
  /* ------------------------------------------------------------------ */

  var mineFor = {}; // ident -> { answerId: true } once the portal has answered; absent until then

  function answerItems(root) {
    return root.querySelectorAll('[data-tp-answer-id]');
  }

  /** Put an answer back to how the server drew it: the author's name, no icons, no open box. */
  function clearOwn(item) {
    if (item.getAttribute('data-tp-own') !== '1') return;
    item.removeAttribute('data-tp-own');
    var by = $(item, '[data-tp-answer-by]');
    if (by && by.hasAttribute('data-tp-answer-by-was')) {
      by.textContent = by.getAttribute('data-tp-answer-by-was');
      by.removeAttribute('data-tp-answer-by-was');
    }
    var actions = $(item, '[data-tp-answer-actions]');
    if (actions) actions.hidden = true;
    var form = $(item, '[data-tp-answer-edit-form]');
    if (form) form.hidden = true;
    var confirmBox = $(item, '[data-tp-answer-confirm]');
    if (confirmBox) {
      if (confirmBox.open) confirmBox.close();
      confirmBox.hidden = true;
    }
  }

  function setOwn(item) {
    if (item.getAttribute('data-tp-own') === '1') return;
    item.setAttribute('data-tp-own', '1');
    var by = $(item, '[data-tp-answer-by]');
    if (by) {
      by.setAttribute('data-tp-answer-by-was', by.textContent);
      by.textContent = 'You';
      var sep = $(item, '[data-tp-answer-by-sep]');
      var time = $(item, '.tpl-qa__answer-meta time');
      if (sep) sep.textContent = time ? ' · ' : '';
    }
    var actions = $(item, '[data-tp-answer-actions]');
    if (actions) actions.hidden = false;
  }

  function applyOwn(root, ids) {
    var items = answerItems(root);
    for (var i = 0; i < items.length; i++) {
      var id = items[i].getAttribute('data-tp-answer-id');
      if (ids && ids[id]) setOwn(items[i]);
      else clearOwn(items[i]);
    }
  }

  /** Ask the portal which answers at this place are mine, once per place and sign-in, and mark them. */
  function markOwn() {
    var roots = document.querySelectorAll('[data-tp-qa]');
    var a = account();
    for (var r = 0; r < roots.length; r++) {
      (function (root) {
        if (!answerItems(root).length) return;
        var ident = root.getAttribute('data-tp-qa');
        if (!a || !a.isSignedIn || !a.isSignedIn() || !a.portal) {
          delete mineFor[ident];
          applyOwn(root, null);
          return;
        }
        if (mineFor[ident]) {
          applyOwn(root, mineFor[ident]);
          return;
        }
        a.portal('GET', MINE_PATH + '?type=2&placeId=' + encodeURIComponent(ident)).then(
          function (reply) {
            if (!reply || reply.code !== 200) return;
            var ids = {};
            var list = (reply.data && reply.data.questionList) || [];
            for (var i = 0; i < list.length; i++) {
              var mine = list[i] && list[i].answerList;
              for (var j = 0; mine && j < mine.length; j++) {
                if (mine[j] && mine[j].answerId) ids[String(mine[j].answerId)] = true;
              }
            }
            mineFor[ident] = ids;
            // The visitor may have signed out while this was in flight.
            if (a.isSignedIn()) applyOwn(root, ids);
          },
          function () {
            /* The icons simply do not appear: nothing about reading the page depends on them. */
          }
        );
      })(roots[r]);
    }
  }

  function ownItemOf(node) {
    return node.closest ? node.closest('[data-tp-answer-id]') : null;
  }

  function closeOwnBoxes(item) {
    var form = $(item, '[data-tp-answer-edit-form]');
    var confirmBox = $(item, '[data-tp-answer-confirm]');
    if (form) {
      form.hidden = true;
      showError(form, '');
    }
    if (confirmBox) {
      if (confirmBox.open) confirmBox.close();
      confirmBox.hidden = true;
      showError(confirmBox, '');
    }
  }

  /** The words of an answer without its bold "Yes." / "No." (the page draws the choice apart from the detail). */
  function detailOf(item) {
    var p = $(item, '[data-tp-answer-text]');
    if (!p) return '';
    var clone = p.cloneNode(true);
    var strong = clone.querySelector('strong');
    if (strong) strong.parentNode.removeChild(strong);
    return clone.textContent.replace(/^\s+|\s+$/g, '');
  }

  function openEdit(item) {
    closeOwnBoxes(item);
    var form = $(item, '[data-tp-answer-edit-form]');
    if (!form) return;
    var area = $(form, 'textarea');
    if (area) area.value = detailOf(item);
    var sign = Number(item.getAttribute('data-tp-answer-sign')) || 0;
    var list = choices(form);
    for (var i = 0; i < list.length; i++) {
      list[i].setAttribute('aria-pressed', Number(list[i].getAttribute('data-tp-qa-choice')) === sign ? 'true' : 'false');
    }
    form.hidden = false;
    if (area && area.focus) area.focus();
  }

  function openDelete(item) {
    closeOwnBoxes(item);
    var box = $(item, '[data-tp-answer-confirm]');
    if (study && !box) {
      box = window.ParkingSite.answerDeleteDialog();
      box.setAttribute('data-tp-answer-confirm', '');
      $(box, '[data-remove]').setAttribute('data-tp-answer-confirm-delete', '');
      item.appendChild(box);
    }
    if (!box) return;
    box.hidden = false;
    if (box.showModal) box.showModal();
  }

  /** Redraw an answer's text the way the server does: bold choice, then the words. */
  function paintAnswer(item, sign, detail) {
    var p = $(item, '[data-tp-answer-text]');
    if (!p) return;
    p.textContent = '';
    var choice = sign === 1 ? 'Yes' : sign === 2 ? 'No' : '';
    if (choice) {
      var strong = document.createElement('strong');
      strong.textContent = choice + '.';
      p.appendChild(strong);
      if (detail) p.appendChild(document.createTextNode(' ' + detail));
    } else {
      p.appendChild(document.createTextNode(detail));
    }
    item.setAttribute('data-tp-answer-sign', String(sign));
  }

  function saveEdit(form) {
    if (form.getAttribute('aria-busy') === 'true') return;
    var item = ownItemOf(form);
    var a = account(form);
    if (!item || !a || !a.portal) return;
    var area = $(form, 'textarea');
    var text = area ? area.value.replace(/^\s+|\s+$/g, '') : '';
    var yesNo = form.getAttribute('data-tp-qa-yesno') === '1';
    // A yes / no question lets the visitor change the choice; any other question's answer keeps the choice it was
    // stored with (older data has one), so the page does not drop the bold "Yes." the server still holds.
    var sign = yesNo ? chosen(form) : Number(item.getAttribute('data-tp-answer-sign')) || 0;
    // The same rule as writing one (PRD 25.8.3): a yes / no answer needs its choice, any other needs words.
    if (yesNo && !sign) {
      showError(form, PICK);
      return;
    }
    if (!yesNo && !text) {
      showError(form, EMPTY);
      return;
    }
    showError(form, '');

    var body = {
      questionId: Number(item.getAttribute('data-tp-answer-question')),
      answerId: Number(item.getAttribute('data-tp-answer-id'))
    };
    if (text) body.answer = text;
    if (sign) body.answerSign = sign;

    setBusy(form, true);
    var submitButton = $(form, '[data-tp-answer-save]');
    if (submitButton) submitButton.disabled = true;
    a.portal('POST', ANSWER_PATH, body).then(
      function (reply) {
        setBusy(form, false);
        if (submitButton) submitButton.disabled = false;
        if (!verdict(reply)) {
          showError(form, FAILURE);
          return;
        }
        paintAnswer(item, sign, text);
        closeOwnBoxes(item);
        notice('Answer saved.');
      },
      function () {
        setBusy(form, false);
        if (submitButton) submitButton.disabled = false;
        showError(form, FAILURE);
      }
    );
  }

  /** One answer fewer in the question's count line ("3 answers" -> "2 answers", "1 answer" -> "No answers"). */
  function recount(question) {
    var count = question && $(question, '.tpl-qa__count');
    if (!count) return;
    var n = parseInt(count.textContent, 10);
    if (isNaN(n)) n = 1;
    n = Math.max(0, n - 1);
    count.textContent = n === 0 ? 'No answers' : n === 1 ? '1 answer' : n + ' answers';
    if (n === 0) {
      count.classList.remove('tpl-qa__count_answered');
      var list = $(question, '.tpl-qa__answers');
      if (list) list.replaceWith(emptyAnswerNote());
    }
  }

  function emptyAnswerNote() {
    var note = document.createElement('p');
    note.className = 'tpl-qa__note';
    note.textContent = 'No one has answered this yet.';
    return note;
  }

  function confirmDelete(box) {
    var item = ownItemOf(box);
    var a = account(box);
    if (!item || !a || !a.portal || box.getAttribute('aria-busy') === 'true') return;
    showError(box, '');
    function busy(value) {
      if (box.setBusy) box.setBusy(value);
      else if (value) box.setAttribute('aria-busy', 'true');
      else box.removeAttribute('aria-busy');
    }
    busy(true);
    a.portal('POST', DELETE_ANSWER_PATH, { answerId: Number(item.getAttribute('data-tp-answer-id')) }).then(
      function (reply) {
        busy(false);
        if (!verdict(reply)) {
          showError(box, study ? 'We couldn’t delete your answer. Please try again.' : FAILURE);
          return;
        }
        var question = item.closest('.tpl-qa__item');
        var ident = (item.closest('[data-tp-qa]') || document.body).getAttribute('data-tp-qa');
        if (mineFor[ident]) delete mineFor[ident][item.getAttribute('data-tp-answer-id')];
        if (box.open) box.close();
        item.parentNode.removeChild(item);
        recount(question);
        var write = study && $(question, '[data-tp-qa-write]');
        if (write) write.focus({ preventScroll: true });
        notice('Answer deleted.');
      },
      function () {
        busy(false);
        showError(box, study ? 'We couldn’t delete your answer. Please try again.' : FAILURE);
      }
    );
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var ask = target.closest('[data-tp-qa-ask]');
    if (ask) {
      var root = ask.closest('[data-tp-qa]');
      var form = root && $(root, '[data-tp-qa-form="question"]');
      if (!form) return;
      ask.setAttribute('aria-expanded', 'true');
      openForm(form);
      return;
    }

    var write = target.closest('[data-tp-qa-write]');
    if (write) {
      var reply = write.closest('[data-tp-qa-reply]');
      var answer = reply && $(reply, '[data-tp-qa-form="answer"]');
      if (!answer) return;
      write.hidden = true;
      openForm(answer);
      return;
    }

    var choice = target.closest('[data-tp-qa-choice]');
    if (choice) {
      event.preventDefault();
      var group = choice.parentNode.querySelectorAll('[data-tp-qa-choice]');
      var was = choice.getAttribute('aria-pressed') === 'true';
      for (var i = 0; i < group.length; i++) group[i].setAttribute('aria-pressed', 'false');
      // Pressing the chosen one again takes the choice back.
      choice.setAttribute('aria-pressed', was ? 'false' : 'true');
      if (study && !was && $(choice.form, '.qa-choice-error')) showError(choice.form, '');
      return;
    }

    var editOwn = target.closest('[data-tp-answer-edit]');
    if (editOwn) {
      var editItem = ownItemOf(editOwn);
      if (editItem) openEdit(editItem);
      return;
    }

    var deleteOwn = target.closest('[data-tp-answer-delete]');
    if (deleteOwn) {
      var deleteItem = ownItemOf(deleteOwn);
      if (deleteItem) openDelete(deleteItem);
      return;
    }

    var cancelOwn = target.closest('[data-tp-answer-cancel]');
    if (cancelOwn) {
      event.preventDefault();
      var cancelItem = ownItemOf(cancelOwn);
      if (cancelItem) closeOwnBoxes(cancelItem);
      return;
    }

    var confirmOwn = target.closest('[data-tp-answer-confirm-delete]');
    if (confirmOwn) {
      event.preventDefault();
      var confirmBox = confirmOwn.closest('[data-tp-answer-confirm]');
      if (confirmBox) confirmDelete(confirmBox);
      return;
    }

    var cancel = target.closest('[data-tp-qa-cancel]');
    if (cancel) {
      event.preventDefault();
      var owner = cancel.closest('[data-tp-qa-form]');
      if (owner) closeForm(owner);
    }
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (form && form.hasAttribute && form.hasAttribute('data-tp-answer-edit-form')) {
      event.preventDefault();
      saveEdit(form);
      return;
    }
    if (!form || !form.getAttribute || !form.getAttribute('data-tp-qa-form')) return;
    event.preventDefault();
    submit(form);
  });

  /* ------------------------------------------------------------------ */
  /* Questions list (browser CSR)                                       */
  /* ------------------------------------------------------------------ */

  /*
   * SSR no longer inlines `qa`. The shell carries data-tp-qa-questions-url; this block mirrors
   * LocationsPageData::questionsOf() and poi.partials._detail-question, then asks the portal once per
   * card (cross-origin, anonymous — same idea as services-provider.js open-status).
   */
  var QA_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var QA_ICON = {
    chevron: { viewBox: '0 -960 960 960', path: 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z', style: 'sharp' },
    edit: { viewBox: '0 -960 960 960', path: 'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z', style: 'outlined' },
    delete: { viewBox: '0 -960 960 960', path: 'M200-120v-600h-40v-80h200v-40h240v40h200v80h-40v600H200Zm80-80h400v-520H280v520Zm80-80h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z', style: 'outlined' }
  };

  function qaCleanText(value) {
    return String(value || '')
      .replace(/[\s\u00A0]+/g, ' ')
      .replace(/^\s+|\s+$/g, '')
      .replace(/[ -,;]+$/, '');
  }

  function qaPad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function qaShortUtcDate(ms) {
    var n = Number(ms);
    if (!n || n <= 0 || n > 4102444800000) return null;
    var d = new Date(Math.floor(n / 1000) * 1000);
    var y = d.getUTCFullYear();
    var m = d.getUTCMonth();
    var day = d.getUTCDate();
  var nowY = new Date().getUTCFullYear();
    return {
      iso: y + '-' + qaPad2(m + 1) + '-' + qaPad2(day),
      label: y === nowY ? QA_MONTHS[m] + ' ' + day : QA_MONTHS[m] + ' ' + day + ', ' + y
    };
  }

  function qaShortIsoDay(day) {
    if (!day || typeof day !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day.replace(/^\s+|\s+$/g, ''));
    if (!m) return null;
    var stamp = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var d = new Date(stamp);
    if (d.getUTCFullYear() !== Number(m[1]) || d.getUTCMonth() !== Number(m[2]) - 1 || d.getUTCDate() !== Number(m[3])) {
      return null;
    }
    var nowY = new Date().getUTCFullYear();
    return {
      iso: m[1] + '-' + m[2] + '-' + m[3],
      label: Number(m[1]) === nowY ? QA_MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() : QA_MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + m[1]
    };
  }

  function qaAuthor(row) {
    var name = row && row.authorName && typeof row.authorName === 'string' ? qaCleanText(row.authorName) : '';
    return name === '' ? null : name;
  }

  function qaCountLabel(n) {
    if (n === 0) return 'No answers';
    if (n === 1) return '1 answer';
    return n + ' answers';
  }

  function qaSiteIcon(name, size, className) {
    var def = QA_ICON[name];
    if (!def) return null;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'tp-site-icon tp-site-icon_' + name + ' tp-site-icon_size-' + size + ' tp-site-icon_source-material-symbols tp-site-icon_style-' + def.style + (className ? ' ' + className : ''));
    svg.setAttribute('viewBox', def.viewBox);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', def.path);
    svg.appendChild(path);
    return svg;
  }

  function qaSiteButton(label, variant, type, className, dataKey, dataVal) {
    var btn = document.createElement('button');
    btn.type = type || 'button';
    btn.className = 'tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-' + variant + ' tp-site-button_surface-light' + (className ? ' ' + className : '');
    var span = document.createElement('span');
    span.textContent = label;
    btn.appendChild(span);
    if (dataKey) btn.setAttribute('data-' + dataKey, dataVal == null ? '' : String(dataVal));
    return btn;
  }

  /** Same shape as LocationsPageData::questionsOf(). */
  function normalizeQuestions(qa) {
    if (!qa || typeof qa !== 'object') {
      return { total: 0, items: [] };
    }
    var rows = qa.qaVoList && qa.qaVoList.length ? qa.qaVoList : [];
    var items = [];
    var i;
    var row;
    for (i = 0; i < rows.length; i++) {
      row = rows[i];
      if (!row || typeof row !== 'object') continue;
      var text = qaCleanText(row.question);
      if (text === '') continue;
      var answers = [];
      var parts = [];
      var list = row.answerVoList && row.answerVoList.length ? row.answerVoList : [];
      var j;
      var answer;
      for (j = 0; j < list.length; j++) {
        answer = list[j];
        if (!answer || typeof answer !== 'object') continue;
        var body = qaCleanText(answer.answer);
        var sign = answer.answerSign ? Number(answer.answerSign) : 0;
        var choice = sign === 1 ? 'Yes' : sign === 2 ? 'No' : '';
        var detail = body;
        if (choice !== '') {
          body = body === '' ? choice : choice + ' ' + body;
        }
        if (body !== '') {
          answers.push(body);
          parts.push({
            id: answer.answerId && Number(answer.answerId) > 0 ? Number(answer.answerId) : null,
            sign: sign === 1 || sign === 2 ? sign : 0,
            choice: choice,
            text: detail,
            author: qaAuthor(answer),
            date: qaShortIsoDay(answer.sendTime)
          });
        }
      }
      var count = row.answerNum && !isNaN(Number(row.answerNum)) ? Math.max(0, Number(row.answerNum)) : 0;
      var id = row.questionId && Number(row.questionId) > 0 ? Number(row.questionId) : null;
      items.push({
        id: id,
        yesNo: row.answerType && Number(row.answerType) === 2,
        text: text,
        answerCount: Math.max(count, answers.length),
        answers: answers,
        answerParts: parts,
        date: qaShortUtcDate(row.showTime),
        author: qaAuthor(row)
      });
    }
    var total = qa.totalCount && !isNaN(Number(qa.totalCount)) ? Math.max(0, Number(qa.totalCount)) : 0;
    return { total: Math.max(total, items.length), items: items };
  }

  function buildQuestionItem(q, qaAsk) {
    var li = document.createElement('li');
    li.className = 'tpl-qa__item';
    if (q.id) li.id = 'qa-' + q.id;

    var details = document.createElement('details');
    details.className = 'tpl-qa__q';

    var summary = document.createElement('summary');
    summary.className = 'tpl-qa__summary';

    var qMark = document.createElement('img');
    qMark.className = 'tpl-qa__mark';
    qMark.src = (study ? '' : '../') + 'poi-assets/qa-question.svg';
    qMark.alt = '';
    qMark.width = 20;
    qMark.height = 20;
    summary.appendChild(qMark);

    var textWrap = document.createElement('span');
    textWrap.className = 'tpl-qa__text';

    var qText = document.createElement('span');
    qText.className = 'tpl-qa__question';
    qText.textContent = q.text;
    textWrap.appendChild(qText);

    var meta = document.createElement('span');
    meta.className = 'tpl-qa__meta';
    if (q.author) {
      var author = document.createElement('span');
      author.className = 'tpl-qa__author';
      author.textContent = q.author;
      meta.appendChild(author);
      meta.appendChild(document.createTextNode(' \u00b7 '));
    }
    if (q.date) {
      var time = document.createElement('time');
      time.setAttribute('datetime', q.date.iso);
      time.textContent = q.date.label;
      meta.appendChild(time);
      meta.appendChild(document.createTextNode(' \u00b7 '));
    }
    var count = document.createElement('span');
    count.className = 'tpl-qa__count' + (q.answerCount > 0 ? ' tpl-qa__count_answered' : '');
    count.textContent = qaCountLabel(q.answerCount);
    meta.appendChild(count);
    textWrap.appendChild(meta);
    summary.appendChild(textWrap);

    var chevron = qaSiteIcon('chevron', 'sm', 'tpl-qa__chevron');
    if (chevron) summary.appendChild(chevron);

    details.appendChild(summary);

    if (q.answers && q.answers.length) {
      var ul = document.createElement('ul');
      ul.className = 'tpl-qa__answers';
      var parts = q.answerParts && q.answerParts.length ? q.answerParts : q.answers.map(function (t) {
        return { choice: '', text: t, author: null, date: null, id: null, sign: 0 };
      });
      var p;
      for (p = 0; p < parts.length; p++) {
        var part = parts[p];
        var ownable = qaAsk && q.id && part.id;
        var ans = document.createElement('li');
        ans.className = 'tpl-qa__answer';
        if (ownable) {
          ans.setAttribute('data-tp-answer-id', String(part.id));
          ans.setAttribute('data-tp-answer-sign', String(part.sign || 0));
          ans.setAttribute('data-tp-answer-question', String(q.id));
        }
        var aMark = document.createElement('img');
        aMark.className = 'tpl-qa__mark';
        aMark.src = (study ? '' : '../') + 'poi-assets/qa-answer.svg';
        aMark.alt = '';
        aMark.width = 20;
        aMark.height = 20;
        ans.appendChild(aMark);

        var body = document.createElement('div');
        body.className = 'tpl-qa__answer-body';

        var para = document.createElement('p');
        para.setAttribute('data-tp-answer-text', '');
        if (part.choice) {
          var strong = document.createElement('strong');
          strong.textContent = part.choice + '.';
          para.appendChild(strong);
          if (part.text) para.appendChild(document.createTextNode(' ' + part.text));
        } else {
          para.appendChild(document.createTextNode(part.text || ''));
        }
        body.appendChild(para);

        if (part.author || part.date || ownable) {
          var metaRow = document.createElement('div');
          metaRow.className = 'tpl-qa__answer-meta-row';
          var metaP = document.createElement('p');
          metaP.className = 'tpl-qa__answer-meta';
          var by = document.createElement('span');
          by.setAttribute('data-tp-answer-by', '');
          if (part.author) by.textContent = part.author;
          metaP.appendChild(by);
          var sep = document.createElement('span');
          sep.setAttribute('data-tp-answer-by-sep', '');
          if (part.author && part.date) sep.innerHTML = ' &middot; ';
          metaP.appendChild(sep);
          if (part.date) {
            var at = document.createElement('time');
            at.setAttribute('datetime', part.date.iso);
            at.textContent = part.date.label;
            metaP.appendChild(at);
          }
          metaRow.appendChild(metaP);
          if (ownable) {
            var actions = document.createElement('span');
            actions.className = 'tpl-qa__answer-actions';
            actions.setAttribute('data-tp-answer-actions', '');
            actions.hidden = true;
            var dot = document.createElement('span');
            dot.className = 'tpl-qa__answer-dot';
            dot.setAttribute('aria-hidden', 'true');
            dot.innerHTML = '&middot;';
            actions.appendChild(dot);
            var editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'tpl-qa__answer-action';
            editBtn.setAttribute('data-tp-answer-edit', '');
            editBtn.setAttribute('aria-label', 'Edit answer');
            editBtn.setAttribute('title', 'Edit answer');
            var editIcon = qaSiteIcon('edit', 'sm', '');
            if (editIcon) editBtn.appendChild(editIcon);
            actions.appendChild(editBtn);
            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'tpl-qa__answer-action';
            delBtn.setAttribute('data-tp-answer-delete', '');
            delBtn.setAttribute('aria-label', 'Delete answer');
            delBtn.setAttribute('title', 'Delete answer');
            var delIcon = qaSiteIcon('delete', 'sm', '');
            if (delIcon) delBtn.appendChild(delIcon);
            actions.appendChild(delBtn);
            metaRow.appendChild(actions);
          }
          body.appendChild(metaRow);
        }

        if (ownable) {
          var editForm = document.createElement('form');
          editForm.className = 'tpl-qa__compose tpl-qa__compose_edit';
          editForm.setAttribute('data-tp-answer-edit-form', '');
          editForm.setAttribute('data-tp-qa-yesno', q.yesNo ? '1' : '0');
          editForm.hidden = true;
          editForm.noValidate = true;
          var editLabel = document.createElement('label');
          editLabel.setAttribute('for', 'tpl-qa-edit-' + part.id);
          editLabel.textContent = 'Edit your answer';
          editForm.appendChild(editLabel);
          if (q.yesNo) {
            var choices = document.createElement('div');
            choices.className = 'tpl-qa__choices';
            choices.setAttribute('role', 'group');
            choices.setAttribute('aria-label', 'Choose your answer');
            choices.appendChild(qaSiteButton('Yes', 'secondary', 'button', 'tpl-qa__choice', 'tp-qa-choice', '1'));
            choices.appendChild(qaSiteButton('No', 'secondary', 'button', 'tpl-qa__choice', 'tp-qa-choice', '2'));
            editForm.appendChild(choices);
          }
          var editArea = document.createElement('textarea');
          editArea.id = 'tpl-qa-edit-' + part.id;
          editArea.name = 'answer';
          editArea.maxLength = 500;
          editArea.rows = 4;
          editArea.placeholder = q.yesNo ? 'Add more details (optional)\u2026' : 'Write your answer here\u2026';
          editForm.appendChild(editArea);
          var editErr = document.createElement('p');
          editErr.className = 'tpl-qa__error';
          editErr.setAttribute('role', 'alert');
          editErr.setAttribute('data-tp-qa-error', '');
          editErr.hidden = true;
          editForm.appendChild(editErr);
          var editActs = document.createElement('div');
          editActs.className = 'tpl-qa__actions';
          editActs.appendChild(qaSiteButton('Save', 'primary', 'submit', '', 'tp-answer-save', ''));
          editActs.appendChild(qaSiteButton('Cancel', 'secondary', 'button', '', 'tp-answer-cancel', ''));
          editForm.appendChild(editActs);
          body.appendChild(editForm);
        }
        if (ownable && !study) {
          var confirmBox = document.createElement('div');
          confirmBox.className = 'tpl-qa__confirm';
          confirmBox.setAttribute('data-tp-answer-confirm', '');
          confirmBox.setAttribute('role', 'group');
          confirmBox.setAttribute('aria-label', 'Delete your answer');
          confirmBox.hidden = true;
          var confirmText = document.createElement('p');
          confirmText.className = 'tpl-qa__confirm-text';
          confirmText.textContent = 'Delete your answer?';
          confirmBox.appendChild(confirmText);
          var confirmErr = document.createElement('p');
          confirmErr.className = 'tpl-qa__error';
          confirmErr.setAttribute('role', 'alert');
          confirmErr.setAttribute('data-tp-qa-error', '');
          confirmErr.hidden = true;
          confirmBox.appendChild(confirmErr);
          var confirmActs = document.createElement('div');
          confirmActs.className = 'tpl-qa__actions';
          confirmActs.appendChild(qaSiteButton('Delete', 'primary', 'button', '', 'tp-answer-confirm-delete', ''));
          confirmActs.appendChild(qaSiteButton('Cancel', 'secondary', 'button', '', 'tp-answer-cancel', ''));
          confirmBox.appendChild(confirmActs);
          body.appendChild(confirmBox);
        }

        ans.appendChild(body);
        ul.appendChild(ans);
      }
      details.appendChild(ul);
      if (!study && q.answerCount > q.answers.length) {
        var note = document.createElement('p');
        note.className = 'tpl-qa__note';
        note.textContent = 'Showing ' + q.answers.length + ' of ' + q.answerCount + ' answers.';
        details.appendChild(note);
      }
    } else {
      if (study && q.answerCount) {
        var unavailable = document.createElement('p');
        unavailable.className = 'tpl-qa__note';
        unavailable.textContent = 'Answer details are unavailable.';
        details.appendChild(unavailable);
      } else {
        details.appendChild(emptyAnswerNote());
      }
    }

    if (qaAsk && q.id) {
      var reply = document.createElement('div');
      reply.className = 'tpl-qa__reply';
      reply.setAttribute('data-tp-qa-reply', '');
      var write = qaSiteButton('Write an answer', 'primary', 'button', 'tpl-qa__write', 'tp-qa-write', '');
      reply.appendChild(write);

      var ansForm = document.createElement('form');
      ansForm.className = 'tpl-qa__compose tpl-qa__compose_answer';
      ansForm.setAttribute('data-tp-qa-form', 'answer');
      ansForm.setAttribute('data-tp-qa-question', String(q.id));
      ansForm.setAttribute('data-tp-qa-yesno', q.yesNo ? '1' : '0');
      ansForm.hidden = true;
      ansForm.noValidate = true;
      var ansLabel = document.createElement('label');
      ansLabel.setAttribute('for', 'tpl-qa-answer-' + q.id);
      ansLabel.textContent = 'Your answer';
      ansForm.appendChild(ansLabel);
      if (q.yesNo) {
        var ansChoices = document.createElement('div');
        ansChoices.className = 'tpl-qa__choices';
        ansChoices.setAttribute('role', 'group');
        ansChoices.setAttribute('aria-label', 'Choose your answer');
        ansChoices.appendChild(qaSiteButton('Yes', 'secondary', 'button', 'tpl-qa__choice', 'tp-qa-choice', '1'));
        ansChoices.appendChild(qaSiteButton('No', 'secondary', 'button', 'tpl-qa__choice', 'tp-qa-choice', '2'));
        ansForm.appendChild(ansChoices);
      }
      var ansArea = document.createElement('textarea');
      ansArea.id = 'tpl-qa-answer-' + q.id;
      ansArea.name = 'answer';
      ansArea.maxLength = 500;
      ansArea.rows = 4;
      ansArea.placeholder = q.yesNo ? 'Add more details (optional)\u2026' : 'Write your answer here\u2026';
      ansForm.appendChild(ansArea);
      var ansErr = document.createElement('p');
      ansErr.className = 'tpl-qa__error';
      ansErr.setAttribute('role', 'alert');
      ansErr.setAttribute('data-tp-qa-error', '');
      ansErr.hidden = true;
      ansForm.appendChild(ansErr);
      var ansActs = document.createElement('div');
      ansActs.className = 'tpl-qa__actions';
      ansActs.appendChild(qaSiteButton('Post answer', 'primary', 'submit', '', 'tp-qa-submit', ''));
      ansActs.appendChild(qaSiteButton('Cancel', 'secondary', 'button', '', 'tp-qa-cancel', ''));
      ansForm.appendChild(ansActs);
      reply.appendChild(ansForm);
      details.appendChild(reply);
    }

    li.appendChild(details);
    return li;
  }

  function renderQuestionsList(body, questions, qaAsk) {
    var primary = body.querySelector('[data-tp-qa-list="primary"]');
    var moreWrap = body.querySelector('[data-tp-qa-more]');
    var moreList = body.querySelector('[data-tp-qa-list="more"]');
    var moreClosed = body.querySelector('[data-tp-qa-more-closed]');
    var totalNote = body.querySelector('[data-tp-qa-total-note]');
    if (!primary) return;

    while (primary.firstChild) primary.removeChild(primary.firstChild);
    if (moreList) while (moreList.firstChild) moreList.removeChild(moreList.firstChild);

    var items = questions.items || [];
    var first = items.slice(0, 3);
    var rest = items.slice(3);
    var partial = questions.total > items.length;
    var i;

    for (i = 0; i < first.length; i++) {
      primary.appendChild(buildQuestionItem(first[i], qaAsk));
    }

    if (moreWrap && moreList) {
      if (rest.length) {
        for (i = 0; i < rest.length; i++) {
          moreList.appendChild(buildQuestionItem(rest[i], qaAsk));
        }
        if (moreClosed) {
          moreClosed.textContent = partial
            ? 'Show ' + rest.length + ' more questions'
            : 'Show all ' + questions.total + ' questions';
        }
        moreWrap.hidden = false;
      } else {
        moreWrap.hidden = true;
      }
    }

    if (totalNote) {
      if (partial) {
        totalNote.textContent = 'Showing ' + items.length + ' of ' + questions.total + ' questions.';
        totalNote.hidden = false;
      } else {
        totalNote.hidden = true;
        totalNote.textContent = '';
      }
    }
  }

  function fetchQuestionList(body) {
    var url = body.getAttribute('data-tp-qa-questions-url');
    if (!url || !window.fetch || body.getAttribute('data-tp-qa-questions-loaded') === '1') {
      return;
    }
    body.setAttribute('data-tp-qa-questions-loaded', '1');

    var qaAsk = body.hasAttribute('data-tp-qa');
    var options = { credentials: 'omit', headers: { Accept: 'application/json' } };

    window.fetch(url, options).then(
      function (response) {
        if (!response || !response.ok) return null;
        return response.json();
      },
      function () {
        return null;
      }
    ).then(function (envelope) {
      if (!envelope || Number(envelope.statusCode) !== 200) return;
      var raw = envelope.data;
      if (raw === null || raw === undefined) {
        return;
      }
      var questions = normalizeQuestions(raw);
      renderQuestionsList(body, questions, qaAsk);
      var root = body.closest('[data-tp-qa]') || body;
      markOwn();
      land();
    });
  }

  function fetchAllQuestionLists() {
    var bodies = document.querySelectorAll('[data-tp-qa-questions-url]');
    for (var i = 0; i < bodies.length; i++) {
      fetchQuestionList(bodies[i]);
    }
  }

  /* A card with no questions yet ships `hidden`; with a real ident it has something to offer. It is
     shown once, here, for everyone: nothing in it needs an account until Post. */
  function reveal() {
    var empty = document.querySelectorAll('[data-tp-qa-empty]');
    for (var i = 0; i < empty.length; i++) {
      empty[i].hidden = false;
      empty[i].removeAttribute('data-tp-qa-empty');
    }
  }

  // A client transition swaps in a new card; show it when it arrives.
  // Drive the actual renderer and delegated actions with fixtures. Skip portal
  // discovery, session observers and automatic scrolling in the comparison.
  if (study) {
    window.qaStudy = {
      render: function (root, raw, own) {
        renderQuestionsList(root, normalizeQuestions(raw), true);
        applyOwn(root, own);
      },
      showError: showError, setBusy: setBusy, openDelete: openDelete,
      empty: EMPTY, pick: PICK, failure: FAILURE
    };
    return;
  }

  if (window.MutationObserver) {
    new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType === 1 && (node.matches('[data-tp-qa-empty]') || node.querySelector('[data-tp-qa-empty]'))) {
            reveal();
            return;
          }
          if (node.nodeType === 1 && (node.querySelector('[data-tp-qa-questions-url]') || node.matches('[data-tp-qa-questions-url]'))) {
            fetchAllQuestionLists();
            return;
          }
          if (node.nodeType === 1 && (node.matches('[data-tp-qa]') || node.querySelector('[data-tp-qa]'))) {
            markOwn();
            return;
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', reveal);
    document.addEventListener('DOMContentLoaded', fetchAllQuestionLists);
    document.addEventListener('DOMContentLoaded', markOwn);
  } else {
    reveal();
    fetchAllQuestionLists();
    markOwn();
  }
  // Signing in or out anywhere (the header menu, another tab, the wall) changes whose answers these are.
  document.addEventListener('tp:account-state', markOwn);
  /* ------------------------------------------------------------------ */
  /* Landing on #qa-<id> (PRD 25.8.9, QA issue #25)                      */
  /* ------------------------------------------------------------------ */

  /*
   * A row in My Q&A opens the place at `#qa-<question id>`: open the fold that hides the question and
   * the question itself, bring it to the middle of the screen and tint it for two seconds
   * (`.tpl-qa__item.is-targeted`, locations.css). It lived inline on the Locations detail page only, so
   * a services provider page (truck wash, repair, tire …) landed at the top with no highlight; it is here
   * now because both pages load this script. Runs on load and again when the page has settled (the
   * browser's own fragment jump and late layout can undo it), and on `hashchange`.
   */
  var QA_HASH = /^#qa-[0-9]+$/;
  var landTimer = null;

  function land() {
    if (!QA_HASH.test(window.location.hash)) return;
    var item = document.getElementById(window.location.hash.slice(1));
    if (!item) return;

    var fold = item.closest('details.tpl-qa__more');
    if (fold) fold.open = true;
    var question = item.querySelector('details.tpl-qa__q');
    if (question) question.open = true;

    item.scrollIntoView({ block: 'center' });
    var summary = item.querySelector('summary');
    if (summary && summary.focus) summary.focus({ preventScroll: true });

    item.classList.add('is-targeted');
    window.clearTimeout(landTimer);
    landTimer = window.setTimeout(function () { item.classList.remove('is-targeted'); }, 2000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', land);
  else land();
  window.addEventListener('load', land);
  window.addEventListener('hashchange', land);
})();
