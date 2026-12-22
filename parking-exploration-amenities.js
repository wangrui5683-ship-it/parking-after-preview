(() => {
  const groups = [
    ['Parking & access', ['overnightParking', 'pavedLot', 'scales', 'prePass', 'rvDumpStation']],
    ['Safety & security', ['lightedParking', 'securityOnsite', 'cctv']],
    ['Driver services', ['restroom', 'showers', 'laundry', 'atm', 'convenienceStore', 'tireCare', 'wheelAlignment', 'transfloExpress', 'faxScan']],
    ['Comfort & connectivity', ['petFriendly', 'wifi', 'gym', 'pool']]
  ];
  const definitions = new Map(window.ParkingAmenitySchema.map(item => [item.key, item]));

  // Only confirmed services count toward the category threshold.
  window.parkingServiceGroups = groups => {
    const items = groups.flatMap(([, services]) => services);
    if (!items.length) return [];
    return items.length <= 10 ? [[null, items]] : groups.filter(([, services]) => services.length);
  };

  window.renderParkingExplorationAmenities = (host, items, {listedOnly = false} = {}) => {
    const reported = new Map(items.map(item => [item.key, item]));
    const demo = document.documentElement.matches('[data-specimen="work"],[data-specimen="photos"],[data-specimen="amenities"],[data-parking-ordinary],[data-parking-chain],[data-poi-sample]');
    const visibleGroups = [];
    const other = [];
    const unavailable = [];
    const unconfirmed = [];
    function addGroup(label, chips, parent = host, showHeading = true) {
      const section = document.createElement('div');
      section.className = parent === host ? 'facility-group' : 'facility-group facility-muted';
      const list = document.createElement('ul');
      if (showHeading) {
        const heading = document.createElement('h3');
        heading.textContent = label;
        section.append(heading);
      } else {
        list.setAttribute('aria-label', label);
      }
      list.append(...chips);
      section.append(list);
      if (!chips.length) {
        const empty = document.createElement('small');
        empty.textContent = 'None confirmed';
        section.append(empty);
      }
      parent.append(section);
    }
    for (const [label, keys] of groups) {
      const available = [];
      for (const key of keys) {
        const item = reported.get(key);
        // Truck stops use the same four groups, but only a subset of the fields.
        if (listedOnly && !item) continue;
        const def = definitions.get(key);
        const chip = document.createElement('li');
        if (demo) chip.dataset.amenity = key;
        const absent = item?.available === false || (def.kind === 'count' && item?.count === 0);
        if (!demo || (!absent && item?.available === true)) chip.innerHTML = window.ParkingAmenityIcons[key];
        const count = def.kind === 'count' && item?.count > 0 ? ' ×' + item.count : '';
        chip.append(item?.displayLabel ?? def.label + count);
        if (!absent && item?.available === true) available.push(chip);
        else if (demo) other.push(chip);
        else if (absent) unavailable.push(chip);
        else unconfirmed.push(chip);
      }
      if (available.length || (!demo && !listedOnly)) visibleGroups.push([label, available]);
    }
    const sections = demo ? window.parkingServiceGroups(visibleGroups) : visibleGroups;
    for (const [label, chips] of sections) {
      addGroup(label || 'Available amenities', chips, host, Boolean(label));
    }
    if (!other.length && !unavailable.length && !unconfirmed.length) return;
    const disclosure = document.createElement('details');
    disclosure.className = 'facility-disclosure';
    const layout = document.documentElement.dataset.parkingLayout;
    disclosure.open = !demo && Boolean(layout) && !['atlas','voyage'].includes(layout);
    const summary = document.createElement('summary');
    disclosure.append(summary);
    if (demo) {
      const label = 'Not listed as available';
      summary.textContent = `${label} (${other.length})`;
      addGroup(label, other, disclosure, false);
    } else {
      const statuses = [];
      if (unavailable.length) statuses.push(unavailable.length + ' unavailable');
      if (unconfirmed.length) statuses.push(unconfirmed.length + ' unconfirmed');
      summary.textContent = 'Other amenities · ' + statuses.join(' · ');
      if (unavailable.length) addGroup('Not available', unavailable, disclosure);
      if (unconfirmed.length) addGroup('Not confirmed', unconfirmed, disclosure, !document.documentElement.hasAttribute('data-services-demo'));
    }
    host.append(disclosure);
  };
})();
