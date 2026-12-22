// Keep the same native disclosure and icon grid as Parking. A missing
// amenity is not evidence that the business explicitly declined it.
function otherFacilities(title, entries) {
  if (!entries.length) return '';
  return `<details class="facility-disclosure">
    <summary>${title} (${entries.length})</summary>
    <div class="facility-group facility-muted"><ul aria-label="${title}">${entries.join('')}</ul></div>
  </details>`;
}

export function renderCapabilities(host,source) {
  // The nine confirmed capabilities in the MHC snapshot, with the original service icons.
  const groups = [
    ['Powertrain',[['maintenance','Engine'],['bulk-def','Aftertreatment'],['transmission','Transmission'],['lube','Lube']]],
    ['Chassis',[['chocks','Brakes'],['alignment','Alignment'],['batteries','Batteries'],['ac-heater','A/C and Heat']]],
    ['Trailer and Body',[]],
    ['Road Service',[['load-verification','DOT Inspection']]]
  ];
  const notOffered = [
    ['diagnostics','Diagnostics'],['cooling','Cooling'],['suspension','Suspension'],['electric','Electric'],
    ['trailer','Trailer'],['winter-diesel','Reefer'],['repair','Body repair'],['safety-glasses','Welding'],
    ['hydraulics','Hydraulics'],['tire-care','Tire'],['towing','Towing']
  ];
  const item = ([key,name]) => `<li><img width="21" height="21" alt="" src="poi-web/assets/services/provider/cap/${key}.svg">${name}</li>`;
  host.innerHTML = '<p class="cap-source">'+(source==='survey'?'Confirmed by our survey':'Confirmed by the business')+'</p>' + window.parkingServiceGroups(groups).map(([label,items]) =>
    `<div class="facility-group">${label ? '<h3>'+label+'</h3>' : ''}<ul>${items.map(item).join('')}</ul></div>`).join('') +
    otherFacilities('Not listed as available',notOffered.map(item));
}

// Store thousandths of a dollar so the displayed difference is exact.
export function dieselSection({def,price,lanes,defPrice}) {
  const {cash,credit}=price || {};
  if (!cash && !def && !lanes && !defPrice) return '';
  const usd = n=>'$'+(n/1000).toFixed(3);
  const field = (label,n)=>`<div><span>${label}</span><strong>${usd(n)}</strong><small>per gallon</small></div>`;
  const facts=[lanes && lanes+' diesel '+(lanes===1?'lane':'lanes'),def && def+' DEF at the pump',defPrice && 'DEF $'+defPrice.toFixed(2)+'/gal'].filter(Boolean);
  const pumps=facts.length ? '<span class="demo-def">'+facts.join(' · ')+'</span>' : '';
  const difference = cash && credit && cash!==credit
    ? `<span class="demo-credit-difference">Credit is ${usd(Math.abs(credit-cash))} ${credit>cash?'more':'less'} per gallon</span>` : '';
  return `<section class="demo-diesel" aria-label="Diesel">
    <h2 class="tp-services-provider__h2">Diesel</h2>
    ${pumps || difference ? `<p class="demo-fuel-meta">${pumps}${difference}</p>` : ''}
    ${cash ? `<div class="demo-price" role="group" aria-label="Diesel prices">
      <div>${field(price.retail?'Diesel':'Cash',cash)}${credit ? field('Credit',credit) : ''}</div>
    </div>` : ''}
  </section>`;
}
