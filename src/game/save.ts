import { CAT_UNIT_MAP, CAT_UNITS } from '../data/units';
import type { BaseUpgradeState, SaveData, TreasureGrade } from '../types';

const SAVE_KEY = 'pertarungan_kucing_save_v1';

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    xp: 500,
    ikanAsin: 300, // cukup buat 2x gacha awal biar seru!
    tiketGacha: 1,
    unlockedUnits: ['kampung', 'gendut', 'oyen', 'dukun'],
    unitLevels: {
      kampung: 1,
      gendut: 1,
      oyen: 1,
      dukun: 1,
    },
    useEvolvedForm: {},
    deck: ['kampung', 'gendut', 'oyen', 'dukun'],
    baseUpgrades: {
      walletLevel: 1,
      incomeLevel: 1,
      baseHpLevel: 1,
      cannonPowerLevel: 1,
      cannonChargeLevel: 1,
    },
    clearedStages: [],
    treasures: {},
    settings: {
      bgmEnabled: true,
      sfxEnabled: true,
    },
    stats: {
      totalWins: 0,
      totalGachaPulls: 0,
      enemiesDefeated: 0,
    },
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const def = createDefaultSave();
    const merged: SaveData = {
      ...def,
      ...parsed,
      baseUpgrades: {
        ...def.baseUpgrades,
        ...(parsed.baseUpgrades ?? {}),
      },
      settings: {
        ...def.settings,
        ...(parsed.settings ?? {}),
      },
      stats: {
        ...def.stats,
        ...(parsed.stats ?? {}),
      },
    };
    // Auto-grant Cozy Mage Cat ('dukun') to existing saves too so player enjoys their uploaded character immediately!
    if (!merged.unlockedUnits.includes('dukun')) {
      merged.unlockedUnits.push('dukun');
      merged.unitLevels.dukun = merged.unitLevels.dukun ?? 1;
      if (merged.deck.length < 10 && !merged.deck.includes('dukun')) {
        merged.deck.push('dukun');
      }
    }
    // Ensure valid deck entries
    merged.deck = merged.deck.filter((id) => merged.unlockedUnits.includes(id) && !!CAT_UNIT_MAP[id]);
    if (merged.deck.length === 0) {
      merged.deck = ['kampung'];
    }
    return merged;
  } catch {
    return createDefaultSave();
  }
}

export function writeSave(save: SaveData) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore quota errors
  }
}

export function resetSave(): SaveData {
  const fresh = createDefaultSave();
  writeSave(fresh);
  return fresh;
}

export function getBaseUpgradeCost(level: number): number {
  return Math.round(160 * Math.pow(level, 1.52));
}

export const BASE_UPGRADE_META: {
  key: keyof BaseUpgradeState;
  name: string;
  desc: string;
  maxLevel: number;
}[] = [
  {
    key: 'walletLevel',
    name: 'Dompet Kucing',
    desc: 'Meningkatkan kapasitas maksimal uang di dalam pertarungan.',
    maxLevel: 15,
  },
  {
    key: 'incomeLevel',
    name: 'Kucing Pekerja',
    desc: 'Mempercepat penghasilan uang otomatis setiap detik.',
    maxLevel: 15,
  },
  {
    key: 'baseHpLevel',
    name: 'Benteng Meong',
    desc: 'Menambah darah (HP) markas kucing agar makin kebal.',
    maxLevel: 15,
  },
  {
    key: 'cannonPowerLevel',
    name: 'Daya Meriam Meong',
    desc: 'Meningkatkan damage laser Meriam Meong ke seluruh musuh.',
    maxLevel: 15,
  },
  {
    key: 'cannonChargeLevel',
    name: 'Isi Ulang Meriam',
    desc: 'Mempercepat waktu isi ulang Meriam Meong.',
    maxLevel: 15,
  },
];

export function getTreasureBonuses(treasures: Record<number, TreasureGrade>) {
  const totalPoints = Object.values(treasures).reduce<number>((sum, g) => sum + g, 0);
  // Up to 30 points (10 stages * 3 gold) -> up to +45% HP/ATK & +30% money!
  return {
    totalPoints,
    maxPoints: 30,
    catStatMult: 1 + totalPoints * 0.015,
    incomeMult: 1 + totalPoints * 0.01,
  };
}

export interface GachaPullResult {
  unitId: string;
  isNew: boolean;
  newLevel: number;
  bonusXp: number;
}

export function rollGacha(save: SaveData): GachaPullResult {
  const gachaPool = CAT_UNITS.filter((u) => u.unlockSource === 'gacha');
  const roll = Math.random();
  let chosenPool = gachaPool.filter((u) => u.rarity === 'Langka');

  if (roll < 0.09) {
    // 9% Uber Rare!
    chosenPool = gachaPool.filter((u) => u.rarity === 'Uber Langka');
  } else if (roll < 0.38) {
    // 29% Super Rare!
    chosenPool = gachaPool.filter((u) => u.rarity === 'Super Langka');
  }

  const picked = chosenPool[Math.floor(Math.random() * chosenPool.length)] ?? gachaPool[0];
  const isNew = !save.unlockedUnits.includes(picked.id);

  let bonusXp = 0;
  if (isNew) {
    save.unlockedUnits.push(picked.id);
    save.unitLevels[picked.id] = 1;
    if (save.deck.length < 10) {
      save.deck.push(picked.id);
    }
  } else {
    const cur = save.unitLevels[picked.id] ?? 1;
    if (cur < 20) {
      save.unitLevels[picked.id] = cur + 1;
    } else {
      bonusXp = 1500;
      save.xp += bonusXp;
    }
  }

  save.stats.totalGachaPulls += 1;
  writeSave(save);

  return {
    unitId: picked.id,
    isNew,
    newLevel: save.unitLevels[picked.id] ?? 1,
    bonusXp,
  };
}
