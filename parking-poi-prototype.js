// Product-provided prototype example; never merged with the differently addressed live POI.
window.ParkingPoiPrototype = {
  "highway": "I-110 · I-10",
  "phone": "(213) 555-0148",
  "feedback": {
    "score": 4.6,
    "count": 38,
    "source": "product-prototype-example",
    // Preview buckets reproduce the supplied total and rounded mean.
    "distribution": [
      {"stars": 5, "count": 27},
      {"stars": 4, "count": 8},
      {"stars": 3, "count": 2},
      {"stars": 2, "count": 1},
      {"stars": 1, "count": 0}
    ],
    // Local parking photos stand in for review attachments in this design preview.
    "reviews": [
      {
        "name": "Marcus R.",
        "photos": ["poi-assets/lot-photos/albany-1.webp"],
        "score": 5,
        "date": "2 weeks ago",
        "text": "Gate code worked first try at 2am. Lot is paved and lit, no potholes. Plenty of room to swing a 53."
      },
      {
        "name": "D. Whitfield",
        "photos": ["poi-assets/lot-photos/albany-2.webp"],
        "score": 4,
        "date": "1 month ago",
        "text": "Easy in and out from the 10. No showers on site, so plan for that. Quiet overnight."
      },
      {
        "name": "R. Okafor",
        "photos": ["poi-assets/lot-photos/albany-3.webp"],
        "score": 4,
        "date": "1 month ago",
        "text": "Tight turn coming in off Santa Fe but once you’re in there’s room. Gate held open behind me once — watch that."
      }
    ]
  },
  "questions": [
    {
      "id": "gate",
      "text": "Is the gate code the same for the whole stay?",
      "answeredBy": "Operator",
      "answeredAt": "1 month ago",
      "answerCount": 1
    },
    {
      "id": "early",
      "text": "Can I get in before my check-in time?",
      "answerCount": 2
    }
  ],
  "nearby": [
    {
      "name": "Alameda Street Truck Yard",
      "meta": "I-710 · 0.3 mi",
      "reservable": true
    },
    {
      "name": "Stackkly — Truck Parking, Commerce",
      "meta": "I-5 · 2.4 mi",
      "reservable": true
    }
  ]
};
window.ParkingPoiReservableNearby = {
  "1": [],
  "2": [
    {
      "name": "Premium Parking West Valley Mall",
      "meta": "Tracy, CA · 12.5 mi",
      "left": 4,
      "price": {
        "amount": 15,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=e060d1a6-6a81-4423-8892-30451350b318"
    },
    {
      "name": "Truck Parking ConGlobal Wilbur",
      "meta": "Antioch, CA · 29.3 mi",
      "left": 475,
      "price": {
        "amount": 15,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=44ee0861-e604-4917-b7a9-6be899181e50"
    },
    {
      "name": "Premium Parking Southland Mall",
      "meta": "Hayward, CA · 48.1 mi",
      "left": 15,
      "price": {
        "amount": 30,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=d67f9a37-8073-49d9-90b2-5e0cd59238ec"
    }
  ],
  "3": [
    {
      "name": "Truck Parking at Pac Anchor.",
      "meta": "Wilmington, CA · 5.8 mi",
      "left": 25,
      "price": {
        "amount": 40,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=521ab911-376d-48ea-a96e-dcb5ef06c15d"
    },
    {
      "name": "Orange County Truck Stop K&C",
      "meta": "Santa Ana, CA · 19.5 mi",
      "left": 10,
      "price": {
        "amount": 70,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=389e6f57-c8b8-4a3f-a7da-6e58245e027e"
    },
    {
      "name": "Koch Truck Parking",
      "meta": "Santa Ana, CA · 19.9 mi",
      "left": 10,
      "price": {
        "amount": 60,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=74210dd1-5204-49b5-9063-8c0028091e0e"
    }
  ],
  "4": [
    {
      "name": "Dallek Real Estate LLC",
      "meta": "Chicago, IL · 5.5 mi",
      "left": 9,
      "price": {
        "amount": 25,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=c20e5f7e-c6c3-4a2b-8b55-6b864164d78d"
    },
    {
      "name": "Premium Parking Ford City Mall",
      "meta": "Chicago, IL · 6.2 mi",
      "left": 9,
      "price": {
        "amount": 20,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=fff0a6b6-2d5f-4784-a0fc-b40fe0b0f7c4"
    },
    {
      "name": "Premium Parking Pullman Park",
      "meta": "Chicago, IL · 12.5 mi",
      "left": 5,
      "price": {
        "amount": 15,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=eaa7e11a-f5ab-46f2-ba15-1223eabb265a"
    }
  ],
  "5": [
    {
      "name": "Premium Parking Southland Mall Memphis",
      "meta": "Memphis, TN · 6.0 mi",
      "left": 5,
      "price": {
        "amount": 10,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=ff07698e-5e7a-4af8-beea-3cc884db43b8"
    },
    {
      "name": "Truck Parking ConGlobal Memphis",
      "meta": "Memphis, TN · 7.8 mi",
      "left": 400,
      "price": {
        "amount": 15,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=9ce68570-deda-418f-becd-a0874813dcad"
    },
    {
      "name": "Realize Truck Parking @ Memphis, TN",
      "meta": "Memphis, TN · 10.9 mi",
      "left": 143,
      "price": {
        "amount": 20,
        "billingCycle": "DAILY",
        "vehicleType": null
      },
      "reservable": true,
      "url": "https://park.truckerpath.com/search?location=1425c8ee-99d5-4cd5-a7f4-0f7091ddbc8f"
    }
  ]
};
Object.assign(window.parkingPoiLots[0].moduleData, {highway:ParkingPoiPrototype.highway, phone:ParkingPoiPrototype.phone});
window.parkingPoiLots[0].feedback = ParkingPoiPrototype.feedback;
// The demo's available facilities are exactly the AMON values supplied by the product prototype.
window.parkingPoiLots[0].moduleData.amenities={status:'ok',items:['overnightParking','pavedLot','lightedParking','securityOnsite','cctv','restroom','petFriendly'].map(key=>({key,available:true,count:null}))};
