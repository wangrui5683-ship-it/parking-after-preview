// Dealer service #230906 · 2026-12-16. Local snapshot of the two visible
// WebAdsForPage placements and ServicesProviderFooter. No ad receipts or tracking.
// The preview pairs each banner with sample copy based on the merchant artwork.
export const placements = {
  detail_commercial_row: [
    { name:"Govea Truck Service", mark:"GT", kind:"Repair Shop", city:"Addison, TX", distance:"28.5 mi", image:"11325203.png",
      street:'3801 Vitruvian Way', status:'Open now', hours:'24 hours', tags:['Mobile service','Trailer repair'],
      headline:'24/7 mobile truck and trailer repair', description:'Govea Truck Service provides mobile repairs across Dallas–Fort Worth.',
      phone:"tel:+19723480616", href:"/locations/truck-repair-near-me/texas/addison/govea-truck-service-11325203/" },
    { name:"NTX Diesel Repair", mark:"ND", kind:"Repair Shop", city:"Denton, TX", distance:"31.2 mi", image:"287633.png", rating:3.6, status:"Closed now",
      street:'2401 Worthington Dr, Ste 106', hours:'Mon–Fri 7 AM–4 PM', tags:['Tire mounting','Balancing','Mobile service'],
      headline:'Semi truck tire and repair shop', description:'Mobile service is available around the clock. The Denton shop is open on weekdays.',
      phone:"tel:+14696794514", href:"/locations/truck-repair-near-me/texas/denton/ntx-diesel-repair-287633/" },
    { name:"I-45 Truck Tires", mark:"IT", kind:"Tire Shop", city:"Hutchins, TX", distance:"37.2 mi", image:"11325050.png", rating:5, reviewCount:1,
      street:'306 S I-45 Service Rd', highway:'I-45', status:'Open now', hours:'24 hours', tags:['Truck tires','Truck service'],
      headline:'24/7 service for semi trucks', description:'Find I-45 Truck Tires just off the interstate in Hutchins.',
      phone:"tel:+14695020780", href:"/locations/truck-tires-near-me/texas/hutchins/i-45-truck-tires-11325050/" },
    { name:"Iron Rig Diesel Repair", mark:"IR", kind:"Repair Shop", city:"Greenville, TX", distance:"68.3 mi", image:"11325036.png",
      street:'2681 I-30 Frontage Rd', highway:'I-30', tags:['Diesel repair'],
      headline:'Heavy-duty diesel repair', description:'Straight answers from Iron Rig Diesel Repair in Greenville.',
      phone:"tel:+19034589001", href:"/locations/truck-repair-near-me/texas/greenville/iron-rig-diesel-repair-11325036/" },
    { name:"Rhinos Fleet Services", mark:"RF", kind:"Repair Shop", city:"San Antonio, TX", image:"11325180.png",
      highway:'I-35', tags:['Mobile repair','Diesel delivery'],
      headline:'Mobile fleet repair and diesel delivery', description:'Rhinos Fleet Services serves the I-35 corridor in San Antonio.',
      phone:"tel:+12105507767", href:"/locations/truck-repair-near-me/texas/san-antonio/rhinos-fleet-services-11325180/" },
    { name:"Links Roadside Assistance", mark:"LR", kind:"Tire Shop", city:"Huntsville, TX", image:"11325186.png",
      street:'120 SH 30', highway:'SH 30', status:'Open now', hours:'24 hours', tags:['Mobile tire service','Roadside assistance'],
      headline:'24/7 mobile tire and roadside service', description:'Links Roadside Assistance covers I-45 between Houston and Dallas.',
      phone:"tel:+19362443046", href:"/locations/truck-tires-near-me/texas/huntsville/links-roadside-assistance-11325186/" },
  ],
  detail_commercial_rail: [
    { name:"Centennial Diesel LLC", mark:"CD", kind:"Repair Shop", city:"Katy, TX", image:"11325331.png", rating:5, reviewCount:1,
      phone:"tel:+17133002590", href:"/locations/truck-repair-near-me/texas/katy/centennial-diesel-llc-11325331/" },
    { name:"Tie Down World", mark:"TD", kind:"Repair Shop", city:"Katy, TX", image:"11324803.png", rating:5, status:"Closed",
      phone:"tel:+18328089578", href:"/locations/truck-repair-near-me/texas/katy/tie-down-world-11324803/" },
  ],
};

export const related = [
  ["repair", "Truck repair", "/locations/truck-repair-near-me/texas/fort-worth/"],
  ["wash", "Truck wash", "/locations/truck-wash-near-me/texas/fort-worth/"],
  ["tires", "Tire service", "/locations/truck-tires-near-me/texas/fort-worth/"],
  ["truck-stop", "Truck stops", "/locations/truck-stops/texas/fort-worth/"],
  ["parking", "Truck parking", "/locations/truck-parking-near-me/texas/fort-worth/"],
  ["scales", "Scales", "/locations/truck-scales-near-me/texas/fort-worth/"],
  ["rest-area", "Rest areas", "/locations/rest-area/texas/fort-worth/"],
  ["fuel", "Fuel stops", "/locations/diesel-stations-near-me/texas/fort-worth/"],
  ["walmart", "Walmart stores", "/locations/walmarts-near-me-with-truck-parking/texas/fort-worth/"],
  ["hotel", "Hotels", "/locations/hotels-near-me-with-truck-parking/texas/fort-worth/"],
  ["weigh-station", "Weigh stations", "/locations/weigh-stations-near-me/texas/fort-worth/"],
];
