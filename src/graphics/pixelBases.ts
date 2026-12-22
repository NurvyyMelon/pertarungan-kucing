import type { BiomeId } from '../types';
import { getCachedImage } from './pixelSprites';

// Renders our Cozy Storybook Pixel Art Castles (base_cat_cozy.png & base_enemy_cozy.png)
// enhanced with real-time animated flags, glowing arcane Meriam Meong cannon, flickering
// fairy lanterns, hit rattle, and cozy damage smoke!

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
  const img = getCachedImage('./sprites/base_cat_cozy.png');
  const fit = Math.min(1, Math.max(0.72, (groundY - 22) / 188));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const shakeX = hitFlash > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
  ctx.translate(Math.round(x + shakeX), Math.round(groundY));
  ctx.scale(fit, fit);

  const dw = 152;
  const dh = 172;
  const drawX = Math.round(-dw * 0.5);
  const drawY = Math.round(-dh + 8);

  // Soft cozy lavender ground shadow
  ctx.fillStyle = 'rgba(64, 38, 102, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 1, Math.round(dw * 0.48), 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated fluttering violet-gold fairy pennant on right turret spire!
  const flagX = drawX + 114;
  const flagY = drawY + 9;
  for (let seg = 0; seg < 11; seg++) {
    const wy = Math.round(Math.sin(time * 8 - seg * 0.55) * 3.5);
    const fh = seg < 8 ? 10 : 10 - (seg - 7) * 2;
    ctx.fillStyle = '#402268';
    ctx.fillRect(flagX + seg * 3, flagY + wy - 2, 4, fh + 4);
    ctx.fillStyle = seg % 3 === 0 ? '#ffd94a' : '#9c5ee8';
    ctx.fillRect(flagX + seg * 3, flagY + wy, 3, fh);
  }

  if (img) {
    ctx.drawImage(img, drawX, drawY, dw, dh);
  }

  if (hitFlash > 0) {
    ctx.fillStyle = 'rgba(255, 250, 235, 0.52)';
    ctx.fillRect(drawX + 16, drawY + 26, dw - 32, dh - 34);
  }

  // Animated Cozy Arcane Meriam Meong Turret (golden-violet magic cannon with recoil!)
  const ready = cannonCharge >= 1;
  const recoilPx = Math.round(cannonRecoil * 14);
  const canX = drawX + 10 + recoilPx;
  const canY = drawY + 34;

  ctx.fillStyle = '#3b1e63';
  ctx.fillRect(canX - 24, canY - 3, 40, 22);
  ctx.fillStyle = ready ? '#5cf2ff' : '#855ad1';
  ctx.fillRect(canX - 21, canY, 34, 16);
  ctx.fillStyle = ready ? '#ffffff' : '#c9a6ff';
  ctx.fillRect(canX - 18, canY + 2, 28, 4);
  // Warm gold bands
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(canX - 14, canY, 5, 16);
  ctx.fillRect(canX + 1, canY, 5, 16);

  // Swirling magic orbs charging around muzzle
  if (cannonCharge > 0.25) {
    const count = ready ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const ang = time * (ready ? 7.5 : 3.2) + (i * Math.PI * 2) / count;
      const rad = ready ? 12 + Math.sin(time * 11) * 3 : 8;
      const ox = Math.round(canX - 22 + Math.cos(ang) * rad);
      const oy = Math.round(canY + 8 + Math.sin(ang) * rad * 0.7);
      ctx.fillStyle = ready ? (i % 2 === 0 ? '#ffd94a' : '#6ef5ff') : 'rgba(130, 240, 255, 0.65)';
      ctx.fillRect(ox - 2, oy - 2, 5, 5);
    }
  }

  // Warm glowing fairy lantern flickers flanking the cozy wooden arch!
  for (const [lx, ly] of [
    [drawX + 34, drawY + 114],
    [drawX + 96, drawY + 114],
  ]) {
    const fl = Math.sin(time * 12 + lx) * 1.5;
    ctx.fillStyle = 'rgba(255, 224, 108, 0.28)';
    ctx.beginPath();
    ctx.arc(lx, ly, 11 + fl, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(lx - 3, ly - 4, 6, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx - 1, ly - 2, 2, 4);
  }

  // Cozy smoke puffs if HP < 55%
  if (hpRatio < 0.55) {
    for (let i = 0; i < 3; i++) {
      const sp = (time * 24 + i * 18) % 40;
      ctx.fillStyle = `rgba(92, 64, 124, ${0.65 - sp / 64})`;
      ctx.beginPath();
      ctx.arc(drawX + 64 + Math.sin(time * 3 + i) * 8, drawY + 56 - sp, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawDetailedEnemyBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  _biome: BiomeId,
  hpRatio: number,
  hitFlash: number,
  time: number
) {
  const img = getCachedImage('./sprites/base_enemy_cozy.png');
  const fit = Math.min(1, Math.max(0.72, (groundY - 22) / 188));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const shakeX = hitFlash > 0 ? Math.round((Math.random() - 0.5) * 7) : 0;
  ctx.translate(Math.round(x + shakeX), Math.round(groundY));
  ctx.scale(fit, fit);

  const dw = 152;
  const dh = 172;
  const drawX = Math.round(-dw * 0.5);
  const drawY = Math.round(-dh + 8);

  // Soft plum shadow
  ctx.fillStyle = 'rgba(54, 24, 78, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 1, Math.round(dw * 0.48), 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering crimson-gold pennant on left spire
  const flagX = drawX + 36;
  const flagY = drawY + 9;
  for (let seg = 0; seg < 11; seg++) {
    const wy = Math.round(Math.sin(time * 7.5 - seg * 0.6) * 3.5);
    const fh = seg < 8 ? 10 : 10 - (seg - 7) * 2;
    ctx.fillStyle = '#4a1530';
    ctx.fillRect(flagX - seg * 3 - 3, flagY + wy - 2, 4, fh + 4);
    ctx.fillStyle = seg % 3 === 0 ? '#ffd94a' : '#e84868';
    ctx.fillRect(flagX - seg * 3 - 3, flagY + wy, 3, fh);
  }

  if (img) {
    ctx.drawImage(img, drawX, drawY, dw, dh);
  }

  if (hitFlash > 0) {
    ctx.fillStyle = 'rgba(255, 245, 245, 0.5)';
    ctx.fillRect(drawX + 16, drawY + 26, dw - 32, dh - 34);
  }

  // Pulsing mischievous crimson glow on emblem eyes & lantern
  const pulse = 0.35 + Math.sin(time * 6) * 0.35;
  ctx.fillStyle = `rgba(255, 92, 118, ${pulse})`;
  ctx.beginPath();
  ctx.arc(drawX + 86, drawY + 84, 14, 0, Math.PI * 2);
  ctx.fill();

  if (hpRatio < 0.55) {
    for (let i = 0; i < 4; i++) {
      const sp = (time * 26 + i * 16) % 44;
      ctx.fillStyle = `rgba(64, 32, 86, ${0.7 - sp / 64})`;
      ctx.beginPath();
      ctx.arc(drawX + 76 + Math.sin(time * 3.2 + i) * 9, drawY + 56 - sp, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
