import type { BiomeId } from '../types';

export type AnimPose = 'walk0' | 'walk1' | 'attack' | 'kb';

// All high-craft Cozy Storybook Pixel Art PNGs generated in public/sprites/
// User's own uploaded art: cat_oyen_knight.png & cat_dukun_mage.png!
interface SpriteAssetMeta {
  src: string;
  naturalFacesRight?: boolean; // Cats march LEFT; set true if PNG faces right so battle flips it
  auraColor?: string;
  scaleBoost?: number;
}

const CUSTOM_SPRITES: Record<string, SpriteAssetMeta> = {
  cat_oyen: { src: './sprites/cat_oyen_knight.png', naturalFacesRight: true, scaleBoost: 1.2 },
  cat_oyen_evo: {
    src: './sprites/cat_oyen_knight.png',
    naturalFacesRight: true,
    auraColor: '#ff9e38',
    scaleBoost: 1.32,
  },
  cat_dukun: { src: './sprites/cat_dukun_mage.png', naturalFacesRight: false, scaleBoost: 1.24 },
  cat_dukun_evo: {
    src: './sprites/cat_dukun_mage.png',
    naturalFacesRight: false,
    auraColor: '#c084ff',
    scaleBoost: 1.35,
  },
  cat_kampung_evo: { src: './sprites/cat_kampung_evo.png', auraColor: '#ff6b7a', scaleBoost: 1.08 },
  cat_gendut_evo: { src: './sprites/cat_gendut_evo.png', auraColor: '#66d9ff', scaleBoost: 1.12 },
  cat_jangkung_evo: { src: './sprites/cat_jangkung_evo.png', auraColor: '#66f2ff', scaleBoost: 1.12 },
  cat_ojek_evo: { src: './sprites/cat_ojek_evo.png', auraColor: '#6cf092', scaleBoost: 1.1 },
  cat_garong_evo: { src: './sprites/cat_garong_evo.png', auraColor: '#ffd94a', scaleBoost: 1.12 },
  cat_nelayan_evo: { src: './sprites/cat_nelayan_evo.png', auraColor: '#5ba8ff', scaleBoost: 1.12 },
  cat_ninja_evo: { src: './sprites/cat_ninja_evo.png', auraColor: '#ff7d47', scaleBoost: 1.12 },
  cat_bakso_evo: { src: './sprites/cat_bakso_evo.png', auraColor: '#66f2ff', scaleBoost: 1.14 },
  cat_titan_evo: { src: './sprites/cat_titan_evo.png', auraColor: '#ffd94a', scaleBoost: 1.16 },
  cat_meongzilla: { src: './sprites/cat_meongzilla.png', auraColor: '#66f2ff', scaleBoost: 1.15 },
  cat_meongzilla_evo: { src: './sprites/cat_meongzilla_evo.png', auraColor: '#ffd94a', scaleBoost: 1.22 },
  boss_mandor: { src: './sprites/boss_mandor.png', auraColor: '#ffd94a', scaleBoost: 1.18 },
  boss_jago: { src: './sprites/boss_jago.png', auraColor: '#ff5e47', scaleBoost: 1.2 },
  boss_doge_titan: { src: './sprites/boss_doge_titan.png', auraColor: '#b36bff', scaleBoost: 1.24 },
};

const BIOME_BG_FILES: Record<BiomeId, string> = {
  gang: './bg/bg_cozy_meadow.png',
  sawah: './bg/bg_cozy_meadow.png',
  lapangan: './bg/bg_cozy_meadow.png',
  warung: './bg/bg_cozy_sunset.png',
  pasar: './bg/bg_cozy_sunset.png',
  pelabuhan: './bg/bg_cozy_coast.png',
  jembatan: './bg/bg_cozy_coast.png',
  hutan: './bg/bg_cozy_mystic.png',
  merapi: './bg/bg_cozy_mystic.png',
  istana: './bg/bg_cozy_mystic.png',
};

const imageCache = new Map<string, HTMLImageElement>();

export function getCachedImage(src: string): HTMLImageElement | null {
  let img = imageCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    imageCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Preload backgrounds & hero sprites
Object.values(BIOME_BG_FILES).forEach((s) => getCachedImage(s));
getCachedImage('./sprites/cat_oyen_knight.png');
getCachedImage('./sprites/cat_dukun_mage.png');
getCachedImage('./sprites/base_cat_cozy.png');
getCachedImage('./sprites/base_enemy_cozy.png');

function getSpriteMeta(spriteKey: string): SpriteAssetMeta {
  const custom = CUSTOM_SPRITES[spriteKey];
  if (custom) return custom;
  return { src: `./sprites/${spriteKey}.png`, scaleBoost: 1.1 };
}

export function getSpriteDataUrl(spriteKey: string, _pose: AnimPose = 'walk0'): string {
  return getSpriteMeta(spriteKey).src;
}

export function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  spriteKey: string,
  pose: AnimPose,
  centerX: number,
  groundY: number,
  targetWidth: number,
  targetHeight: number,
  opts?: {
    flashWhite?: boolean;
    slowed?: boolean;
    frozen?: boolean;
    flipX?: boolean;
    tilt?: number;
    scaleX?: number;
    scaleY?: number;
    animTime?: number;
  }
) {
  const meta = getSpriteMeta(spriteKey);
  const img = getCachedImage(meta.src);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(centerX), Math.round(groundY));

  const sx = opts?.scaleX ?? 1;
  const sy = opts?.scaleY ?? 1;

  if (!img) {
    // Minimal cozy placeholder while PNG loads on very first frame
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(-14, -28, 28, 28);
    ctx.restore();
    return;
  }

  const boost = meta.scaleBoost ?? 1.1;
  const aspect = img.naturalWidth / img.naturalHeight;
  const dh = Math.round(Math.max(targetHeight, targetWidth) * 1.28 * boost);
  const dw = Math.round(dh * aspect);

  // Cozy soft lavender-plum ground shadow (matching the Mage Cat's exact shadow color!)
  ctx.fillStyle = 'rgba(72, 48, 108, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.round(dw * 0.38), 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (opts?.tilt) {
    ctx.rotate(opts.tilt);
  }

  const isCat = spriteKey.startsWith('cat_');
  const shouldFlip = isCat && meta.naturalFacesRight ? !opts?.flipX : !!opts?.flipX;
  ctx.scale((shouldFlip ? -1 : 1) * sx, sy);

  // Soft magical pulsing glow aura behind evolved / boss / uber sprites
  if (meta.auraColor) {
    const pulse = 0.25 + Math.sin((opts?.animTime ?? 0) * 8) * 0.14;
    ctx.fillStyle = meta.auraColor;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.ellipse(0, Math.round(-dh * 0.48), Math.round(dw * 0.56), Math.round(dh * 0.52), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const bobY = pose === 'walk1' ? -2 : 0;
  ctx.drawImage(img, Math.round(-dw / 2), Math.round(-dh + 4 + bobY), dw, dh);

  // Status overlays
  if (opts?.frozen) {
    ctx.fillStyle = 'rgba(118, 244, 255, 0.42)';
    ctx.fillRect(Math.round(-dw * 0.44), Math.round(-dh * 0.9), Math.round(dw * 0.88), Math.round(dh * 0.86));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(-dw * 0.44), Math.round(-dh * 0.9), Math.round(dw * 0.88), Math.round(dh * 0.86));
  } else if (opts?.slowed) {
    ctx.fillStyle = 'rgba(168, 100, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, Math.round(-dh * 0.46), Math.round(dw * 0.46), Math.round(dh * 0.44), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (opts?.flashWhite) {
    ctx.fillStyle = 'rgba(255, 252, 240, 0.58)';
    ctx.beginPath();
    ctx.ellipse(0, Math.round(-dh * 0.48), Math.round(dw * 0.44), Math.round(dh * 0.44), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawCatSoul(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  isEnemy: boolean
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const rx = Math.round(x);
  const ry = Math.round(y);

  // Soft golden halo
  ctx.fillStyle = isEnemy ? '#ff96b8' : '#ffd94a';
  ctx.fillRect(rx - 7, ry - 20, 14, 3);

  // Cozy cat ghost body with soft lavender outline
  ctx.fillStyle = '#4c2c7a';
  ctx.fillRect(rx - 9, ry - 15, 18, 16);
  ctx.fillStyle = isEnemy ? '#ecd4ff' : '#fffaf0';
  ctx.fillRect(rx - 8, ry - 14, 16, 14);
  ctx.fillRect(rx - 6, ry, 12, 4);
  ctx.fillRect(rx - 3, ry + 4, 6, 3);
  ctx.fillRect(rx - 8, ry - 17, 4, 3);
  ctx.fillRect(rx + 4, ry - 17, 4, 3);

  // Cute peaceful eyes & rosy cheeks
  ctx.fillStyle = '#361c59';
  ctx.fillRect(rx - 5, ry - 9, 3, 2);
  ctx.fillRect(rx + 2, ry - 9, 3, 2);
  ctx.fillStyle = '#ff9684';
  ctx.fillRect(rx - 7, ry - 6, 3, 2);
  ctx.fillRect(rx + 4, ry - 6, 3, 2);
  ctx.restore();
}

// Cozy Panoramic Pixel Art Background with Smooth Parallax & Live Floating Magic/Nature Particles!
export function drawBiomeBackground(
  ctx: CanvasRenderingContext2D,
  biome: BiomeId,
  viewWidth: number,
  viewHeight: number,
  groundY: number,
  cameraX: number,
  laneWidth: number,
  time: number
) {
  const bgImg = getCachedImage(BIOME_BG_FILES[biome]);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (bgImg) {
    // Align the painted ground line (at y=142 out of 180 = 0.789) smoothly with our dynamic groundY!
    const bgGroundRatio = 142 / 180;
    const scale = Math.max(viewHeight / bgImg.naturalHeight, (groundY / bgGroundRatio) / bgImg.naturalHeight);
    const tileW = Math.round(bgImg.naturalWidth * scale);
    const tileH = Math.round(bgImg.naturalHeight * scale);
    const drawY = Math.round(groundY - bgGroundRatio * tileH);

    // Gentle parallax tiling
    const scroll = Math.floor(cameraX * 0.42);
    const startX = -(((scroll % tileW) + tileW) % tileW);
    for (let x = startX; x < viewWidth + tileW; x += tileW) {
      ctx.drawImage(bgImg, x, drawY, tileW, tileH);
    }

    // Subtle biome tint for Merapi volcano glow or Pasar dusk warmth
    if (biome === 'merapi') {
      ctx.fillStyle = 'rgba(220, 62, 32, 0.24)';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    } else if (biome === 'lapangan') {
      ctx.fillStyle = 'rgba(255, 162, 72, 0.16)';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    } else if (biome === 'istana') {
      ctx.fillStyle = 'rgba(138, 42, 168, 0.16)';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }
  } else {
    ctx.fillStyle = '#361c59';
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }

  // Animated foreground scrolling cozy flower tufts & stepping stones synced 1:1 with cameraX
  const step = 64;
  const gOff = Math.floor(cameraX) % step;
  const isNight = biome === 'hutan' || biome === 'merapi' || biome === 'istana';
  for (let x = -step; x < viewWidth + step; x += step) {
    const gx = x - gOff;
    const sway = Math.round(Math.sin(time * 3.2 + x * 0.04) * 2);
    ctx.fillStyle = isNight ? '#7a5cc4' : '#58b86a';
    ctx.fillRect(gx + 16 + sway, groundY - 8, 3, 6);
    ctx.fillRect(gx + 21 + sway, groundY - 6, 3, 4);
    // Little twinkling blossom
    ctx.fillStyle = isNight ? '#8ef8ff' : '#ffd94a';
    ctx.fillRect(gx + 17 + sway, groundY - 10, 4, 4);
  }

  // Live floating magical sparkles / fireflies / drifting cozy petals!
  for (let i = 0; i < 18; i++) {
    if (isNight) {
      const fx =
        (((i * 97 + Math.sin(time * 1.1 + i) * 32 - cameraX * 0.28) % viewWidth) + viewWidth) %
        viewWidth;
      const fy =
        groundY - 18 - ((i * 43) % Math.max(40, Math.floor(groundY * 0.65))) + Math.sin(time * 2.8 + i) * 10;
      const pulse = 0.4 + Math.sin(time * 5.2 + i * 1.9) * 0.45;
      ctx.fillStyle =
        biome === 'merapi'
          ? `rgba(255, 148, 64, ${pulse})`
          : i % 2 === 0
            ? `rgba(255, 232, 118, ${pulse})`
            : `rgba(148, 248, 255, ${pulse})`;
      ctx.fillRect(Math.floor(fx), Math.floor(fy), 4, 4);
      ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
      ctx.fillRect(Math.floor(fx) + 1, Math.floor(fy) + 1, 2, 2);
    } else {
      // Drifting sakura/flower petals & warm golden sun motes
      const lx =
        (((i * 109 - time * (18 + (i % 3) * 6) - cameraX * 0.25) % viewWidth) + viewWidth) % viewWidth;
      const ly = (time * (14 + (i % 4) * 5) + i * 47) % Math.max(80, groundY - 8);
      ctx.fillStyle = i % 3 === 0 ? '#ffd94a' : i % 3 === 1 ? '#ffb3c1' : '#ffffff';
      ctx.globalAlpha = 0.78;
      ctx.fillRect(Math.floor(lx + Math.sin(time * 3 + i) * 10), Math.floor(ly), 4, 3);
      ctx.globalAlpha = 1;
    }
  }

  // Cute distant lane guide posts
  for (let wx = 260; wx < laneWidth - 200; wx += 260) {
    const sx = Math.floor(wx - cameraX);
    if (sx > -20 && sx < viewWidth + 20) {
      ctx.fillStyle = '#5c3b6e';
      ctx.fillRect(sx, groundY - 18, 4, 12);
      ctx.fillStyle = Math.sin(time * 8 + wx) > 0 ? '#ffe580' : '#ff9f43';
      ctx.fillRect(sx - 2, groundY - 23, 8, 6);
    }
  }

  ctx.restore();
}
