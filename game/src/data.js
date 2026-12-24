// The archipelago on paper: five valleys, four seasons, twelve landmarks,
// nine villagers and twelve deliveries. Every number in the game's title
// is counted from these tables.
BW.SEASONS = [
  { id: 'spring', name: 'Spring', ground: '#7ec850', deep: '#4da653', soft: '#a8dd7e',
    tree: '#3e9e4f', treeAlt: '#f2a7c3', water: '#3d9db8', sky: '#bfe8ff', mote: '#ffd7ec' },
  { id: 'summer', name: 'Summer', ground: '#58b368', deep: '#2f8f5b', soft: '#93d17c',
    tree: '#2e7d46', treeAlt: '#e9c84a', water: '#2b8fc7', sky: '#a5dcff', mote: '#fff3b0' },
  { id: 'autumn', name: 'Autumn', ground: '#d98e3b', deep: '#b85c2e', soft: '#edb25e',
    tree: '#c2542a', treeAlt: '#e8a13a', water: '#4a90a4', sky: '#ffd9a8', mote: '#ff9d5c' },
  { id: 'winter', name: 'Winter', ground: '#e8f2f7', deep: '#bcd6e6', soft: '#ffffff',
    tree: '#2c5f5d', treeAlt: '#dfeef5', water: '#cfe8f2', sky: '#dceef8', mote: '#ffffff' }
];
// Each valley keeps its own season until its bell is rung. Neighbouring
// valleys can sit in different seasons at the same time, and the roads,
// rivers and lakes between them change with the valley they cross.
BW.ZONES = [
  { name: 'Verdant Vale', x: 1150, y: 2350, r: 1250, season: 0,
    blurb: 'Blossom lanes and the first bell every courier rings.' },
  { name: 'Brinehollow', x: 2750, y: 2600, r: 1200, season: 1,
    blurb: 'A warm lake valley. Melted water is a road here.' },
  { name: 'Frostmere', x: 4250, y: 1050, r: 1200, season: 3,
    blurb: 'The lake wears a white roof nine months of the year.' },
  { name: 'Emberfall', x: 1050, y: 950, r: 1200, season: 2,
    blurb: 'Maples the colour of forge-light, leaf-bridges over every stream.' },
  { name: 'Sunspire Heights', x: 2900, y: 720, r: 1150, season: 1,
    blurb: 'High meadows above the clouds the observatory counts.' }
];
// Landmarks 0-4 are the valley bells. The rest are places a route can
// promise: a harbour, a windmill, a market under first snow.
BW.LANDMARKS = [
  { name: 'Verdant Bell', x: 1150, y: 2220, kind: 'bell', zone: 0 },
  { name: 'Brinehollow Bell', x: 2320, y: 2320, kind: 'bell', zone: 1 },
  { name: 'Frostmere Bell', x: 3920, y: 880, kind: 'bell', zone: 2 },
  { name: 'Emberfall Bell', x: 1050, y: 950, kind: 'bell', zone: 3 },
  { name: 'Sunspire Bell', x: 2900, y: 720, kind: 'bell', zone: 4 },
  { name: 'Harbour of Paper Boats', x: 3380, y: 2920, kind: 'harbour' },
  { name: 'Windmill of Nine Sails', x: 1780, y: 1620, kind: 'windmill' },
  { name: 'Lantern Spire', x: 4680, y: 2120, kind: 'spire' },
  { name: 'Market of First Snow', x: 3620, y: 1620, kind: 'market' },
  { name: 'Observatory of Low Clouds', x: 2120, y: 620, kind: 'observatory' },
  { name: 'Waterfall Stair', x: 620, y: 1560, kind: 'waterfall' },
  { name: 'Ruin of the Listening Arch', x: 4580, y: 3080, kind: 'ruin' }
];
// Roads join landmark to landmark. The gold route on the map and in the
// world follows these roads, so a route is always a promise you can walk.
BW.ROADS = [
  [0, 6], [6, 3], [6, 9], [9, 4], [4, 2], [2, 8], [8, 7], [7, 11],
  [11, 5], [5, 1], [1, 0], [1, 6], [6, 10], [10, 3], [9, 1], [4, 8],
  [8, 1], [5, 7], [0, 10]
];
// Nine villagers. Each one remembers what you did in their valley: bells
// you turned, parcels you carried through, the form your vehicle wore.
BW.VILLAGERS = [
  { name: 'Mira the Seed-Keeper', x: 1260, y: 2380, cloak: '#c2542a', home: 0,
    hello: 'Mind the blossom lane, courier. It minds you back.' },
  { name: 'Old Tam, Bell-Ringer', x: 1040, y: 2320, cloak: '#5b4a8a', home: 0,
    hello: 'Forty years I have rung that bell. It rings me now.' },
  { name: 'Sella of the Paper Boats', x: 3300, y: 2830, cloak: '#2b8fc7', home: 5,
    hello: 'Fold a wish, launch it. The lake delivers faster than you.' },
  { name: 'Bram Nine-Sails', x: 1860, y: 1700, cloak: '#b8860b', home: 6,
    hello: 'Nine sails, one wind. The wind owes me money.' },
  { name: 'Yuki of First Snow', x: 3700, y: 1700, cloak: '#7a2e4a', home: 8,
    hello: 'First snow sells out by noon. Bring mittens, leave stories.' },
  { name: 'Pell the Cloud-Counter', x: 2200, y: 700, cloak: '#2c5f5d', home: 9,
    hello: 'Four hundred and twelve clouds today. Two are lying.' },
  { name: 'Ana of the Waterfall Stair', x: 700, y: 1640, cloak: '#3e7cb1', home: 10,
    hello: 'Ninety-nine steps. The hundredth is a rumour.' },
  { name: 'Rook, Keeper of the Arch', x: 4500, y: 3000, cloak: '#44403c', home: 11,
    hello: 'Stand under the arch and it repeats your last kind word.' },
  { name: 'Fenn the Lantern-Lighter', x: 4600, y: 2200, cloak: '#d97706', home: 7,
    hello: 'I light the spire so the lake can find its way home.' }
];
// Twelve deliveries, chained so finishing one starts the next across the
// map. Hints name the season that makes the road kind; no road is ever
// impossible, because swimming and walking always remain.
BW.TASKS = [
  { from: 0, to: 6, parcel: 'a parcel of spring seeds',
    hint: 'Follow the gold route north-west to the windmill.' },
  { from: 6, to: 5, parcel: 'a sack of nine-sail flour',
    hint: 'Brinehollow lake is melted: your trike can sail it.' },
  { from: 5, to: 1, parcel: 'a bundle of paper-boat wishes',
    hint: 'The Brinehollow bell stands on the west shore.' },
  { from: 1, to: 9, parcel: 'a jar of lake-light',
    hint: 'Climb to the observatory above the low clouds.' },
  { from: 9, to: 4, parcel: 'a chart of lying clouds',
    hint: 'Sunspire bell, east along the high meadow road.' },
  { from: 4, to: 2, parcel: 'a crate of summer plums',
    hint: 'Frostmere is frozen: the lake itself is the sled-road.' },
  { from: 2, to: 8, parcel: 'a block of bell-clear ice',
    hint: 'South to the Market of First Snow before it melts.' },
  { from: 8, to: 7, parcel: 'a string of market lanterns',
    hint: 'East to the Lantern Spire. Fenn is waiting to light them.' },
  { from: 7, to: 11, parcel: 'a lantern that burns blue',
    hint: 'South-east, under the Listening Arch.' },
  { from: 11, to: 3, parcel: 'a stone that repeats kind words',
    hint: 'The long road west. Ring a bell if the rivers block you.' },
  { from: 3, to: 10, parcel: 'a basket of ember-maple syrup',
    hint: 'Autumn leaf-bridges cross every Emberfall stream.' },
  { from: 10, to: 0, parcel: 'a bottle of waterfall mist',
    hint: 'Home to Verdant Vale. Mira will plant the mist.' }
];
BW.LAKES = [
  { x: 2920, y: 2520, rx: 640, ry: 430, zone: 1 },
  { x: 4380, y: 1280, rx: 570, ry: 390, zone: 2 },
  { x: 900, y: 2900, rx: 380, ry: 260, zone: 0 }
];
BW.RIVERS = [
  { pts: [[2520, -40], [2380, 640], [2720, 1280], [2520, 1960], [2920, 2520], [3360, 3260], [3520, 3640]], w: 118 },
  { pts: [[640, -40], [880, 760], [720, 1500], [900, 2180], [900, 2900]], w: 82 },
  { pts: [[4380, 1280], [4200, 1980], [4520, 2620], [4580, 3080]], w: 76 }
];
BW.MOUNTAINS = [
  { x: 3050, y: 380, r: 330 }, { x: 3550, y: 300, r: 380 }, { x: 2400, y: 300, r: 300 },
  { x: 4750, y: 620, r: 360 }, { x: 420, y: 420, r: 340 }, { x: 4900, y: 1600, r: 300 },
  { x: 300, y: 3300, r: 320 }, { x: 4950, y: 3350, r: 340 }
];
