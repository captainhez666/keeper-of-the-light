// Keeper of the Light — mouse input: turn a click on the page into a click on the
// 1280 x 720 stage, then into a hotspot, an inventory slot, or a screen change.

import { STAGE_W, STAGE_H, HOTSPOTS, INVENTORY } from './config.js';
import { SCREENS, clickHotspot, clickInventory, resetGame } from './state.js';

// The canvas is stretched to the window; map a pointer event back to stage coordinates.
export function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// Which inventory slot, if any, holds the point. Slots are laid out left to right
// in inventory order, starting after the INVENTORY label.
function inventorySlotAt(state, point) {
  if (point.y < INVENTORY.slotY || point.y > INVENTORY.slotY + INVENTORY.slotSize) return null;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = INVENTORY.firstSlotX + 150 + i * INVENTORY.itemStride;
    if (point.x >= sx && point.x <= sx + INVENTORY.slotSize) return state.inventory[i];
  }
  return null;
}

export function attachInput(canvas, getState, setState) {
  canvas.addEventListener('click', (event) => {
    const state = getState();
    const point = toStage(canvas, event);

    if (state.screen === SCREENS.TITLE) {
      const next = resetGame(state);
      setState(next);
      return;
    }
    if (state.screen === SCREENS.WIN) {
      const next = resetGame(state);
      setState(next);
      return;
    }

    const item = inventorySlotAt(state, point);
    if (item) {
      clickInventory(state, item);
      return;
    }
    // The keeper is checked before the lantern so his body never hides the lamp.
    for (const id of ['keeper', 'lantern', 'logbook', 'radio', 'drawer']) {
      if (inside(point, HOTSPOTS[id])) {
        clickHotspot(state, id);
        return;
      }
    }
    // A click on nothing in particular: the keeper shrugs.
    state.clicks += 1;
  });
}
