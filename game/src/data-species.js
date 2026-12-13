// The lagoon's twelve invented species. spots/phases are affinity weights:
// where and when you fish genuinely changes what bites. pattern drives the fight.
export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', x: 545, depth: 'shallow', snag: 0.04, hint: 'Small, quick fish. Safe casts, fast bites.', ideal: 38 },
  { id: 'cart', name: 'Sunken Cart', x: 820, depth: 'mid', snag: 0.12, hint: 'Old cart, bold fish. Snags punish greedy casts.', ideal: 62 },
  { id: 'deep', name: 'Deep Channel', x: 1095, depth: 'deep', snag: 0.07, hint: 'Cold dark water. Rare things rise after dusk.', ideal: 86 },
];
export const PHASES = [
  { id: 'dawn', name: 'Dawn', bite: 1.15, sky: ['#f7c59f', '#f9e2b8', '#bfe3dd'], water: ['#3f8f8a', '#175263'], sun: [0.78, 0.30], dark: 0 },
  { id: 'noon', name: 'Noon', bite: 0.8, sky: ['#7ec8e3', '#cdeffd', '#e8f7e9'], water: ['#2e9db4', '#0f5e73'], sun: [0.62, 0.14], dark: 0 },
  { id: 'dusk', name: 'Dusk', bite: 1.25, sky: ['#5b4a8a', '#e2703a', '#f7c873'], water: ['#38618c', '#142f4d'], sun: [0.82, 0.42], dark: 0.25 },
  { id: 'night', name: 'Lantern Night', bite: 1.0, sky: ['#0b1026', '#1c2a4a', '#2c4a63'], water: ['#1d3f5c', '#081a2c'], sun: [0.80, 0.16], dark: 0.65 },
];
// spots: [reeds, cart, deep]  phases: [dawn, noon, dusk, night]
export const SPECIES = [
  { id:'minnow', name:'Pebble Minnow', rarity:'Common', value:4, kg:[0.05,0.3], cm:[6,12], spots:[10,3,1], phases:[3,3,2,1], pattern:'darter', stamina:18, strength:0.5, body:'#b8c4c9', fin:'#7d929c', stripe:'#5f7a86', desc:'A thumb-sized silver flicker.' },
  { id:'darter', name:'Reed Darter', rarity:'Common', value:7, kg:[0.2,0.8], cm:[14,26], spots:[9,4,1], phases:[4,2,3,1], pattern:'darter', stamina:26, strength:0.7, body:'#7fb069', fin:'#4c7a3f', stripe:'#2f5226', desc:'Lives between reed stems, all elbows.' },
  { id:'bream', name:'Copper Bream', rarity:'Common', value:11, kg:[0.5,1.8], cm:[22,38], spots:[6,7,3], phases:[3,4,3,1], pattern:'bulldog', stamina:40, strength:0.9, body:'#d99a4e', fin:'#a86a2c', stripe:'#8a5420', desc:'Round as a coin, stubborn as one too.' },
  { id:'perch', name:'Sunstripe Perch', rarity:'Uncommon', value:16, kg:[0.4,1.4], cm:[20,34], spots:[5,6,4], phases:[2,5,2,0.5], pattern:'darter', stamina:42, strength:1.0, body:'#f2c14e', fin:'#d98a2b', stripe:'#b3541e', desc:'Wears noon on its flank.' },
  { id:'catfish', name:'Cart Catfish', rarity:'Uncommon', value:24, kg:[1.2,4.5], cm:[40,75], spots:[1,10,4], phases:[2,1,4,4], pattern:'bulldog', stamina:70, strength:1.4, body:'#5d6d7e', fin:'#3d4a59', stripe:'#2e3a47', desc:'Sleeps in the sunken cart. Wakes angry.' },
  { id:'eel', name:'Glass Eel', rarity:'Uncommon', value:28, kg:[0.3,1.1], cm:[45,90], spots:[3,4,7], phases:[1,0.5,3,5], pattern:'darter', stamina:55, strength:1.1, body:'#cfe8e2', fin:'#8fc4b8', stripe:'#6aa79a', desc:'You can almost see the lagoon through it.' },
  { id:'mudking', name:'Mudskipper King', rarity:'Rare', value:38, kg:[0.6,1.6], cm:[24,40], spots:[8,3,0.5], phases:[4,3,2,0.5], pattern:'jumper', stamina:60, strength:1.2, body:'#8a7a4a', fin:'#c9a227', stripe:'#5c4f2a', desc:'Rules the mudflat. Bows to no one.' },
  { id:'koi', name:'Velvet Koi', rarity:'Rare', value:55, kg:[1.0,3.2], cm:[38,62], spots:[4,5,5], phases:[3,2,5,2], pattern:'jumper', stamina:80, strength:1.5, body:'#f4f1ea', fin:'#e2703a', stripe:'#c94f2e', desc:'White velvet, ember patches, pure theatre.' },
  { id:'pike', name:'Storm Pike', rarity:'Rare', value:72, kg:[2.0,6.0], cm:[60,105], spots:[1,5,9], phases:[3,1,5,3], pattern:'bulldog', stamina:105, strength:1.9, body:'#4a6b6f', fin:'#2e4a4d', stripe:'#cfe3e0', desc:'Arrives like weather. Leaves like it too.' },
  { id:'angler', name:'Lantern Angler', rarity:'Epic', value:110, kg:[0.8,2.4], cm:[30,52], spots:[0.5,3,9], phases:[0.2,0.1,2,9], pattern:'darter', stamina:95, strength:1.7, body:'#3b2d5c', fin:'#6b4fa1', stripe:'#ffd166', desc:'Carries its own small moon.' },
  { id:'turtle', name:'Old Cartwheel Turtle', rarity:'Epic', value:0, kg:[6,14], cm:[55,80], spots:[2,8,2], phases:[2,3,2,1], pattern:'bulldog', stamina:130, strength:2.0, body:'#6b8f5a', fin:'#4a6b3a', stripe:'#3a552c', desc:'Release her and the lagoon remembers. +40 shells of luck.', releaseBonus:40 },
  { id:'moonback', name:'The Moonback', rarity:'Legendary', value:300, kg:[8,18], cm:[110,160], spots:[0,0.5,10], phases:[0.1,0,1,10], pattern:'jumper', stamina:170, strength:2.4, body:'#dfe9f5', fin:'#8fb4d9', stripe:'#f7e8a0', desc:'A pale back that breaks the night water once a season.' },
];
export const RARITY_COLORS = { Common:'#cfd8dc', Uncommon:'#8fd18b', Rare:'#6fc3df', Epic:'#c39bd3', Legendary:'#ffd166' };
