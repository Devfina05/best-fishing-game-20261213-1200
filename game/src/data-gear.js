// Dockside stall upgrades. Each tier changes how casting/fighting actually feels.
export const GEAR = [
  { id:'rod', name:'Rod', tiers:[
    { name:'Bent Bamboo', price:0, note:'Sweet-spot ring is narrow' },
    { name:'Cedar Rod', price:45, note:'Wider sweet spot, faster charge control' },
    { name:'Lagoon Master Rod', price:120, note:'Widest sweet spot, calmer tension' } ] },
  { id:'line', name:'Line', tiers:[
    { name:'Twine', price:0, note:'Snaps if strained' },
    { name:'Braided Line', price:40, note:'Takes far more strain' },
    { name:'Moonthread', price:110, note:'Nearly unbreakable, less snag loss' } ] },
  { id:'lure', name:'Lure & Bait', tiers:[
    { name:'Bread Crumb', price:0, note:'Slow, honest bites' },
    { name:'Copper Spinner', price:50, note:'Faster bites, rarer fish notice' },
    { name:'Glow Moth Lure', price:130, note:'Night fish come looking for you' } ] },
  { id:'creel', name:'Creel', tiers:[
    { name:'Small Basket', price:0, note:'Holds 6 fish' },
    { name:'Woven Creel', price:35, note:'Holds 10 fish' },
    { name:'Stall Crate', price:90, note:'Holds 16 fish' } ] },
  { id:'lantern', name:'Lantern', tiers:[
    { name:'Candle Jar', price:0, note:'Night bites are shy' },
    { name:'Oil Lantern', price:45, note:'Night bite rate up, Moonback stirs' },
    { name:'Moon Lantern', price:125, note:'The deep channel glows back' } ] },
];
export const CREEL_CAP = [6, 10, 16];
