// Keep the site's search and result rendering. Only adapt its read-only transport.
(() => {
  const fetchResource = window.fetch.bind(window);
  const base = new URL(document.baseURI);
  const assets = new URL('assets/reserve-site/', base);
  const services = new Set(['/services/search/results', '/services/autocomplete', '/services/reverse-geocode']);
  const local = ['localhost', '127.0.0.1'].includes(base.hostname);
  window.fetch = async (input, options) => {
    const url = new URL(input instanceof Request ? input.url : input, base);
    if (url.origin !== base.origin || !services.has(url.pathname)) return fetchResource(input, options);
    const isResults = url.pathname === '/services/search/results';
    const params = url.searchParams;
    const defaultSearch = isResults && params.get('surface') === 'reserve' &&
      ['where', 'lat', 'lon', 'where_lat', 'where_lon', 'sort', 'page'].every(key => !params.get(key));
    let response;
    try {
      const host = local ? 'http://' + base.hostname + ':8767' : 'https://truckerpath.com';
      response = await fetchResource(host + url.pathname + url.search, { credentials: 'omit', headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Search unavailable');
    } catch (error) {
      if (!defaultSearch) throw error;
      response = await fetchResource(new URL('nationwide.json', assets));
    }
    if (!isResults) return response;
    const result = await response.json();
    if (result.html?.results) {
      result.html.results = result.html.results
        .replace(/(src=")\/assets\/services\/truck-landing\/map\//g, '$1' + assets.href + 'assets/services/truck-landing/map/')
        .replace(/(href|src|data-icon)="\/(?!\/)/g, '$1="https://truckerpath.com/');
    }
    return Response.json(result);
  };
})();
