import { audio } from '../audio/chiptune';
import { ENEMY_MAP } from '../data/enemies';
import { STAGE_MAP, STAGES } from '../data/stages';
import {
  CAT_UNIT_MAP,
  CAT_UNITS,
  getUnitStatsAtLevel,
  getUnitUpgradeCost,
} from '../data/units';
import { BattleEngine, type HudSnapshot } from '../game/engine';
import {
  BASE_UPGRADE_META,
  getBaseUpgradeCost,
  getTreasureBonuses,
  loadSave,
  resetSave,
  rollGacha,
  writeSave,
  type GachaPullResult,
} from '../game/save';
import { getSpriteDataUrl } from '../graphics/pixelSprites';
import type { BattleResult, SaveData, TreasureGrade } from '../types';

type ScreenMode = 'title' | 'hub' | 'battle';
type HubTab = 'map' | 'deck' | 'upgrade' | 'gacha';
type UpgradeSubTab = 'units' | 'base';

export class PertarunganKucingApp {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenMode = 'title';
  private hubTab: HubTab = 'map';
  private upgradeSubTab: UpgradeSubTab = 'units';
  private selectedStageId = 1;
  private lastGachaResults: GachaPullResult[] = [];
  private activeEngine: BattleEngine | null = null;
  private activeStageId = 1;
  private battleResult: BattleResult | null = null;
  private showPauseModal = false;

  // Live battle HUD DOM references (updated without full re-render for silky 60fps tap feel)
  private hudRefs: {
    moneyVal?: HTMLElement;
    moneySub?: HTMLElement;
    workerBtn?: HTMLButtonElement;
    workerLvl?: HTMLElement;
    workerCost?: HTMLElement;
    cannonBtn?: HTMLButtonElement;
    cannonFill?: HTMLElement;
    cannonPct?: HTMLElement;
    speedBtn?: HTMLButtonElement;
    bossBanner?: HTMLElement;
    deploySlots: Map<
      string,
      {
        btn: HTMLButtonElement;
        cdMask: HTMLElement;
        cdBar: HTMLElement;
      }
    >;
  } = { deploySlots: new Map() };

  private keyHandlerBound: (e: KeyboardEvent) => void;

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadSave();
    audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);

    // Select highest unlocked stage by default
    this.selectedStageId = this.getHighestUnlockedStageId();

    this.keyHandlerBound = (e) => this.handleBattleKey(e);
    window.addEventListener('keydown', this.keyHandlerBound);

    this.render();
  }

  private getHighestUnlockedStageId(): number {
    if (this.save.clearedStages.length === 0) return 1;
    const maxCleared = Math.max(...this.save.clearedStages);
    return Math.min(STAGES.length, maxCleared + 1);
  }

  private isStageUnlocked(stageId: number): boolean {
    if (stageId === 1) return true;
    return this.save.clearedStages.includes(stageId - 1);
  }

  private handleBattleKey(e: KeyboardEvent) {
    if (this.screen !== 'battle' || !this.activeEngine || this.battleResult) return;
    if (e.key === 'Escape') {
      this.toggleBattlePause();
      return;
    }
    if (this.showPauseModal) return;

    const k = e.key.toLowerCase();
    if (k === 'w') {
      this.activeEngine.upgradeWorker();
    } else if (k === ' ') {
      e.preventDefault();
      this.activeEngine.fireCannon();
    } else if (k === 'arrowleft' || k === 'a') {
      this.activeEngine.panCamera(-90);
    } else if (k === 'arrowright' || k === 'd') {
      this.activeEngine.panCamera(90);
    } else {
      const slotKeys = ['1', '2', '3', '4', '5', 'q', 'e', 'r', 't', 'y'];
      const idx = slotKeys.indexOf(k);
      if (idx >= 0 && idx < this.save.deck.length) {
        this.activeEngine.deployUnit(this.save.deck[idx]);
      }
    }
  }

  private render() {
    if (this.screen !== 'battle' && this.activeEngine) {
      this.activeEngine.destroy();
      this.activeEngine = null;
    }

    if (this.screen === 'title') {
      this.renderTitleScreen();
    } else if (this.screen === 'hub') {
      this.renderHubScreen();
    } else {
      this.renderBattleScreen();
    }
  }

  // ==================== TITLE SCREEN ====================
  private renderTitleScreen() {
    const paradeKeys = [
      'cat_kampung',
      'cat_gendut',
      'cat_oyen',
      'cat_ojek',
      'cat_ninja',
      'cat_meongzilla',
    ];
    const imgs = paradeKeys
      .map((k) => `<img class="pixel-art" src="${getSpriteDataUrl(k)}" alt="${k}" />`)
      .join('');

    this.root.innerHTML = `
      <div class="screen title-screen">
        <div class="title-badge">EDISI PIXEL NUSANTARA v1.0</div>
        <h1 class="title-logo">PERTARUNGAN<br/>KUCING</h1>
        <p class="title-sub">Pimpin Pasukan Kucing Oyen, Gendut & Meongzilla Rebut Nusantara!</p>
        <div class="title-parade">${imgs}</div>
        <div class="title-actions">
          <button class="px-btn green" id="btn-start" style="font-size:16px;padding:12px 26px;">
            ▶ ${this.save.clearedStages.length > 0 ? 'LANJUTKAN PERANG' : 'MULAI PERANG'}
          </button>
          <button class="px-btn dark" id="btn-title-bgm">
            BGM: ${this.save.settings.bgmEnabled ? 'ON' : 'OFF'}
          </button>
          <button class="px-btn dark" id="btn-title-sfx">
            SFX: ${this.save.settings.sfxEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <div style="font-size:11px;color:#fff3d6;opacity:0.88;margin-top:4px;">
          Stage Selesai: ${this.save.clearedStages.length}/${STAGES.length} • Unit Terbuka: ${this.save.unlockedUnits.length}/${CAT_UNITS.length}
        </div>
      </div>
    `;

    this.root.querySelector('#btn-start')?.addEventListener('click', () => {
      audio.unlock();
      audio.playClick();
      audio.playTrack('menu');
      this.screen = 'hub';
      this.render();
    });

    this.root.querySelector('#btn-title-bgm')?.addEventListener('click', () => {
      audio.unlock();
      this.save.settings.bgmEnabled = !this.save.settings.bgmEnabled;
      audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);
      writeSave(this.save);
      this.renderTitleScreen();
    });

    this.root.querySelector('#btn-title-sfx')?.addEventListener('click', () => {
      audio.unlock();
      this.save.settings.sfxEnabled = !this.save.settings.sfxEnabled;
      audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);
      writeSave(this.save);
      if (this.save.settings.sfxEnabled) audio.playClick();
      this.renderTitleScreen();
    });
  }

  // ==================== HUB SCREEN ====================
  private renderHubScreen() {
    const treasure = getTreasureBonuses(this.save.treasures);

    this.root.innerHTML = `
      <div class="screen">
        <div class="top-bar">
          <div class="top-bar-left">
            <button class="px-btn dark sm" id="btn-back-title">⌂</button>
            <div class="resource-pill xp"><span class="lbl">XP</span> ${this.save.xp.toLocaleString('id-ID')}</div>
            <div class="resource-pill fish"><span class="lbl">IKAN ASIN</span> ${this.save.ikanAsin.toLocaleString('id-ID')}</div>
            <div class="resource-pill ticket"><span class="lbl">TIKET</span> ${this.save.tiketGacha}</div>
          </div>
          <div class="top-bar-right">
            <div class="resource-pill" title="Bonus Harta Karun ke Stat & Uang">
              <span class="lbl">HARTA</span> ${treasure.totalPoints}/${treasure.maxPoints} (+${Math.round((treasure.catStatMult - 1) * 100)}%)
            </div>
            <button class="px-btn dark sm" id="btn-hub-bgm">♪ ${this.save.settings.bgmEnabled ? 'ON' : 'OFF'}</button>
            <button class="px-btn dark sm" id="btn-hub-sfx">🔊 ${this.save.settings.sfxEnabled ? 'ON' : 'OFF'}</button>
          </div>
        </div>

        <div class="nav-tabs">
          <button class="nav-tab ${this.hubTab === 'map' ? 'active' : ''}" data-tab="map">🗺 PETA (${this.save.clearedStages.length}/10)</button>
          <button class="nav-tab ${this.hubTab === 'deck' ? 'active' : ''}" data-tab="deck">⚔ FORMASI (${this.save.deck.length}/10)</button>
          <button class="nav-tab ${this.hubTab === 'upgrade' ? 'active' : ''}" data-tab="upgrade">⬆ UPGRADE</button>
          <button class="nav-tab ${this.hubTab === 'gacha' ? 'active' : ''}" data-tab="gacha">🎲 GACHA</button>
        </div>

        <div class="main-content" id="hub-content"></div>
      </div>
    `;

    this.root.querySelector('#btn-back-title')?.addEventListener('click', () => {
      audio.playClick();
      audio.playTrack('none');
      this.screen = 'title';
      this.render();
    });

    this.root.querySelector('#btn-hub-bgm')?.addEventListener('click', () => {
      this.save.settings.bgmEnabled = !this.save.settings.bgmEnabled;
      audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);
      if (this.save.settings.bgmEnabled) audio.playTrack('menu');
      writeSave(this.save);
      this.renderHubScreen();
    });

    this.root.querySelector('#btn-hub-sfx')?.addEventListener('click', () => {
      this.save.settings.sfxEnabled = !this.save.settings.sfxEnabled;
      audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);
      writeSave(this.save);
      if (this.save.settings.sfxEnabled) audio.playClick();
      this.renderHubScreen();
    });

    this.root.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        this.hubTab = btn.dataset.tab as HubTab;
        this.renderHubScreen();
      });
    });

    const content = this.root.querySelector('#hub-content') as HTMLElement;
    if (this.hubTab === 'map') this.renderMapTab(content);
    else if (this.hubTab === 'deck') this.renderDeckTab(content);
    else if (this.hubTab === 'upgrade') this.renderUpgradeTab(content);
    else this.renderGachaTab(content);
  }

  private renderTreasureBadge(grade: TreasureGrade): string {
    if (grade === 3) return `<span class="treasure-badge treasure-3">★ EMAS</span>`;
    if (grade === 2) return `<span class="treasure-badge treasure-2">★ PERAK</span>`;
    if (grade === 1) return `<span class="treasure-badge treasure-1">★ PERUNGGU</span>`;
    return `<span style="font-size:10px;color:#787091;">Belum ada harta</span>`;
  }

  // -------------------- MAP TAB --------------------
  private renderMapTab(container: HTMLElement) {
    const selectedStage = STAGE_MAP[this.selectedStageId] ?? STAGES[0];
    const selectedCleared = this.save.clearedStages.includes(selectedStage.id);
    const selectedTreasure = this.save.treasures[selectedStage.id] ?? 0;

    const nodesHtml = STAGES.map((st) => {
      const unlocked = this.isStageUnlocked(st.id);
      const cleared = this.save.clearedStages.includes(st.id);
      const tGrade = this.save.treasures[st.id] ?? 0;
      const isSelected = st.id === selectedStage.id;
      return `
        <button class="stage-node ${isSelected ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${st.bossId ? 'boss' : ''}" data-stage="${st.id}" ${!unlocked ? 'disabled' : ''}>
          <div class="stage-num">
            <span>STAGE ${st.id}${st.bossId ? ' • BOS' : ''}</span>
            <span>${cleared ? '✓' : unlocked ? '●' : '🔒'}</span>
          </div>
          <div class="stage-title">${st.name}</div>
          <div>${tGrade > 0 ? this.renderTreasureBadge(tGrade) : `<span style="font-size:10px;color:#9f97b8;">HP Markas: ${st.enemyBaseHp}</span>`}</div>
        </button>
      `;
    }).join('');

    const enemyChips = selectedStage.previewEnemies
      .map((eid) => {
        const e = ENEMY_MAP[eid];
        if (!e) return '';
        return `
          <div class="enemy-chip">
            <img class="pixel-art" src="${getSpriteDataUrl(e.spriteKey)}" alt="${e.name}" />
            <div>
              <div style="font-weight:900;color:${e.isBoss ? '#ff6b81' : '#f8f5ef'};">${e.name}</div>
              <div style="font-size:9px;color:#b5aec9;">${e.traits.join(', ').toUpperCase()}</div>
            </div>
          </div>
        `;
      })
      .join('');

    const unlockUnit = selectedStage.unlockUnitId
      ? CAT_UNIT_MAP[selectedStage.unlockUnitId]
      : undefined;

    container.innerHTML = `
      <div class="map-layout">
        <div class="stage-list">${nodesHtml}</div>
        <div class="px-panel stage-detail">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span style="font-size:11px;color:var(--accent-cyan);font-weight:900;">STAGE ${selectedStage.id} / ${STAGES.length}</span>
              ${this.renderTreasureBadge(selectedTreasure)}
            </div>
            <h2 style="margin:0;font-size:20px;color:var(--accent-gold);">${selectedStage.name}</h2>
            <div style="font-size:12px;color:var(--text-muted);">${selectedStage.subtitle}</div>

            <div style="font-size:11px;margin-top:4px;font-weight:900;color:#fff;">MUSUH DI STAGE INI:</div>
            <div class="enemy-preview-row">${enemyChips}</div>

            <div class="reward-box" style="text-align:left;font-size:12px;">
              <div><strong>HP Markas Musuh:</strong> ${selectedStage.enemyBaseHp.toLocaleString('id-ID')}</div>
              <div><strong>Hadiah XP:</strong> +${selectedStage.xpReward.toLocaleString('id-ID')} XP ${!selectedCleared ? '(Bonus 1.5x Clear Pertama!)' : ''}</div>
              <div><strong>Hadiah Ikan Asin:</strong> +${!selectedCleared ? selectedStage.firstClearFish : 15} Ikan Asin</div>
              ${
                unlockUnit
                  ? `<div style="color:var(--accent-green);"><strong>Hadiah Unit Baru:</strong> ${unlockUnit.normal.name} ${this.save.unlockedUnits.includes(unlockUnit.id) ? '(Sudah Terbuka)' : '(Clear Pertama!)'}</div>`
                  : ''
              }
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
            <button class="px-btn green" id="btn-launch-battle" style="width:100%;font-size:15px;padding:12px;">
              ⚔ SERBU ${selectedStage.name.toUpperCase()}!
            </button>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);">
              <span>Formasi Aktif: ${this.save.deck.length} Kucing</span>
              <button class="px-btn red sm" id="btn-reset-save">Reset Save</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('.stage-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        this.selectedStageId = Number(btn.dataset.stage);
        this.renderHubScreen();
      });
    });

    container.querySelector('#btn-launch-battle')?.addEventListener('click', () => {
      audio.unlock();
      audio.playClick();
      this.startBattle(selectedStage.id);
    });

    container.querySelector('#btn-reset-save')?.addEventListener('click', () => {
      if (window.confirm('Yakin mau reset semua progres, XP, dan unit?')) {
        this.save = resetSave();
        this.selectedStageId = 1;
        this.lastGachaResults = [];
        this.renderHubScreen();
      }
    });
  }

  // -------------------- DECK / FORMASI TAB --------------------
  private renderDeckTab(container: HTMLElement) {
    const slotsHtml = Array.from({ length: 10 }, (_, idx) => {
      const unitId = this.save.deck[idx];
      if (!unitId) {
        return `<div class="deck-slot">SLOT ${idx + 1}<br/><span style="color:#6d648c;">Kosong</span></div>`;
      }
      const def = CAT_UNIT_MAP[unitId];
      const lv = this.save.unitLevels[unitId] ?? 1;
      const useEvo = this.save.useEvolvedForm[unitId] ?? lv >= 10;
      const stats = getUnitStatsAtLevel(def, lv, useEvo);
      return `
        <button class="deck-slot filled" data-unequip="${unitId}" title="Klik untuk lepas dari formasi">
          <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
          <div style="font-weight:900;line-height:1.1;">${stats.name}</div>
          <div style="color:var(--accent-gold);">Rp${def.cost}</div>
        </button>
      `;
    }).join('');

    const cardsHtml = CAT_UNITS.map((u) => {
      const unlocked = this.save.unlockedUnits.includes(u.id);
      const inDeck = this.save.deck.includes(u.id);
      const lv = this.save.unitLevels[u.id] ?? 1;
      const canEvo = lv >= 10;
      const useEvo = this.save.useEvolvedForm[u.id] ?? canEvo;
      const stats = getUnitStatsAtLevel(u, lv, useEvo);
      const rarityClass =
        u.rarity === 'Uber Langka'
          ? 'rarity-Uber'
          : u.rarity === 'Super Langka'
            ? 'rarity-Super'
            : u.rarity === 'Langka'
              ? 'rarity-Langka'
              : 'rarity-Dasar';

      const unlockHint =
        u.unlockSource === 'stage'
          ? `Buka di Stage ${u.unlockStageId}`
          : u.unlockSource === 'gacha'
            ? 'Buka lewat Gacha Ikan Asin'
            : 'Unit Awal';

      return `
        <div class="unit-card ${unlocked ? '' : 'locked'}">
          <div class="unit-card-head">
            <div class="unit-avatar">
              <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
            </div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <span class="rarity-tag ${rarityClass}">${u.rarity}</span>
                ${unlocked ? `<span style="font-size:11px;font-weight:900;color:var(--accent-cyan);">LV.${lv}</span>` : `<span style="font-size:10px;color:#ff8585;">🔒 TERKUNCI</span>`}
              </div>
              <div style="font-size:13px;font-weight:900;margin-top:3px;">${stats.name}</div>
              <div style="font-size:10px;color:var(--text-muted);">${stats.title}</div>
            </div>
          </div>

          <div class="stat-mini-grid">
            <div>HP: <strong>${stats.hp}</strong></div>
            <div>ATK: <strong>${stats.atk}</strong></div>
            <div>BIAYA: <strong style="color:var(--accent-gold);">Rp${u.cost}</strong></div>
            <div>TIPE: <strong>${u.areaAttack ? 'AREA' : 'TUNGGAL'}</strong></div>
          </div>

          <div>
            ${u.abilities.map((a) => `<span class="ability-tag">${a.label}</span>`).join('')}
          </div>

          <div style="display:flex;gap:6px;margin-top:auto;">
            ${
              unlocked
                ? `
                  <button class="px-btn ${inDeck ? 'red' : 'green'} sm" style="flex:1;" data-toggle-deck="${u.id}">
                    ${inDeck ? 'LEPAS' : '+ MASUKKAN'}
                  </button>
                  ${
                    canEvo
                      ? `<button class="px-btn purple sm" data-toggle-evo="${u.id}">${useEvo ? 'EVOLUSI ★' : 'NORMAL'}</button>`
                      : ''
                  }
                `
                : `<div style="font-size:11px;color:var(--accent-gold);">${unlockHint}</div>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="px-panel" style="padding:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong style="font-size:13px;color:var(--accent-gold);">FORMASI TEMPUR AKTIF (${this.save.deck.length}/10)</strong>
          <span style="font-size:11px;color:var(--text-muted);">Klik slot untuk melepas</span>
        </div>
        <div class="deck-strip">${slotsHtml}</div>
      </div>

      <div class="unit-grid">${cardsHtml}</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-unequip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.unequip!;
        if (this.save.deck.length <= 1) return;
        audio.playClick();
        this.save.deck = this.save.deck.filter((x) => x !== id);
        writeSave(this.save);
        this.renderHubScreen();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-toggle-deck]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleDeck!;
        audio.playClick();
        if (this.save.deck.includes(id)) {
          if (this.save.deck.length <= 1) return;
          this.save.deck = this.save.deck.filter((x) => x !== id);
        } else {
          if (this.save.deck.length >= 10) return;
          this.save.deck.push(id);
        }
        writeSave(this.save);
        this.renderHubScreen();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-toggle-evo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleEvo!;
        audio.playClick();
        const cur = this.save.useEvolvedForm[id] ?? true;
        this.save.useEvolvedForm[id] = !cur;
        writeSave(this.save);
        this.renderHubScreen();
      });
    });
  }

  // -------------------- UPGRADE TAB --------------------
  private renderUpgradeTab(container: HTMLElement) {
    const subTabs = `
      <div style="display:flex;gap:8px;">
        <button class="px-btn ${this.upgradeSubTab === 'units' ? 'orange' : 'dark'} sm" id="sub-units">UNIT KUCING (EVOLUSI DI LV.10)</button>
        <button class="px-btn ${this.upgradeSubTab === 'base' ? 'orange' : 'dark'} sm" id="sub-base">MARKAS & EKONOMI</button>
      </div>
    `;

    let bodyHtml = '';
    if (this.upgradeSubTab === 'units') {
      const unlockedUnits = CAT_UNITS.filter((u) => this.save.unlockedUnits.includes(u.id));
      bodyHtml = `<div class="unit-grid">${unlockedUnits
        .map((u) => {
          const lv = this.save.unitLevels[u.id] ?? 1;
          const maxed = lv >= 20;
          const cost = getUnitUpgradeCost(u, lv);
          const canAfford = !maxed && this.save.xp >= cost;
          const useEvo = this.save.useEvolvedForm[u.id] ?? lv >= 10;
          const stats = getUnitStatsAtLevel(u, lv, useEvo);
          const nextStats = getUnitStatsAtLevel(u, Math.min(20, lv + 1), lv + 1 >= 10);

          return `
            <div class="unit-card">
              <div class="unit-card-head">
                <div class="unit-avatar">
                  <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
                </div>
                <div style="flex:1;">
                  <div style="font-weight:900;font-size:13px;">${stats.name}</div>
                  <div style="font-size:11px;color:var(--accent-cyan);font-weight:900;">LEVEL ${lv} / 20 ${lv >= 10 ? '★ EVOLUSI' : ''}</div>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${stats.desc}</div>
                </div>
              </div>
              <div class="stat-mini-grid">
                <div>HP: <strong>${stats.hp}</strong>${!maxed ? ` → <span style="color:var(--accent-green);">${nextStats.hp}</span>` : ''}</div>
                <div>ATK: <strong>${stats.atk}</strong>${!maxed ? ` → <span style="color:var(--accent-green);">${nextStats.atk}</span>` : ''}</div>
              </div>
              ${
                lv === 9
                  ? `<div style="font-size:10px;color:var(--accent-gold);font-weight:900;">⚡ Level berikutnya EVOLUSI jadi ${u.evolved.name}!</div>`
                  : ''
              }
              <button class="px-btn ${canAfford ? 'cyan' : 'dark'} sm" data-upgrade-unit="${u.id}" ${!canAfford ? 'disabled' : ''}>
                ${maxed ? 'LEVEL MAKSIMAL' : `UPGRADE (${cost.toLocaleString('id-ID')} XP)`}
              </button>
            </div>
          `;
        })
        .join('')}</div>`;
    } else {
      bodyHtml = `<div class="unit-grid">${BASE_UPGRADE_META.map((meta) => {
        const lv = this.save.baseUpgrades[meta.key];
        const maxed = lv >= meta.maxLevel;
        const cost = getBaseUpgradeCost(lv);
        const canAfford = !maxed && this.save.xp >= cost;
        return `
          <div class="unit-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:14px;color:var(--accent-gold);">${meta.name}</strong>
              <span style="font-size:12px;color:var(--accent-cyan);font-weight:900;">LV.${lv}/${meta.maxLevel}</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);">${meta.desc}</div>
            <button class="px-btn ${canAfford ? 'green' : 'dark'} sm" data-upgrade-base="${meta.key}" ${!canAfford ? 'disabled' : ''}>
              ${maxed ? 'MAKSIMAL' : `UPGRADE (${cost.toLocaleString('id-ID')} XP)`}
            </button>
          </div>
        `;
      }).join('')}</div>`;
    }

    container.innerHTML = `${subTabs}${bodyHtml}`;

    container.querySelector('#sub-units')?.addEventListener('click', () => {
      audio.playClick();
      this.upgradeSubTab = 'units';
      this.renderHubScreen();
    });

    container.querySelector('#sub-base')?.addEventListener('click', () => {
      audio.playClick();
      this.upgradeSubTab = 'base';
      this.renderHubScreen();
    });

    container.querySelectorAll<HTMLButtonElement>('[data-upgrade-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.upgradeUnit!;
        const def = CAT_UNIT_MAP[id];
        const lv = this.save.unitLevels[id] ?? 1;
        if (!def || lv >= 20) return;
        const cost = getUnitUpgradeCost(def, lv);
        if (this.save.xp < cost) return;
        this.save.xp -= cost;
        this.save.unitLevels[id] = lv + 1;
        if (lv + 1 === 10) {
          this.save.useEvolvedForm[id] = true;
        }
        audio.playUpgrade();
        writeSave(this.save);
        this.renderHubScreen();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-upgrade-base]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.upgradeBase as keyof SaveData['baseUpgrades'];
        const meta = BASE_UPGRADE_META.find((m) => m.key === key);
        if (!meta) return;
        const lv = this.save.baseUpgrades[key];
        if (lv >= meta.maxLevel) return;
        const cost = getBaseUpgradeCost(lv);
        if (this.save.xp < cost) return;
        this.save.xp -= cost;
        this.save.baseUpgrades[key] = lv + 1;
        audio.playUpgrade();
        writeSave(this.save);
        this.renderHubScreen();
      });
    });
  }

  // -------------------- GACHA TAB --------------------
  private renderGachaTab(container: HTMLElement) {
    const gachaPool = CAT_UNITS.filter((u) => u.unlockSource === 'gacha');
    const resultsHtml =
      this.lastGachaResults.length > 0
        ? `
          <div class="px-panel" style="padding:12px;">
            <strong style="font-size:13px;color:var(--accent-gold);">HASIL GACHA TERAKHIR:</strong>
            <div class="gacha-results-grid" style="margin-top:8px;">
              ${this.lastGachaResults
                .map((res) => {
                  const u = CAT_UNIT_MAP[res.unitId];
                  const isUber = u.rarity === 'Uber Langka';
                  return `
                    <div class="gacha-pull-card ${isUber ? 'uber' : ''}">
                      <span class="rarity-tag ${isUber ? 'rarity-Uber' : u.rarity === 'Super Langka' ? 'rarity-Super' : 'rarity-Langka'}">${u.rarity}</span>
                      <img class="pixel-art" style="width:52px;height:52px;object-fit:contain;" src="${getSpriteDataUrl(u.normal.spriteKey)}" alt="${u.normal.name}" />
                      <div style="font-size:12px;font-weight:900;">${u.normal.name}</div>
                      <div style="font-size:10px;color:${res.isNew ? 'var(--accent-green)' : 'var(--accent-cyan)'};font-weight:900;">
                        ${res.isNew ? '★ UNIT BARU!' : res.bonusXp > 0 ? `+${res.bonusXp} XP` : `DUPLIKAT → LV.${res.newLevel}!`}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : `
          <div class="px-panel" style="padding:12px;">
            <strong style="font-size:13px;color:var(--accent-gold);">DAFTAR KUCING GACHA:</strong>
            <div class="gacha-results-grid" style="margin-top:8px;">
              ${gachaPool
                .map((u) => {
                  const owned = this.save.unlockedUnits.includes(u.id);
                  return `
                    <div class="gacha-pull-card ${u.rarity === 'Uber Langka' ? 'uber' : ''}">
                      <span class="rarity-tag ${u.rarity === 'Uber Langka' ? 'rarity-Uber' : u.rarity === 'Super Langka' ? 'rarity-Super' : 'rarity-Langka'}">${u.rarity}</span>
                      <img class="pixel-art" style="width:46px;height:46px;object-fit:contain;" src="${getSpriteDataUrl(u.normal.spriteKey)}" alt="${u.normal.name}" />
                      <div style="font-size:11px;font-weight:900;">${u.normal.name}</div>
                      <div style="font-size:10px;color:${owned ? 'var(--accent-green)' : 'var(--text-muted)'};">${owned ? '✓ Dimiliki' : 'Belum punya'}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;

    container.innerHTML = `
      <div class="gacha-stage">
        <div class="px-panel gacha-machine">
          <div style="font-size:11px;color:var(--accent-cyan);font-weight:900;">MESIN KAPSUL NUSANTARA</div>
          <div class="capsule-icon"></div>
          <div style="font-size:12px;color:var(--text-muted);">
            Peluang: <strong style="color:var(--accent-gold);">Uber 9%</strong> • <strong style="color:#c084fc;">Super 29%</strong> • <strong>Langka 62%</strong>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
            ${
              this.save.tiketGacha > 0
                ? `<button class="px-btn purple" id="btn-pull-ticket">🎟 PUTAR PAKAI 1 TIKET GACHA (${this.save.tiketGacha})</button>`
                : ''
            }
            <button class="px-btn orange" id="btn-pull-1" ${this.save.ikanAsin < 150 ? 'disabled' : ''}>
              🐟 PUTAR 1× (150 IKAN ASIN)
            </button>
            <button class="px-btn" id="btn-pull-5" ${this.save.ikanAsin < 650 ? 'disabled' : ''}>
              ★ PUTAR 5× HEMAT (650 IKAN ASIN)
            </button>
          </div>
          <div style="font-size:10px;color:var(--text-muted);">
            Selesaikan Stage di Peta untuk dapat banyak Ikan Asin!
          </div>
        </div>
        ${resultsHtml}
      </div>
    `;

    const doPull = (count: number, costFish: number, useTicket = false) => {
      if (useTicket) {
        if (this.save.tiketGacha < 1) return;
        this.save.tiketGacha -= 1;
      } else {
        if (this.save.ikanAsin < costFish) return;
        this.save.ikanAsin -= costFish;
      }
      const pulled: GachaPullResult[] = [];
      let gotUber = false;
      for (let i = 0; i < count; i++) {
        const res = rollGacha(this.save);
        pulled.push(res);
        if (CAT_UNIT_MAP[res.unitId]?.rarity === 'Uber Langka') gotUber = true;
      }
      this.lastGachaResults = pulled;
      audio.playGachaRoll(gotUber);
      writeSave(this.save);
      this.renderHubScreen();
    };

    container.querySelector('#btn-pull-ticket')?.addEventListener('click', () => doPull(1, 0, true));
    container.querySelector('#btn-pull-1')?.addEventListener('click', () => doPull(1, 150));
    container.querySelector('#btn-pull-5')?.addEventListener('click', () => doPull(5, 650));
  }

  // ==================== BATTLE SCREEN ====================
  private startBattle(stageId: number) {
    this.activeStageId = stageId;
    this.battleResult = null;
    this.showPauseModal = false;
    this.screen = 'battle';
    this.render();
  }

  private renderBattleScreen() {
    const stage = STAGE_MAP[this.activeStageId] ?? STAGES[0];
    const slotCount = this.save.deck.length <= 5 ? 5 : 10;

    const deployHtml = Array.from({ length: slotCount }, (_, idx) => {
      const unitId = this.save.deck[idx];
      if (!unitId) {
        return `<button class="deploy-slot empty" disabled></button>`;
      }
      const def = CAT_UNIT_MAP[unitId];
      const lv = this.save.unitLevels[unitId] ?? 1;
      const useEvo = this.save.useEvolvedForm[unitId] ?? lv >= 10;
      const stats = getUnitStatsAtLevel(def, lv, useEvo);
      return `
        <button class="deploy-slot" data-deploy="${unitId}">
          <div class="deploy-cd-mask" style="display:none;"></div>
          <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
          <div class="deploy-cost">Rp${def.cost}</div>
          <div class="deploy-cd-bar" style="width:0%;"></div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="battle-screen">
        <div class="battle-viewport">
          <canvas class="battle-canvas pixel-art" id="battle-canvas"></canvas>

          <div class="battle-top-overlay">
            <div class="battle-top-left">
              <button class="px-btn dark sm" id="btn-pause">⏸</button>
              <button class="px-btn dark sm" id="btn-speed">1x</button>
              <button class="px-btn dark sm" id="btn-cam-auto" title="Fokus Kamera Otomatis">◎</button>
              <button class="px-btn dark sm" id="btn-battle-mute">${this.save.settings.bgmEnabled ? '♪' : '🔇'}</button>
            </div>
            <div class="battle-top-right">
              <div class="money-box">
                <div class="money-val" id="hud-money">Rp 0 / 650</div>
                <div class="money-sub" id="hud-sub">${stage.name} • Kucing: 0/32</div>
              </div>
            </div>
          </div>

          <div class="boss-banner" id="hud-boss-banner" style="display:none;"></div>
        </div>

        <div class="battle-hud">
          <button class="worker-btn" id="btn-worker">
            <span style="font-size:10px;">PEKERJA</span>
            <span style="font-size:13px;" id="hud-worker-lv">LV.1</span>
            <span style="font-size:10px;color:#ffd94a;" id="hud-worker-cost">Rp120</span>
          </button>

          <div class="deploy-grid">${deployHtml}</div>

          <button class="cannon-btn" id="btn-cannon">
            <div class="cannon-fill" id="hud-cannon-fill" style="height:25%;"></div>
            <span style="position:relative;font-size:10px;">MERIAM</span>
            <span style="position:relative;font-size:12px;">MEONG</span>
            <span style="position:relative;font-size:10px;" id="hud-cannon-pct">25%</span>
          </button>
        </div>

        <div id="battle-modal-slot"></div>
      </div>
    `;

    // Cache HUD refs
    this.hudRefs = {
      moneyVal: this.root.querySelector('#hud-money') as HTMLElement,
      moneySub: this.root.querySelector('#hud-sub') as HTMLElement,
      workerBtn: this.root.querySelector('#btn-worker') as HTMLButtonElement,
      workerLvl: this.root.querySelector('#hud-worker-lv') as HTMLElement,
      workerCost: this.root.querySelector('#hud-worker-cost') as HTMLElement,
      cannonBtn: this.root.querySelector('#btn-cannon') as HTMLButtonElement,
      cannonFill: this.root.querySelector('#hud-cannon-fill') as HTMLElement,
      cannonPct: this.root.querySelector('#hud-cannon-pct') as HTMLElement,
      speedBtn: this.root.querySelector('#btn-speed') as HTMLButtonElement,
      bossBanner: this.root.querySelector('#hud-boss-banner') as HTMLElement,
      deploySlots: new Map(),
    };

    this.root.querySelectorAll<HTMLButtonElement>('[data-deploy]').forEach((btn) => {
      const id = btn.dataset.deploy!;
      this.hudRefs.deploySlots.set(id, {
        btn,
        cdMask: btn.querySelector('.deploy-cd-mask') as HTMLElement,
        cdBar: btn.querySelector('.deploy-cd-bar') as HTMLElement,
      });
      btn.addEventListener('click', () => {
        this.activeEngine?.deployUnit(id);
      });
    });

    this.hudRefs.workerBtn?.addEventListener('click', () => {
      this.activeEngine?.upgradeWorker();
    });
    this.hudRefs.cannonBtn?.addEventListener('click', () => {
      this.activeEngine?.fireCannon();
    });
    this.root.querySelector('#btn-pause')?.addEventListener('click', () => {
      this.toggleBattlePause();
    });
    this.hudRefs.speedBtn?.addEventListener('click', () => {
      this.activeEngine?.toggleSpeed();
    });
    this.root.querySelector('#btn-cam-auto')?.addEventListener('click', () => {
      audio.playClick();
      this.activeEngine?.enableAutoCamera();
    });
    this.root.querySelector('#btn-battle-mute')?.addEventListener('click', (ev) => {
      this.save.settings.bgmEnabled = !this.save.settings.bgmEnabled;
      audio.setSettings(this.save.settings.bgmEnabled, this.save.settings.sfxEnabled);
      writeSave(this.save);
      (ev.currentTarget as HTMLElement).textContent = this.save.settings.bgmEnabled ? '♪' : '🔇';
    });

    // Launch Battle Engine
    const canvas = this.root.querySelector('#battle-canvas') as HTMLCanvasElement;
    this.activeEngine = new BattleEngine(
      canvas,
      stage,
      this.save,
      (hud) => this.updateBattleHud(hud),
      (result) => this.handleBattleFinish(result)
    );
    this.activeEngine.start();
  }

  private updateBattleHud(hud: HudSnapshot) {
    const stage = STAGE_MAP[this.activeStageId];
    if (this.hudRefs.moneyVal) {
      this.hudRefs.moneyVal.textContent = `Rp ${hud.money} / ${hud.maxMoney}`;
    }
    if (this.hudRefs.moneySub && stage) {
      this.hudRefs.moneySub.textContent = `${stage.name} • Kucing: ${hud.catCount}/${hud.maxCats}`;
    }
    if (this.hudRefs.workerBtn && this.hudRefs.workerLvl && this.hudRefs.workerCost) {
      this.hudRefs.workerLvl.textContent = hud.workerMaxed ? 'MAX' : `LV.${hud.workerLevel}`;
      this.hudRefs.workerCost.textContent = hud.workerMaxed ? 'MENTOK' : `Rp${hud.workerUpgradeCost}`;
      const canUp = !hud.workerMaxed && hud.money >= hud.workerUpgradeCost;
      this.hudRefs.workerBtn.disabled = !canUp;
      this.hudRefs.workerBtn.classList.toggle('ready', canUp);
    }
    if (this.hudRefs.cannonBtn && this.hudRefs.cannonFill && this.hudRefs.cannonPct) {
      const pct = Math.floor(hud.cannonCharge * 100);
      this.hudRefs.cannonFill.style.height = `${pct}%`;
      this.hudRefs.cannonPct.textContent = pct >= 100 ? 'TEMBAK!' : `${pct}%`;
      this.hudRefs.cannonBtn.classList.toggle('ready', pct >= 100);
    }
    if (this.hudRefs.speedBtn) {
      this.hudRefs.speedBtn.textContent = `${hud.speedMultiplier}x`;
    }
    if (this.hudRefs.bossBanner) {
      if (hud.bossAlertText) {
        this.hudRefs.bossBanner.style.display = 'block';
        this.hudRefs.bossBanner.textContent = hud.bossAlertText;
      } else {
        this.hudRefs.bossBanner.style.display = 'none';
      }
    }

    for (const [unitId, refs] of this.hudRefs.deploySlots.entries()) {
      const def = CAT_UNIT_MAP[unitId];
      const cd = hud.unitCooldowns[unitId];
      if (!def || !cd) continue;
      const onCd = cd.remaining > 0;
      const canDeploy = !onCd && hud.money >= def.cost;
      refs.btn.disabled = !canDeploy;
      refs.btn.classList.toggle('ready', canDeploy);
      refs.cdMask.style.display = onCd ? 'block' : 'none';
      const cdPct = onCd ? Math.min(100, (1 - cd.remaining / cd.total) * 100) : 0;
      refs.cdBar.style.width = `${cdPct}%`;
    }
  }

  private toggleBattlePause() {
    if (!this.activeEngine || this.battleResult) return;
    audio.playClick();
    this.showPauseModal = this.activeEngine.togglePause();
    this.renderBattleModal();
  }

  private handleBattleFinish(result: BattleResult) {
    this.battleResult = result;
    this.save.xp += result.xpEarned;
    this.save.ikanAsin += result.ikanAsinEarned;
    this.save.stats.enemiesDefeated += result.enemiesDefeated;

    if (result.victory) {
      this.save.stats.totalWins += 1;
      if (!this.save.clearedStages.includes(result.stageId)) {
        this.save.clearedStages.push(result.stageId);
      }
      if (result.treasureDropped) {
        this.save.treasures[result.stageId] = result.treasureDropped;
      }
      if (result.unlockedUnitId && !this.save.unlockedUnits.includes(result.unlockedUnitId)) {
        this.save.unlockedUnits.push(result.unlockedUnitId);
        this.save.unitLevels[result.unlockedUnitId] = 1;
        if (this.save.deck.length < 10) {
          this.save.deck.push(result.unlockedUnitId);
        }
      }
      // Bonus Gacha Ticket on Boss stage first clear!
      const st = STAGE_MAP[result.stageId];
      if (result.firstClear && st?.bossId) {
        this.save.tiketGacha += 1;
      }
      this.selectedStageId = this.getHighestUnlockedStageId();
    }

    writeSave(this.save);
    this.renderBattleModal();
  }

  private renderBattleModal() {
    const slot = this.root.querySelector('#battle-modal-slot');
    if (!slot) return;

    if (this.battleResult) {
      const r = this.battleResult;
      const unlockedUnit = r.unlockedUnitId ? CAT_UNIT_MAP[r.unlockedUnitId] : undefined;
      const nextStage = STAGE_MAP[r.stageId + 1];
      const stage = STAGE_MAP[r.stageId];
      const bonusTicket = r.firstClear && stage?.bossId;

      slot.innerHTML = `
        <div class="modal-backdrop">
          <div class="px-panel modal-box">
            <h2 class="modal-title ${r.victory ? '' : 'defeat'}">
              ${r.victory ? '★ MENANG MUTLAK! ★' : 'MARKAS HANCUR!'}
            </h2>
            <div style="font-size:12px;color:var(--text-muted);">
              ${stage?.name ?? ''} • Waktu: ${r.durationSec}d • Musuh Tumbang: ${r.enemiesDefeated}
            </div>
            <div class="reward-box">
              <div style="color:var(--accent-cyan);"><strong>+${r.xpEarned.toLocaleString('id-ID')} XP</strong></div>
              ${r.ikanAsinEarned > 0 ? `<div style="color:var(--accent-gold);"><strong>+${r.ikanAsinEarned} Ikan Asin</strong> ${r.firstClear ? '(Bonus Clear Pertama!)' : ''}</div>` : ''}
              ${bonusTicket ? `<div style="color:#ff9bb3;"><strong>+1 Tiket Gacha Bos!</strong></div>` : ''}
              ${r.treasureDropped ? `<div>Harta Karun Didapat: ${this.renderTreasureBadge(r.treasureDropped)}</div>` : ''}
              ${
                unlockedUnit
                  ? `
                    <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:4px;padding-top:6px;border-top:2px solid #2a2440;">
                      <img class="pixel-art" style="width:42px;height:42px;" src="${getSpriteDataUrl(unlockedUnit.normal.spriteKey)}" alt="${unlockedUnit.normal.name}" />
                      <div style="text-align:left;">
                        <div style="font-size:10px;color:var(--accent-green);font-weight:900;">UNIT BARU TERBUKA!</div>
                        <div style="font-weight:900;">${unlockedUnit.normal.name}</div>
                      </div>
                    </div>
                  `
                  : ''
              }
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
              ${
                r.victory && nextStage
                  ? `<button class="px-btn green" id="btn-next-stage">STAGE ${nextStage.id}: ${nextStage.name} ▶</button>`
                  : `<button class="px-btn orange" id="btn-retry-stage">↻ COBA LAGI</button>`
              }
              <button class="px-btn dark" id="btn-to-map">🗺 KEMBALI KE PETA</button>
            </div>
          </div>
        </div>
      `;

      slot.querySelector('#btn-next-stage')?.addEventListener('click', () => {
        audio.playClick();
        this.startBattle(r.stageId + 1);
      });
      slot.querySelector('#btn-retry-stage')?.addEventListener('click', () => {
        audio.playClick();
        this.startBattle(r.stageId);
      });
      slot.querySelector('#btn-to-map')?.addEventListener('click', () => {
        audio.playClick();
        audio.playTrack('menu');
        this.screen = 'hub';
        this.hubTab = 'map';
        this.render();
      });
      return;
    }

    if (this.showPauseModal) {
      slot.innerHTML = `
        <div class="modal-backdrop">
          <div class="px-panel modal-box">
            <h2 class="modal-title">PERANG DIJEDA</h2>
            <div style="font-size:11px;color:var(--text-muted);">
              Tip: Geser layar kiri/kanan untuk memantau musuh. Shortcut PC: 1-5 / Q-Y (Spawn), W (Pekerja), Spasi (Meriam).
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button class="px-btn green" id="btn-resume">▶ LANJUTKAN</button>
              <button class="px-btn orange" id="btn-restart">↻ ULANGI STAGE</button>
              <button class="px-btn red" id="btn-retreat">🏳 MUNDUR KE PETA</button>
            </div>
          </div>
        </div>
      `;

      slot.querySelector('#btn-resume')?.addEventListener('click', () => {
        this.toggleBattlePause();
      });
      slot.querySelector('#btn-restart')?.addEventListener('click', () => {
        audio.playClick();
        this.startBattle(this.activeStageId);
      });
      slot.querySelector('#btn-retreat')?.addEventListener('click', () => {
        audio.playClick();
        audio.playTrack('menu');
        this.screen = 'hub';
        this.render();
      });
      return;
    }

    slot.innerHTML = '';
  }
}
