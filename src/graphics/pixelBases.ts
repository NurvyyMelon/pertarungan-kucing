import type { BiomeId } from '../types';

// Handcrafted 16-bit RPG Pixel Art Fortresses (rendered to crisp integer-scaled offscreen canvases
// + real-time animated flags, flickering torches, glowing runes, cannon charge & damage smoke!)

const baseCanvasCache = new Map<string, HTMLCanvasElement>();

interface CastlePalette {
  outline: string;
  stoneHi: string;
  stoneMid: string;
  stoneDark: string;
  stoneDeep: string;
  roofHi: string;
  roofMid: string;
  roofDark: string;
  trimGold: string;
  trimShadow: string;
  wood: string;
  woodDark: string;
  windowGlow: string;
  accent: string;
  moss: string;
}

const CAT_PALETTE: CastlePalette = {
  outline: '#0d0914',
  stoneHi: '#f0e6d8',
  stoneMid: '#cfc0ad',
  stoneDark: '#9e8d7c',
  stoneDeep: '#6b5c52',
  roofHi: '#5b8ef5',
  roofMid: '#315bb8',
  roofDark: '#1c3678',
  trimGold: '#ffd94a',
  trimShadow: '#bd7b14',
  wood: '#8c5530',
  woodDark: '#4f2c16',
  windowGlow: '#ffea80',
  accent: '#ff8e24',
  moss: '#3fa856',
};

const ENEMY_PALETTES: Record<BiomeId, CastlePalette> = {
  gang: {
    outline: '#0e0914',
    stoneHi: '#9e7d70',
    stoneMid: '#785a50',
    stoneDark: '#523b35',
    stoneDeep: '#33221f',
    roofHi: '#d9534f',
    roofMid: '#9c2c2c',
    roofDark: '#5c171b',
    trimGold: '#ff9429',
    trimShadow: '#9e4710',
    wood: '#5c3c28',
    woodDark: '#331f13',
    windowGlow: '#ff6b4a',
    accent: '#ff7043',
    moss: '#4f7a3e',
  },
  warung: {
    outline: '#0e0914',
    stoneHi: '#8a826c',
    stoneMid: '#635d4b',
    stoneDark: '#423e31',
    stoneDeep: '#29261d',
    roofHi: '#569c6d',
    roofMid: '#336b47',
    roofDark: '#1d422c',
    trimGold: '#ffd94a',
    trimShadow: '#a67214',
    wood: '#694127',
    woodDark: '#3b2213',
    windowGlow: '#ffd94a',
    accent: '#ff9f43',
    moss: '#4ea854',
  },
  pasar: {
    outline: '#0e0914',
    stoneHi: '#94676b',
    stoneMid: '#6e474c',
    stoneDark: '#4a2d32',
    stoneDeep: '#2e1a1e',
    roofHi: '#d45d42',
    roofMid: '#963424',
    roofDark: '#5c1a13',
    trimGold: '#ffb74d',
    trimShadow: '#9e5d14',
    wood: '#54322b',
    woodDark: '#301a16',
    windowGlow: '#ffae42',
    accent: '#ff6e40',
    moss: '#5c7a48',
  },
  sawah: {
    outline: '#0e0914',
    stoneHi: '#998f76',
    stoneMid: '#706752',
    stoneDark: '#4d4637',
    stoneDeep: '#302b21',
    roofHi: '#7ab849',
    roofMid: '#4c8029',
    roofDark: '#2b4f16',
    trimGold: '#ffd94a',
    trimShadow: '#9c6e14',
    wood: '#634329',
    woodDark: '#382414',
    windowGlow: '#c8ff52',
    accent: '#9ccc65',
    moss: '#48a842',
  },
  pelabuhan: {
    outline: '#0e0914',
    stoneHi: '#7b94ad',
    stoneMid: '#526a82',
    stoneDark: '#344759',
    stoneDeep: '#1f2b38',
    roofHi: '#e05353',
    roofMid: '#9e2b32',
    roofDark: '#5e151d',
    trimGold: '#ffd94a',
    trimShadow: '#9e6b14',
    wood: '#4d3a30',
    woodDark: '#2b1f1a',
    windowGlow: '#4df2ff',
    accent: '#ff5252',
    moss: '#398a6b',
  },
  lapangan: {
    outline: '#0e0914',
    stoneHi: '#a3655b',
    stoneMid: '#7a413a',
    stoneDark: '#522623',
    stoneDeep: '#331514',
    roofHi: '#e84338',
    roofMid: '#a32121',
    roofDark: '#610f13',
    trimGold: '#ffd94a',
    trimShadow: '#a86b11',
    wood: '#592e24',
    woodDark: '#331812',
    windowGlow: '#ff9429',
    accent: '#ff4757',
    moss: '#6b7d3b',
  },
  hutan: {
    outline: '#0d0914',
    stoneHi: '#6b6587',
    stoneMid: '#494361',
    stoneDark: '#2f2a42',
    stoneDeep: '#1b1829',
    roofHi: '#8a52d9',
    roofMid: '#582c9c',
    roofDark: '#331763',
    trimGold: '#c29eff',
    trimShadow: '#6942a8',
    wood: '#3a3047',
    woodDark: '#201a29',
    windowGlow: '#b8ff52',
    accent: '#b388ff',
    moss: '#2f7a53',
  },
  jembatan: {
    outline: '#0d0914',
    stoneHi: '#8894a6',
    stoneMid: '#5f6a7a',
    stoneDark: '#3e4654',
    stoneDeep: '#262b36',
    roofHi: '#42a5f5',
    roofMid: '#1e69b8',
    roofDark: '#123e73',
    trimGold: '#ffd94a',
    trimShadow: '#9e7011',
    wood: '#424754',
    woodDark: '#262933',
    windowGlow: '#4df2ff',
    accent: '#4fc3f7',
    moss: '#3f7d6e',
  },
  merapi: {
    outline: '#0a0508',
    stoneHi: '#6e5252',
    stoneMid: '#4a3234',
    stoneDark: '#301d1f',
    stoneDeep: '#1c0e10',
    roofHi: '#ff6d1f',
    roofMid: '#bf3415',
    roofDark: '#73170b',
    trimGold: '#ff9429',
    trimShadow: '#9e380e',
    wood: '#3b211f',
    woodDark: '#211010',
    windowGlow: '#ff6d00',
    accent: '#ff5722',
    moss: '#5c3a2e',
  },
  istana: {
    outline: '#090412',
    stoneHi: '#644b85',
    stoneMid: '#422d5e',
    stoneDark: '#2a1a40',
    stoneDeep: '#170d26',
    roofHi: '#ff4785',
    roofMid: '#b51d5a',
    roofDark: '#690c35',
    trimGold: '#ffd94a',
    trimShadow: '#a66b14',
    wood: '#2f1c45',
    woodDark: '#1a0e29',
    windowGlow: '#ff4081',
    accent: '#e040fb',
    moss: '#4d2b73',
  },
};

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  s = 3
) {
  ctx.fillStyle = color;
  ctx.fillRect(x * s, y * s, w * s, h * s);
}

function buildCatCastleStatic(): HTMLCanvasElement {
  const cached = baseCanvasCache.get('cat_castle_static');
  if (cached) return cached;

  const s = 3; // 1 pixel-art texel = 3x3 canvas pixels -> 56*3 = 168 x 64*3 = 192
  const canvas = document.createElement('canvas');
  canvas.width = 56 * s;
  canvas.height = 64 * s;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = CAT_PALETTE;

  // --- Back Royal Turret Spire (right side) ---
  // Conical blue medieval tiled roof
  for (let i = 0; i < 12; i++) {
    const rw = 2 + Math.floor(i * 1.45);
    const rx = 43 - Math.floor(rw / 2);
    pxRect(ctx, rx - 1, 5 + i, rw + 2, 1, p.outline, s);
    pxRect(ctx, rx, 5 + i, rw, 1, p.roofMid, s);
    pxRect(ctx, rx, 5 + i, Math.max(1, Math.floor(rw * 0.45)), 1, p.roofHi, s);
    pxRect(ctx, rx + rw - Math.max(1, Math.floor(rw * 0.28)), 5 + i, Math.max(1, Math.floor(rw * 0.28)), 1, p.roofDark, s);
  }
  // Golden finial on turret tip
  pxRect(ctx, 42, 2, 2, 3, p.trimGold, s);
  pxRect(ctx, 42, 1, 2, 1, p.outline, s);

  // Back turret tower shaft
  pxRect(ctx, 35, 17, 16, 44, p.outline, s);
  pxRect(ctx, 36, 18, 14, 42, p.stoneMid, s);
  pxRect(ctx, 36, 18, 4, 42, p.stoneHi, s);
  pxRect(ctx, 46, 18, 4, 42, p.stoneDark, s);
  // Turret gold trim band
  pxRect(ctx, 35, 17, 16, 2, p.trimGold, s);
  pxRect(ctx, 35, 19, 16, 1, p.outline, s);
  // Turret arched window
  pxRect(ctx, 40, 23, 6, 8, p.outline, s);
  pxRect(ctx, 41, 24, 4, 6, p.windowGlow, s);
  pxRect(ctx, 42, 24, 1, 6, p.outline, s);

  // --- Main Cat Citadel Keep (center-left) ---
  // Stepped wide foundation & stone buttresses
  pxRect(ctx, 6, 54, 46, 8, p.outline, s);
  pxRect(ctx, 7, 55, 44, 6, p.stoneDark, s);
  pxRect(ctx, 7, 55, 44, 2, p.stoneMid, s);

  // Main keep outer hull
  pxRect(ctx, 9, 24, 34, 34, p.outline, s);
  pxRect(ctx, 10, 25, 32, 32, p.stoneMid, s);
  // Left sunlit stone edge & right shaded edge
  pxRect(ctx, 10, 25, 6, 32, p.stoneHi, s);
  pxRect(ctx, 35, 25, 7, 32, p.stoneDark, s);
  pxRect(ctx, 39, 25, 3, 32, p.stoneDeep, s);

  // Handcrafted pixel masonry stone bricks (dithered texture!)
  const brickCoords = [
    [12, 29, 6], [22, 29, 7], [32, 29, 5],
    [16, 34, 7], [28, 34, 6], [11, 39, 5],
    [33, 39, 6], [12, 46, 6], [34, 47, 5],
    [11, 51, 5], [35, 52, 5],
  ];
  for (const [bx, by, bw] of brickCoords) {
    pxRect(ctx, bx, by, bw, 1, p.stoneDark, s);
    pxRect(ctx, bx, by + 1, bw, 1, p.stoneHi, s);
  }

  // Ivy & moss climbing lower left castle stone
  pxRect(ctx, 10, 48, 4, 6, p.moss, s);
  pxRect(ctx, 11, 45, 3, 4, p.moss, s);
  pxRect(ctx, 9, 52, 3, 4, '#297a3e', s);
  pxRect(ctx, 13, 53, 3, 3, p.moss, s);

  // Ornate Battlement Parapet & Merlons across top of Keep
  pxRect(ctx, 7, 21, 38, 5, p.outline, s);
  pxRect(ctx, 8, 22, 36, 3, p.stoneHi, s);
  pxRect(ctx, 8, 24, 36, 1, p.stoneDark, s);
  // Gold royal band beneath parapet
  pxRect(ctx, 9, 26, 34, 2, p.trimGold, s);
  pxRect(ctx, 9, 27, 34, 1, p.trimShadow, s);

  // Merlon teeth along parapet
  for (const mx of [8, 16, 24, 32, 39]) {
    pxRect(ctx, mx, 17, 6, 5, p.outline, s);
    pxRect(ctx, mx + 1, 18, 4, 4, p.stoneHi, s);
    pxRect(ctx, mx + 4, 18, 1, 4, p.stoneDark, s);
  }

  // --- Sculpted Armored Cat Head Crest on Roof! ---
  // Rounded steel-and-marble cat dome
  pxRect(ctx, 14, 10, 22, 12, p.outline, s);
  pxRect(ctx, 15, 11, 20, 10, p.stoneHi, s);
  pxRect(ctx, 30, 11, 5, 10, p.stoneMid, s);
  // Left & Right Cat Ears with pink inner ear & gold trim
  // Left ear
  pxRect(ctx, 13, 4, 8, 8, p.outline, s);
  pxRect(ctx, 14, 5, 6, 7, p.stoneHi, s);
  pxRect(ctx, 15, 6, 4, 5, '#ff96a8', s);
  pxRect(ctx, 15, 6, 2, 2, '#ffc4cf', s);
  // Right ear
  pxRect(ctx, 29, 4, 8, 8, p.outline, s);
  pxRect(ctx, 30, 5, 6, 7, p.stoneMid, s);
  pxRect(ctx, 31, 6, 4, 5, '#ff96a8', s);
  pxRect(ctx, 31, 6, 2, 2, '#ffc4cf', s);

  // Cute royal Cat Crown between ears!
  pxRect(ctx, 21, 5, 8, 5, p.outline, s);
  pxRect(ctx, 22, 6, 6, 4, p.trimGold, s);
  pxRect(ctx, 22, 5, 1, 1, p.trimGold, s);
  pxRect(ctx, 24, 4, 2, 2, p.trimGold, s);
  pxRect(ctx, 27, 5, 1, 1, p.trimGold, s);
  pxRect(ctx, 24, 7, 2, 2, '#e83845', s); // ruby gem

  // Cat Citadel Expressive Eyes, Nose & Whiskers
  pxRect(ctx, 18, 14, 4, 4, p.outline, s);
  pxRect(ctx, 19, 15, 2, 2, p.trimGold, s);
  pxRect(ctx, 19, 15, 1, 1, '#ffffff', s);
  pxRect(ctx, 28, 14, 4, 4, p.outline, s);
  pxRect(ctx, 29, 15, 2, 2, p.trimGold, s);
  pxRect(ctx, 29, 15, 1, 1, '#ffffff', s);
  // Cute nose & mouth
  pxRect(ctx, 24, 17, 2, 2, '#ff8e24', s);
  pxRect(ctx, 22, 19, 6, 1, p.outline, s);
  // Whiskers
  pxRect(ctx, 12, 16, 3, 1, p.outline, s);
  pxRect(ctx, 12, 18, 3, 1, p.outline, s);
  pxRect(ctx, 35, 16, 3, 1, p.outline, s);
  pxRect(ctx, 35, 18, 3, 1, p.outline, s);

  // --- Royal Arched Portcullis Castle Gate ---
  pxRect(ctx, 17, 37, 18, 22, p.outline, s);
  pxRect(ctx, 18, 38, 16, 21, p.stoneDark, s);
  // Arch surround stones
  pxRect(ctx, 18, 38, 16, 3, p.trimGold, s);
  pxRect(ctx, 19, 41, 14, 18, '#171121', s);
  // Iron portcullis lattice inside top of archway
  for (let gx = 21; gx <= 30; gx += 3) {
    pxRect(ctx, gx, 41, 1, 8, '#6a7285', s);
  }
  pxRect(ctx, 19, 44, 14, 1, '#6a7285', s);
  pxRect(ctx, 19, 48, 14, 1, '#9aa3b8', s);

  // Red Royal Tapestry Banners flanking the gate
  pxRect(ctx, 12, 31, 4, 11, p.outline, s);
  pxRect(ctx, 13, 32, 2, 9, '#d93240', s);
  pxRect(ctx, 13, 35, 2, 2, p.trimGold, s);

  pxRect(ctx, 36, 31, 4, 11, p.outline, s);
  pxRect(ctx, 37, 32, 2, 9, '#d93240', s);
  pxRect(ctx, 37, 35, 2, 2, p.trimGold, s);

  // Glowing side shield window
  pxRect(ctx, 41, 42, 6, 7, p.outline, s);
  pxRect(ctx, 42, 43, 4, 5, p.windowGlow, s);

  baseCanvasCache.set('cat_castle_static', canvas);
  return canvas;
}

function buildEnemyFortressStatic(biome: BiomeId): HTMLCanvasElement {
  const key = `enemy_fort_${biome}`;
  const cached = baseCanvasCache.get(key);
  if (cached) return cached;

  const s = 3;
  const canvas = document.createElement('canvas');
  canvas.width = 56 * s;
  canvas.height = 64 * s;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const p = ENEMY_PALETTES[biome];

  // --- Tall Jagged Gothic Rear Spire (left side) ---
  for (let i = 0; i < 15; i++) {
    const rw = 2 + Math.floor(i * 1.15);
    const rx = 12 - Math.floor(rw / 2);
    pxRect(ctx, rx - 1, 2 + i, rw + 2, 1, p.outline, s);
    pxRect(ctx, rx, 2 + i, rw, 1, p.roofMid, s);
    pxRect(ctx, rx, 2 + i, Math.max(1, Math.floor(rw * 0.4)), 1, p.roofHi, s);
    pxRect(ctx, rx + rw - Math.max(1, Math.floor(rw * 0.3)), 2 + i, Math.max(1, Math.floor(rw * 0.3)), 1, p.roofDark, s);
  }
  pxRect(ctx, 11, 0, 2, 3, p.trimGold, s);

  // Rear tower shaft
  pxRect(ctx, 5, 17, 15, 44, p.outline, s);
  pxRect(ctx, 6, 18, 13, 42, p.stoneMid, s);
  pxRect(ctx, 6, 18, 4, 42, p.stoneDark, s);
  pxRect(ctx, 15, 18, 4, 42, p.stoneHi, s);
  // Glowing vertical rune slit
  pxRect(ctx, 10, 23, 4, 10, p.outline, s);
  pxRect(ctx, 11, 24, 2, 8, p.windowGlow, s);

  // --- Main Spiked Dark Fortress Keep ---
  // Wide heavy foundation
  pxRect(ctx, 4, 54, 46, 8, p.outline, s);
  pxRect(ctx, 5, 55, 44, 6, p.stoneDeep, s);
  pxRect(ctx, 5, 55, 44, 2, p.stoneDark, s);

  // Main fortress walls
  pxRect(ctx, 13, 21, 35, 37, p.outline, s);
  pxRect(ctx, 14, 22, 33, 35, p.stoneMid, s);
  pxRect(ctx, 14, 22, 6, 35, p.stoneDeep, s);
  pxRect(ctx, 18, 22, 4, 35, p.stoneDark, s);
  pxRect(ctx, 41, 22, 6, 35, p.stoneHi, s);

  // Detailed masonry cracks & stone slabs
  const bricks = [
    [18, 27, 7], [30, 27, 8], [22, 33, 6],
    [35, 33, 7], [16, 40, 6], [41, 41, 5],
    [17, 48, 5], [40, 49, 6],
  ];
  for (const [bx, by, bw] of bricks) {
    pxRect(ctx, bx, by, bw, 1, p.stoneDeep, s);
    pxRect(ctx, bx, by + 1, bw, 1, p.stoneHi, s);
  }

  // Jagged iron spike battlement crown
  pxRect(ctx, 11, 18, 39, 5, p.outline, s);
  pxRect(ctx, 12, 19, 37, 3, p.roofMid, s);
  pxRect(ctx, 12, 19, 37, 1, p.roofHi, s);
  // Horned spikes along roof
  for (const sx of [12, 20, 28, 36, 44]) {
    pxRect(ctx, sx, 13, 5, 6, p.outline, s);
    pxRect(ctx, sx + 1, 14, 3, 5, p.stoneHi, s);
    pxRect(ctx, sx + 2, 11, 1, 3, p.outline, s);
    pxRect(ctx, sx + 2, 12, 1, 2, p.trimGold, s);
  }

  // Central Menacing Skull / Beast Relief Emblem
  pxRect(ctx, 23, 24, 15, 13, p.outline, s);
  pxRect(ctx, 24, 25, 13, 10, '#ebe5dc', s);
  pxRect(ctx, 24, 25, 3, 10, '#c2b9ad', s);
  pxRect(ctx, 26, 34, 9, 3, '#ebe5dc', s);
  // Angry furrowed brow & glowing eyes
  pxRect(ctx, 26, 28, 4, 3, p.outline, s);
  pxRect(ctx, 31, 28, 4, 3, p.outline, s);
  pxRect(ctx, 27, 29, 2, 2, p.windowGlow, s);
  pxRect(ctx, 32, 29, 2, 2, p.windowGlow, s);
  // Teeth
  pxRect(ctx, 27, 35, 1, 2, p.outline, s);
  pxRect(ctx, 30, 35, 1, 2, p.outline, s);
  pxRect(ctx, 33, 35, 1, 2, p.outline, s);

  // Toothy Monster Jaw Spawn Gate!
  pxRect(ctx, 22, 39, 19, 20, p.outline, s);
  pxRect(ctx, 23, 40, 17, 19, p.trimShadow, s);
  pxRect(ctx, 25, 42, 13, 17, '#110a17', s);
  // Iron fangs hanging from top of gate
  for (const fx of [26, 30, 34]) {
    pxRect(ctx, fx, 42, 2, 3, '#d9dde8', s);
    pxRect(ctx, fx, 45, 1, 1, '#9ba3b5', s);
  }

  // Moss / scorch patches on base
  pxRect(ctx, 43, 50, 4, 5, p.moss, s);
  pxRect(ctx, 14, 51, 4, 4, p.moss, s);

  baseCanvasCache.set(key, canvas);
  return canvas;
}

// ==================== ANIMATED RUNTIME BASE RENDERERS ====================

export function drawDetailedCatBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  hpRatio: number,
  cannonCharge: number,
  hitFlash: number,
  time: number,
  cannonRecoil = 0
) {
  const castle = buildCatCastleStatic();
  const s = 3;
  const fit = Math.min(1, Math.max(0.7, (groundY - 24) / 192));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Hit rattle shake!
  const shakeX = hitFlash > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
  ctx.translate(Math.round(x + shakeX), Math.round(groundY));
  ctx.scale(fit, fit);

  const drawX = Math.round(-castle.width * 0.5);
  const drawY = Math.round(-castle.height + 8);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(drawX + 12, -2, castle.width - 20, 10);

  // Animated fluttering royal silk banner on turret spire!
  const flagBaseX = drawX + 43 * s;
  const flagBaseY = drawY + 2 * s;
  for (let seg = 0; seg < 11; seg++) {
    const wy = Math.round(Math.sin(time * 8.5 - seg * 0.55) * 3.5);
    const fh = seg < 8 ? 10 : 10 - (seg - 7) * 2;
    ctx.fillStyle = '#0d0914';
    ctx.fillRect(flagBaseX + seg * 3, flagBaseY + wy - 2, 4, fh + 4);
    ctx.fillStyle = seg % 4 === 0 ? '#ffd94a' : '#ff5e3a';
    ctx.fillRect(flagBaseX + seg * 3, flagBaseY + wy, 3, fh);
  }

  // Draw static handcrafted 16-bit castle
  ctx.drawImage(castle, drawX, drawY);

  // White flash overlay on hit
  if (hitFlash > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(drawX + 24, drawY + 32, castle.width - 42, castle.height - 40);
  }

  // Animated glowing Meriam Meong Rooftop Arcane Cannon (with recoil & charge aura!)
  const ready = cannonCharge >= 1;
  const recoilPx = Math.round(cannonRecoil * 14);
  const canX = drawX + 6 * s + recoilPx;
  const canY = drawY + 13 * s;

  // Cannon wooden carriage & iron barrel
  ctx.fillStyle = '#0d0914';
  ctx.fillRect(canX - 24, canY - 3, 42, 22);
  ctx.fillStyle = ready ? '#4df2ff' : '#5f687a';
  ctx.fillRect(canX - 21, canY, 36, 16);
  ctx.fillStyle = ready ? '#ffffff' : '#aeb7c9';
  ctx.fillRect(canX - 18, canY + 2, 30, 4);
  // Gold barrel bands
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(canX - 14, canY, 5, 16);
  ctx.fillRect(canX + 2, canY, 5, 16);

  // Charging crystal energy orbs swirling around cannon muzzle!
  if (cannonCharge > 0.3) {
    const orbCount = ready ? 4 : 2;
    for (let i = 0; i < orbCount; i++) {
      const ang = time * (ready ? 7 : 3) + (i * Math.PI * 2) / orbCount;
      const rad = ready ? 11 + Math.sin(time * 12) * 3 : 8;
      const ox = Math.round(canX - 22 + Math.cos(ang) * rad);
      const oy = Math.round(canY + 8 + Math.sin(ang) * rad * 0.7);
      ctx.fillStyle = ready ? (i % 2 === 0 ? '#ffffff' : '#4df2ff') : 'rgba(77,242,255,0.6)';
      ctx.fillRect(ox - 2, oy - 2, 5, 5);
    }
  }
  if (ready) {
    const glowR = 14 + Math.sin(time * 12) * 4;
    ctx.fillStyle = 'rgba(77, 242, 255, 0.35)';
    ctx.fillRect(canX - 24 - glowR * 0.5, canY + 8 - glowR * 0.5, glowR, glowR);
  }

  // Dual Flickering Castle Torches with warm glowing pixel light halos!
  for (const [tx, ty] of [
    [drawX + 14 * s, drawY + 44 * s],
    [drawX + 37 * s, drawY + 44 * s],
  ]) {
    const fl = Math.sin(time * 18 + tx) > 0 ? 2 : 0;
    // Warm halo glow
    ctx.fillStyle = 'rgba(255, 166, 54, 0.24)';
    ctx.fillRect(tx - 8, ty - 12, 22, 22);
    // Torch bracket
    ctx.fillStyle = '#4f2c16';
    ctx.fillRect(tx, ty + 2, 5, 11);
    // Animated multi-tone flame
    ctx.fillStyle = '#ff5722';
    ctx.fillRect(tx - 2, ty - 7 - fl, 9, 10 + fl);
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(tx, ty - 5 - fl, 5, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tx + 1, ty - 2, 3, 3);
  }

  // Damage cracks & rising smoke when HP < 55%
  if (hpRatio < 0.55) {
    ctx.fillStyle = '#0d0914';
    ctx.fillRect(drawX + 20 * s, drawY + 30 * s, 3, 20);
    ctx.fillRect(drawX + 21 * s, drawY + 35 * s, 12, 3);
    for (let i = 0; i < 3; i++) {
      const sp = ((time * 24 + i * 18) % 38);
      ctx.fillStyle = `rgba(40, 35, 45, ${0.65 - sp / 60})`;
      ctx.fillRect(drawX + 22 * s + Math.sin(time * 3 + i) * 6, drawY + 26 * s - sp, 10, 8);
    }
  }

  ctx.restore();
}

export function drawDetailedEnemyBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  biome: BiomeId,
  hpRatio: number,
  hitFlash: number,
  time: number
) {
  const fort = buildEnemyFortressStatic(biome);
  const s = 3;
  const p = ENEMY_PALETTES[biome];
  const fit = Math.min(1, Math.max(0.7, (groundY - 24) / 192));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const shakeX = hitFlash > 0 ? Math.round((Math.random() - 0.5) * 7) : 0;
  ctx.translate(Math.round(x + shakeX), Math.round(groundY));
  ctx.scale(fit, fit);

  const drawX = Math.round(-fort.width * 0.5);
  const drawY = Math.round(-fort.height + 8);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(drawX + 10, -2, fort.width - 18, 10);

  // Tattered Crimson Enemy War-Banner waving on left spire!
  const flagX = drawX + 11 * s;
  const flagY = drawY + 2 * s;
  for (let seg = 0; seg < 11; seg++) {
    const wy = Math.round(Math.sin(time * 7.5 - seg * 0.6) * 3.5);
    const fh = seg < 7 ? 10 : 10 - (seg - 6) * 2;
    ctx.fillStyle = '#0d0914';
    ctx.fillRect(flagX - seg * 3 - 3, flagY + wy - 2, 4, fh + 4);
    ctx.fillStyle = seg % 3 === 0 ? p.accent : '#9e1928';
    ctx.fillRect(flagX - seg * 3 - 3, flagY + wy, 3, fh);
  }

  ctx.drawImage(fort, drawX, drawY);

  if (hitFlash > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.fillRect(drawX + 20, drawY + 34, fort.width - 36, fort.height - 42);
  }

  // Pulsing demonic skull eyes & rune glow
  const eyePulse = 0.45 + Math.sin(time * 6) * 0.45;
  ctx.fillStyle = p.windowGlow;
  ctx.globalAlpha = eyePulse;
  ctx.fillRect(drawX + 26 * s, drawY + 28 * s, 4 * s, 3 * s);
  ctx.fillRect(drawX + 31 * s, drawY + 28 * s, 4 * s, 3 * s);
  ctx.fillRect(drawX + 10 * s, drawY + 23 * s, 4 * s, 10 * s);
  ctx.globalAlpha = 1;

  // Twin burning enemy braziers flanking jaw gate
  for (const [bx, by] of [
    [drawX + 17 * s, drawY + 46 * s],
    [drawX + 42 * s, drawY + 46 * s],
  ]) {
    const fl = Math.sin(time * 16 + bx) > 0 ? 2 : 0;
    ctx.fillStyle = 'rgba(255, 71, 87, 0.25)';
    ctx.fillRect(bx - 8, by - 12, 22, 22);
    ctx.fillStyle = '#241a29';
    ctx.fillRect(bx - 1, by + 2, 8, 8);
    ctx.fillStyle = p.accent;
    ctx.fillRect(bx - 2, by - 7 - fl, 10, 10 + fl);
    ctx.fillStyle = '#fff082';
    ctx.fillRect(bx + 1, by - 4 - fl, 4, 6);
  }

  // Heavy cracks & dark battle smoke when HP < 55%
  if (hpRatio < 0.55) {
    ctx.fillStyle = '#0a050c';
    ctx.fillRect(drawX + 36 * s, drawY + 28 * s, 3, 22);
    ctx.fillRect(drawX + 32 * s, drawY + 34 * s, 14, 3);
    for (let i = 0; i < 4; i++) {
      const sp = ((time * 28 + i * 16) % 44);
      ctx.fillStyle = `rgba(30, 20, 32, ${0.72 - sp / 62})`;
      ctx.fillRect(drawX + 28 * s + Math.sin(time * 3.2 + i) * 8, drawY + 24 * s - sp, 12, 9);
    }
  }

  ctx.restore();
}
