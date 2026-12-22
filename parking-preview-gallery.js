import {renderGallery} from './parking-guide-gallery.js?v=poi-gallery-558';

export function createGalleryPreview(items) {
  const media = document.querySelector('#tp-main .listing-gallery');
  const original = media?.querySelector('.study-gallery, .demo-snapshot');
  const banner = media?.querySelector('#poi-listing-banner');
  const photos = window.ParkingSite?.photoPreview;
  if (!original || !banner || !photos) return null;
  // Keep the non-bookable lot's live map available in the address section
  // while all its gallery slots are taken by the photo example.
  const map = original.querySelector('.guide-map');
  const mapSlot = document.createComment('Location map');

  const examples = new Map(items.map(([id,,, options]) => [id, options]));
  const gallery = document.createElement('div');
  gallery.className = 'study-gallery';
  gallery.setAttribute('role', 'region');
  gallery.setAttribute('aria-label', 'Photos');

  function apply(id) {
    if (id === 'default') {
      if (!gallery.isConnected) return;
      gallery.remove();
      if (map) mapSlot.replaceWith(map);
      original.hidden = false;
      delete banner.dataset.previewSize;
    } else {
      const example = examples.get(id);
      if (!example) return;
      renderGallery(gallery, {...photos, example});
      window.ParkingSite.button(gallery.querySelector('.study-all-photos'), 'secondary');
      // Keep the listing's live map, uploads and snapshot handlers intact.
      if (!gallery.isConnected) {
        if (map) {
          map.replaceWith(mapSlot);
          document.querySelector('.tp-services-provider__section_address .second-directions').prepend(map);
        }
        original.hidden = true;
        original.before(gallery);
      }
      banner.dataset.previewSize = example.banner || 'none';
    }
    window.dispatchEvent(new Event('parking-banner-change'));
  }

  return {target: () => media, apply};
}
