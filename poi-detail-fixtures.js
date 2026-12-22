// Shared listing fields for the full pages and state boards.
const repair = 'truck-repair-near-me';
const shopCity = 'fort-worth', stopCity = 'dallas';
const pilot = 'truck-stops';
export const examples = {
  hotel:{
    snapshot:'hotels',review:'hotel',discovery:'wyndham',
    merchantCover:'poi-assets/lot-photos/albany-1.webp',
    category:'Hotels',path:'hotels-near-me-with-truck-parking',city:stopCity,
    addr:'2645 Lyndon B Johnson Fwy, Dallas, TX 75234',lat:32.91,lng:-96.89,
    phone:'(972) 243-3363',moduleData:{city:'Dallas',state:'TX',timezone:'America/Chicago',phone:'9722433363',
      website:'https://www.wyndhamhotels.com/hotels/rooms-rates?hotel_id=46409&corporate_id=1000053505',highway:'I-635'},
    spaces:'Under 10 spaces', facilities:{keys:['overnightParking','pavedLot','petFriendly','wifi']}
  },
  shop: {
    snapshot:'service-provider',review:'dealer',discovery:'mhc',
    merchantCover:'poi-assets/lot-photos/albany-2.webp',
    category:'Dealer service', path:repair, city:shopCity,
    addr:'2520 Berner St, Fort Worth, TX 76111', lat:32.8019, lng:-97.3172,
    status:'Open. Parts and service 24 hours',
    introFact:'Kenworth dealer on Berner St. Engine, brakes, aftertreatment, transmission, and alignment. Sales is 8 a.m. to 5 p.m. weekdays, Saturday 8 a.m. to noon, Sunday closed.',
    phone:'(817) 740-2300', moduleData:{city:'Fort Worth',state:'TX',timezone:'America/Chicago',phone:'8177402300'},
    isClaimed:false,listingTier:'free',claimUrl:'https://biz.truckerpath.com/sign-up',
  },
  stop:{
    snapshot:'truck-stops',review:'truck',discovery:'pilot',
    merchantCover:'poi-assets/lot-photos/albany-3.webp',
    category:'Truck Stops',path:pilot,city:stopCity,
    addr:'7425 Bonnie View Rd, Dallas, TX 75241',lat:32.656424298989,lng:-96.751138510993,
    phone:'(972) 225-3566',moduleData:{city:'Dallas',state:'TX',timezone:'America/Chicago',phone:'9722253566',
      website:'https://pilotcompany.com/pro-rewards',highway:'I-20',exit:'472'},
    // Use the public detail page's capacity tier, not the search card's combined count.
    spaces:'140+ spaces',showers:12,def:12,
    facilities:{
      keys:['overnightParking','lightedParking','securityOnsite','pavedLot','tireCare',
        'atm','faxScan','laundry','petFriendly','transfloExpress','wifi','convenienceStore'],
      unknown:['rvDumpStation','wheelAlignment','gym','pool']
    },
    price:{cash:5959,credit:6039},
    inside:[
      ['scale','CAT Scale (Flying J Travel Center #726)',3.3,14,'truck-scales-near-me','cat-scale-flying-j-travel-center-726-233046'],
      ['build','Boss Truck Shop Dallas',2.0,14,repair,'boss-truck-shop-dallas-233783'],
      ['local-parking','IdleAir at Dallas, TX',3.0,45,'truck-parking-near-me','idleair-at-dallas-tx-238201']
    ],
  }
};


export function accessData(place) {
  const {phone,website,exit,highway}=place.moduleData;
  return {address:place.addr,phone,web:website,road:'From '+highway,exit,
    spaces:place.spaces,showers:place.showers,live:true,history:place===examples.stop?'locked':null};
}

export function identityData(place,feedback) {
  const shop=place===examples.shop;
  const {score,count}=feedback;
  const label=shop ? 'review' : 'driver rating';
  return {
    name:feedback.name, score, count:count ? Number(count).toLocaleString('en-US')+' '+label+(count===1 ? '' : 's') : '',
    address:place.addr, hours:place.status, description:place.introFact,
    highway:place.moduleData.highway, exit:place.moduleData.exit,
    category:shop ? '' : place.category+' in Texas', categoryUrl:'https://truckerpath.com/locations/'+place.path+'/texas/'
  };
}
