// One entry per visit, oldest first. Gallery order is independent of the cover.
const visits = [
 {id:'vienna', name:'Vienna', region:'Austria', short:'Nov 2026', date:'November 2026', lat:48.2082, lon:16.3738, cover:23,
 photos:[[24,'Kohlmarkt','A copper dome at the end of a narrow shopping street'],[30,'Hofburg','A horse-drawn carriage in front of the palace'],[27,'Schönbrunn','A view through the formal gardens towards the palace'],[32,'Palace gardens','The Great Parterre seen from above'],[25,'Across the rooftops','Distant spires against a pale apricot sky'],[23,'St. Stephen’s Cathedral','The spire rising above Vienna at dusk']]},
 {id:'singapore',name:'Singapore',region:'Singapore',short:'Dec 2026',date:'25 – 30 December 2026',lat:1.2834,lon:103.8607,cover:1,
 photos:[[17,'Jewel Changi','The indoor waterfall beneath the glass dome'],[10,'Chinatown','Lanterns stretch across a street lined with shophouses'],[0,'Marina Bay Sands','Aerial view of the hotel and waterfront at sunset'],[19,'ArtScience Museum','The illuminated museum against the city skyline'],[9,'Gardens by the Bay','The Supertree Grove glowing blue at night'],[1,'Marina Bay','Marina Bay Sands reflected in the water at blue hour']]},
 {id:'phuket',name:'Phuket',region:'Thailand',short:'Jan 2027',date:'30 December 2026 – 6 January 2027',lat:7.95,lon:98.28,cover:44,
 photos:[[43,'Big Buddha','A view over the white statue and the surrounding hill'],[45,'Phang Nga Bay','Limestone formations rise over a canopy of green'],[47,'Ko Panyi','Houses at the foot of a towering limestone cliff'],[44,'Ko Tapu','A slender limestone island framed by the trees'],[46,'James Bond Island','A view of the sea stack from the shore'],[48,'Out on the bay','A long-tail boat against distant islands']]}
];
const sources = {
  "0": [
    "/photos/marina-bay-sands-singapore-__cBlRzLSTg",
    "huchenme"
  ],
  "1": [
    "/photos/white-and-blue-building-near-body-of-water-during-daytime-duXJOBVg_l4",
    "notsphinx"
  ],
  "9": [
    "/photos/blue-lighted-gardens-by-the-bay-during-night-YlPYR7DrsOE",
    "janfolwarczny"
  ],
  "10": [
    "/photos/china-town-and-high-rise-buildings-A9vyPB9iCVQ",
    "aj_photo"
  ],
  "17": [
    "/photos/indoor-waterfall-surrounded-by-lush-greenery-and-modern-architecture--IuJKPEdtV4",
    "caipod"
  ],
  "19": [
    "/photos/artscience-museum-and-singapore-skyline-tzFVsg6nWtM",
    "zhuzhutrain"
  ],
  "23": [
    "/photos/st-stephens-cathedral-skyline-in-vienna-5SjAaqqCCmY",
    "dylu"
  ],
  "24": [
    "/photos/bustling-street-scene-with-a-grand-building-and-green-dome-rzJmmZlHWeY",
    "t0nn"
  ],
  "25": [
    "/photos/aerial-view-of-a-city-during-sunset-IiQXLbTTQCw",
    "dylu"
  ],
  "27": [
    "/photos/white-palace-during-daytime-Th2MisvdKr0",
    "leyy"
  ],
  "30": [
    "/photos/man-riding-horse-carriage-on-road-during-daytime-MgiCmxjbCQg",
    "sandro"
  ],
  "32": [
    "/photos/group-of-people-walking-on-park-OE7jKpsk7uU",
    "planiel"
  ],
  "43": [
    "/photos/gray-concrete-statue-near-green-trees-during-daytime-xFOKUJgpQoU",
    "_miltiadis_"
  ],
  "44": [
    "/photos/a-body-of-water-surrounded-by-trees-and-rocks-9mhfEEjKIm8",
    "marttisalmi"
  ],
  "45": [
    "/photos/an-aerial-view-of-an-island-with-a-body-of-water-surrounded-by-trees-E9O63Lo35TY",
    "sveninyo"
  ],
  "46": [
    "/photos/a-body-of-water-surrounded-by-mountains-and-trees-A4UIUSVZajE",
    "geri_ivanova"
  ],
  "47": [
    "/photos/a-group-of-houses-sitting-on-top-of-a-lush-green-hillside-gieziCK5isk",
    "marttisalmi"
  ],
  "48": [
    "/photos/brown-wooden-boat-on-body-of-water-during-daytime-kaOQdbXr7A8",
    "vandanpatel_"
  ]
};
