const parkingPlaceholder = 'poi-assets/lot-photos/truck-parking-placeholder-soft-trees.svg?v=left16';

// Filter before building the grid so the lightbox uses the same sources.
// Only the archived comparison uses the original driver fallback.
export function parkingAlbum({merchant, drivers = [], boundary, credit, paid}, legacyPhotos = false) {
  const seen = new Set([boundary, parkingPlaceholder]);
  const photos = [];
  function append(urls, kind, source) {
    for (const value of urls) {
      const url = value?.trim();
      if (!url || seen.has(url)) continue;
      seen.add(url);
      photos.push({kind,url,source});
    }
  }
  append(merchant, 'merchant', credit);
  const merchantCount = photos.length;
  if (legacyPhotos) append(drivers, 'driver', 'From this driver');
  const needsMap = paid || (merchantCount < 2 && photos.length < 3);
  if (needsMap && boundary) photos.push({kind:'boundary',url:boundary,source:'Lot boundary'});
  return {photos, useLocation:!paid && needsMap && !boundary};
}

// Additional photos are local to this preview and keyed by listing, including across board/Play frames.
function openPhotoStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('parking-guide-local-photos', 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('photos', {keyPath: 'id', autoIncrement: true});
      store.createIndex('lot', 'lot');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function mountGuideGallery(gallery, form, currentLot, albanyPhotos, showAllPhotos, photoRail) {
  const example = document.documentElement.dataset.specimen === 'photos' && window.parkingSpecimen;
  renderGallery(gallery, {form, currentLot, albanyPhotos, showAllPhotos, photoRail, example});
}

export function renderGallery(gallery, {form, currentLot, albanyPhotos, showAllPhotos, photoRail, example}) {
  const layout = document.documentElement.dataset.parkingLayout;
  const renewed = document.documentElement.hasAttribute('data-parking-renewed');
  const services = document.documentElement.hasAttribute('data-services-demo');
  const galleryLayout = document.documentElement.hasAttribute('data-demo-gallery');
  const parkingDemo = !!example || document.documentElement.matches('[data-parking-chain],[data-parking-ordinary],[data-poi-sample]');
  const legacyPhotos = !!(example && window.parkingSpecimen?.legacyPhotos);
  const locationMap = parkingDemo && document.querySelector('#tp-main .guide-map');
  const driverCredit = services ? 'From this driver' : 'Photos from drivers';
  const second = layout === 'atlas' || layout === 'voyage';
  const comparison = second || layout === 'daylight' || layout === 'midnight';
  gallery.classList.add('guide-gallery');
  const upload = second ? '' : `
    <button type="button" class="guide-add-photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add photos</button>
    <input type="file" accept="image/*" multiple hidden>`;
  gallery.innerHTML = `
    <div class="guide-filmstrip">
      <div class="guide-photo-grid"></div>
      <div class="guide-photo-tools">
        ${upload}
        <button type="button" class="study-all-photos" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.4"/><path d="m4 17 4-4 3 3 4-5 5 6"/></svg><span></span></button>
      </div>
    </div>
    ${second ? '' : '<p class="guide-photo-status" role="status" hidden></p>'}`;
  const grid = gallery.querySelector('.guide-photo-grid');
  if (parkingDemo) grid.classList.add('parking-photo-grid');
  if (parkingDemo && !legacyPhotos) grid.classList.add('business-photo-grid');
  const all = gallery.querySelector('.study-all-photos');
  if (renewed) {
    all.querySelector('svg').innerHTML = '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>';
  }
  const add = gallery.querySelector('.guide-add-photos');
  const picker = gallery.querySelector('input');
  const status = gallery.querySelector('[role="status"]');
  const paging = document.createElement('div');
  if (layout === 'atlas' && !renewed) {
    paging.className = 'atlas-paging';
    paging.innerHTML = `<button type="button" aria-label="Previous photo">${window.ParkingSite.icon('chevron-left')}</button>
      <output aria-live="polite"></output>
      <button type="button" aria-label="Next photo">${window.ParkingSite.icon('chevron-right')}</button>`;
    all.after(paging);
  }
  if (layout === 'midnight') {
    document.querySelector('.night-toolbar').append(gallery.querySelector('.guide-photo-tools'));
  }
  const thumbnails = photoRail ? document.createElement('div') : null;
  if (thumbnails) {
    thumbnails.className = 'folio-thumbnails';
    photoRail.setAttribute('role', 'group');
    photoRail.setAttribute('aria-label', 'More parking photos');
    photoRail.append(thumbnails, gallery.querySelector('.guide-photo-tools'), status);
  }
  function parkingSources() {
    if (example) {
      const files = ['photo-2.png','photo-1.png','photo-4.jpg','photo-3.png'];
      const merchant = legacyPhotos && example.banner ? albanyPhotos : files.map(file => 'assets/parking-chain/' + file);
      if (!legacyPhotos) merchant.push('assets/grand-prairie-entry.jpg');
      return {
        merchant:merchant.slice(0,example.merchant),
        drivers:legacyPhotos ? albanyPhotos.slice(example.banner ? example.merchant : 0).slice(0,example.drivers) : [],
        paid:example.paid, boundary:example.noMap ? null : 'assets/parking-chain/map.svg', credit:'Photos from this business'
      };
    }
    const lot = currentLot();
    return {
      merchant:[lot.merchantCover, lot.entryPhoto, ...(lot.galleryImageUrls || [])],
      paid:document.documentElement.hasAttribute('data-parking-chain'), boundary:lot.galleryCover, credit:lot.snapshot ? 'Illustrative photo' : 'Photo by ' + lot.n
    };
  }

  function originalPhotos() {
    const lot = currentLot();
    const business = Number(form.elements.lot.value) === 1 ? albanyPhotos : [lot.entryPhoto, ...(lot.galleryImageUrls || [])];
    const photos = new Map();
    // Keep the boundary image first, then fill the remaining tiles with business
    // photos before driver contributions. The lightbox has the complete set.
    const merchant = services ? 'Photo by ' + lot.n : 'Photos from this business';
    if (lot.galleryCover) photos.set(lot.galleryCover, services ? 'Lot boundary · From this business' : merchant);
    for (const url of business) if (url && !photos.has(url)) photos.set(url, merchant);
    for (const review of lot.feedback?.reviews || []) {
      for (const url of review.photos || []) if (url && !photos.has(url)) photos.set(url, driverCredit);
    }
    const entries = Array.from(photos, ([url, source]) => ({url, source}));
    // Lead with an on-site photo when the lot supplies only an overview.
    if (!services && lot.galleryCover && !business.some(Boolean) && entries.length > 1) {
      const [firstDriverPhoto] = entries.splice(1, 1);
      entries.unshift(firstDriverPhoto);
    }
    return entries;
  }

  function draw(pictures, useLocation = false) {
    const count = pictures.length;
    const imageAt = (i, preview = false) => {
      const img = document.createElement('img');
      img.className = 'study-image';
      img.alt = pictures[i].source + ' · ' + (i + 1);
      if (comparison) img.dataset.photoSource = pictures[i].source;
      // A schematic can fit the whole fence in the tile. Keep the source map in the lightbox.
      img.src = (preview && pictures[i].preview) || pictures[i].url;
      img.onerror = () => {
        img.onerror = null;
        img.alt = 'Parking photo unavailable';
        img.src = parkingPlaceholder;
      };
      return img;
    };
    const view = i => showAllPhotos(all.textContent, count, imageAt, i);
    function tileFor(photo, i) {
      const tile = document.createElement('button');
      tile.type = 'button';
      if (photo.kind) tile.dataset.source = photo.kind;
      tile.setAttribute('aria-label', 'View photo ' + (i + 1) + ' of ' + count + ' · ' + photo.source);
      tile.setAttribute('aria-haspopup', 'dialog');
      const image = imageAt(i, true);
      if (comparison) {
        // Keep unusual aspect ratios and small originals legible in the fixed slots.
        image.addEventListener('load', () => {
          const ratio = image.naturalWidth / image.naturalHeight;
          const small = image.naturalWidth < (renewed ? (i === 0 ? 380 : 160) : layout === 'atlas' ? 520 : layout === 'voyage' ? 260 : i === 0 && layout === 'daylight' ? 420 : 160);
          const wideStrip = count === 1 && (renewed && ratio < 1.5 || layout === 'midnight' && ratio < 2.25 || layout === 'voyage' && ratio < 1.32);
          if (photo.kind !== 'boundary' && (small || wideStrip || ratio < .94 || ratio > 2.65)) {
            tile.classList.add('photo-fit');
            const backdrop = image.cloneNode();
            backdrop.alt = '';
            backdrop.className = 'photo-backdrop';
            backdrop.setAttribute('aria-hidden', 'true');
            tile.prepend(backdrop);
          }
        }, {once: true});
        if (!services) tile.title = photo.source;
      }
      tile.append(image);
      if (services || photo.source !== pictures[i - 1]?.source) {
        const caption = document.createElement('span');
        caption.textContent = photo.source;
        tile.append(caption);
      }
      tile.onclick = () => view(i);
      return tile;
    }
    const limit = galleryLayout ? 5 : services ? 3 : renewed ? 4 : photoRail ? 4 : layout === 'atlas' ? 1 : layout === 'voyage' ? 5 : 3;
    const tiles = pictures.slice(0, limit).map(tileFor);
    // The regular demo has only four originals. Preview a detail of the lot
    // beneath the album button without changing the lightbox count or order.
    if (!parkingDemo && !window.parkingSpecimen && document.documentElement.dataset.demoGallery === 'regular' && count === 4) {
      const detail = tileFor(pictures[1], 1);
      detail.classList.add('gallery-closeup');
      detail.setAttribute('aria-label', 'View full photo · ' + pictures[1].source);
      tiles.push(detail);
    }
    if (parkingDemo && !example?.shopPhoto) {
      if (useLocation && locationMap) {
        locationMap.dataset.source = 'location';
        locationMap.setAttribute('aria-label','Lot location');
        tiles.push(locationMap);
      }
      // A single illustration fills the remaining space, even when only
      // the map is available. It is never a button or part of the album.
      gallery.toggleAttribute('data-empty', !tiles.length && !legacyPhotos);
      while ((tiles.length || legacyPhotos) && tiles.length < (legacyPhotos ? 3 : 2)) {
        const empty = document.createElement('img');
        empty.className = 'study-placeholder';
        empty.dataset.source = 'placeholder';
        empty.src = parkingPlaceholder;
        empty.alt = 'Parking photo unavailable';
        tiles.push(empty);
      }
    }
    if (layout === 'atlas' && !renewed) {
      let current = 0;
      const label = paging.querySelector('output');
      const change = delta => {
        current = (current + delta + count) % count;
        grid.replaceChildren(tileFor(pictures[current], current));
        label.textContent = (current + 1) + ' / ' + count;
      };
      paging.hidden = count < 2;
      label.textContent = '1 / ' + count;
      paging.querySelector('button:first-child').onclick = () => change(-1);
      paging.querySelector('button:last-child').onclick = () => change(1);
    }
    if (photoRail) {
      grid.replaceChildren(...tiles.slice(0, 1));
      thumbnails.replaceChildren(...tiles.slice(1));
      thumbnails.hidden = tiles.length < 2;
    } else {
      grid.replaceChildren(...tiles);
    }
    grid.dataset.count = String(grid.childElementCount);
    grid.hidden = !tiles.length;
    all.hidden = count === 0 || (parkingDemo && count === 1 && !example?.shopPhoto);
    all.querySelector('span').textContent = 'All ' + count + (count === 1 ? ' photo' : ' photos');
    all.onclick = () => view(0);
  }

  // Merchant galleries don't subscribe to the driver upload store.
  if (parkingDemo) {
    const drawBusinessAlbum = () => {
      if (example?.shopPhoto) {
        draw([{kind:'merchant',url:example.shopPhoto,source:'Uploaded by this business'}]);
        return;
      }
      const album = parkingAlbum(parkingSources(), legacyPhotos);
      const map = album.photos.find(photo => photo.kind === 'boundary');
      if (map && !example) map.preview = currentLot().boundaryPreview;
      draw(album.photos, album.useLocation);
    };
    drawBusinessAlbum();
    if (!example) form.elements.lot.addEventListener('change', drawBusinessAlbum);
    return;
  }

  const objectUrls = new Map();
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('parking-guide-photos') : null;
  const database = openPhotoStore().catch(() => null);
  let renderVersion = 0;
  const lotKey = () => currentLot().detailPath || currentLot().n;

  async function refresh() {
    const version = ++renderVersion;
    const key = lotKey();
    const originals = originalPhotos();
    const paint = uploaded => draw(services ? [...originals, ...uploaded] : [...uploaded, ...originals]);
    paint([]);
    if (window.parkingSpecimen) return;
    const db = await database;
    if (!db || version !== renderVersion) return;
    const query = db.transaction('photos').objectStore('photos').index('lot').getAll(key);
    query.onsuccess = () => {
      if (version !== renderVersion || !query.result.length) return;
      const uploaded = query.result.map(({id, file}) => {
        if (!objectUrls.has(id)) objectUrls.set(id, URL.createObjectURL(file));
        return {url: objectUrls.get(id), source: services ? driverCredit : 'Your photos'};
      });
      paint(uploaded);
    };
  }

  if (add) add.onclick = () => picker.click();
  if (picker) picker.onchange = async () => {
    const files = Array.from(picker.files);
    picker.value = '';
    if (!files.length) return;
    const key = lotKey();
    status.hidden = true;
    add.disabled = true;
    try {
      const db = await database;
      if (!db) throw new Error('Photos could not be saved in this browser.');
      const images = await Promise.all(files.map(async file => {
        const url = URL.createObjectURL(file);
        try {
          const img = new Image();
          img.src = url;
          await img.decode();
          return file;
        } catch {
          throw new Error('Choose image files that this browser can open.');
        } finally {
          URL.revokeObjectURL(url);
        }
      }));
      await new Promise((resolve, reject) => {
        const tx = db.transaction('photos', 'readwrite');
        const store = tx.objectStore('photos');
        for (const file of images) store.add({lot: key, file});
        tx.oncomplete = resolve;
        tx.onabort = () => reject(new Error('Could not save the photos. Check browser storage and try again.'));
      });
      if (key === lotKey()) refresh();
      channel?.postMessage(key);
    } catch (error) {
      if (key === lotKey()) {
        status.textContent = error.message;
        status.hidden = false;
      }
    } finally {
      add.disabled = false;
    }
  };
  if (channel) channel.onmessage = event => { if (event.data === lotKey()) refresh(); };
  form.elements.lot.addEventListener('change', () => { if (status) status.hidden = true; refresh(); });
  refresh();
}
