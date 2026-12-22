// Phone actions for the four complete POI pages. Keep state sheets independent.
(() => {
  const type = document.documentElement.dataset.phoneDetail;
  if (!type) return;
  const parking = type === 'parking', shop = type === 'shop';
  const general = !parking && !shop;
  // The samples already load the shared call scripts through the rail.
  if (parking) {
    import('./poi-web/assets/services/call-pointer.js')
      .then(()=>import('./poi-web/assets/services/call-actions.js'));
  }
  const {button,icon} = window.ParkingSite;
  const get = selector => document.querySelector(selector);
  const media = matchMedia(general
    ? '(max-width:809px), (max-width:1199px) and (max-height:500px)'
    : '(max-width:768px)');

  function moreActions() {
    const wrap = document.createElement('div');
    wrap.className = 'phone-more';
    wrap.innerHTML = '<button type="button" aria-label="More actions" aria-expanded="false" aria-controls="phone-options"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.65"/><circle cx="12" cy="12" r="1.65"/><circle cx="19" cy="12" r="1.65"/></svg></button><div id="phone-options" hidden></div>';
    const trigger = wrap.firstChild, options = wrap.lastChild;
    button(trigger,'secondary');
    function toggle(open) {
      trigger.setAttribute('aria-expanded', String(open));
      options.hidden = !open;
      if (open) {
        const saved = get('#poi-save').getAttribute('aria-pressed') === 'true';
        options.firstChild.innerHTML = icon(saved?'bookmark-filled':'bookmark')+(saved?'Saved':'Save');
        options.firstChild.focus({preventScroll:true});
      }
    }
    for (const id of ['save','share']) {
      const item = document.createElement('button');
      item.type = 'button';
      item.innerHTML = icon('share')+'Share';
      item.onclick = () => {
        toggle(false);
        trigger.focus({preventScroll:true});
        get('#poi-'+id).click();
      };
      options.append(item);
    }
    trigger.onclick = () => toggle(options.hidden);
    wrap.onkeydown = e => {
      if (e.key==='Escape') {toggle(false);trigger.focus();}
    };
    wrap.onfocusout = e => {if (e.relatedTarget && !wrap.contains(e.relatedTarget)) toggle(false)};
    return wrap;
  }

  document.addEventListener('poi-layout-ready', () => {
    const dock = document.createElement('div');
    dock.className = 'phone-dock';
    dock.setAttribute('role','group');
    dock.setAttribute('aria-label','Location actions');
    const actions = document.createElement('div');
    const status = document.createElement('div');
    dock.dataset.callStack = '';
    status.setAttribute('role','status');
    status.dataset.callFeedback = '';
    status.innerHTML = '<span data-call-phone-line></span> <span data-call-copied-line hidden>Number copied</span>';
    dock.append(actions,status);
    document.body.append(dock);
    const rail = get('.services-rail .second-entry-slot');
    const addressCall = () => get('.poi-address-list a[href^="tel:"]');
    const more = general && moreActions();
    if (more) document.addEventListener('pointerdown',e=>{
      if (!more.contains(e.target) && !more.lastChild.hidden) more.firstChild.click();
    });
    const booking = parking && rail.querySelector('.services-booking');
    function render() {
      const mobile = media.matches;
      document.documentElement.toggleAttribute('data-phone-layout',mobile);
      dock.hidden = !mobile;
      if (!mobile) return;
      actions.replaceChildren();
      status.hidden = true;
      function link(label,href,variant='secondary') {
        const el = document.createElement('a');
        el.href = href;
        if (href.startsWith('https:')) {el.target='_blank';el.rel='noopener'}
        el.textContent = label;
        button(el,variant);
        actions.append(el);
        return el;
      }
      const tel = parking ? addressCall() : rail.querySelector('a[href^="tel:"]');
      const route = rail.querySelector('.rail-actions > a[href^="https:"], .rail-download > a.tp-site-button');
      if (general && (route || tel)) actions.append(more);
      if (tel) {
        const number = tel.href.replace(/^tel:\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
        const call = link('Call',tel.href,shop && !route?'primary':'secondary');
        call.classList.add('phone-call');
        call.setAttribute('aria-label','Call');
        if (general) call.innerHTML = icon('call-outlined');
        call.dataset.providerPhone = number;
        call.dataset.providerPhoneReveal = 'self';
      }
      if (shop && route) link('Get Directions','https://truckerpath.onelink.me/ivkh/yy9fafpf?c=services_provider_bar','primary');
      if (general && route) {
        const app = rail.querySelector('.rail-actions > a:last-of-type');
        if (app && app!==route) link('Open in App',app.href);
        link('Directions',route.href,'primary');
      }
      if (booking) {
        const reserve = document.createElement('button');
        reserve.type = 'button';
        reserve.textContent = 'Reserve Now';
        reserve.setAttribute('aria-haspopup','dialog');
        reserve.setAttribute('aria-controls','second-booking-drawer');
        button(reserve,'primary');
        reserve.onclick = () => booking.dispatchEvent(new CustomEvent('open-reservation',{detail:reserve}));
        actions.append(reserve);
      }
      dock.hidden = !actions.childElementCount;
    }
    media.addEventListener('change',render);
    if (!parking) new MutationObserver(render).observe(rail,{childList:true});
    new ResizeObserver(()=>document.body.style.setProperty('--dock-height',dock.offsetHeight+'px')).observe(dock);
    render();
  },{once:true});
})();
