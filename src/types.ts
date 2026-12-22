export type Trait = 'normal' | 'merah' | 'hitam' | 'terbang' | 'bos';

export type Rarity = 'Dasar' | 'Langka' | 'Super Langka' | 'Uber Langka';

export type AbilityType =
  | 'strong_vs'
  | 'massive_vs'
  | 'slow'
  | 'freeze'
  | 'knockback'
  | 'crit'
  | 'tank_vs';

export interface UnitAbility {
  type: AbilityType;
  targetTrait?: Trait; // undefined = semua musuh
  chance?: number; // 0..1
  duration?: number; // detik (untuk slow/freeze)
  label: string;
}

export interface UnitForm {
  name: string;
  title: string;
  spriteKey: string;
  desc: string;
  hpMult?: number;
  atkMult?: number;
  speedBonus?: number;
  rangeBonus?: number;
}

export interface CatUnitDef {
  id: string;
  rarity: Rarity;
  cost: number;
  cooldown: number; // detik
  baseHp: number;
  baseAtk: number;
  range: number; // piksel dunia
  speed: number; // piksel per detik
  attackCooldown: number; // detik antar serangan
  attackWindup: number; // detik animasi sebelum hit
  areaAttack: boolean;
  kbCount: number; // jumlah knockback sebelum mati
  width: number;
  height: number;
  unlockSource: 'starter' | 'stage' | 'gacha';
  unlockStageId?: number;
  abilities: UnitAbility[];
  normal: UnitForm;
  evolved: UnitForm;
}

export interface EnemyDef {
  id: string;
  name: string;
  spriteKey: string;
  traits: Trait[];
  hp: number;
  atk: number;
  range: number;
  speed: number;
  attackCooldown: number;
  attackWindup: number;
  areaAttack: boolean;
  kbCount: number;
  bounty: number; // uang battle saat mati
  width: number;
  height: number;
  isBoss?: boolean;
  knockbackChance?: number;
  slowChance?: number;
}

export interface EnemySpawnRule {
  enemyId: string;
  startDelay: number; // detik sejak mulai
  interval: number; // detik antar spawn (0 = sekali)
  count: number; // -1 = tak terbatas
  baseHpTrigger?: number; // 0..1 (misal 0.99 atau 0.85 saat base musuh diserang)
  hpMult?: number;
  atkMult?: number;
  isBossWave?: boolean;
}

export type BiomeId =
  | 'gang'
  | 'warung'
  | 'pasar'
  | 'sawah'
  | 'pelabuhan'
  | 'lapangan'
  | 'hutan'
  | 'jembatan'
  | 'merapi'
  | 'istana';

export interface StageDef {
  id: number;
  name: string;
  subtitle: string;
  biome: BiomeId;
  enemyBaseHp: number;
  laneWidth: number;
  xpReward: number;
  firstClearFish: number; // Ikan Asin bonus clear pertama
  unlockUnitId?: string;
  previewEnemies: string[];
  bossId?: string;
  spawns: EnemySpawnRule[];
}

export type TreasureGrade = 0 | 1 | 2 | 3; // 0: belum, 1: Perunggu, 2: Perak, 3: Emas

export interface BaseUpgradeState {
  walletLevel: number; // kapasitas & start dompet
  incomeLevel: number; // kecepatan regenerasi uang
  baseHpLevel: number; // HP markas kucing
  cannonPowerLevel: number; // damage meriam meong
  cannonChargeLevel: number; // kecepatan isi ulang meriam
}

export interface SaveData {
  version: number;
  xp: number;
  ikanAsin: number; // mata uang gacha
  tiketGacha: number;
  unlockedUnits: string[];
  unitLevels: Record<string, number>;
  useEvolvedForm: Record<string, boolean>;
  deck: string[]; // maksimal 10 slot
  baseUpgrades: BaseUpgradeState;
  clearedStages: number[];
  treasures: Record<number, TreasureGrade>;
  settings: {
    bgmEnabled: boolean;
    sfxEnabled: boolean;
  };
  stats: {
    totalWins: number;
    totalGachaPulls: number;
    enemiesDefeated: number;
  };
}

export interface BattleEntity {
  uid: number;
  side: 'cat' | 'enemy';
  defId: string;
  name: string;
  spriteKey: string;
  evolved?: boolean;
  x: number;
  yOffset: number;
  hp: number;
  maxHp: number;
  atk: number;
  range: number;
  speed: number;
  attackCooldown: number;
  attackWindup: number;
  areaAttack: boolean;
  kbCount: number;
  kbRemaining: number;
  nextKbHp: number;
  width: number;
  height: number;
  traits: Trait[];
  abilities: UnitAbility[];
  bounty: number;
  isBoss: boolean;
  knockbackChance?: number;
  slowChance?: number;

  // Runtime states
  state: 'walk' | 'windup' | 'recover' | 'kb' | 'dead';
  stateTimer: number;
  attackReadyTimer: number;
  animTime: number;
  kbVelX: number;
  kbVelY: number;
  slowTimer: number;
  freezeTimer: number;
  flashTimer: number;
  hasDealtHit: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  text?: string;
}

export interface BeamEffect {
  x: number;
  timer: number;
  duration: number;
  width: number;
}

export interface ShockwaveEffect {
  x: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface BattleResult {
  victory: boolean;
  stageId: number;
  xpEarned: number;
  ikanAsinEarned: number;
  firstClear: boolean;
  unlockedUnitId?: string;
  treasureDropped?: TreasureGrade;
  enemiesDefeated: number;
  durationSec: number;
}
