import { audio } from '../audio/chiptune';
import { ENEMY_MAP } from '../data/enemies';
import { CAT_UNIT_MAP, getUnitStatsAtLevel } from '../data/units';
import {
  drawDetailedCatBase,
  drawDetailedEnemyBase,
} from '../graphics/pixelBases';
import {
  drawBiomeBackground,
  drawCatSoul,
  drawPixelSprite,
  type AnimPose,
} from '../graphics/pixelSprites';
import { getTreasureBonuses } from './save';
import type {
  BattleEntity,
  BattleResult,
  BeamEffect,
  Particle,
  SaveData,
  ShockwaveEffect,
  StageDef,
  TreasureGrade,
} from '../types';

export interface HudSnapshot {
  money: number;
  maxMoney: number;
  workerLevel: number;
  workerUpgradeCost: number;
  workerMaxed: boolean;
  cannonCharge: number; // 0..1
  catBaseHp: number;
  catBaseMaxHp: number;
  enemyBaseHp: number;
  enemyBaseMaxHp: number;
  speedMultiplier: 1 | 2;
  paused: boolean;
  unitCooldowns: Record<string, { remaining: number; total: number }>;
  bossAlertText: string | null;
  catCount: number;
  maxCats: number;
}

interface SoulEffect {
  x: number;
  y: number;
  isEnemy: boolean;
  life: number;
  maxLife: number;
  phase: number;
}

interface SlashEffect {
  x: number;
  y: number;
  dir: -1 | 1;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface ProjectileEffect {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  arcHeight: number;
  color: string;
  coreColor: string;
  size: number;
  life: number;
  maxLife: number;
  kind: 'orb' | 'bakso' | 'spear' | 'fire';
}

interface LightningEffect {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  life: number;
  maxLife: number;
  seed: number;
}

interface HyperBeamEffect {
  fromX: number;
  toX: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ImpactStarEffect {
  x: number;
  y: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

interface SpawnRuntime {
  ruleIndex: number;
  spawned: number;
  timer: number;
  triggered: boolean;
}

export class BattleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stage: StageDef;
  private save: SaveData;
  private onHudUpdate: (hud: HudSnapshot) => void;
  private onFinish: (result: BattleResult) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private running = false;
  private paused = false;
  private finished = false;
  private speedMult: 1 | 2 = 1;

  // Battlefield coordinates
  private laneWidth: number;
  private enemyBaseX = 92;
  private catBaseX: number;
  private cameraX = 0;
  private autoCamera = true;
  private isDragging = false;
  private dragStartX = 0;
  private dragCamStart = 0;

  // Bases
  private catBaseHp: number;
  private catBaseMaxHp: number;
  private enemyBaseHp: number;
  private enemyBaseMaxHp: number;
  private catBaseFlash = 0;
  private enemyBaseFlash = 0;

  // Economy & Cannon
  private money = 140;
  private workerLevel = 1;
  private readonly maxWorkerLevel = 8;
  private cannonCharge = 0.25;
  private cannonRecoil = 0;
  private cannonChargeDuration: number;
  private cannonDamage: number;
  private treasureCatMult = 1;
  private treasureIncomeMult = 1;

  // Entities & Effects
  private nextUid = 1;
  private entities: BattleEntity[] = [];
  private particles: Particle[] = [];
  private beams: BeamEffect[] = [];
  private shockwaves: ShockwaveEffect[] = [];
  private souls: SoulEffect[] = [];
  private slashes: SlashEffect[] = [];
  private projectiles: ProjectileEffect[] = [];
  private lightnings: LightningEffect[] = [];
  private hyperBeams: HyperBeamEffect[] = [];
  private impactStars: ImpactStarEffect[] = [];
  private unitCooldowns: Record<string, { remaining: number; total: number }> = {};
  private spawnRuntimes: SpawnRuntime[] = [];
  private enemiesDefeated = 0;
  private maxCats = 32;

  // Juice
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private bossAlertTimer = 0;
  private bossAlertText: string | null = null;
  private hudSyncTimer = 0;

  // Pointer listeners bound for cleanup
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: () => void;
  private onResizeBound: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    stage: StageDef,
    save: SaveData,
    onHudUpdate: (hud: HudSnapshot) => void,
    onFinish: (result: BattleResult) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.stage = stage;
    this.save = save;
    this.onHudUpdate = onHudUpdate;
    this.onFinish = onFinish;

    this.laneWidth = stage.laneWidth;
    this.catBaseX = this.laneWidth - 92;

    const treasure = getTreasureBonuses(save.treasures);
    this.treasureCatMult = treasure.catStatMult;
    this.treasureIncomeMult = treasure.incomeMult;

    this.catBaseMaxHp = 1200 + (save.baseUpgrades.baseHpLevel - 1) * 420;
    this.catBaseHp = this.catBaseMaxHp;
    this.enemyBaseMaxHp = stage.enemyBaseHp;
    this.enemyBaseHp = stage.enemyBaseHp;

    this.cannonDamage = 95 + (save.baseUpgrades.cannonPowerLevel - 1) * 55;
    this.cannonChargeDuration = Math.max(
      11,
      25 - (save.baseUpgrades.cannonChargeLevel - 1) * 0.95
    );

    // Initialize cooldown slots for deck units
    for (const id of save.deck) {
      const def = CAT_UNIT_MAP[id];
      if (def) {
        this.unitCooldowns[id] = { remaining: 0, total: def.cooldown };
      }
    }

    // Initialize enemy spawn rules
    this.spawnRuntimes = stage.spawns.map((rule, idx) => ({
      ruleIndex: idx,
      spawned: 0,
      timer: rule.startDelay,
      triggered: rule.baseHpTrigger === undefined,
    }));

    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    this.onPointerUpBound = () => this.handlePointerUp();
    this.onResizeBound = () => this.resizeCanvas();

    this.canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    window.addEventListener('resize', this.onResizeBound);

    this.resizeCanvas();
    // Start camera centered near Cat Base
    this.cameraX = Math.max(0, this.laneWidth - this.canvas.clientWidth);
  }

  public start() {
    this.running = true;
    this.lastTs = performance.now();
    audio.playTrack('battle');
    this.emitHud();
    const loop = (ts: number) => {
      if (!this.running) return;
      const rawDt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      if (!this.paused && !this.finished) {
        this.update(rawDt * this.speedMult);
      }
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public destroy() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    window.removeEventListener('resize', this.onResizeBound);
  }

  public togglePause(): boolean {
    this.paused = !this.paused;
    this.emitHud();
    return this.paused;
  }

  public setPaused(val: boolean) {
    this.paused = val;
    this.emitHud();
  }

  public toggleSpeed(): 1 | 2 {
    this.speedMult = this.speedMult === 1 ? 2 : 1;
    audio.playClick();
    this.emitHud();
    return this.speedMult;
  }

  public getMaxMoney(): number {
    const baseWallet = 650 + (this.save.baseUpgrades.walletLevel - 1) * 170;
    return baseWallet + (this.workerLevel - 1) * 320;
  }

  public getMoneyPerSec(): number {
    const baseRate = 34 + (this.save.baseUpgrades.incomeLevel - 1) * 9;
    return (baseRate + (this.workerLevel - 1) * 14) * this.treasureIncomeMult;
  }

  public getWorkerUpgradeCost(): number {
    return 120 + (this.workerLevel - 1) * 140;
  }

  public upgradeWorker(): boolean {
    if (this.paused || this.finished) return false;
    if (this.workerLevel >= this.maxWorkerLevel) return false;
    const cost = this.getWorkerUpgradeCost();
    if (this.money < cost) return false;

    this.money -= cost;
    this.workerLevel += 1;
    audio.playUpgrade();
    this.spawnFloatingText(this.catBaseX - 10, this.getGroundY() - 120, `PEKERJA LV.${this.workerLevel}!`, '#ffd94a');
    this.emitHud();
    return true;
  }

  public deployUnit(unitId: string): boolean {
    if (this.paused || this.finished) return false;
    const def = CAT_UNIT_MAP[unitId];
    const cd = this.unitCooldowns[unitId];
    if (!def || !cd) return false;
    if (cd.remaining > 0 || this.money < def.cost) return false;

    const currentCats = this.entities.filter((e) => e.side === 'cat' && e.state !== 'dead').length;
    if (currentCats >= this.maxCats) {
      this.spawnFloatingText(this.catBaseX - 30, this.getGroundY() - 95, 'PENUH!', '#ff6b6b');
      return false;
    }

    this.money -= def.cost;
    cd.remaining = cd.total;

    const level = this.save.unitLevels[unitId] ?? 1;
    const useEvo = this.save.useEvolvedForm[unitId] ?? level >= 10;
    const stats = getUnitStatsAtLevel(def, level, useEvo);

    const hp = Math.round(stats.hp * this.treasureCatMult);
    const atk = Math.round(stats.atk * this.treasureCatMult);
    const kbStep = hp / Math.max(1, def.kbCount);

    const entity: BattleEntity = {
      uid: this.nextUid++,
      side: 'cat',
      defId: def.id,
      name: stats.name,
      spriteKey: stats.spriteKey,
      evolved: stats.isEvolved,
      x: this.catBaseX - 24 + (Math.random() * 8 - 4),
      yOffset: Math.random() * 10 - 5,
      hp,
      maxHp: hp,
      atk,
      range: stats.range,
      speed: stats.speed,
      attackCooldown: def.attackCooldown,
      attackWindup: def.attackWindup,
      areaAttack: def.areaAttack,
      kbCount: def.kbCount,
      kbRemaining: def.kbCount,
      nextKbHp: hp - kbStep,
      width: def.width,
      height: def.height,
      traits: ['normal'],
      abilities: def.abilities,
      bounty: 0,
      isBoss: false,
      state: 'walk',
      stateTimer: 0,
      attackReadyTimer: 0,
      animTime: Math.random() * 2,
      kbVelX: 0,
      kbVelY: 0,
      slowTimer: 0,
      freezeTimer: 0,
      flashTimer: 0,
      hasDealtHit: false,
    };

    this.entities.push(entity);
    audio.playSpawn();
    this.spawnBurst(entity.x, this.getGroundY() - 18, '#fff7cc', 6);
    this.emitHud();
    return true;
  }

  public fireCannon(): boolean {
    if (this.paused || this.finished) return false;
    if (this.cannonCharge < 1) return false;

    this.cannonCharge = 0;
    this.cannonRecoil = 1;
    audio.playCannon();
    this.triggerShake(0.45, 9);

    this.beams.push({
      x: this.catBaseX - 58,
      timer: 0,
      duration: 0.6,
      width: this.catBaseX - this.enemyBaseX,
    });

    const groundY = this.getGroundY();
    for (const enemy of this.entities) {
      if (enemy.side !== 'enemy' || enemy.state === 'dead') continue;
      // Hits enemies in front of cat base up to 78% of the lane
      if (enemy.x >= this.enemyBaseX - 10) {
        this.applyDamageToEntity(enemy, this.cannonDamage, false, true);
        if (enemy.hp > 0) {
          this.triggerKnockback(enemy, 1.15);
        }
        this.spawnBurst(enemy.x, groundY - enemy.height * 0.5, '#4df2ff', 8);
      }
    }

    this.emitHud();
    return true;
  }

  public panCamera(deltaX: number) {
    this.autoCamera = false;
    this.cameraX = this.clampCamera(this.cameraX + deltaX);
  }

  public enableAutoCamera() {
    this.autoCamera = true;
  }

  private resizeCanvas() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, parent.clientWidth);
    const h = Math.max(200, parent.clientHeight);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cameraX = this.clampCamera(this.cameraX);
  }

  private getViewWidth(): number {
    return this.canvas.clientWidth || 800;
  }

  private getViewHeight(): number {
    return this.canvas.clientHeight || 360;
  }

  private getGroundY(): number {
    return Math.round(this.getViewHeight() * 0.78);
  }

  private clampCamera(x: number): number {
    const maxCam = Math.max(0, this.laneWidth - this.getViewWidth());
    return Math.max(0, Math.min(maxCam, x));
  }

  private handlePointerDown(e: PointerEvent) {
    this.isDragging = true;
    this.autoCamera = false;
    this.dragStartX = e.clientX;
    this.dragCamStart = this.cameraX;
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.isDragging) return;
    const dx = this.dragStartX - e.clientX;
    this.cameraX = this.clampCamera(this.dragCamStart + dx);
  }

  private handlePointerUp() {
    this.isDragging = false;
  }

  private update(dt: number) {
    this.elapsed += dt;

    // Economy & Cannon recharge
    const maxMoney = this.getMaxMoney();
    this.money = Math.min(maxMoney, this.money + this.getMoneyPerSec() * dt);
    this.cannonCharge = Math.min(1, this.cannonCharge + dt / this.cannonChargeDuration);

    // Cooldowns
    for (const key of Object.keys(this.unitCooldowns)) {
      const cd = this.unitCooldowns[key];
      if (cd.remaining > 0) {
        cd.remaining = Math.max(0, cd.remaining - dt);
      }
    }

    // Visual timers
    if (this.catBaseFlash > 0) this.catBaseFlash -= dt;
    if (this.enemyBaseFlash > 0) this.enemyBaseFlash -= dt;
    if (this.cannonRecoil > 0) this.cannonRecoil = Math.max(0, this.cannonRecoil - dt * 3.2);
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.bossAlertTimer > 0) {
      this.bossAlertTimer -= dt;
      if (this.bossAlertTimer <= 0) {
        this.bossAlertText = null;
      }
    }

    // Spawn enemies
    this.updateEnemySpawns(dt);

    // Update entities
    this.updateEntities(dt);

    // Update particles, beams, shockwaves
    this.updateEffects(dt);

    // Auto camera gently tracks frontmost cat
    if (this.autoCamera) {
      const cats = this.entities.filter((e) => e.side === 'cat' && e.state !== 'dead');
      let targetFocus = this.catBaseX - this.getViewWidth() * 0.55;
      if (cats.length > 0) {
        const frontCatX = Math.min(...cats.map((c) => c.x));
        targetFocus = frontCatX - this.getViewWidth() * 0.44;
      }
      const clamped = this.clampCamera(targetFocus);
      this.cameraX += (clamped - this.cameraX) * Math.min(1, dt * 3.5);
    }

    // Check victory / defeat
    if (this.enemyBaseHp <= 0) {
      this.finishBattle(true);
    } else if (this.catBaseHp <= 0) {
      this.finishBattle(false);
    }

    // Sync HUD at ~15Hz
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateEnemySpawns(dt: number) {
    const enemyBaseRatio = this.enemyBaseHp / this.enemyBaseMaxHp;

    for (const rt of this.spawnRuntimes) {
      const rule = this.stage.spawns[rt.ruleIndex];
      if (rule.count !== -1 && rt.spawned >= rule.count) continue;

      if (!rt.triggered && rule.baseHpTrigger !== undefined) {
        if (enemyBaseRatio <= rule.baseHpTrigger) {
          rt.triggered = true;
          rt.timer = rule.startDelay;
        } else {
          continue;
        }
      }

      rt.timer -= dt;
      if (rt.timer <= 0) {
        this.spawnEnemy(rule.enemyId, rule.hpMult ?? 1, rule.atkMult ?? 1, !!rule.isBossWave);
        rt.spawned += 1;
        rt.timer = rule.interval > 0 ? rule.interval : 999999;
      }
    }
  }

  private spawnEnemy(enemyId: string, hpMult: number, atkMult: number, isBossWave: boolean) {
    const def = ENEMY_MAP[enemyId];
    if (!def) return;

    const hp = Math.round(def.hp * hpMult);
    const atk = Math.round(def.atk * atkMult);
    const kbStep = hp / Math.max(1, def.kbCount);

    const entity: BattleEntity = {
      uid: this.nextUid++,
      side: 'enemy',
      defId: def.id,
      name: def.name,
      spriteKey: def.spriteKey,
      x: this.enemyBaseX + 26 + (Math.random() * 8 - 4),
      yOffset: Math.random() * 10 - 5,
      hp,
      maxHp: hp,
      atk,
      range: def.range,
      speed: def.speed,
      attackCooldown: def.attackCooldown,
      attackWindup: def.attackWindup,
      areaAttack: def.areaAttack,
      kbCount: def.kbCount,
      kbRemaining: def.kbCount,
      nextKbHp: hp - kbStep,
      width: def.width,
      height: def.height,
      traits: def.traits,
      abilities: [],
      bounty: def.bounty,
      isBoss: !!def.isBoss,
      knockbackChance: def.knockbackChance,
      slowChance: def.slowChance,
      state: 'walk',
      stateTimer: 0,
      attackReadyTimer: 0,
      animTime: Math.random() * 2,
      kbVelX: 0,
      kbVelY: 0,
      slowTimer: 0,
      freezeTimer: 0,
      flashTimer: 0,
      hasDealtHit: false,
    };

    this.entities.push(entity);

    if (isBossWave) {
      audio.playBossWave();
      audio.playTrack('boss');
      this.triggerShake(0.6, 12);
      this.bossAlertText = `PERINGATAN BOS: ${def.name.toUpperCase()}!`;
      this.bossAlertTimer = 3.2;

      this.shockwaves.push({
        x: this.enemyBaseX + 30,
        radius: 16,
        maxRadius: 340,
        color: '#ff4081',
        life: 0.7,
        maxLife: 0.7,
      });

      // Classic Battle Cats Boss Shockwave pushes all cats back!
      for (const cat of this.entities) {
        if (cat.side === 'cat' && cat.state !== 'dead') {
          this.triggerKnockback(cat, 1.35);
        }
      }
      this.emitHud();
    }
  }

  private updateEntities(dt: number) {
    const groundY = this.getGroundY();

    for (const e of this.entities) {
      if (e.state === 'dead') continue;

      e.animTime += dt;
      if (e.flashTimer > 0) e.flashTimer -= dt;
      if (e.attackReadyTimer > 0) e.attackReadyTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.freezeTimer > 0) e.freezeTimer -= dt;

      // Knockback physics (overrides freeze/attack)
      if (e.state === 'kb') {
        e.stateTimer -= dt;
        e.x += e.kbVelX * dt;
        e.kbVelX *= Math.pow(0.08, dt);
        e.x = Math.max(this.enemyBaseX + 12, Math.min(this.catBaseX - 12, e.x));
        if (e.stateTimer <= 0) {
          e.state = 'walk';
          e.stateTimer = 0;
        }
        continue;
      }

      if (e.freezeTimer > 0) {
        continue;
      }

      const speedFactor = e.slowTimer > 0 ? 0.45 : 1;

      if (e.state === 'windup') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          this.executeAttack(e, groundY);
          e.state = 'recover';
          e.stateTimer = 0.3;
          e.attackReadyTimer = e.attackCooldown;
        }
        continue;
      }

      if (e.state === 'recover') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'walk';
        }
        continue;
      }

      // Check for target in range
      const targetInfo = this.findTargetsInRange(e);
      if (targetInfo.hasTarget) {
        if (e.attackReadyTimer <= 0) {
          e.state = 'windup';
          e.stateTimer = e.attackWindup;
          e.hasDealtHit = false;
        }
      } else {
        // March forward
        const dir = e.side === 'cat' ? -1 : 1;
        e.x += dir * e.speed * speedFactor * dt;
        e.x = Math.max(this.enemyBaseX + 18, Math.min(this.catBaseX - 18, e.x));
        // Subtle pixel footstep dust puffs while marching
        if (Math.random() < dt * 2.2 && !e.traits.includes('terbang')) {
          this.particles.push({
            x: e.x - dir * 8,
            y: groundY + e.yOffset - 2,
            vx: -dir * (10 + Math.random() * 14),
            vy: -12 - Math.random() * 10,
            size: 3,
            color: 'rgba(220, 205, 185, 0.75)',
            life: 0.28,
            maxLife: 0.28,
            gravity: 25,
          });
        }
      }
    }

    // Remove dead entities
    this.entities = this.entities.filter((e) => e.state !== 'dead');
  }

  private findTargetsInRange(attacker: BattleEntity): {
    targets: BattleEntity[];
    hitsBase: boolean;
    hasTarget: boolean;
  } {
    const foes = this.entities.filter(
      (other) => other.side !== attacker.side && other.state !== 'dead' && other.state !== 'kb'
    );

    const inRange: BattleEntity[] = [];
    for (const f of foes) {
      const dist = attacker.side === 'cat' ? attacker.x - f.x : f.x - attacker.x;
      if (dist >= -24 && dist <= attacker.range) {
        inRange.push(f);
      }
    }

    // Sort closest first
    inRange.sort((a, b) => {
      const da = Math.abs(attacker.x - a.x);
      const db = Math.abs(attacker.x - b.x);
      return da - db;
    });

    const distToBase =
      attacker.side === 'cat'
        ? attacker.x - (this.enemyBaseX + 26)
        : this.catBaseX - 26 - attacker.x;
    const hitsBase = distToBase <= attacker.range;

    return {
      targets: inRange,
      hitsBase,
      hasTarget: inRange.length > 0 || hitsBase,
    };
  }

  private executeAttack(attacker: BattleEntity, groundY: number) {
    const { targets, hitsBase } = this.findTargetsInRange(attacker);
    const chosenTargets = attacker.areaAttack ? targets : targets.slice(0, 1);

    let hitAny = false;
    let didCrit = false;

    for (const target of chosenTargets) {
      hitAny = true;
      let dmg = attacker.atk;

      // Apply attacker abilities (Cats)
      for (const ab of attacker.abilities) {
        const matches = !ab.targetTrait || target.traits.includes(ab.targetTrait);
        if (!matches) continue;
        if (ab.type === 'strong_vs') dmg *= 1.5;
        if (ab.type === 'massive_vs') dmg *= 2.4;
        if (ab.type === 'crit' && Math.random() < (ab.chance ?? 0.2)) {
          dmg *= 2.0;
          didCrit = true;
        }
        if (ab.type === 'slow' && Math.random() < (ab.chance ?? 0.4)) {
          target.slowTimer = Math.max(target.slowTimer, ab.duration ?? 2.5);
          this.spawnFloatingText(target.x, groundY - target.height - 10, 'LAMBAT!', '#c084fc');
        }
        if (ab.type === 'freeze' && Math.random() < (ab.chance ?? 0.35)) {
          target.freezeTimer = Math.max(target.freezeTimer, ab.duration ?? 1.6);
          this.spawnFloatingText(target.x, groundY - target.height - 10, 'BEKU!', '#4df2ff');
        }
        if (ab.type === 'knockback' && Math.random() < (ab.chance ?? 0.25)) {
          this.triggerKnockback(target, 0.9);
        }
      }

      // Apply defender trait resistances (Cats defending against Enemies)
      for (const ab of target.abilities) {
        const matches = !ab.targetTrait || attacker.traits.includes(ab.targetTrait);
        if (!matches) continue;
        if (ab.type === 'strong_vs') dmg *= 0.6;
        if (ab.type === 'tank_vs') dmg *= 0.35;
      }

      // Apply enemy special effects
      if (attacker.side === 'enemy') {
        if (attacker.knockbackChance && Math.random() < attacker.knockbackChance) {
          this.triggerKnockback(target, 0.95);
        }
        if (attacker.slowChance && Math.random() < attacker.slowChance) {
          target.slowTimer = Math.max(target.slowTimer, 2.2);
        }
      }

      this.applyDamageToEntity(target, Math.round(dmg), didCrit, false);
    }

    // Attack Base if in range (if single target, only hits base when no unit hit; if AoE, hits base too!)
    if (hitsBase && (attacker.areaAttack || chosenTargets.length === 0)) {
      hitAny = true;
      if (attacker.side === 'cat') {
        this.enemyBaseHp = Math.max(0, this.enemyBaseHp - attacker.atk);
        this.enemyBaseFlash = 0.14;
        this.spawnBurst(this.enemyBaseX + 32, groundY - 62, '#ffd94a', 6);
        this.spawnBurst(this.enemyBaseX + 34, groundY - 56, '#7a6c66', 4);
        this.spawnFloatingText(this.enemyBaseX + 26, groundY - 122, `-${attacker.atk}`, '#ffd94a');
      } else {
        this.catBaseHp = Math.max(0, this.catBaseHp - attacker.atk);
        this.catBaseFlash = 0.14;
        this.spawnBurst(this.catBaseX - 32, groundY - 62, '#ff5252', 6);
        this.spawnBurst(this.catBaseX - 34, groundY - 56, '#cfc0ad', 4);
        this.spawnFloatingText(this.catBaseX - 26, groundY - 122, `-${attacker.atk}`, '#ff6b6b');
        this.triggerShake(0.15, 4);
      }
    }

    if (hitAny) {
      this.spawnSignatureAttackVfx(attacker, chosenTargets, hitsBase, groundY, didCrit);

      if (didCrit) {
        audio.playCrit();
        this.triggerShake(0.18, 5);
      } else {
        audio.playHit(attacker.areaAttack || attacker.isBoss);
      }
    }
  }

  private spawnSignatureAttackVfx(
    attacker: BattleEntity,
    chosenTargets: BattleEntity[],
    hitsBase: boolean,
    groundY: number,
    didCrit: boolean
  ) {
    const dir: -1 | 1 = attacker.side === 'cat' ? -1 : 1;
    const primary = chosenTargets[0];
    const targetX = primary
      ? primary.x
      : hitsBase
        ? attacker.side === 'cat'
          ? this.enemyBaseX + 28
          : this.catBaseX - 28
        : attacker.x + dir * Math.min(attacker.range, 64);
    const targetY = primary
      ? groundY + primary.yOffset - primary.height * 0.55
      : groundY - 58;
    const fromX = attacker.x + dir * 16;
    const fromY = groundY + attacker.yOffset - attacker.height * 0.65;

    // Impact star flash on hit target(s)
    this.impactStars.push({
      x: targetX,
      y: targetY,
      color: didCrit ? '#ffd94a' : attacker.side === 'cat' ? '#fff7d6' : '#ff6b7a',
      size: didCrit || attacker.isBoss || attacker.areaAttack ? 22 : 14,
      life: 0.2,
      maxLife: 0.2,
    });

    const id = attacker.defId;
    if (id === 'meongzilla') {
      // Massive plasma hyper-beam!
      this.hyperBeams.push({
        fromX,
        toX: Math.min(fromX, targetX - 30),
        y: fromY + 6,
        color: attacker.evolved ? '#ffd94a' : '#4df2ff',
        life: 0.34,
        maxLife: 0.34,
      });
      this.triggerShake(0.24, 6);
    } else if (id === 'kaki_panjang') {
      // Crackling pixel lightning kick/bolt!
      this.lightnings.push({
        fromX,
        fromY,
        toX: targetX,
        toY: targetY,
        color: attacker.evolved ? '#4df2ff' : '#ffd94a',
        life: 0.24,
        maxLife: 0.24,
        seed: Math.random() * 100,
      });
    } else if (id === 'dukun') {
      // Arcane purple-cyan magic orb + ground rune ring
      this.projectiles.push({
        fromX,
        fromY,
        toX: targetX,
        toY: targetY,
        arcHeight: 36,
        color: '#a864ff',
        coreColor: '#4df2ff',
        size: 11,
        life: 0.24,
        maxLife: 0.24,
        kind: 'orb',
      });
      this.shockwaves.push({
        x: targetX,
        radius: 8,
        maxRadius: 54,
        color: '#a864ff',
        life: 0.3,
        maxLife: 0.3,
      });
    } else if (id === 'bakso') {
      // Giant steaming Bakso Urat lobbed in a juicy parabolic arc!
      this.projectiles.push({
        fromX,
        fromY,
        toX: targetX,
        toY: targetY,
        arcHeight: 46,
        color: '#8c6b54',
        coreColor: '#4df2ff',
        size: 13,
        life: 0.26,
        maxLife: 0.26,
        kind: 'bakso',
      });
      this.shockwaves.push({
        x: targetX,
        radius: 6,
        maxRadius: 48,
        color: '#4df2ff',
        life: 0.26,
        maxLife: 0.26,
      });
    } else if (id === 'nelayan') {
      // Flying harpoon / pirate cannonball
      this.projectiles.push({
        fromX,
        fromY,
        toX: targetX,
        toY: targetY,
        arcHeight: 22,
        color: attacker.evolved ? '#383c4a' : '#4df2ff',
        coreColor: '#ffd94a',
        size: 10,
        life: 0.2,
        maxLife: 0.2,
        kind: 'spear',
      });
    } else if (id === 'ular' || id === 'gagak' || id === 'boss_jago') {
      // Ranged enemy venom / shadow / fire volley
      this.projectiles.push({
        fromX,
        fromY,
        toX: targetX,
        toY: targetY,
        arcHeight: 28,
        color: id === 'boss_jago' ? '#ff5722' : id === 'gagak' ? '#9c52ff' : '#3cd46a',
        coreColor: '#fff275',
        size: id === 'boss_jago' ? 14 : 9,
        life: 0.24,
        maxLife: 0.24,
        kind: 'fire',
      });
    } else if (
      id === 'titan' ||
      id === 'gendut' ||
      id === 'banteng' ||
      id === 'buaya' ||
      id === 'boss_mandor' ||
      id === 'boss_doge_titan'
    ) {
      // Heavy Jump-Slam Ground Shockwave + Stone Debris!
      this.shockwaves.push({
        x: targetX,
        radius: 10,
        maxRadius: attacker.isBoss ? 92 : 56,
        color: attacker.side === 'cat' ? '#ffd94a' : '#ff4757',
        life: 0.32,
        maxLife: 0.32,
      });
      this.spawnBurst(targetX, groundY - 4, '#9c8d7c', attacker.isBoss ? 10 : 6);
      if (attacker.isBoss || id === 'titan') {
        this.triggerShake(0.2, attacker.isBoss ? 7 : 4);
      }
    } else {
      // Expressive sweeping multi-layered crescent blade slash!
      const slashColor =
        id === 'oyen'
          ? '#ff9429'
          : id === 'ninja'
            ? '#ff4757'
            : id === 'garong'
              ? '#ffd94a'
              : didCrit
                ? '#ffd94a'
                : '#fff6cc';
      this.slashes.push({
        x: (fromX + targetX) * 0.5,
        y: targetY,
        dir,
        color: slashColor,
        size: attacker.areaAttack ? 34 : 22,
        life: 0.24,
        maxLife: 0.24,
      });
    }
  }

  private applyDamageToEntity(
    target: BattleEntity,
    damage: number,
    isCrit: boolean,
    fromCannon: boolean
  ) {
    if (target.state === 'dead') return;
    target.hp -= damage;
    target.flashTimer = 0.1;

    const groundY = this.getGroundY();
    this.spawnBurst(
      target.x,
      groundY - target.height * 0.5,
      isCrit ? '#ffd94a' : target.side === 'enemy' ? '#ff9429' : '#ff5252',
      isCrit ? 10 : 4
    );

    if (isCrit) {
      this.spawnFloatingText(target.x, groundY - target.height - 16, `CRIT -${damage}!`, '#ffd94a');
    } else if (damage >= 80 || fromCannon || target.isBoss) {
      this.spawnFloatingText(
        target.x,
        groundY - target.height - 6,
        `-${damage}`,
        target.side === 'enemy' ? '#fff275' : '#ff8585'
      );
    }

    if (target.hp <= 0) {
      target.state = 'dead';
      audio.playDeath();
      this.spawnBurst(target.x, groundY - target.height * 0.5, '#ffffff', 12);
      // Iconic Battle Cats floating pixel soul rising into the sky!
      this.souls.push({
        x: target.x,
        y: groundY + target.yOffset - target.height * 0.5,
        isEnemy: target.side === 'enemy',
        life: 1.35,
        maxLife: 1.35,
        phase: Math.random() * Math.PI * 2,
      });
      if (target.side === 'enemy') {
        this.enemiesDefeated += 1;
        const bountyGain = Math.round(target.bounty * this.treasureIncomeMult);
        this.money = Math.min(this.getMaxMoney(), this.money + bountyGain);
        this.spawnFloatingText(target.x, groundY - target.height - 20, `+Rp${bountyGain}`, '#52ffa8');
        if (target.isBoss) {
          this.triggerShake(0.5, 10);
          this.shockwaves.push({
            x: target.x,
            radius: 10,
            maxRadius: 200,
            color: '#ffd94a',
            life: 0.55,
            maxLife: 0.55,
          });
        }
      }
      return;
    }

    // Check HP Knockback threshold
    if (target.kbRemaining > 1 && target.hp <= target.nextKbHp) {
      const kbStep = target.maxHp / Math.max(1, target.kbCount);
      target.kbRemaining -= 1;
      target.nextKbHp -= kbStep;
      this.triggerKnockback(target, 1);
    }
  }

  private triggerKnockback(entity: BattleEntity, strength = 1) {
    if (entity.state === 'dead') return;
    entity.state = 'kb';
    entity.stateTimer = 0.36;
    const pushDir = entity.side === 'cat' ? 1 : -1;
    entity.kbVelX = pushDir * 240 * strength;
    audio.playKnockback();
  }

  private triggerShake(duration: number, intensity: number) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 45,
        size: Math.random() > 0.5 ? 5 : 3,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.55,
        gravity: 340,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string) {
    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: -42,
      size: 12,
      color,
      life: 0.85,
      maxLife: 0.85,
      gravity: 10,
      text,
    });
  }

  private updateEffects(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const b of this.beams) {
      b.timer += dt;
    }
    this.beams = this.beams.filter((b) => b.timer < b.duration);

    for (const s of this.shockwaves) {
      s.life -= dt;
      const progress = 1 - s.life / s.maxLife;
      s.radius = s.maxRadius * progress;
    }
    this.shockwaves = this.shockwaves.filter((s) => s.life > 0);

    for (const soul of this.souls) {
      soul.life -= dt;
      soul.y -= 42 * dt;
      soul.x += Math.sin(this.elapsed * 5 + soul.phase) * 14 * dt;
    }
    this.souls = this.souls.filter((s) => s.life > 0);

    for (const sl of this.slashes) {
      sl.life -= dt;
    }
    this.slashes = this.slashes.filter((sl) => sl.life > 0);

    for (const pr of this.projectiles) {
      pr.life -= dt;
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0);

    for (const lt of this.lightnings) {
      lt.life -= dt;
    }
    this.lightnings = this.lightnings.filter((lt) => lt.life > 0);

    for (const hb of this.hyperBeams) {
      hb.life -= dt;
    }
    this.hyperBeams = this.hyperBeams.filter((hb) => hb.life > 0);

    for (const st of this.impactStars) {
      st.life -= dt;
    }
    this.impactStars = this.impactStars.filter((st) => st.life > 0);
  }

  private finishBattle(victory: boolean) {
    if (this.finished) return;
    this.finished = true;
    audio.playTrack('none');

    if (victory) {
      audio.playVictory();
    } else {
      audio.playDefeat();
    }

    const firstClear = victory && !this.save.clearedStages.includes(this.stage.id);
    const xpEarned = victory
      ? Math.round(this.stage.xpReward * (firstClear ? 1.5 : 1))
      : Math.round(this.stage.xpReward * 0.18);
    const ikanAsinEarned = firstClear ? this.stage.firstClearFish : victory ? 15 : 0;

    let treasureDropped: TreasureGrade | undefined;
    if (victory) {
      const currentGrade = this.save.treasures[this.stage.id] ?? 0;
      if (currentGrade < 3) {
        const roll = Math.random();
        let rolled: TreasureGrade = 0;
        if (roll < 0.25) rolled = 3;
        else if (roll < 0.52) rolled = 2;
        else if (roll < 0.8) rolled = 1;
        if (rolled > currentGrade) {
          treasureDropped = rolled;
        }
      }
    }

    const unlockedUnitId =
      firstClear &&
      this.stage.unlockUnitId &&
      !this.save.unlockedUnits.includes(this.stage.unlockUnitId)
        ? this.stage.unlockUnitId
        : undefined;

    this.emitHud();
    this.onFinish({
      victory,
      stageId: this.stage.id,
      xpEarned,
      ikanAsinEarned,
      firstClear,
      unlockedUnitId,
      treasureDropped,
      enemiesDefeated: this.enemiesDefeated,
      durationSec: Math.round(this.elapsed),
    });
  }

  private emitHud() {
    const catCount = this.entities.filter((e) => e.side === 'cat' && e.state !== 'dead').length;
    this.onHudUpdate({
      money: Math.floor(this.money),
      maxMoney: this.getMaxMoney(),
      workerLevel: this.workerLevel,
      workerUpgradeCost: this.getWorkerUpgradeCost(),
      workerMaxed: this.workerLevel >= this.maxWorkerLevel,
      cannonCharge: this.cannonCharge,
      catBaseHp: Math.ceil(this.catBaseHp),
      catBaseMaxHp: this.catBaseMaxHp,
      enemyBaseHp: Math.ceil(this.enemyBaseHp),
      enemyBaseMaxHp: this.enemyBaseMaxHp,
      speedMultiplier: this.speedMult,
      paused: this.paused,
      unitCooldowns: { ...this.unitCooldowns },
      bossAlertText: this.bossAlertText,
      catCount,
      maxCats: this.maxCats,
    });
  }

  private render() {
    const ctx = this.ctx;
    const vw = this.getViewWidth();
    const vh = this.getViewHeight();
    const groundY = this.getGroundY();

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    // Background & Parallax
    drawBiomeBackground(
      ctx,
      this.stage.biome,
      vw,
      vh,
      groundY,
      this.cameraX,
      this.laneWidth,
      this.elapsed
    );

    // World space transform
    ctx.save();
    ctx.translate(-Math.round(this.cameraX), 0);

    // Detailed 16-bit Pixel Art Medieval Fortresses (with banners, torches, glowing runes & recoil!)
    drawDetailedEnemyBase(
      ctx,
      this.enemyBaseX,
      groundY,
      this.stage.biome,
      this.enemyBaseHp / this.enemyBaseMaxHp,
      this.enemyBaseFlash,
      this.elapsed
    );
    drawDetailedCatBase(
      ctx,
      this.catBaseX,
      groundY,
      this.catBaseHp / this.catBaseMaxHp,
      this.cannonCharge,
      this.catBaseFlash,
      this.elapsed,
      this.cannonRecoil
    );

    // Floating Base HP Bars (adaptively placed right above scaled castles)
    const baseFit = Math.min(1, Math.max(0.7, (groundY - 24) / 192));
    const baseBarY = Math.max(46, Math.round(groundY - 190 * baseFit));
    this.drawBaseHpBar(ctx, this.enemyBaseX, baseBarY, this.enemyBaseHp, this.enemyBaseMaxHp, '#ff4757');
    this.drawBaseHpBar(ctx, this.catBaseX, baseBarY, this.catBaseHp, this.catBaseMaxHp, '#39c964');

    // Sort entities by yOffset for clean depth layering
    const sorted = [...this.entities].sort((a, b) => a.yOffset - b.yOffset);
    const heavyIds = new Set(['titan', 'gendut', 'banteng', 'buaya', 'boss_mandor', 'boss_doge_titan']);
    for (const e of sorted) {
      if (e.state === 'dead') continue;
      let pose: AnimPose = 'walk0';
      let drawOffsetX = 0;
      let jumpY = 0;
      let tilt = 0;
      let scaleX = 1;
      let scaleY = 1;
      const forwardDir = e.side === 'cat' ? -1 : 1;
      const isHeavy = heavyIds.has(e.defId);

      if (e.state === 'kb') {
        pose = 'kb';
        const kbT = 1 - Math.max(0, e.stateTimer) / 0.36;
        jumpY = -Math.sin(kbT * Math.PI) * 36;
        tilt = -forwardDir * (0.35 + kbT * 0.55);
        scaleX = 0.9;
        scaleY = 1.1;
      } else if (e.state === 'windup') {
        pose = 'walk0';
        const wProg = 1 - Math.max(0, e.stateTimer) / Math.max(0.05, e.attackWindup);
        const eased = wProg * wProg; // ease-in anticipation!
        // Pull back & coil up (heavy smashers leap high into the air!)
        drawOffsetX = -forwardDir * (isHeavy ? 6 : 10) * eased;
        jumpY = isHeavy ? -Math.sin(wProg * Math.PI * 0.5) * 26 : -eased * 4;
        tilt = -forwardDir * (isHeavy ? 0.22 : 0.18) * eased;
        scaleX = 1 - 0.14 * eased;
        scaleY = 1 + 0.16 * eased;
      } else if (e.state === 'recover') {
        const rProg = 1 - Math.max(0, e.stateTimer) / 0.3;
        pose = rProg < 0.65 ? 'attack' : 'walk0';
        // Explosive forward lunge decaying with elastic spring rebound!
        const decay = Math.pow(1 - rProg, 2.2);
        const spring = Math.sin(rProg * Math.PI * 2) * (1 - rProg) * 0.12;
        drawOffsetX = forwardDir * (isHeavy ? 14 : 20) * decay;
        jumpY = isHeavy ? 2 * decay : -Math.sin(rProg * Math.PI) * 5;
        tilt = forwardDir * (0.24 * decay) + spring;
        scaleX = 1 + 0.24 * decay - spring;
        scaleY = 1 - 0.18 * decay + spring;
      } else if (e.freezeTimer <= 0) {
        const stride = Math.sin(e.animTime * 12);
        const hop = Math.abs(stride);
        pose = stride > 0 ? 'walk1' : 'walk0';
        jumpY = -hop * 5;
        tilt = stride * 0.065;
        // Squash on landing, stretch at peak of hop!
        scaleX = 1 + (0.5 - hop) * 0.12;
        scaleY = 1 - (0.5 - hop) * 0.12;
      }

      const hoverY = e.traits.includes('terbang') ? -15 + Math.sin(e.animTime * 5.5) * 5 : 0;

      // Subtle charge glow aura during windup for ranged / caster / boss units!
      if (e.state === 'windup' && (e.isBoss || e.range >= 100 || e.evolved)) {
        const pulse = 8 + Math.sin(this.elapsed * 30) * 3;
        ctx.fillStyle = e.side === 'cat' ? 'rgba(255, 217, 74, 0.55)' : 'rgba(255, 71, 87, 0.55)';
        ctx.fillRect(
          Math.round(e.x + drawOffsetX + forwardDir * 14 - pulse / 2),
          Math.round(groundY + e.yOffset + jumpY + hoverY - e.height * 0.65 - pulse / 2),
          Math.round(pulse),
          Math.round(pulse)
        );
      }

      drawPixelSprite(
        ctx,
        e.spriteKey,
        pose,
        e.x + drawOffsetX,
        groundY + e.yOffset + jumpY + hoverY,
        e.width,
        e.height,
        {
          flashWhite: e.flashTimer > 0,
          slowed: e.slowTimer > 0,
          frozen: e.freezeTimer > 0,
          tilt,
          scaleX,
          scaleY,
          animTime: e.animTime,
        }
      );

      // Boss or damaged heavyweight HP bar
      if (e.isBoss || (e.maxHp >= 500 && e.hp < e.maxHp)) {
        const bw = e.isBoss ? 64 : 36;
        const bh = e.isBoss ? 7 : 5;
        const bx = Math.round(e.x - bw / 2);
        const by = Math.round(groundY + e.yOffset + hoverY - e.height - 14);
        ctx.fillStyle = '#14101c';
        ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = e.side === 'enemy' ? '#ff4757' : '#39c964';
        ctx.fillRect(bx, by, Math.max(0, Math.round((e.hp / e.maxHp) * bw)), bh);
      }
    }

    // Meriam Meong Crackling Arcane Laser Beams
    const cannonMuzzleY = groundY - Math.round(138 * baseFit);
    for (const b of this.beams) {
      const alpha = Math.max(0, 1 - b.timer / b.duration);
      const beamH = 44 * alpha + 12;
      const beamY = cannonMuzzleY - beamH / 2;
      ctx.fillStyle = `rgba(77, 242, 255, ${alpha * 0.78})`;
      ctx.fillRect(this.enemyBaseX - 10, beamY, b.x - (this.enemyBaseX - 10), beamH);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(
        this.enemyBaseX - 10,
        beamY + beamH * 0.28,
        b.x - (this.enemyBaseX - 10),
        beamH * 0.44
      );
      // Crackling electric pixel zig-zag along the beam
      ctx.strokeStyle = `rgba(255, 235, 130, ${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let lx = this.enemyBaseX; lx <= b.x; lx += 36) {
        const ly = cannonMuzzleY + (Math.sin(lx * 0.2 + this.elapsed * 45) * beamH * 0.45);
        if (lx === this.enemyBaseX) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }

    // Meongzilla Plasma Hyper-Beams
    for (const hb of this.hyperBeams) {
      const a = Math.max(0, hb.life / hb.maxLife);
      const h = 26 * a + 6;
      const x0 = Math.min(hb.fromX, hb.toX);
      const w = Math.abs(hb.fromX - hb.toX) + 40;
      ctx.fillStyle = hb.color;
      ctx.globalAlpha = a * 0.8;
      ctx.fillRect(x0, hb.y - h / 2, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = a;
      ctx.fillRect(x0, hb.y - h * 0.24, w, h * 0.48);
      ctx.globalAlpha = 1;
    }

    // Crackling Sniper Lightning Bolts
    for (const lt of this.lightnings) {
      const a = Math.max(0, lt.life / lt.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = lt.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      const segs = 6;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const px = lt.fromX + (lt.toX - lt.fromX) * t;
        const jitter = i === 0 || i === segs ? 0 : Math.sin(i * 4.7 + lt.seed + this.elapsed * 40) * 14;
        const py = lt.fromY + (lt.toY - lt.fromY) * t + jitter;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // Flying Parabolic Pixel Projectiles (Bakso, Arcane Orbs, Harpoons, Fireballs)
    for (const pr of this.projectiles) {
      const t = 1 - Math.max(0, pr.life / pr.maxLife);
      const px = pr.fromX + (pr.toX - pr.fromX) * t;
      const py = pr.fromY + (pr.toY - pr.fromY) * t - Math.sin(t * Math.PI) * pr.arcHeight;
      const s = pr.size;
      // Trail ghost
      const pt = Math.max(0, t - 0.14);
      const tx = pr.fromX + (pr.toX - pr.fromX) * pt;
      const ty = pr.fromY + (pr.toY - pr.fromY) * pt - Math.sin(pt * Math.PI) * pr.arcHeight;
      ctx.fillStyle = pr.color;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(Math.round(tx - s * 0.35), Math.round(ty - s * 0.35), Math.round(s * 0.7), Math.round(s * 0.7));
      ctx.globalAlpha = 1;
      // Crisp pixel projectile outline + core
      ctx.fillStyle = '#0d0914';
      ctx.fillRect(Math.round(px - s / 2 - 2), Math.round(py - s / 2 - 2), s + 4, s + 4);
      ctx.fillStyle = pr.color;
      ctx.fillRect(Math.round(px - s / 2), Math.round(py - s / 2), s, s);
      ctx.fillStyle = pr.coreColor;
      ctx.fillRect(Math.round(px - s * 0.25), Math.round(py - s * 0.25), Math.round(s * 0.5), Math.round(s * 0.5));
    }

    // Shockwaves
    for (const s of this.shockwaves) {
      const alpha = Math.max(0, s.life / s.maxLife);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(s.x, groundY - 40, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Sweeping Multi-Layered Pixel Crescent Blade Slashes!
    for (const sl of this.slashes) {
      const prog = 1 - Math.max(0, sl.life / sl.maxLife);
      const a = Math.max(0, 1 - prog);
      ctx.save();
      ctx.globalAlpha = a;
      const sweep = sl.dir < 0 ? Math.PI * 0.55 + prog * 0.6 : -Math.PI * 0.45 + prog * 0.6;
      const r = sl.size * (0.9 + prog * 0.4);
      // Outer colored blade crescent
      ctx.strokeStyle = sl.color;
      ctx.lineWidth = Math.max(4, 10 * a);
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, r, sweep, sweep + Math.PI * 0.72);
      ctx.stroke();
      // White hot inner edge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, 4 * a);
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, r - 3, sweep + 0.1, sweep + Math.PI * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp Pixel Impact Starburst Crosses (+)
    for (const st of this.impactStars) {
      const a = Math.max(0, st.life / st.maxLife);
      const sz = Math.round(st.size * (1.25 - a * 0.35));
      const rx = Math.round(st.x);
      const ry = Math.round(st.y);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = st.color;
      ctx.fillRect(rx - sz, ry - 2, sz * 2, 5);
      ctx.fillRect(rx - 2, ry - sz, 5, sz * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx - 4, ry - 4, 8, 8);
      ctx.restore();
    }

    // Floating Cat/Enemy Souls
    for (const soul of this.souls) {
      drawCatSoul(ctx, soul.x, soul.y, soul.life / soul.maxLife, soul.isEnemy);
    }

    // Particles & Floating text
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      if (p.text) {
        ctx.font = 'bold 12px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0d0917';
        ctx.fillText(p.text, Math.round(p.x) + 2, Math.round(p.y) + 2);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;

    ctx.restore(); // end world transform

    // Mini radar bar at top-center of canvas showing battle line
    this.drawMiniRadar(ctx, vw);

    ctx.restore();
  }

  private drawBaseHpBar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    hp: number,
    maxHp: number,
    color: string
  ) {
    const w = 78;
    const h = 10;
    const bx = Math.round(x - w / 2);
    ctx.fillStyle = '#14101c';
    ctx.fillRect(bx - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#332b42';
    ctx.fillRect(bx, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(bx, y, Math.max(0, Math.round((hp / maxHp) * w)), h);

    ctx.font = 'bold 10px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0d0917';
    ctx.fillText(`${Math.ceil(hp)}/${maxHp}`, x + 1, y - 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${Math.ceil(hp)}/${maxHp}`, x, y - 5);
  }

  private drawMiniRadar(ctx: CanvasRenderingContext2D, vw: number) {
    const rw = Math.min(200, vw * 0.36);
    const rx = Math.round((vw - rw) / 2);
    const ry = 10;

    ctx.fillStyle = 'rgba(18, 16, 28, 0.72)';
    ctx.fillRect(rx - 2, ry - 2, rw + 4, 12);
    ctx.strokeStyle = '#ffd94a';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx - 2, ry - 2, rw + 4, 12);

    // Viewport window indicator
    const vx0 = rx + (this.cameraX / this.laneWidth) * rw;
    const vWidth = Math.min(rw, (vw / this.laneWidth) * rw);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(Math.round(vx0), ry, Math.round(vWidth), 8);

    // Base markers
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(rx, ry, 5, 8);
    ctx.fillStyle = '#39c964';
    ctx.fillRect(rx + rw - 5, ry, 5, 8);

    // Entity dots
    for (const e of this.entities) {
      if (e.state === 'dead') continue;
      const dx = rx + (e.x / this.laneWidth) * rw;
      ctx.fillStyle = e.side === 'cat' ? '#4df2ff' : e.isBoss ? '#ff4081' : '#ff9429';
      const s = e.isBoss ? 5 : 3;
      ctx.fillRect(Math.round(dx - s / 2), ry + (e.side === 'cat' ? 4 : 1), s, s);
    }
  }
}
