// Recompose the live Parking modules so lot changes and field-level actions keep using the same records.
export function mountParkingGuide(main) {
  const get = selector => main.querySelector(selector);
  const intro = get('.tp-services-provider__intro');
  const identity = get('.poi-intro-identity');
  const title = identity.querySelector('h1');
  const rating = get('#poi-rating-summary');
  const actions = get('.poi-actions');
  const crumbs = get('.tp-services-provider__crumbs-band');
  const gallery = get('.study-gallery');
  const description = get('[data-lot-description]');
  const facts = get('#poi-lot-facts');
  const map = get('#poi-map');
  const mapFallback = get('.poi-map-fallback');
  const routes = get('.poi-address-actions');
  const banner = get('#poi-listing-banner');
  const booking = get('#poi-reservation');
  const stay = get('[aria-labelledby="poi-stay-heading"]');
  const address = get('[aria-labelledby="poi-address-heading"]');
  const amenities = get('[aria-labelledby="poi-amenities-heading"]');
  const reviews = get('#poi-reviews');
  const driverPhotos = get('#poi-review-photos');
  const reviewApp = get('#poi-reviews .tpl-slot-reviews__app');
  const questions = get('#poi-qa');
  const lots = get('[aria-labelledby="poi-nearby-heading"]');
  const places = get('[aria-labelledby="poi-around-heading"]');
  const appBand = get('.tpl-detail-main');
  const ads = [...main.querySelectorAll('.tpl-detail-ad')];
  const footnote = get('.tpl-slot-footnote');
  const photoSource = get('#poi-photos');

  function block(className, ...children) {
    const el = document.createElement('div');
    el.className = className;
    el.append(...children);
    return el;
  }

  identity.replaceChildren(title, rating);
  intro.replaceChildren(identity, description, facts);
  const nav = document.createElement('nav');
  nav.className = 'guide-nav';
  nav.setAttribute('aria-label', 'Parking details');
  const links = block('guide-wrap guide-nav__links');
  for (const [section, heading] of [
    [booking, booking?.querySelector('.booking-step-one > .line h3')],
    [address, get('#poi-address-heading')], [amenities, get('#poi-amenities-heading')],
    [reviews, get('#poi-reviews-heading')], [questions, get('#poi-qa-heading')], [places, get('#poi-around-heading')]
  ]) {
    if (!section || !heading) continue;
    if (!section.id) section.id = heading.id + '-section';
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.textContent = heading.textContent;
    links.append(link);
  }
  nav.append(links);

  const mapPanel = block('guide-map', map, mapFallback);
  const addressList = address.querySelector('.poi-address-list');
  address.append(block('guide-address__body', mapPanel, addressList), routes);
  reviews.insertBefore(driverPhotos, reviews.querySelector('#poi-review-list'));
  reviews.append(reviewApp);
  const sidebar = document.createElement('aside');
  sidebar.className = 'guide-sidebar';
  sidebar.setAttribute('aria-label', booking ? 'Reservations and Trucker Path' : 'Trucker Path');
  const layout = document.documentElement.dataset.parkingLayout;

  function contentsMenu() {
    const contents = document.createElement('details');
    contents.className = 'folio-contents';
    const summary = document.createElement('summary');
    summary.textContent = 'On this page';
    contents.append(summary, nav);
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) contents.open = false;
    });
    contents.addEventListener('keydown', event => {
      if (event.key === 'Escape') { contents.open = false; summary.focus(); }
    });
    document.addEventListener('click', event => {
      if (contents.open && !contents.contains(event.target)) contents.open = false;
    });

    return contents;
  }

  if (layout === 'daylight' || layout === 'midnight') {
    const shell = (...children) => block('compare-wrap', ...children);
    const promotions = block('compare-ads', ...ads);
    const nearby = block('compare-nearby', lots, places);
    sidebar.className = 'compare-rail';
    if (booking) sidebar.append(booking);

    if (layout === 'daylight') {
      const album = block('day-album', gallery, actions);
      const overview = block('day-overview', intro, album, stay);
      const body = block('day-details', overview, amenities, reviews);
      const arrival = block('day-arrival', sidebar, address, questions, promotions);
      const toolbar = block('day-toolbar', crumbs, contentsMenu());
      const spread = block('day-spread', body, arrival);
      main.replaceChildren(shell(toolbar, banner, spread, nearby, appBand, footnote), photoSource);
    } else {
      const toolbar = block('night-toolbar', crumbs, actions);
      const top = block('night-lead', intro, gallery);
      const masthead = block('night-header', shell(toolbar, top, stay));
      const article = block('night-directions', nav, address, amenities);
      const right = block('night-aside', sidebar, questions, promotions);
      const navigation = block('night-spread', article, right);
      const stats = block('night-review-stats', get('.tpl-slot-reviews__head'), driverPhotos);
      const entries = block('night-review-entries', get('#poi-review-list'), get('#poi-review-pages'));
      reviews.insertBefore(block('night-community', stats, entries), reviewApp);
      main.replaceChildren(masthead, shell(banner, navigation, reviews, nearby, appBand, footnote), photoSource);
    }
    return;
  }

  if (layout === 'folio') {
    const shelf = block('folio-photo-shelf');
    const contents = contentsMenu();
    const cover = block('folio-cover', gallery, actions);
    const primary = block('folio-primary', cover, intro, stay, amenities, reviews, questions);
    sidebar.className = 'folio-sidebar';
    sidebar.setAttribute('aria-label', booking ? 'Reservations and arrival' : 'Arrival');
    sidebar.append(shelf);
    if (booking) sidebar.append(booking);
    sidebar.append(address, block('folio-ads', ...ads));
    const spread = block('folio-spread', primary, sidebar);
    main.replaceChildren(block('folio-shell', block('folio-toolbar', crumbs, contents), banner, spread,
      block('folio-nearby', lots, places), appBand, footnote), photoSource);
    return shelf;
  }

  const header = block('guide-header',
    block('guide-wrap guide-toolbar', crumbs),
    block('guide-wrap guide-identity', intro, actions),
    block('guide-wrap guide-cover', gallery)
  );

  const article = block('guide-article', stay, address, amenities, reviews, questions, lots, places, appBand);
  if (booking) sidebar.append(booking);
  sidebar.append(...ads);
  main.replaceChildren(header, nav, banner, block('guide-wrap guide-columns', article, sidebar), footnote, photoSource);
}
