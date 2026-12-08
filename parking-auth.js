// The deployed account wall has its own document so its global styles and focus trap
// use the active artboard's viewport without changing the Parking page underneath.
(() => {
  const url = new URL('assets/auth-wall/dialog.html', document.currentScript.src);
  let pending = false;

  async function requireAccount(options, onSuccess) {
    if (pending) return;
    pending = true;
    const trigger = document.activeElement;
    const modal = document.createElement('dialog');
    modal.setAttribute('aria-label', 'Trucker Path account');
    modal.style.cssText = 'position:fixed;inset:0;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:inherit;';
    modal.className = 'parking-account-overlay';
    const frame = document.createElement('iframe');
    frame.title = 'Trucker Path account';
    frame.style.cssText = 'display:block;width:100%;height:100%;border:0;background:transparent';
    modal.append(frame);
    document.body.append(modal);
    let result;
    try {
      const ready = new Promise((resolve, reject) => {
        frame.onload = resolve;
        frame.onerror = reject;
      });
      frame.src = url.href;
      await ready;
      const wall = frame.contentWindow.__TP_AUTH_WALL__;
      if (!wall) throw new Error('Account dialog unavailable');
      modal.showModal();
      frame.focus();
      result = await wall.open({returnTo: location.pathname + location.search, ...options});
    } catch {
      const message = document.querySelector('.poi-toast, #reviewToast');
      if (message) {
        message.textContent = 'Sign-in could not load. Please try again.';
        message.hidden = false;
      }
    } finally {
      pending = false;
      if (modal.open) modal.close();
      // The account component can schedule a redirect after settling its promise.
      if (result?.outcome === 'redirecting' || result?.outcome === 'signed_in') {
        setTimeout(() => modal.remove(), 10000);
      } else modal.remove();
      if (trigger?.isConnected) trigger.focus({preventScroll:true});
    }
    if (result?.outcome === 'already_signed_in' || result?.outcome === 'signed_in') onSuccess?.();
  }

  window.parkingRequireAccount = requireAccount;
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-tp-account-guest] a');
    if (!link || new URL(link.href).pathname !== '/login') return;
    event.preventDefault();
    requireAccount({reason:'header', sourcePage:'locations', sourceLocation:'header'}, () => {
      document.querySelectorAll('[data-tp-account-guest] a').forEach(item => {
        if (new URL(item.href).pathname !== '/login') return;
        item.href = 'https://truckerpath.com/account';
        item.textContent = 'My Account';
      });
      document.dispatchEvent(new Event('parking-account-signed-in'));
    });
  });
})();
