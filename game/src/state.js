// Keeper of the Light — the game's state: which screen is showing, what the player
// carries, what has been found, and the one-line puzzle that drives the story.
//
// The puzzle chain: read the logbook (learn the lamp is dry) -> open the locked drawer
// with the brass key (find the oil can) -> pour the oil into the lantern -> light it.
// Lighting the lamp wins the game; the beam sweeps the sea and the night is saved.

import { LINES } from './config.js';

export const SCREENS = {
  TITLE: 'title',
  PLAY: 'play',
  WIN: 'win',
};

export function createState(seed) {
  return {
    seed,
    screen: SCREENS.TITLE,
    // The player starts with the brass key in the inventory strip.
    inventory: ['key'],
    selected: null, // the inventory item currently picked up ('key' | 'oil' | null)
    drawerOpen: false,
    lanternOiled: false,
    lanternLit: false,
    logbookRead: false,
    radioHeard: false,
    dialogue: LINES.intro,
    dialogueCount: { logbook: 0, radio: 0, keeper: 0 },
    clicks: 0,
    startedAt: 0,
    elapsedMs: 0,
    wonAt: 0,
    // Rain and sea animation, advanced by the main loop.
    time: 0,
  };
}

// The two objects the inventory strip can hold, in strip order.
export const ITEMS = {
  key: { name: 'Brass Key', hint: 'Opens the desk drawer' },
  oil: { name: 'Oil Can', hint: 'Lamp oil — pour it into the lantern' },
};

export function inventoryHas(state, item) {
  return state.inventory.includes(item);
}

export function addItem(state, item) {
  if (!inventoryHas(state, item)) state.inventory.push(item);
}

// Set the dialogue line the keeper speaks, and announce it for screen readers.
export function say(state, line) {
  state.dialogue = line;
  const status = document.getElementById('status');
  if (status) status.textContent = line;
}

function cycleLine(state, group, lines) {
  const i = state.dialogueCount[group] % lines.length;
  state.dialogueCount[group] += 1;
  say(state, lines[i]);
}

// What happens when the player clicks a hotspot. Returns nothing; the state is the story.
export function clickHotspot(state, id) {
  state.clicks += 1;
  if (state.screen !== SCREENS.PLAY) return;

  if (id === 'logbook') {
    state.logbookRead = true;
    cycleLine(state, 'logbook', LINES.logbook);
    return;
  }

  if (id === 'radio') {
    state.radioHeard = true;
    cycleLine(state, 'radio', LINES.radio);
    return;
  }

  if (id === 'keeper') {
    cycleLine(state, 'keeper', LINES.keeper);
    return;
  }

  if (id === 'drawer') {
    if (state.drawerOpen) {
      say(state, 'Elias: "The drawer is open. The oil can is already in your hands."');
      return;
    }
    if (state.selected === 'key' || inventoryHas(state, 'key')) {
      state.drawerOpen = true;
      state.selected = null;
      addItem(state, 'oil');
      say(state, LINES.drawerOpen);
    } else {
      say(state, LINES.drawerLocked);
    }
    return;
  }

  if (id === 'lantern') {
    if (state.lanternLit) {
      say(state, LINES.lanternLit);
      return;
    }
    if (!state.lanternOiled) {
      if (state.selected === 'oil' || inventoryHas(state, 'oil')) {
        state.lanternOiled = true;
        state.selected = null;
        state.inventory = state.inventory.filter((item) => item !== 'oil');
        say(state, LINES.lanternOiled);
      } else {
        say(state, LINES.lanternDry);
      }
      return;
    }
    // Oiled and clicked again: strike the flint, light the lamp, win the game.
    state.lanternLit = true;
    state.screen = SCREENS.WIN;
    state.wonAt = state.elapsedMs;
    say(state, LINES.lanternLit);
  }
}

// Clicking an inventory slot picks the item up (or puts it back down).
export function clickInventory(state, item) {
  state.clicks += 1;
  if (state.screen !== SCREENS.PLAY) return;
  if (state.selected === item) {
    state.selected = null;
    return;
  }
  state.selected = item;
  if (item === 'key') say(state, LINES.keyHint);
  if (item === 'oil') say(state, 'Elias: "Careful with that — it\'s the last of the oil. Pour it into the lantern."');
}

// The small hint under the scene: what the player should try next.
export function nextHint(state) {
  if (state.screen === SCREENS.WIN) return 'The light is burning. Click anywhere to play again.';
  if (!state.logbookRead) return 'Try the logbook on the desk — it says what is wrong.';
  if (!state.drawerOpen) return 'The desk drawer is locked. Something in your pocket opens it.';
  if (!inventoryHas(state, 'oil') && !state.lanternOiled) return 'The oil can is yours now. Take it to the lantern.';
  if (!state.lanternOiled) return 'Pour the oil into the brass lantern.';
  if (!state.lanternLit) return 'The lantern is oiled. Click it once more to strike the flint.';
  return '';
}

// Back to the start, keeping the same seed so a replay looks the same.
export function resetGame(state) {
  const fresh = createState(state.seed);
  fresh.screen = SCREENS.PLAY;
  fresh.startedAt = performance.now();
  return fresh;
}
