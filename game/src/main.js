// Keeper of the Light — the entry point: size the canvas, run the animation loop,
// and honour ?shot= for the maker's screenshots (start, play, end) at a fixed seed.
//
//   ?shot=start&seed=1  the title screen, lighthouse and sweeping beam
//   ?shot=play&seed=1   mid-game: logbook read, oil can in hand, lantern glowing
//   ?shot=end&seed=1    the win screen, the beam sweeping the sea
// Without a shot, the game opens on the title screen and waits for a click.

import { STAGE_W, STAGE_H } from './config.js';
import { createState, SCREENS, clickHotspot, addItem } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createState(seed);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  const ox = (canvas.width - STAGE_W * scale) / 2;
  const oy = (canvas.height - STAGE_H * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
}
window.addEventListener('resize', resize);
resize();

// The maker's screenshots: put the game into the photographed moment.
if (shot === 'play') {
  state.screen = SCREENS.PLAY;
  state.startedAt = performance.now() - 95400;
  state.elapsedMs = 95400;
  state.clicks = 9;
  state.logbookRead = true;
  state.drawerOpen = true;
  addItem(state, 'oil');
  state.selected = 'oil';
  state.dialogue = 'Elias: "There it is — the spare oil can. Just enough for one long night."';
} else if (shot === 'end') {
  state.screen = SCREENS.WIN;
  state.startedAt = performance.now() - 168000;
  state.elapsedMs = 168000;
  state.wonAt = 168000;
  state.clicks = 14;
  state.lanternOiled = true;
  state.lanternLit = true;
  state.logbookRead = true;
  state.drawerOpen = true;
  state.dialogue = 'Elias: "There she burns! Look at that beam — the whole coast can see us now."';
}

attachInput(canvas, () => state, (next) => {
  state = next;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  state.time += dt;
  if (state.screen === SCREENS.PLAY && state.startedAt > 0) {
    state.elapsedMs = now - state.startedAt;
  }
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
