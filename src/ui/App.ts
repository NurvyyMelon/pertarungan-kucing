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
import { pxIcon } from '../graphics/pixelIcons';
import {
  drawDetailedCatBase,
  drawDetailedEnemyBase,
} from '../graphics/pixelBases';
import {
  drawBiomeBackground,
  drawPixelSprite,
  getSpriteDataUrl,
} from '../graphics/pixelSprites';
import type { BattleResult, BiomeId, SaveData, TreasureGrade } from '../types';

type ScreenMode = 'title' | 'hub' | 'battle';
type HubTab = 'map' | 'deck' | 'upgrade' | 'gacha';
type UpgradeSubTab = 'units' | 'base';

const BIOME_GRADIENTS: Record<BiomeId, string> = {
  gang: 'linear-gradient(135deg, #2d6fb8 0%, #4d9be6 100%)',
  warung: 'linear-gradient(135deg, #b8561e 0%, #e89643 100%)',
  pasar: 'linear-gradient(135deg, #4b2f6e 0%, #b8534c 100%)',
  sawah: 'linear-gradient(135deg, #3c7a38 0%, #cf7a3c 100%)',
  pelabuhan: 'linear-gradient(135deg, #1b4f8c 0%, #3ca6d9 100%)',
  lapangan: 'linear-gradient(135deg, #9c2424 0%, #d9783b 100%)',
  hutan: 'linear-gradient(135deg, #152b38 0%, #265947 100%)',
  jembatan: 'linear-gradient(135deg, #1d396e 0%, #4b8ec7 100%)',
  merapi: 'linear-gradient(135deg, #4f1218 0%, #c93b14 100%)',
  istana: 'linear-gradient(135deg, #28104a 0%, #7a217a 100%)',
};

const BIOME_DOT_COLOR: Record<BiomeId, string> = {
  gang: '#5bb4ff',
  warung: '#ff9f43',
  pasar: '#e86f68',
  sawah: '#64d158',
  pelabuhan: '#4dc4ff',
  lapangan: '#ff5252',
  hutan: '#36b57c',
  jembatan: '#6ba4ff',
  merapi: '#ff612b',
  istana: '#c45cff',
};

const SLOT_KEYS = ['1', '2', '3', '4', '5', 'Q', 'E', 'R', 'T', 'Y'];

const OYEN_QUOTES = [
  'Zirah sudah kinclong, Komandan! Siap serbu markas musuh!',
  'Upgrade aku ke Level 10 biar aura Ksatria Oyen makin barbar!',
  'Jangan lupa bawa Kucing Gendut di depan sebagai tameng baja!',
  'Kumpulkan Harta Karun Emas di tiap Stage biar semua kucing makin kuat!',
  'Punya Ikan Asin? Coba putar Gacha buat incar Meongzilla Uber Langka!',
  'Tembak Meriam Meong pas pasukan musuh lagi bergerombol di tengah!',
];

export class PertarunganKucingApp {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenMode = 'title';
  private hubTab: HubTab = 'map';
  private upgradeSubTab: UpgradeSubTab = 'units';
  private selectedStageId = 1;
  private lastGachaResults: GachaPullResult[] = [];
  private gachaJustRolled = false;
  private quoteIdx = 0;
  private activeEngine: BattleEngine | null = null;
  private bgAnimRaf: number | null = null;
  private activeStageId = 1;
  private battleResult: BattleResult | null = null;
  private showPauseModal = false;
  private toastTimeout: number | null = null;

  private hudRefs: {
    moneyVal?: HTMLElement;
    moneyFill?: HTMLElement;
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

  private showToast(message: string) {
    const existing = document.querySelector('.toast-banner');
    if (existing) existing.remove();
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }

    const el = document.createElement('div');
    el.className = 'toast-banner';
    el.innerHTML = `${pxIcon('crown', 16)} <span>${message}</span>`;
    document.body.appendChild(el);
    this.toastTimeout = window.setTimeout(() => {
      el.remove();
      this.toastTimeout = null;
    }, 1900);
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
      this.activeEngine.panCamera(-95);
    } else if (k === 'arrowright' || k === 'd') {
      this.activeEngine.panCamera(95);
    } else {
      const idx = SLOT_KEYS.map((x) => x.toLowerCase()).indexOf(k);
      if (idx >= 0 && idx < this.save.deck.length) {
        this.activeEngine.deployUnit(this.save.deck[idx]);
      }
    }
  }

  private stopBgAnim() {
    if (this.bgAnimRaf !== null) {
      cancelAnimationFrame(this.bgAnimRaf);
      this.bgAnimRaf = null;
    }
  }

  private render() {
    this.stopBgAnim();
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

  // ==================== SHARED LIVE ANIMATED PIXEL SCENE ====================
  private startLiveBackdrop(canvasId: string, biome: BiomeId, showParade: boolean) {
    this.stopBgAnim();
    const canvas = this.root.querySelector(`#${canvasId}`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(320, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(200, Math.floor(canvas.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const cats = [
      { key: 'cat_kampung', x: 0.78, spd: 32, w: 38, h: 38 },
      { key: 'cat_gendut', x: 0.65, spd: 24, w: 46, h: 48 },
      { key: 'cat_oyen', x: 0.54, spd: 42, w: 46, h: 46 },
      { key: 'cat_ojek', x: 0.9, spd: 58, w: 46, h: 38 },
      { key: 'cat_ninja', x: 0.4, spd: 48, w: 42, h: 42 },
      { key: 'cat_meongzilla', x: 0.84, spd: 22, w: 68, h: 68 },
    ];
    const enemies = [
      { key: 'enemy_tikus', x: 0.14, spd: 28, w: 34, h: 30 },
      { key: 'enemy_ayam', x: 0.24, spd: 36, w: 42, h: 42 },
      { key: 'enemy_babi', x: 0.06, spd: 44, w: 46, h: 40 },
    ];

    const startTs = performance.now();
    const tick = (now: number) => {
      if (!document.body.contains(canvas)) return;
      const t = (now - startTs) / 1000;
      const vw = canvas.clientWidth || 800;
      const vh = canvas.clientHeight || 450;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.abs(canvas.width / dpr - vw) > 4 || Math.abs(canvas.height / dpr - vh) > 4) {
        resize();
      }

      const groundY = Math.round(vh * 0.85);
      drawBiomeBackground(ctx, biome, vw, vh, groundY, t * 20, vw + 420, t);

      if (showParade) {
        drawDetailedEnemyBase(ctx, 64, groundY, biome, 1, 0, t);
        drawDetailedCatBase(ctx, vw - 64, groundY, 1, (t * 0.32) % 1, 0, t);

        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          const px = 90 + ((e.x * vw + t * e.spd) % Math.max(120, vw * 0.44));
          const stride = Math.sin(t * 10 + i);
          drawPixelSprite(ctx, e.key, stride > 0 ? 'walk1' : 'walk0', px, groundY - Math.abs(stride) * 3, e.w, e.h, {
            tilt: stride * 0.05,
            animTime: t,
          });
        }

        for (let i = 0; i < cats.length; i++) {
          const c = cats[i];
          const span = Math.max(160, vw * 0.56);
          const offset = (c.x * span + t * c.spd) % span;
          const px = vw - 90 - offset;
          const stride = Math.sin(t * 11 + i * 1.4);
          drawPixelSprite(ctx, c.key, stride > 0 ? 'walk1' : 'walk0', px, groundY - Math.abs(stride) * 4, c.w, c.h, {
            tilt: stride * 0.05,
            animTime: t,
          });
        }
      }

      this.bgAnimRaf = requestAnimationFrame(tick);
    };
    this.bgAnimRaf = requestAnimationFrame(tick);
  }

  // ==================== TITLE SCREEN ====================
  private renderTitleScreen() {
    const treasure = getTreasureBonuses(this.save.treasures);

    this.root.innerHTML = `
      <div class="screen title-screen">
        <canvas class="live-bg-canvas pixel-art" id="title-bg-canvas"></canvas>
        <div class="title-vignette"></div>

        <div class="title-content">
          <div class="title-pill">
            ${pxIcon('sword', 14)}
            <span>COZY PIXEL BATTLE CATS • v2.0</span>
          </div>

          <div class="title-hero-showcase">
            <div class="hero-knight-frame" id="btn-hero-poke" title="Klik Kucing Penyihir!">
              <span class="hero-sparkle s1"></span>
              <span class="hero-sparkle s2"></span>
              <img class="hero-knight-img pixel-art" src="./sprites/cat_dukun_mage.png" alt="Kucing Penyihir" />
            </div>

            <div class="title-logo-wrap">
              <h1 class="title-logo">PERTARUNGAN<br/>KUCING</h1>
              <p class="title-sub">Pimpin Kucing Penyihir, Ksatria Oyen & Pasukan Meong!</p>
            </div>

            <div class="hero-knight-frame" id="btn-hero-poke-2" title="Klik Ksatria Oyen!">
              <span class="hero-sparkle s1"></span>
              <span class="hero-sparkle s2"></span>
              <img class="hero-knight-img pixel-art" src="./sprites/cat_oyen_knight.png" alt="Ksatria Oyen" />
            </div>
          </div>

          <div class="title-cta-row">
            <button class="px-btn green lg shine" id="btn-start">
              ${pxIcon('play', 18)}
              <span>${this.save.clearedStages.length > 0 ? 'LANJUTKAN PERANG' : 'MULAI PERANG'}</span>
            </button>
            <button class="px-btn dark" id="btn-title-bgm">
              ${pxIcon(this.save.settings.bgmEnabled ? 'musicOn' : 'musicOff', 16)}
              <span>BGM</span>
            </button>
            <button class="px-btn dark" id="btn-title-sfx">
              ${pxIcon(this.save.settings.sfxEnabled ? 'sfxOn' : 'sfxOff', 16)}
              <span>SFX</span>
            </button>
          </div>

          <div class="title-progress-strip">
            <span>Stage: <strong>${this.save.clearedStages.length}/${STAGES.length}</strong></span>
            <span>•</span>
            <span>Pasukan: <strong>${this.save.unlockedUnits.length}/${CAT_UNITS.length}</strong></span>
            <span>•</span>
            <span>Harta: <strong>${treasure.totalPoints}/${treasure.maxPoints}</strong></span>
          </div>
        </div>
      </div>
    `;

    const pokeHero = () => {
      audio.unlock();
      audio.playSpawn();
      this.quoteIdx = (this.quoteIdx + 1) % OYEN_QUOTES.length;
      this.showToast(`"${OYEN_QUOTES[this.quoteIdx]}"`);
    };
    this.root.querySelector('#btn-hero-poke')?.addEventListener('click', pokeHero);
    this.root.querySelector('#btn-hero-poke-2')?.addEventListener('click', pokeHero);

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

    this.startLiveBackdrop('title-bg-canvas', 'gang', true);
  }

  // ==================== HUB SCREEN (LIVE ANIMATED BIOME BACKDROP!) ====================
  private renderHubScreen() {
    const treasure = getTreasureBonuses(this.save.treasures);
    const activeBiome = (STAGE_MAP[this.selectedStageId] ?? STAGES[0]).biome;

    this.root.innerHTML = `
      <div class="screen">
        <canvas class="live-bg-canvas pixel-art" id="hub-bg-canvas"></canvas>
        <div class="live-bg-scrim"></div>

        <div class="hub-layer">
          <div class="top-bar">
            <div class="top-bar-left">
              <button class="px-btn dark sm" id="btn-back-title" title="Kembali ke Judul">
                ${pxIcon('home', 16)}
              </button>
              <div class="res-badge xp">
                ${pxIcon('xp', 18)}
                <div><span class="res-lbl">XP</span><span class="res-val">${this.save.xp.toLocaleString('id-ID')}</span></div>
              </div>
              <div class="res-badge fish">
                ${pxIcon('fish', 18)}
                <div><span class="res-lbl">IKAN ASIN</span><span class="res-val">${this.save.ikanAsin.toLocaleString('id-ID')}</span></div>
              </div>
              <div class="res-badge ticket">
                ${pxIcon('ticket', 18)}
                <div><span class="res-lbl">TIKET</span><span class="res-val">${this.save.tiketGacha}</span></div>
              </div>
            </div>

            <div class="top-bar-right">
              <div class="res-badge treasure" title="Bonus Harta Karun ke Stat Kucing & Uang">
                ${pxIcon('crown', 18)}
                <div>
                  <span class="res-lbl">HARTA (+${Math.round((treasure.catStatMult - 1) * 100)}%)</span>
                  <span class="res-val">${treasure.totalPoints}/${treasure.maxPoints}</span>
                </div>
              </div>
              <button class="px-btn dark sm" id="btn-hub-bgm" title="Toggle Musik">
                ${pxIcon(this.save.settings.bgmEnabled ? 'musicOn' : 'musicOff', 15)}
              </button>
              <button class="px-btn dark sm" id="btn-hub-sfx" title="Toggle Efek Suara">
                ${pxIcon(this.save.settings.sfxEnabled ? 'sfxOn' : 'sfxOff', 15)}
              </button>
            </div>
          </div>

          <div class="nav-tabs">
            <button class="nav-tab ${this.hubTab === 'map' ? 'active' : ''}" data-tab="map">
              ${pxIcon('map', 16)} <span>Peta</span> <span class="tab-count">${this.save.clearedStages.length}/10</span>
            </button>
            <button class="nav-tab ${this.hubTab === 'deck' ? 'active' : ''}" data-tab="deck">
              ${pxIcon('sword', 16)} <span>Formasi</span> <span class="tab-count">${this.save.deck.length}/10</span>
            </button>
            <button class="nav-tab ${this.hubTab === 'upgrade' ? 'active' : ''}" data-tab="upgrade">
              ${pxIcon('upgrade', 16)} <span>Upgrade</span>
            </button>
            <button class="nav-tab ${this.hubTab === 'gacha' ? 'active' : ''}" data-tab="gacha">
              ${pxIcon('gacha', 16)} <span>Gacha</span>
            </button>
          </div>

          <div class="main-content" id="hub-content"></div>
        </div>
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
        this.gachaJustRolled = false;
        this.renderHubScreen();
      });
    });

    const content = this.root.querySelector('#hub-content') as HTMLElement;
    if (this.hubTab === 'map') this.renderMapTab(content);
    else if (this.hubTab === 'deck') this.renderDeckTab(content);
    else if (this.hubTab === 'upgrade') this.renderUpgradeTab(content);
    else this.renderGachaTab(content);

    this.startLiveBackdrop('hub-bg-canvas', activeBiome, false);
  }

  private renderCompanionBarHtml(): string {
    return `
      <div class="px-panel companion-bar" id="companion-bar" title="Klik Kucing Penyihir untuk tips!">
        <div class="companion-avatar" id="companion-avatar">
          <img class="pixel-art" src="./sprites/cat_dukun_mage.png" alt="Kucing Penyihir" />
        </div>
        <div class="companion-bubble">
          <div class="companion-name">KUCING PENYIHIR & KSATRIA OYEN • PEMANDU</div>
          <div class="companion-text" id="companion-quote">"${OYEN_QUOTES[this.quoteIdx]}"</div>
        </div>
      </div>
    `;
  }

  private wireCompanionBar(container: HTMLElement) {
    const bar = container.querySelector('#companion-bar');
    bar?.addEventListener('click', () => {
      audio.playSpawn();
      this.quoteIdx = (this.quoteIdx + 1) % OYEN_QUOTES.length;
      const q = container.querySelector('#companion-quote');
      if (q) q.textContent = `"${OYEN_QUOTES[this.quoteIdx]}"`;
      const av = container.querySelector('#companion-avatar');
      if (av) {
        av.classList.remove('poked');
        void (av as HTMLElement).offsetWidth;
        av.classList.add('poked');
      }
    });
  }

  private renderTreasurePill(grade: TreasureGrade): string {
    if (grade === 3) return `<span class="treasure-pill treasure-3">${pxIcon('crown', 12)} EMAS</span>`;
    if (grade === 2) return `<span class="treasure-pill treasure-2">${pxIcon('crown', 12)} PERAK</span>`;
    if (grade === 1) return `<span class="treasure-pill treasure-1">${pxIcon('crown', 12)} PERUNGGU</span>`;
    return `<span class="treasure-pill treasure-0">BELUM ADA</span>`;
  }

  // -------------------- MAP TAB --------------------
  private renderMapTab(container: HTMLElement) {
    const selectedStage = STAGE_MAP[this.selectedStageId] ?? STAGES[0];
    const selectedCleared = this.save.clearedStages.includes(selectedStage.id);
    const selectedTreasure = this.save.treasures[selectedStage.id] ?? 0;
    const frontierId = this.getHighestUnlockedStageId();

    const cardsHtml = STAGES.map((st, idx) => {
      const unlocked = this.isStageUnlocked(st.id);
      const cleared = this.save.clearedStages.includes(st.id);
      const tGrade = this.save.treasures[st.id] ?? 0;
      const isSelected = st.id === selectedStage.id;
      const isFrontier = st.id === frontierId && !cleared;

      return `
        <button
          class="stage-card ${isSelected ? 'selected' : ''} ${!unlocked ? 'locked' : ''} ${st.bossId ? 'boss' : ''} ${isFrontier ? 'frontier' : ''}"
          style="animation-delay:${idx * 25}ms;"
          data-stage="${st.id}"
          ${!unlocked ? 'disabled' : ''}
        >
          <div class="stage-card-top">
            <span class="stage-num-pill">
              <span class="stage-biome-dot" style="background:${BIOME_DOT_COLOR[st.biome]};"></span>
              <span>STAGE ${st.id}</span>
              ${st.bossId ? pxIcon('skull', 12) : ''}
            </span>
            <span>
              ${!unlocked ? pxIcon('lock', 14) : cleared ? `<span style="color:var(--green);font-weight:700;">CLEAR</span>` : `<span style="color:var(--cyan);font-weight:700;">SERBU!</span>`}
            </span>
          </div>
          <div class="stage-name">${st.name}</div>
          <div class="stage-card-foot">
            <span>HP ${st.enemyBaseHp.toLocaleString('id-ID')}</span>
            ${tGrade > 0 ? this.renderTreasurePill(tGrade) : `<span>+${st.xpReward} XP</span>`}
          </div>
        </button>
      `;
    }).join('');

    const enemyChips = selectedStage.previewEnemies
      .map((eid) => {
        const e = ENEMY_MAP[eid];
        if (!e) return '';
        const traitPills = e.traits
          .map((t) => `<span class="trait-pill trait-${t}">${t.toUpperCase()}</span>`)
          .join('');
        return `
          <div class="enemy-chip">
            <img class="pixel-art" src="${getSpriteDataUrl(e.spriteKey)}" alt="${e.name}" />
            <div style="min-width:0;">
              <div style="font-size:11px;font-weight:700;color:${e.isBoss ? '#ff7a88' : '#fff'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${e.name}</div>
              <div style="margin-top:2px;">${traitPills}</div>
            </div>
          </div>
        `;
      })
      .join('');

    const unlockUnit = selectedStage.unlockUnitId
      ? CAT_UNIT_MAP[selectedStage.unlockUnitId]
      : undefined;

    container.innerHTML = `
      ${this.renderCompanionBarHtml()}
      <div class="map-layout">
        <div class="px-panel map-board">
          <div class="map-board-header">
            <h3 class="section-heading">PETA KERAJAAN NUSANTARA</h3>
            <span style="font-size:11px;color:var(--text-soft);">${this.save.clearedStages.length} / ${STAGES.length} Benteng</span>
          </div>
          <div class="stage-journey-grid">${cardsHtml}</div>
        </div>

        <div class="px-panel stage-intel">
          <div class="stage-banner" style="background:${BIOME_GRADIENTS[selectedStage.biome]};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span class="stage-num-pill">BAB ${selectedStage.id} / ${STAGES.length}${selectedStage.bossId ? ' • BOS' : ''}</span>
              ${this.renderTreasurePill(selectedTreasure)}
            </div>
            <div class="stage-banner-title">${selectedStage.name}</div>
            <div class="stage-banner-sub">${selectedStage.subtitle}</div>
          </div>

          <div class="stage-intel-body">
            <div>
              <div style="font-size:10px;color:var(--text-dim);margin-bottom:6px;font-weight:700;">INTEL PASUKAN MUSUH:</div>
              <div class="enemy-roster">${enemyChips}</div>
            </div>

            <div class="intel-rewards">
              <div class="intel-reward-row">
                <span style="color:var(--text-soft);">HP Benteng Musuh</span>
                <strong style="color:#ff7a88;">${selectedStage.enemyBaseHp.toLocaleString('id-ID')}</strong>
              </div>
              <div class="intel-reward-row">
                <span style="color:var(--text-soft);">Hadiah XP</span>
                <strong style="color:var(--cyan);">+${selectedStage.xpReward.toLocaleString('id-ID')}${!selectedCleared ? ' (1.5x!)' : ''}</strong>
              </div>
              <div class="intel-reward-row">
                <span style="color:var(--text-soft);">Hadiah Ikan Asin</span>
                <strong style="color:var(--gold);">+${!selectedCleared ? selectedStage.firstClearFish : 15}</strong>
              </div>
              ${
                unlockUnit
                  ? `
                    <div class="intel-reward-row" style="padding-top:5px;border-top:2px dashed #473934;">
                      <span style="color:var(--green);">Rekrut Baru</span>
                      <strong style="color:var(--green);">${unlockUnit.normal.name}${this.save.unlockedUnits.includes(unlockUnit.id) ? ' (OK)' : ''}</strong>
                    </div>
                  `
                  : ''
              }
            </div>

            <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;">
              <button class="px-btn green lg shine" id="btn-launch-battle" style="width:100%;">
                ${pxIcon('sword', 18)}
                <span>SERBU STAGE ${selectedStage.id}!</span>
              </button>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--text-dim);">
                <span>Formasi siap: <strong style="color:var(--gold);">${this.save.deck.length} Kucing</strong></span>
                <button class="px-btn red sm" id="btn-reset-save">Reset Save</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    this.wireCompanionBar(container);

    container.querySelectorAll<HTMLButtonElement>('.stage-card').forEach((btn) => {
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
        this.showToast('Data permainan berhasil direset');
        this.renderHubScreen();
      }
    });
  }

  // -------------------- DECK / FORMASI TAB --------------------
  private renderDeckTab(container: HTMLElement) {
    const slotsHtml = Array.from({ length: 10 }, (_, idx) => {
      const unitId = this.save.deck[idx];
      if (!unitId) {
        return `<div class="deck-slot"><span class="deck-slot-num">${idx + 1}</span><span>KOSONG</span></div>`;
      }
      const def = CAT_UNIT_MAP[unitId];
      const lv = this.save.unitLevels[unitId] ?? 1;
      const useEvo = this.save.useEvolvedForm[unitId] ?? lv >= 10;
      const stats = getUnitStatsAtLevel(def, lv, useEvo);
      return `
        <button class="deck-slot filled" data-unequip="${unitId}" title="Klik untuk lepas dari formasi">
          <span class="deck-slot-num">${idx + 1}</span>
          <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
          <div style="font-size:9px;font-weight:700;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${stats.name}</div>
          <div class="deck-slot-cost">Rp${def.cost}</div>
        </button>
      `;
    }).join('');

    const cardsHtml = CAT_UNITS.map((u, idx) => {
      const unlocked = this.save.unlockedUnits.includes(u.id);
      const inDeck = this.save.deck.includes(u.id);
      const lv = this.save.unitLevels[u.id] ?? 1;
      const canEvo = lv >= 10;
      const useEvo = this.save.useEvolvedForm[u.id] ?? canEvo;
      const stats = getUnitStatsAtLevel(u, lv, useEvo);

      const rarityShort =
        u.rarity === 'Uber Langka'
          ? 'Uber'
          : u.rarity === 'Super Langka'
            ? 'Super'
            : u.rarity === 'Langka'
              ? 'Langka'
              : 'Dasar';

      const hpPct = Math.min(100, Math.round((stats.hp / 2600) * 100));
      const atkPct = Math.min(100, Math.round((stats.atk / 520) * 100));
      const rngPct = Math.min(100, Math.round((stats.range / 290) * 100));
      const spdPct = Math.min(100, Math.round((stats.speed / 160) * 100));

      const unlockHint =
        u.unlockSource === 'stage'
          ? `Selesaikan Stage ${u.unlockStageId}`
          : u.unlockSource === 'gacha'
            ? 'Buka lewat Gacha Ikan Asin'
            : 'Unit Awal';

      return `
        <div class="unit-card rarity-border-${rarityShort} ${unlocked ? '' : 'locked'}" style="animation-delay:${idx * 25}ms;">
          <div class="unit-card-head">
            <div class="unit-avatar">
              <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
              ${stats.isEvolved ? `<span class="evo-star">EVO</span>` : ''}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <span class="rarity-tag rarity-${rarityShort}">${u.rarity}</span>
                ${
                  unlocked
                    ? `<span style="font-size:11px;font-weight:700;color:var(--cyan);">LV.${lv}</span>`
                    : `<span style="display:inline-flex;align-items:center;gap:3px;font-size:10px;color:#ff8585;">${pxIcon('lock', 12)} KUNCI</span>`
                }
              </div>
              <div style="font-size:13px;font-weight:700;margin-top:3px;color:#fff;">${stats.name}</div>
              <div style="font-size:10px;color:var(--text-soft);">${u.areaAttack ? 'Serangan AREA' : 'Target Tunggal'} • Rp${u.cost}</div>
            </div>
          </div>

          <div class="stat-bars">
            <div class="stat-row">
              <div class="stat-row-lbl"><span>HP</span><strong>${stats.hp}</strong></div>
              <div class="stat-track"><div class="stat-fill hp" style="width:${hpPct}%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-lbl"><span>ATK</span><strong>${stats.atk}</strong></div>
              <div class="stat-track"><div class="stat-fill atk" style="width:${atkPct}%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-lbl"><span>JARAK</span><strong>${stats.range}</strong></div>
              <div class="stat-track"><div class="stat-fill rng" style="width:${rngPct}%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-lbl"><span>CEPAT</span><strong>${stats.speed}</strong></div>
              <div class="stat-track"><div class="stat-fill spd" style="width:${spdPct}%;"></div></div>
            </div>
          </div>

          ${
            u.abilities.length > 0
              ? `<div class="ability-list">${u.abilities.map((a) => `<span class="ability-tag">${a.label}</span>`).join('')}</div>`
              : ''
          }

          <div style="display:flex;gap:6px;margin-top:auto;">
            ${
              unlocked
                ? `
                  <button class="px-btn ${inDeck ? 'red' : 'green'} sm" style="flex:1;" data-toggle-deck="${u.id}">
                    ${inDeck ? 'LEPAS DARI TIM' : '+ MASUKKAN TIM'}
                  </button>
                  ${
                    canEvo
                      ? `<button class="px-btn purple sm" data-toggle-evo="${u.id}">${useEvo ? 'WUJUD EVO' : 'NORMAL'}</button>`
                      : ''
                  }
                `
                : `<div style="font-size:10px;color:var(--gold);padding:4px 0;">${unlockHint}</div>`
            }
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="px-panel deck-tray">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <h3 class="section-heading">BARAK FORMASI (${this.save.deck.length}/10 SLOT)</h3>
          <span style="font-size:10px;color:var(--text-soft);">Ketuk slot untuk melepas pasukan</span>
        </div>
        <div class="deck-strip">${slotsHtml}</div>
      </div>

      <div class="unit-grid">${cardsHtml}</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-unequip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.unequip!;
        if (this.save.deck.length <= 1) {
          this.showToast('Minimal harus ada 1 kucing di formasi!');
          return;
        }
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
          if (this.save.deck.length <= 1) {
            this.showToast('Minimal harus ada 1 kucing di formasi!');
            return;
          }
          this.save.deck = this.save.deck.filter((x) => x !== id);
        } else {
          if (this.save.deck.length >= 10) {
            this.showToast('Formasi penuh (maksimal 10 kucing)!');
            return;
          }
          this.save.deck.push(id);
          this.showToast(`${CAT_UNIT_MAP[id].normal.name} siap bertempur!`);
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
      <div class="subtab-bar">
        <button class="px-btn ${this.upgradeSubTab === 'units' ? 'orange' : 'dark'} sm" id="sub-units">
          ${pxIcon('sword', 14)} <span>TEMPA PASUKAN (EVOLUSI LV.10)</span>
        </button>
        <button class="px-btn ${this.upgradeSubTab === 'base' ? 'orange' : 'dark'} sm" id="sub-base">
          ${pxIcon('cannon', 14)} <span>BENTENG & EKONOMI</span>
        </button>
      </div>
    `;

    let bodyHtml = '';
    if (this.upgradeSubTab === 'units') {
      const unlockedUnits = CAT_UNITS.filter((u) => this.save.unlockedUnits.includes(u.id));
      bodyHtml = `<div class="unit-grid">${unlockedUnits
        .map((u, idx) => {
          const lv = this.save.unitLevels[u.id] ?? 1;
          const maxed = lv >= 20;
          const cost = getUnitUpgradeCost(u, lv);
          const canAfford = !maxed && this.save.xp >= cost;
          const useEvo = this.save.useEvolvedForm[u.id] ?? lv >= 10;
          const stats = getUnitStatsAtLevel(u, lv, useEvo);
          const nextStats = getUnitStatsAtLevel(u, Math.min(20, lv + 1), lv + 1 >= 10);
          const lvPct = Math.round((lv / 20) * 100);

          return `
            <div class="unit-card" style="animation-delay:${idx * 25}ms;">
              <div class="unit-card-head">
                <div class="unit-avatar">
                  <img class="pixel-art" src="${getSpriteDataUrl(stats.spriteKey)}" alt="${stats.name}" />
                  ${lv >= 10 ? `<span class="evo-star">EVO</span>` : ''}
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:13px;color:#fff;">${stats.name}</strong>
                    <span style="font-size:11px;color:var(--cyan);font-weight:700;">LV.${lv}/20</span>
                  </div>
                  <div class="stat-track" style="margin:4px 0;"><div class="stat-fill rng" style="width:${lvPct}%;"></div></div>
                  <div style="font-size:10px;color:var(--text-soft);">${stats.desc}</div>
                </div>
              </div>

              <div class="intel-rewards" style="padding:7px 9px;">
                <div class="intel-reward-row">
                  <span>HP</span>
                  <strong>${stats.hp}${!maxed ? ` → <span style="color:var(--green);">${nextStats.hp}</span>` : ''}</strong>
                </div>
                <div class="intel-reward-row">
                  <span>ATK</span>
                  <strong>${stats.atk}${!maxed ? ` → <span style="color:var(--green);">${nextStats.atk}</span>` : ''}</strong>
                </div>
              </div>

              ${
                lv === 9
                  ? `<div style="font-size:10px;color:var(--gold);font-weight:700;text-align:center;">UPGRADE BERIKUTNYA EVOLUSI JADI ${u.evolved.name.toUpperCase()}!</div>`
                  : ''
              }

              <button class="px-btn ${canAfford ? 'cyan shine' : 'dark'} sm" style="margin-top:auto;" data-upgrade-unit="${u.id}" ${!canAfford ? 'disabled' : ''}>
                ${pxIcon('xp', 14)}
                <span>${maxed ? 'LEVEL MAKSIMAL' : `UPGRADE • ${cost.toLocaleString('id-ID')} XP`}</span>
              </button>
            </div>
          `;
        })
        .join('')}</div>`;
    } else {
      bodyHtml = `<div class="unit-grid">${BASE_UPGRADE_META.map((meta, idx) => {
        const lv = this.save.baseUpgrades[meta.key];
        const maxed = lv >= meta.maxLevel;
        const cost = getBaseUpgradeCost(lv);
        const canAfford = !maxed && this.save.xp >= cost;
        const pct = Math.round((lv / meta.maxLevel) * 100);
        const iconKey =
          meta.key === 'walletLevel' || meta.key === 'incomeLevel'
            ? 'coin'
            : meta.key === 'baseHpLevel'
              ? 'home'
              : 'cannon';
        return `
          <div class="unit-card" style="animation-delay:${idx * 25}ms;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="unit-avatar" style="width:48px;height:48px;">${pxIcon(iconKey, 28)}</div>
              <div style="flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:13px;color:var(--gold);">${meta.name}</strong>
                  <span style="font-size:11px;color:var(--cyan);font-weight:700;">LV.${lv}/${meta.maxLevel}</span>
                </div>
                <div class="stat-track" style="margin-top:5px;"><div class="stat-fill hp" style="width:${pct}%;"></div></div>
              </div>
            </div>
            <div style="font-size:11px;color:var(--text-soft);">${meta.desc}</div>
            <button class="px-btn ${canAfford ? 'green shine' : 'dark'} sm" style="margin-top:auto;" data-upgrade-base="${meta.key}" ${!canAfford ? 'disabled' : ''}>
              ${pxIcon('xp', 14)}
              <span>${maxed ? 'MAKSIMAL' : `UPGRADE • ${cost.toLocaleString('id-ID')} XP`}</span>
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
          this.showToast(`EVOLUSI! ${def.evolved.name} terbuka!`);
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
          <div class="px-panel" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <h3 class="section-heading">HASIL KAPSUL GACHA</h3>
              <button class="px-btn dark sm" id="btn-show-pool">Lihat Daftar Unit</button>
            </div>
            <div class="gacha-results-grid">
              ${this.lastGachaResults
                .map((res, idx) => {
                  const u = CAT_UNIT_MAP[res.unitId];
                  const isUber = u.rarity === 'Uber Langka';
                  const isSuper = u.rarity === 'Super Langka';
                  return `
                    <div class="gacha-pull-card ${isUber ? 'uber' : isSuper ? 'super' : ''}" style="animation-delay:${idx * 70}ms;">
                      <span class="rarity-tag ${isUber ? 'rarity-Uber' : isSuper ? 'rarity-Super' : 'rarity-Langka'}">${u.rarity}</span>
                      <img class="pixel-art" style="width:58px;height:58px;object-fit:contain;" src="${getSpriteDataUrl(u.normal.spriteKey)}" alt="${u.normal.name}" />
                      <div style="font-size:12px;font-weight:700;color:#fff;">${u.normal.name}</div>
                      <div style="font-size:10px;color:${res.isNew ? 'var(--green)' : 'var(--cyan)'};font-weight:700;">
                        ${res.isNew ? 'UNIT BARU!' : res.bonusXp > 0 ? `+${res.bonusXp} XP` : `DUPLIKAT -> LV.${res.newLevel}`}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : `
          <div class="px-panel" style="padding:14px;">
            <h3 class="section-heading">HADIAH KAPSUL KERAJAAN</h3>
            <div class="gacha-results-grid">
              ${gachaPool
                .map((u) => {
                  const owned = this.save.unlockedUnits.includes(u.id);
                  const isUber = u.rarity === 'Uber Langka';
                  const isSuper = u.rarity === 'Super Langka';
                  return `
                    <div class="gacha-pull-card ${isUber ? 'uber' : isSuper ? 'super' : ''}">
                      <span class="rarity-tag ${isUber ? 'rarity-Uber' : isSuper ? 'rarity-Super' : 'rarity-Langka'}">${u.rarity}</span>
                      <img class="pixel-art" style="width:52px;height:52px;object-fit:contain;" src="${getSpriteDataUrl(u.normal.spriteKey)}" alt="${u.normal.name}" />
                      <div style="font-size:11px;font-weight:700;color:#fff;">${u.normal.name}</div>
                      <div style="font-size:10px;color:${owned ? 'var(--green)' : 'var(--text-dim)'};">${owned ? 'DIMILIKI' : 'BELUM PUNYA'}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;

    container.innerHTML = `
      <div class="gacha-stage">
        <div class="px-panel gacha-machine-panel">
          <h3 class="section-heading">KAPSUL IKAN ASIN</h3>

          <div class="gachapon-cabinet ${this.gachaJustRolled ? 'shake' : ''}">
            <div class="gacha-dome">
              <div class="mini-cap c1"></div>
              <div class="mini-cap c2"></div>
              <div class="mini-cap c3"></div>
              <div class="mini-cap c4"></div>
              <div class="mini-cap c2"></div>
              <div class="mini-cap c1"></div>
            </div>
            <div class="gacha-base-box">
              <div class="gacha-knob"></div>
              <div class="gacha-chute"></div>
            </div>
          </div>

          <div class="rate-strip">
            <span class="rarity-tag rarity-Uber">Uber 9%</span>
            <span class="rarity-tag rarity-Super">Super 29%</span>
            <span class="rarity-tag rarity-Langka">Langka 62%</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
            ${
              this.save.tiketGacha > 0
                ? `<button class="px-btn purple shine" id="btn-pull-ticket">${pxIcon('ticket', 16)} <span>PUTAR 1x TIKET (${this.save.tiketGacha})</span></button>`
                : ''
            }
            <button class="px-btn orange shine" id="btn-pull-1" ${this.save.ikanAsin < 150 ? 'disabled' : ''}>
              ${pxIcon('fish', 16)} <span>PUTAR 1x (150 IKAN)</span>
            </button>
            <button class="px-btn shine" id="btn-pull-5" ${this.save.ikanAsin < 650 ? 'disabled' : ''}>
              ${pxIcon('crown', 16)} <span>PUTAR 5x HEMAT (650)</span>
            </button>
          </div>
          <div style="font-size:10px;color:var(--text-soft);">
            Taklukkan Stage & Bos di Peta untuk dapat banyak Ikan Asin + Tiket Gacha!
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
      this.gachaJustRolled = true;
      audio.playGachaRoll(gotUber);
      if (gotUber) this.showToast('JACKPOT UBER LANGKA: MEONGZILLA!');
      writeSave(this.save);
      this.renderHubScreen();
    };

    container.querySelector('#btn-pull-ticket')?.addEventListener('click', () => doPull(1, 0, true));
    container.querySelector('#btn-pull-1')?.addEventListener('click', () => doPull(1, 150));
    container.querySelector('#btn-pull-5')?.addEventListener('click', () => doPull(5, 650));
    container.querySelector('#btn-show-pool')?.addEventListener('click', () => {
      audio.playClick();
      this.lastGachaResults = [];
      this.gachaJustRolled = false;
      this.renderHubScreen();
    });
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
        <button class="deploy-slot" data-deploy="${unitId}" title="${stats.name} (Rp${def.cost})">
          <div class="deploy-cd-mask" style="display:none;"></div>
          <span class="deploy-keycap">${SLOT_KEYS[idx] ?? ''}</span>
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
              <button class="hud-icon-btn" id="btn-pause" title="Jeda (Esc)">${pxIcon('pause', 14)}</button>
              <button class="hud-icon-btn" id="btn-speed" title="Kecepatan 1x/2x">${pxIcon('speed', 14)} <span id="hud-speed-txt">1x</span></button>
              <button class="hud-icon-btn" id="btn-cam-auto" title="Fokus Kamera Otomatis">${pxIcon('camera', 14)}</button>
              <button class="hud-icon-btn" id="btn-battle-mute" title="Toggle Musik">${pxIcon(this.save.settings.bgmEnabled ? 'musicOn' : 'musicOff', 14)}</button>
            </div>
            <div class="battle-top-right">
              <div class="money-box">
                <div class="money-row">
                  ${pxIcon('coin', 15)}
                  <span class="money-val" id="hud-money">0/650</span>
                </div>
                <div class="money-bar-track"><div class="money-bar-fill" id="hud-money-fill" style="width:20%;"></div></div>
                <div class="money-sub" id="hud-sub">${stage.name} • 0/32</div>
              </div>
            </div>
          </div>

          <div class="boss-banner" id="hud-boss-banner" style="display:none;"></div>
        </div>

        <div class="battle-hud">
          <button class="worker-btn" id="btn-worker" title="Upgrade Kucing Pekerja (W)">
            ${pxIcon('coin', 18)}
            <span style="font-size:11px;line-height:1;" id="hud-worker-lv">LV.1</span>
            <span style="font-size:10px;color:var(--gold);line-height:1;" id="hud-worker-cost">Rp120</span>
          </button>

          <div class="deploy-grid">${deployHtml}</div>

          <button class="cannon-btn" id="btn-cannon" title="Tembak Meriam Meong (Spasi)">
            <div class="cannon-fill" id="hud-cannon-fill" style="height:25%;"></div>
            <span style="position:relative;">${pxIcon('cannon', 18)}</span>
            <span style="position:relative;font-size:10px;line-height:1;">MERIAM</span>
            <span style="position:relative;font-size:10px;line-height:1;" id="hud-cannon-pct">25%</span>
          </button>
        </div>

        <div id="battle-modal-slot"></div>
      </div>
    `;

    this.hudRefs = {
      moneyVal: this.root.querySelector('#hud-money') as HTMLElement,
      moneyFill: this.root.querySelector('#hud-money-fill') as HTMLElement,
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
      (ev.currentTarget as HTMLElement).innerHTML = pxIcon(
        this.save.settings.bgmEnabled ? 'musicOn' : 'musicOff',
        14
      );
    });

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
      this.hudRefs.moneyVal.textContent = `${hud.money}/${hud.maxMoney}`;
    }
    if (this.hudRefs.moneyFill) {
      const pct = Math.min(100, Math.round((hud.money / Math.max(1, hud.maxMoney)) * 100));
      this.hudRefs.moneyFill.style.width = `${pct}%`;
    }
    if (this.hudRefs.moneySub && stage) {
      this.hudRefs.moneySub.textContent = `${stage.name} • Kucing ${hud.catCount}/${hud.maxCats}`;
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
      const spTxt = this.hudRefs.speedBtn.querySelector('#hud-speed-txt');
      if (spTxt) spTxt.textContent = `${hud.speedMultiplier}x`;
      this.hudRefs.speedBtn.classList.toggle('active', hud.speedMultiplier === 2);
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

      const confettiColors = ['#ffd94a', '#ff8e24', '#4df2ff', '#3cd46a', '#ff4757'];
      const confettiHtml = r.victory
        ? Array.from({ length: 24 }, (_, i) => {
            const left = (i * 4.3 + 2) % 98;
            const delay = (i * 0.13) % 1.8;
            const col = confettiColors[i % confettiColors.length];
            return `<span class="confetti-piece" style="left:${left}%;animation-delay:${delay}s;background:${col};"></span>`;
          }).join('')
        : '';

      slot.innerHTML = `
        <div class="modal-backdrop">
          ${confettiHtml}
          <div class="px-panel modal-box ${r.victory ? '' : 'defeat-box'}">
            <h2 class="modal-title ${r.victory ? '' : 'defeat'}">
              ${r.victory ? 'MENANG MUTLAK!' : 'BENTENG HANCUR!'}
            </h2>
            <div style="font-size:11px;color:var(--text-soft);">
              ${stage?.name ?? ''} • ${r.durationSec} detik • ${r.enemiesDefeated} musuh tumbang
            </div>
            <div class="reward-box">
              <div class="intel-reward-row">
                <span>${pxIcon('xp', 15)} XP Didapat</span>
                <strong style="color:var(--cyan);">+${r.xpEarned.toLocaleString('id-ID')} XP</strong>
              </div>
              ${
                r.ikanAsinEarned > 0
                  ? `<div class="intel-reward-row"><span>${pxIcon('fish', 15)} Ikan Asin</span><strong style="color:var(--gold);">+${r.ikanAsinEarned}${r.firstClear ? ' (1ST!)' : ''}</strong></div>`
                  : ''
              }
              ${
                bonusTicket
                  ? `<div class="intel-reward-row"><span>${pxIcon('ticket', 15)} Bonus Bos</span><strong style="color:#ff9ec4;">+1 Tiket Gacha!</strong></div>`
                  : ''
              }
              ${
                r.treasureDropped
                  ? `<div class="intel-reward-row"><span>${pxIcon('crown', 15)} Harta Karun</span>${this.renderTreasurePill(r.treasureDropped)}</div>`
                  : ''
              }
              ${
                unlockedUnit
                  ? `
                    <div class="unlock-spotlight">
                      <img class="pixel-art" style="width:48px;height:48px;" src="${getSpriteDataUrl(unlockedUnit.normal.spriteKey)}" alt="${unlockedUnit.normal.name}" />
                      <div style="text-align:left;">
                        <div style="font-size:10px;color:var(--green);font-weight:700;">UNIT BARU TERBUKA!</div>
                        <div style="font-size:13px;font-weight:700;color:#fff;">${unlockedUnit.normal.name}</div>
                      </div>
                    </div>
                  `
                  : ''
              }
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
              ${
                r.victory && nextStage
                  ? `<button class="px-btn green shine" id="btn-next-stage">${pxIcon('play', 14)} <span>STAGE ${nextStage.id}: ${nextStage.name}</span></button>`
                  : `<button class="px-btn orange shine" id="btn-retry-stage">${pxIcon('sword', 14)} <span>COBA LAGI</span></button>`
              }
              <button class="px-btn dark" id="btn-to-map">${pxIcon('map', 14)} <span>PETA</span></button>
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
            <div style="font-size:11px;color:var(--text-soft);">
              Geser layar untuk pantau musuh. Shortcut PC: 1-5 / Q-Y (Spawn), W (Pekerja), Spasi (Meriam).
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button class="px-btn green shine" id="btn-resume">${pxIcon('play', 14)} <span>LANJUTKAN</span></button>
              <button class="px-btn orange" id="btn-restart">${pxIcon('sword', 14)} <span>ULANGI STAGE</span></button>
              <button class="px-btn red" id="btn-retreat">${pxIcon('map', 14)} <span>MUNDUR KE PETA</span></button>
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
