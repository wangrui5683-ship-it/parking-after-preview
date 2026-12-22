// Same schematic treatment as assets/parking-chain/map.svg. The outlines and
// access points follow the saved POI snapshots. Nearby streets are illustrative.
// The photo viewer keeps the original, unabridged satellite image.
const maps = {
  'truck-stops': {
    lot:'M198 65 236 49 315 55 388 46 436 132 437 264 359 285 337 211 255 225Z',
    street:'M391 -16 466 122 470 340', road:'Bonnie View Rd', label:[490,209,88],
    side:'M-20 106 259 -13M461 120 625 54M459 138 417 138M-10 344 470 291 620 281',
    green:'M0 0H187L0 79ZM445 0H600V47L475 99ZM0 251 183 216 190 320H0Z',
    blocks:'M33 135 128 93 143 122 51 162ZM80 186 165 143 178 173 94 213ZM512 178H583V256H512ZM232 264H305V300H232Z',
    title:'Pilot #726', city:'Dallas, TX', center:[330,157], entry:[435,138,180],
    glyph:'M-7 8V-8H3V8M-7 0H3M3 1Q7 0 7 4V6Q10 9 10 4V-2L7-6M-9 8H5'
  },
  'service-provider': {
    lot:'M261 64 197 146 143 117 105 171 101 237 144 236 145 178 457 181 462 92 342 82 307 76Z',
    street:'M174 -15 181 33 473 68 620 63', road:'Berner St', label:[377,61,7],
    side:'M482 -5 477 225 618 228M-10 256 484 256 484 326M135 -8 45 156 30 330M261 44 261 103M435 172 480 172',
    green:'M0 0H120L20 174 0 290ZM508 250H600V320H505ZM66 279H243V320H62Z',
    blocks:'M516 106H593V165H555V205H514ZM225 199H315V238H225ZM371 199H446V234H371ZM311 287H399V327H311Z',
    title:'2520 Berner St',city:'Fort Worth, TX',center:[345,151],entry:[264,69,90],exit:[456,164,0],
    glyph:'M-7-6-3-2-1-3 0-5-4-9Q3-10 3-3L10 4 6 8-1 1Q-8 2-7-6Z'
  },
  hotels: {
    lot:'M176 50 258 47 373 42 397 42 397 147 391 238 356 249 214 282 189 276 176 125Z',
    street:'M-5 53 154 23 435 14 431 345',road:'Metro Blvd',label:[453,148,91],
    side:'M26 43 35 349M118 28 124 247 36 280M258 17 258 78M356 243 361 269 428 258M452 245 610 210M119 323 437 257',
    green:'M0 78 10 74 17 320H0ZM476 0H600V104H476ZM480 259 600 234V320H480Z',
    blocks:'M55 83H94V206H55ZM492 123H605V174H560V196H492ZM151 83H163V219H151Z',
    title:'Wyndham Garden',city:'Dallas, TX',center:[284,158],entry:[258,49,90],exit:[356,250,90],
    glyph:'M-9-6V7M-9 3H9V7M-9 0H9V3M-1 0V-5H5Q9-5 9 0M-6-3H-5'
  }
};

export function boundaryPreview(snapshot) {
  const m=maps[snapshot];
  if (!m) return;
  const [x,y]=m.center, [rx,ry,angle]=m.label;
  const gate=([a,b,rotation],color)=>`<g transform="translate(${a} ${b}) rotate(${rotation})">
    <circle r="12" fill="${color}" stroke="white" stroke-width="2"/>
    <path d="M-6 0H6M1-5 6 0 1 5" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="640" viewBox="0 0 600 320">
    <defs>
      <pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse"><path d="M0 72V0H72" fill="none" stroke="#a4bbc1" opacity=".24"/></pattern>
      <pattern id="hatch" width="9" height="9" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><path d="M0 0V9" stroke="#498aca" stroke-width="2.5" opacity=".12"/></pattern>
      <path id="lot" d="${m.lot}"/><path id="roads" d="${m.side} ${m.street}"/>
    </defs>
    <rect width="600" height="320" fill="#ebf0f1"/><path d="${m.green}" fill="#d2e6d7"/>
    <path d="${m.blocks}" fill="#dbe3e8" stroke="#ccd8dc"/><rect width="600" height="320" fill="url(#grid)"/>
    <g fill="none" stroke-linejoin="round">
      <use href="#roads" stroke="#ced9df" stroke-width="18"/><use href="#roads" stroke="white" stroke-width="15"/>
      <path d="${m.street}" stroke="white" stroke-width="24"/><path d="${m.street}" stroke="#f1d39c" stroke-width="12"/>
      <path d="${m.street}" stroke="#fffcf8" stroke-dasharray="13 9"/>
    </g>
    <use href="#lot" fill="#a4d2fa" stroke="#087ac3" stroke-width="2.5" stroke-linejoin="round"/><use href="#lot" fill="url(#hatch)"/>
    <g font-family="Arial,sans-serif" text-anchor="middle">
      <text transform="translate(${rx} ${ry}) rotate(${angle})" fill="#556977" font-size="12" font-weight="600" stroke="#f3f7f8" stroke-width="3" paint-order="stroke">${m.road}</text>
      <g transform="translate(${x} ${y})">
        <ellipse cy="-18" rx="10" ry="3" fill="#3877bc" opacity=".3"/>
        <path d="M0-18Q-19-37-19-49A19 19 0 0 1 19-49Q19-37 0-18Z" fill="#0277ad" stroke="white" stroke-width="3"/>
        <circle cy="-49" r="14" fill="white"/>
        <path transform="translate(0 -49)" d="${m.glyph}" fill="none" stroke="#0277ad" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        <text fill="#143f71" font-size="16" font-weight="700">${m.title}</text>
        <text y="18" fill="#274d72" font-size="12">${m.city}</text>
      </g>
    </g>
    ${gate(m.entry,'#007ebd')}${m.exit ? gate(m.exit,'#143f71') : ''}
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
