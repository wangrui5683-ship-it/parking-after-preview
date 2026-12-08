document.currentScript.insertAdjacentHTML('beforebegin', String.raw`<template id="booking-canceled">
  <section class="canceled-intro">
    <span class="receipt-status">Canceled</span>
    <h3>Your order has been canceled</h3>
    <p>Refund will appear on your original payment method.</p>
  </section>
  <section aria-label="Cancellation progress">
    <ol class="refund-progress">
      <li><svg class="refund-step-icon" aria-hidden="true" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8.25"/><path d="m6 9 2 2 4-4"/></svg><strong>Cancellation request received</strong><span data-field="canceledAt"></span></li>
      <li><svg class="refund-step-icon" aria-hidden="true" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8.25"/><path d="m6 9 2 2 4-4"/></svg><strong>Cancellation processed</strong><span>Estimated Arrival: 3–5 business days</span></li>
    </ol>
  </section>
  <section class="receipt-refund"><h3>Refund Summary</h3>
    <dl><dt>Original Amount</dt><dd data-field="total"></dd><dt data-fee-label>Cancellation Fee</dt><dd data-field="cancelFee"></dd></dl>
    <dl class="receipt-total"><dt>Total Refund</dt><dd data-field="refundTotal"></dd></dl>
  </section>
</template><template id="booking-receipt">
  <section class="receipt-access">
    <div class="receipt-entry">
      <div class="receipt-gate-heading"><span class="receipt-status">Booked</span><h3>Gate Code</h3></div>
      <div class="receipt-code">
        <strong data-field="code"></strong>
        <p data-field="instructions"></p>
      </div>
      <div class="receipt-staff" hidden>
        <img src="assets/cashier-coins.svg?v=brand-blue" width="24" height="24" alt="">
        <p><strong>Check in with parking staff upon arrival,</strong> then follow on-site instructions.</p>
      </div>
    </div>
    <div class="receipt-dates">
      <div><strong data-field="arrival"></strong><span data-field="arrivalTime"></span></div>
      <img class="receipt-date-arrow" src="assets/receipt-date-arrow.svg" alt="" width="16" height="16">
      <div><strong data-field="departure"></strong><span data-field="departureTime"></span></div>
    </div>
  </section>
  <section class="receipt-location"><details>
    <summary class="receipt-poi"><img alt="" width="28" height="28" src="assets/web/services/poi-list/parking.svg"><div><h3 class="parking-poi-title" data-field="name" tabindex="0"></h3><p data-field="meta"></p></div><svg class="bk-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></summary>
    <dl><dt>Address</dt><dd data-field="address"></dd><dt>Entrance</dt><dd data-field="entrance"></dd><dt>Gate Hours</dt><dd data-field="hours"></dd><dt>Lot Phone</dt><dd data-field="phone"></dd></dl>
    </details>
    <div class="receipt-actions">
      <a data-route class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-secondary tp-site-button_surface-light"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="m22 2-7 20-4-9-9-4Z"/></svg><span>ROUTE</span></a>
      <a data-call class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-secondary tp-site-button_surface-light"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c1 .4 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg><span>CALL</span></a>
      <button type="button" data-save aria-pressed="false" class="tp-site-button tp-site-button_component tp-site-button_size-compact tp-site-button_variant-secondary tp-site-button_surface-light"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" d="m5 21 7-4 7 4V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2Z"/></svg><span>SAVE</span></button>
    </div>
  </section>
  <section class="receipt-details"><h3>Order Details</h3>
    <dl><dt>Order Number</dt><dd data-field="number"></dd><dt>Created on</dt><dd data-field="created"></dd><dt>Paid on</dt><dd data-field="paid"></dd><dt>Date of Check In</dt><dd data-field="checkIn"></dd></dl>
    <dl class="receipt-subtotal">
      <dt class="receipt-subtotal-copy"><span>Subtotal</span><span class="receipt-formula" data-field="formula"></span></dt>
      <dd data-field="subtotal"></dd>
    </dl>
    <dl class="receipt-amounts"><dt>Tax</dt><dd data-field="tax"></dd><dt>Discount Applied</dt><dd data-field="discount"></dd><dt>Coupons</dt><dd data-field="coupon"></dd></dl>
    <dl class="receipt-total"><dt>Total Amount</dt><dd data-field="total"></dd></dl>
  </section>
  <section class="receipt-plan" hidden><h3>Plan Details</h3>
    <dl><dt>Subscription Type</dt><dd>Monthly</dd>
      <dt>Payment Amount</dt><dd data-field="planAmount"></dd>
      <dt>Subscription Status</dt><dd data-plan-status></dd>
      <dt>Next Payment Due</dt><dd data-field="nextDue"></dd></dl>
  </section>
  <section class="receipt-vehicles"><h3>Driver &amp; Vehicle</h3><div data-vehicle-list></div></section>
  <button type="button" data-cancel class="plain">Cancel Order</button>
  <dialog class="receipt-cancel vehicle-dialog" aria-labelledby="cancel-title" aria-describedby="cancel-description">
    <div data-cancel-review>
      <div class="cancel-heading"><h2 id="cancel-title">Cancel Order?</h2><p id="cancel-description">Please review your refund before confirming.</p></div>
      <div class="cancel-breakdown"><h3>Refund Details</h3>
        <dl>
          <dt>Original Amount</dt><dd data-field="total"></dd>
          <dt class="cancel-fee-copy"><span data-fee-label>Cancellation Fee</span><span data-field="refundNote"></span></dt>
          <dd data-field="cancelFee"></dd>
        </dl>
        <div class="cancel-total"><strong>Total Refund</strong><strong data-field="refundTotal"></strong></div>
      </div>
      <div class="cancel-breakdown subscription-summary" hidden>
        <h3>Cancellation Summary</h3>
        <dl><dt data-initial-label>Initial Prorated Payment</dt><dd data-field="total"></dd></dl>
        <p class="muted" data-field="initialPeriod"></p>
        <div class="cancel-total"><strong>Total Refund</strong><strong data-field="total"></strong></div>
        <p data-field="subscriptionRefundNote"></p>
      </div>
      <div class="cancel-buttons"><button type="button" data-confirm-cancel class="tp-site-button tp-site-button_component tp-site-button_variant-secondary tp-site-button_surface-light">Confirm Cancellation</button><button type="button" data-keep autofocus class="tp-site-button tp-site-button_component tp-site-button_variant-primary tp-site-button_surface-light">Keep My Reservation</button></div>
    </div>
    <div data-cancel-error hidden>
      <button type="button" class="booking-close cancel-error-close" aria-label="Close cancellation message"><svg class="bk-icon" viewBox="0 -960 960 960" aria-hidden="true"><use href="#booking-close-glyph"/></svg></button>
      <div class="cancel-failed-message">
        <span class="cancel-failed-mark" aria-hidden="true">×</span>
        <h2 id="cancel-failed-title">Cancellation Failed</h2>
        <p id="cancel-failed-description">We couldn't process your cancellation. This may be due to a network issue or policy restriction.</p>
      </div>
      <div class="cancel-buttons"><button type="button" data-retry-cancel class="tp-site-button tp-site-button_component tp-site-button_variant-primary tp-site-button_surface-light">Try Again</button><a href="mailto:support@truckerpath.com" class="tp-site-button tp-site-button_component tp-site-button_variant-secondary tp-site-button_surface-light">Contact Support</a></div>
    </div>
  </dialog>
</template>`);

// Shared by the reservation receipt and the Account order preview.
function bindReceiptCancellation(cancel,confirm,order,onConfirm){
  const el=selector=>confirm.querySelector(selector);
  for(const field of confirm.querySelectorAll('[data-field]'))field.textContent=order[field.dataset.field]??'';
    confirm.dataset.refund=order.refundKind;
    if(order.refundKind!=='full') el('[data-fee-label]').textContent='Late Cancellation Fee';
    if(order.monthly){
      confirm.classList.add('subscription-cancel');
      cancel.textContent='Cancel Subscription';
      cancel.hidden=!!order.renewalStopped;
      el('#cancel-title').textContent='Cancel Subscription?';
      el('[data-keep]').textContent='Keep My Subscription';
      el('.cancel-breakdown').hidden=true;
      el('.subscription-summary').hidden=order.subscriptionStarted;
      el('[data-initial-label]').textContent=order.initialLabel;
      if(order.subscriptionStarted)el('#cancel-description').textContent='You’ll keep access to your monthly parking until the end of your current billing period. After that, your subscription will not renew.';
    }
    function showCancelError(failed){
      el('[data-cancel-review]').hidden=failed;
      el('[data-cancel-error]').hidden=!failed;
      confirm.setAttribute('aria-labelledby',failed?'cancel-failed-title':'cancel-title');
      confirm.setAttribute('aria-describedby',failed?'cancel-failed-description':'cancel-description');
    }
    cancel.onclick=()=>{showCancelError(false);confirm.showModal()};
    el('[data-keep]').onclick=()=>confirm.close();
    el('.cancel-error-close').onclick=()=>confirm.close();
    async function confirmCancellation(){
      if(confirm.hasAttribute('aria-busy'))return;
      confirm.setAttribute('aria-busy','true');
      try{
        await onConfirm();
        confirm.close();
      }catch{
        showCancelError(true);
        el('[data-retry-cancel]').focus();
      }finally{
        confirm.removeAttribute('aria-busy');
      }
    }
    confirm.addEventListener('cancel',event=>{if(confirm.hasAttribute('aria-busy'))event.preventDefault()});
    for(const btn of confirm.querySelectorAll('[data-confirm-cancel],[data-retry-cancel]'))btn.onclick=confirmCancellation;
}
