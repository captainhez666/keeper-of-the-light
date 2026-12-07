// Keeper of the Light — all the painting: the night sea, the cottage interior, the
// keeper, the glowing hotspots, the dialogue box and the inventory strip. Everything
// is drawn with canvas shapes and gradients, so the game needs no image files.

import { STAGE_W, STAGE_H, PALETTE, HOTSPOTS, INVENTORY, LINES, TITLE } from './config.js';
import { SCREENS, ITEMS, nextHint } from './state.js';
import { mulberry32 } from './random.js';

const P = PALETTE;

// Wrap text to a width, returning the lines. Long words are never split.
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// A soft radial glow, used for lamplight and for the hotspots that look usable.
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// The round window: night sea, rain, and — once the lamp is lit — the beam sweeping past.
function drawWindow(ctx, state, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, y - r, 0, y + r);
  sea.addColorStop(0, P.windowNight);
  sea.addColorStop(0.55, P.sea);
  sea.addColorStop(1, '#0a1830');
  ctx.fillStyle = sea;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Moon and its path on the water.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(x + r * 0.45, y - r * 0.5, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 234, 208, 0.25)';
  for (let i = 0; i < 5; i++) {
    const w = r * (0.5 - i * 0.07);
    ctx.fillRect(x + r * 0.45 - w / 2, y - r * 0.1 + i * r * 0.16, w, 3);
  }
  // Rain streaks, seeded so the same moment always looks the same.
  const rain = mulberry32(state.seed + 7);
  ctx.strokeStyle = P.rain;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x - r + rain() * r * 2;
    const ry = y - r + rain() * r * 2;
    const len = 10 + rain() * 14;
    const drift = ((state.time / 900 + rain()) % 1) * r * 0.6;
    ctx.beginPath();
    ctx.moveTo(rx, ry + drift - r * 0.3);
    ctx.lineTo(rx - 3, ry + drift - r * 0.3 + len);
    ctx.stroke();
  }
  ctx.restore();
  // Brass window ring and crossbars.
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
}

// Elias, the keeper: oilskin coat, white beard, cap, holding his pipe.
function drawKeeper(ctx, state, x, y) {
  const sway = Math.sin(state.time / 1400) * 3;
  ctx.save();
  ctx.translate(x + sway, y);
  // Coat.
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(-58, 330);
  ctx.quadraticCurveTo(-66, 190, -40, 130);
  ctx.lineTo(40, 130);
  ctx.quadraticCurveTo(66, 190, 58, 330);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and collar.
  ctx.fillStyle = P.brass;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 165 + i * 38, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2c4433';
  ctx.beginPath();
  ctx.moveTo(-40, 130);
  ctx.lineTo(0, 165);
  ctx.lineTo(40, 130);
  ctx.lineTo(28, 108);
  ctx.lineTo(-28, 108);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.fillStyle = P.keeperCoat;
  ctx.beginPath();
  ctx.ellipse(-52, 210, 16, 62, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(52, 210, 16, 62, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // Hands.
  ctx.fillStyle = P.keeperSkin;
  ctx.beginPath();
  ctx.arc(-64, 268, 12, 0, Math.PI * 2);
  ctx.arc(64, 268, 12, 0, Math.PI * 2);
  ctx.fill();
  // Head and beard.
  ctx.fillStyle = P.keeperSkin;
  ctx.beginPath();
  ctx.arc(0, 62, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.keeperBeard;
  ctx.beginPath();
  ctx.moveTo(-36, 70);
  ctx.quadraticCurveTo(-30, 128, 0, 132);
  ctx.quadraticCurveTo(30, 128, 36, 70);
  ctx.quadraticCurveTo(18, 92, 0, 92);
  ctx.quadraticCurveTo(-18, 92, -36, 70);
  ctx.closePath();
  ctx.fill();
  // Eyes and nose.
  ctx.fillStyle = '#1c130a';
  ctx.beginPath();
  ctx.arc(-15, 58, 4, 0, Math.PI * 2);
  ctx.arc(15, 58, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98f5f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.lineTo(-3, 74);
  ctx.lineTo(3, 74);
  ctx.stroke();
  // Cap.
  ctx.fillStyle = '#274033';
  ctx.beginPath();
  ctx.arc(0, 42, 44, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-46, 36, 92, 10);
  ctx.fillStyle = P.brass;
  ctx.fillRect(-46, 44, 92, 3);
  ctx.restore();
}

// The big brass lantern on the table. It burns once the player lights it.
function drawLantern(ctx, state, x, y, w, h) {
  const cx = x + w / 2;
  const lit = state.lanternLit;
  const oiled = state.lanternOiled;
  if (lit) glow(ctx, cx, y + h * 0.4, 190, P.beam, 0.55);
  else if (oiled) glow(ctx, cx, y + h * 0.4, 120, P.beam, 0.2);
  // Base and body.
  ctx.fillStyle = P.brassDark;
  ctx.beginPath();
  ctx.ellipse(cx, y + h - 8, w * 0.42, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.fillRect(cx - w * 0.3, y + h * 0.55, w * 0.6, h * 0.4);
  // Glass chamber.
  ctx.fillStyle = lit ? '#ffe9a8' : oiled ? '#7a6a45' : '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.28, y + h * 0.55);
  ctx.lineTo(cx - w * 0.2, y + h * 0.18);
  ctx.lineTo(cx + w * 0.2, y + h * 0.18);
  ctx.lineTo(cx + w * 0.28, y + h * 0.55);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.38, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Frame bars, cap and handle.
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.28, y + h * 0.55);
  ctx.lineTo(cx - w * 0.2, y + h * 0.18);
  ctx.moveTo(cx + w * 0.28, y + h * 0.55);
  ctx.lineTo(cx + w * 0.2, y + h * 0.18);
  ctx.moveTo(cx, y + h * 0.55);
  ctx.lineTo(cx, y + h * 0.18);
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.24, y + h * 0.18);
  ctx.lineTo(cx + w * 0.24, y + h * 0.18);
  ctx.lineTo(cx, y + h * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, y + h * 0.02, w * 0.2, Math.PI, 0);
  ctx.stroke();
}

// The desk with the logbook, the locked drawer and the radio on the shelf.
function drawDesk(ctx, state) {
  // Desk top and legs.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(800, 440, 280, 18);
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(812, 458, 14, 150);
  ctx.fillRect(1054, 458, 14, 150);
  // Drawer front.
  ctx.fillStyle = state.drawerOpen ? '#6b4a2f' : '#4a3220';
  ctx.fillRect(830, 470, 220, 90);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(830, 470, 220, 90);
  if (state.drawerOpen) {
    ctx.fillStyle = '#171006';
    ctx.fillRect(846, 482, 188, 34);
    ctx.fillStyle = P.paper;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('oil can — take it!', 856, 504);
  } else {
    ctx.fillStyle = P.brass;
    ctx.beginPath();
    ctx.arc(940, 515, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c130a';
    ctx.beginPath();
    ctx.arc(940, 515, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Logbook.
  ctx.save();
  ctx.translate(940, 395);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#7a1f1f';
  ctx.fillRect(-95, -32, 190, 64);
  ctx.fillStyle = P.paper;
  ctx.fillRect(-88, -26, 88, 52);
  ctx.fillStyle = P.ink;
  for (let i = 0; i < 4; i++) ctx.fillRect(-80, -16 + i * 11, 72, 2);
  ctx.fillStyle = P.brass;
  ctx.fillRect(-4, -26, 6, 52);
  ctx.restore();
  // Radio on the wall shelf.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(160, 440, 210, 12);
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(180, 330, 170, 110);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(195, 345, 90, 40);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(195, 365);
  for (let i = 0; i <= 8; i++) ctx.lineTo(195 + i * 11, 365 + (i % 2 === 0 ? -8 : 8));
  ctx.stroke();
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.arc(315, 360, 12, 0, Math.PI * 2);
  ctx.arc(315, 400, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c130a';
  ctx.fillRect(200, 400, 80, 24);
  ctx.fillStyle = '#7ee2a0';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('87.5 FM', 210, 417);
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(330, 340);
  ctx.lineTo(368, 280);
  ctx.stroke();
}

// The inventory strip: two slots, the items the player carries, and their names.
function drawInventory(ctx, state) {
  ctx.fillStyle = P.inventoryBg;
  ctx.fillRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  ctx.fillStyle = P.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', INVENTORY.x + 14, INVENTORY.y + 22);
  state.inventory.forEach((item, i) => {
    const sx = INVENTORY.firstSlotX + 150 + i * INVENTORY.itemStride;
    const sy = INVENTORY.slotY;
    ctx.fillStyle = state.selected === item ? P.inventorySlotHot : P.inventorySlot;
    ctx.fillRect(sx, sy, INVENTORY.slotSize, INVENTORY.slotSize);
    ctx.strokeStyle = state.selected === item ? P.brassLight : P.brassDark;
    ctx.lineWidth = state.selected === item ? 3 : 2;
    ctx.strokeRect(sx, sy, INVENTORY.slotSize, INVENTORY.slotSize);
    drawItemIcon(ctx, item, sx + INVENTORY.slotSize / 2, sy + INVENTORY.slotSize / 2);
    ctx.fillStyle = P.text;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(ITEMS[item].name, sx + INVENTORY.slotSize + 10, sy + 26);
    ctx.fillStyle = P.textDim;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(ITEMS[item].hint, sx + INVENTORY.slotSize + 10, sy + 46);
  });
  if (state.inventory.length === 0) {
    ctx.fillStyle = P.textDim;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Nothing carried yet.', INVENTORY.firstSlotX + 150, INVENTORY.slotY + 36);
  }
  const hint = nextHint(state);
  ctx.fillStyle = P.textDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(hint, INVENTORY.x + INVENTORY.w - 14, INVENTORY.y + 22);
  ctx.textAlign = 'left';
}

// The little pictures in the inventory slots: a brass key and an oil can.
function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item === 'key') {
    ctx.strokeStyle = P.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else {
    ctx.fillStyle = P.brass;
    ctx.fillRect(-16, -8, 26, 20);
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(-16, -8, 26, 5);
    ctx.strokeStyle = P.brassLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(20, -14);
    ctx.stroke();
    ctx.fillStyle = P.brassDark;
    ctx.fillRect(-22, -2, 6, 10);
  }
  ctx.restore();
}

// The dialogue box under the scene, with the keeper's current line.
function drawDialogue(ctx, state) {
  const x = 40;
  const y = 500;
  const w = 760;
  const h = 100;
  ctx.fillStyle = P.dialogueBg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = P.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('ELIAS', x + 16, y + 24);
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, w - 32);
  lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, x + 16, y + 50 + i * 22));
}

// A hotspot's pulsing gold outline, so the player can see what is clickable.
function drawHotspotGlow(ctx, state, rect) {
  const pulse = 0.45 + 0.3 * Math.sin(state.time / 450);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = P.brassLight;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.setLineDash([]);
  ctx.globalAlpha = pulse * 0.35;
  ctx.fillStyle = P.brassLight;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.restore();
  ctx.fillStyle = P.text;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(rect.label, rect.x + 6, rect.y - 8);
}

// The play scene: cottage interior, keeper, desk, hotspots, dialogue, inventory.
function drawPlay(ctx, state) {
  // Walls and floor.
  ctx.fillStyle = P.wall;
  ctx.fillRect(0, 0, STAGE_W, 560);
  ctx.fillStyle = P.wallDark;
  for (let i = 0; i < 14; i++) ctx.fillRect(i * 96, 0, 4, 560);
  ctx.fillStyle = P.floor;
  ctx.fillRect(0, 560, STAGE_W, 160);
  ctx.fillStyle = P.floorBoard;
  for (let i = 0; i < 8; i++) ctx.fillRect(0, 566 + i * 18, STAGE_W, 3);
  // Warm light pooling from the table.
  glow(ctx, 640, 350, 480, '#ffca6a', state.lanternLit ? 0.4 : 0.16);
  // Round window with the storm sea.
  drawWindow(ctx, state, 640, 138, 95);
  // Table under the lantern.
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(520, 460, 240, 16);
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(534, 476, 14, 84);
  ctx.fillRect(732, 476, 14, 84);
  drawLantern(ctx, state, HOTSPOTS.lantern.x, HOTSPOTS.lantern.y, HOTSPOTS.lantern.w, HOTSPOTS.lantern.h);
  drawDesk(ctx, state);
  drawKeeper(ctx, state, 385, 200);
  // The three hotspots that look usable, plus the drawer and the keeper.
  drawHotspotGlow(ctx, state, HOTSPOTS.lantern);
  drawHotspotGlow(ctx, state, HOTSPOTS.logbook);
  drawHotspotGlow(ctx, state, HOTSPOTS.radio);
  drawHotspotGlow(ctx, state, HOTSPOTS.drawer);
  drawHotspotGlow(ctx, state, HOTSPOTS.keeper);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  // Clicks and time, top right.
  ctx.fillStyle = P.textDim;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  const seconds = Math.floor(state.elapsedMs / 1000);
  ctx.fillText(`Clicks: ${state.clicks}   Time: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, STAGE_W - 24, 30);
  ctx.textAlign = 'left';
}

// The title screen: the lighthouse on its rock, the beam, the name, the promise.
function drawTitle(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, '#060a18');
  sky.addColorStop(0.6, '#0d1b33');
  sky.addColorStop(1, '#12294d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Stars.
  const stars = mulberry32(11);
  ctx.fillStyle = '#dfe8ff';
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.3 + stars() * 0.7;
    ctx.fillRect(stars() * STAGE_W, stars() * 340, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(1080, 110, 42, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = P.sea;
  ctx.fillRect(0, 470, STAGE_W, 250);
  ctx.strokeStyle = 'rgba(157, 184, 221, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const y = 490 + i * 18;
    const offset = Math.sin(state.time / 900 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(60 + offset, y);
    ctx.lineTo(220 + offset, y);
    ctx.moveTo(700 + offset, y + 8);
    ctx.lineTo(900 + offset, y + 8);
    ctx.stroke();
  }
  // Rock and lighthouse.
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.moveTo(480, 720);
  ctx.lineTo(540, 470);
  ctx.lineTo(740, 470);
  ctx.lineTo(800, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(600, 470);
  ctx.lineTo(618, 250);
  ctx.lineTo(662, 250);
  ctx.lineTo(680, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(612, 330, 56, 44);
  ctx.fillRect(606, 410, 68, 44);
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(606, 218, 68, 34);
  // The beam, sweeping slowly.
  const angle = -0.5 + 0.3 * Math.sin(state.time / 2400);
  ctx.save();
  ctx.translate(640, 235);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, -560, 0);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-560, -90);
  ctx.lineTo(-560, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, 640, 235, 120, P.beam, 0.7);
  // Title.
  ctx.textAlign = 'center';
  ctx.fillStyle = P.title;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(TITLE.name, STAGE_W / 2, 150);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(TITLE.sub, STAGE_W / 2, 192);
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, TITLE.how, 760);
  lines.forEach((line, i) => ctx.fillText(line, STAGE_W / 2, 560 + i * 26));
  const blink = 0.55 + 0.45 * Math.sin(state.time / 400);
  ctx.globalAlpha = blink;
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(TITLE.hint, STAGE_W / 2, 660);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// The win screen: the beam sweeps the sea, the ships turn home.
function drawWin(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  sky.addColorStop(0, '#060a18');
  sky.addColorStop(0.6, '#0d1b33');
  sky.addColorStop(1, '#12294d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = P.sea;
  ctx.fillRect(0, 470, STAGE_W, 250);
  // The sweeping beam.
  const angle = -0.45 + 0.45 * Math.sin(state.time / 1600);
  ctx.save();
  ctx.translate(640, 235);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, -640, 0);
  beam.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
  beam.addColorStop(1, 'rgba(255, 233, 168, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-640, -110);
  ctx.lineTo(-640, 110);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Lighthouse.
  ctx.fillStyle = '#1a1a22';
  ctx.beginPath();
  ctx.moveTo(480, 720);
  ctx.lineTo(540, 470);
  ctx.lineTo(740, 470);
  ctx.lineTo(800, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(600, 470);
  ctx.lineTo(618, 250);
  ctx.lineTo(662, 250);
  ctx.lineTo(680, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(612, 330, 56, 44);
  ctx.fillRect(606, 410, 68, 44);
  glow(ctx, 640, 235, 150, P.beam, 0.8);
  // Ships turning toward the light.
  ctx.fillStyle = '#0a0e1a';
  for (const [sx, sy] of [[220, 540], [980, 580], [420, 620]]) {
    ctx.beginPath();
    ctx.moveTo(sx - 40, sy);
    ctx.lineTo(sx + 40, sy);
    ctx.lineTo(sx + 26, sy + 18);
    ctx.lineTo(sx - 26, sy + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sx - 4, sy - 34, 4, 34);
  }
  // The win words.
  ctx.textAlign = 'center';
  ctx.fillStyle = P.title;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LIGHT IS BACK ON', STAGE_W / 2, 130);
  ctx.fillStyle = P.text;
  ctx.font = 'italic 22px Georgia, serif';
  const lines = wrapText(ctx, LINES.win, 820);
  lines.forEach((line, i) => ctx.fillText(line, STAGE_W / 2, 180 + i * 30));
  const seconds = Math.floor(state.wonAt / 1000);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = P.textDim;
  ctx.fillText(
    `Lit in ${state.clicks} clicks and ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} — fewer clicks, brighter keeper.`,
    STAGE_W / 2, 500,
  );
  const blink = 0.55 + 0.45 * Math.sin(state.time / 400);
  ctx.globalAlpha = blink;
  ctx.fillStyle = P.brassLight;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click anywhere to play again', STAGE_W / 2, 660);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  if (state.screen === SCREENS.TITLE) drawTitle(ctx, state);
  else if (state.screen === SCREENS.WIN) drawWin(ctx, state);
  else drawPlay(ctx, state);
}
