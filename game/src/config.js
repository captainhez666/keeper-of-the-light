// Keeper of the Light — configuration: the painted scene's palette, layout and words.
// The game is drawn on a 1280 x 720 stage and scaled to the window. All hotspot rectangles
// and the inventory strip live in stage coordinates so clicks and painting always agree.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The cottage at night: warm lamplight against a cold storm sea.
export const PALETTE = {
  wallDark: '#2b1d12',
  wall: '#4a3220',
  wallLight: '#6b4a2f',
  floor: '#241608',
  floorBoard: '#33220f',
  windowNight: '#0d1b33',
  sea: '#12294d',
  rain: '#9db8dd',
  brass: '#d9a441',
  brassDark: '#8a6420',
  brassLight: '#ffd97a',
  paper: '#f2e3c2',
  ink: '#3a2a18',
  keeperCoat: '#3f5a44',
  keeperSkin: '#e8b88a',
  keeperBeard: '#d8d2c4',
  beam: '#ffe9a8',
  dialogueBg: 'rgba(12, 8, 4, 0.88)',
  dialogueBorder: '#d9a441',
  inventoryBg: '#1c130a',
  inventorySlot: '#2e2113',
  inventorySlotHot: '#6b4a2f',
  text: '#f2e3c2',
  textDim: '#c9b48a',
  title: '#ffd97a',
};

// Hotspots the player can click in the play scene. Each one glows so it looks usable.
export const HOTSPOTS = {
  lantern: { x: 560, y: 250, w: 160, h: 210, label: 'Brass Lantern' },
  logbook: { x: 830, y: 330, w: 220, h: 130, label: 'Logbook' },
  radio: { x: 170, y: 330, w: 150, h: 110, label: 'Radio' },
  drawer: { x: 830, y: 470, w: 220, h: 90, label: 'Drawer' },
  keeper: { x: 320, y: 180, w: 170, h: 360, label: 'Elias, the keeper' },
};

// The inventory strip along the bottom of the screen.
export const INVENTORY = {
  x: 40, y: 618, w: 1200, h: 82,
  slotSize: 64, slotGap: 16, slotY: 627, itemStride: 240,
  firstSlotX: 60,
};

// Dialogue the keeper speaks. The first line of each group is the one the player sees
// first; later clicks on the same thing cycle to the next line.
export const LINES = {
  intro: 'Elias: "Storm\'s coming in, and the lamp is dry. No oil, no light — and ships out there are counting on us."',
  logbook: [
    'Elias: "The logbook says it plain: lamp oil ran out Tuesday. The supply boat won\'t come till the storm passes."',
    'Elias: "Last entry: \'If the light goes dark, the rocks will do the talking.\' We can\'t let that happen."',
  ],
  radio: [
    'Radio: "...gale warning for the whole coast. All vessels advised to steer by the lighthouse..."',
    'Elias: "Hear that? They\'re steering by OUR light. We have to get it burning again."',
  ],
  drawerLocked: 'Elias: "That drawer is locked. The key is hanging by the door — I always keep it there."',
  drawerOpen: 'Elias: "There it is — the spare oil can. Just enough for one long night."',
  lanternDry: 'Elias: "The lantern is dry as a bone. It needs oil before it will burn."',
  lanternOiled: 'Elias: "Oil\'s in. Now strike the flint and give her a spark."',
  lanternLit: 'Elias: "There she burns! Look at that beam — the whole coast can see us now."',
  keeper: [
    'Elias: "Forty years I\'ve kept this light. Not about to let one storm beat me."',
    'Elias: "My father kept this light before me. He always said: the lamp comes first, everything else second."',
    'Elias: "Cold out there tonight. But inside, we have work to do — that lamp won\'t light itself."',
  ],
  keyHint: 'Elias: "Take the brass key. It opens the desk drawer — that\'s where I keep the spare oil."',
  win: 'The light is back on. Ships far out at sea turn toward the beam, safe for one more night.',
};

export const TITLE = {
  name: 'KEEPER OF THE LIGHT',
  sub: 'a point and click story',
  hint: 'Click to begin',
  how: 'Click what glows. Talk, search, and use what you carry — relight the lantern before the storm arrives.',
};
