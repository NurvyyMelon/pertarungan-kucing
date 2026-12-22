import type { BiomeId } from '../types';

export type AnimPose = 'walk0' | 'walk1' | 'attack' | 'kb';

// External high-detail pixel art image registry (user's Armored Oyen Knight!)
const EXTERNAL_SPRITES: Record<
  string,
  {
    src: string;
    naturalFacesRight: boolean; // flip when marching left in battle
    auraColor?: string;
    scaleBoost?: number;
  }
> = {
  cat_oyen: {
    src: './sprites/cat_oyen_knight.png',
    naturalFacesRight: true,
    scaleBoost: 1.18,
  },
  cat_oyen_evo: {
    src: './sprites/cat_oyen_knight.png',
    naturalFacesRight: true,
    auraColor: '#ff9429',
    scaleBoost: 1.32,
  },
};

const loadedImages = new Map<string, HTMLImageElement>();

function getExternalImage(src: string): HTMLImageElement | null {
  let img = loadedImages.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    loadedImages.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

// Preload external sprites immediately
Object.values(EXTERNAL_SPRITES).forEach((entry) => {
  getExternalImage(entry.src);
});

interface SpriteBlueprint {
  grid: string[];
  palette: Record<string, string>;
  auraColor?: string;
}

const COMMON_PALETTE: Record<string, string> = {
  '.': '',
  'K': '#0e0a14', // crisp RPG ink black
  'W': '#fbf6ee', // warm white fur
  'S': '#d3c9bd', // shaded warm white
  'P': '#ff96a8', // pink inner ear
  'E': '#140f1d', // eye black
  'R': '#e83845', // crimson red
  'r': '#8f1b2b', // deep crimson
  'O': '#ff8e24', // tabby orange
  'o': '#b84b10', // dark tabby stripe
  'Y': '#ffd94a', // burnished gold
  'y': '#b87a14', // dark gold
  'G': '#38c766', // emerald
  'g': '#1c7840', // dark green
  'B': '#4590f5', // sapphire blue
  'b': '#224891', // deep blue
  'C': '#4df2ff', // arcane cyan
  'U': '#9c52ff', // mystic purple
  'u': '#532596', // dark purple
  'T': '#a87043', // warm leather brown
  't': '#5c361c', // dark wood brown
  'D': '#3a3c4a', // forged dark iron
  'd': '#63687a', // mid medieval steel
  'L': '#b8c0cf', // bright steel highlight
  'F': '#ff5a26', // flame orange-red
};

const BLUEPRINTS: Record<string, SpriteBlueprint> = {
  cat_kampung: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK....KK....',
      '...KPKK..KKPK...',
      '...KWWKKKKWWK...',
      '..KWWWWWWWWWWK..',
      '..KWEWWWWWEWWK..',
      '..KWWWPWWPWWWK..',
      '..KWWWWKKWWWWK..',
      '..KSSdLLLLdSSK..',
      '...KddLLLLddK...',
      '...KSSWWWWSSK...',
      '....KWW..WWK....',
      '....KKK..KKK....',
    ],
  },
  cat_kampung_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ff4757',
    grid: [
      '....KK....KK....',
      '...KPKK..KKPK...',
      '..KddKKKKKKddK..',
      '..KRRRRRRRRRRK..',
      '..KWEWWWWWEWWK..',
      '..KWWWWKKWWWWK..',
      '.KKRRRRRRRRRRK..',
      'KRRKdLLLLLLdK...',
      '.KK.KddWWddK....',
      '....KWW..WWK....',
      '....KKK..KKK....',
    ],
  },

  cat_gendut: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KK...KK....',
      '....KPKKKKPK....',
      '...KddWWWWddK...',
      '..KdLWWWWWWLdK..',
      '..KWEWWWWWEWWK..',
      '..KWWWWKKWWWWK..',
      '.KddWWWWWWWWddK.',
      '.KdLLddddddLLdK.',
      '.KWWWWWWWWWWWWK.',
      '.KSSWWWWWWWWSSK.',
      '..KSSWWWWWWSSK..',
      '...KWW....WWK...',
      '...KKK....KKK...',
    ],
  },
  cat_gendut_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#4794ff',
    grid: [
      '.....KKKKKK.....',
      '....KBBBBBBK....',
      '...KCCWWWWCCK...',
      '..KCCWWWWWWCCK..',
      '..KCWEWWWWWEWK..',
      '..KCWWWKKWWWCK..',
      '.KBCWWWWWWWWCBK.',
      '.KBCCLLLLLLCCBK.',
      '.KBCWWWWWWWWCBK.',
      '.KBBCCCCCCCCBBK.',
      '..KBBBBBBBBBBK..',
      '...KWW....WWK...',
      '...KKK....KKK...',
    ],
  },

  cat_oyen: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK....KK....',
      '...KoKK..KKoK...',
      '..KddKKKKKKddK..',
      '..KdLOoOOoOLdK..',
      '..KOEOOOOOEOOK..',
      '..KOOOWKKWOOOK..',
      '..KddLLLLLLddK..',
      '...KdDddddDdK...',
      '...KOOOOOOOOOK..',
      '....KOO..OOK....',
      '....KKK..KKK....',
    ],
  },
  cat_oyen_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ff9429',
    grid: [
      '..FFKK....KK....',
      '.FYYKoKK..KKoK..',
      '..KddKKKKKKddK..',
      '..KdLOoOOoOLdK..',
      '..KOYOOOOOYOOK..',
      '..KOOOWKKWOOOK..',
      '.KFKddLLLLddK...',
      '..KKdDYYYYDdK...',
      '...KOOOOOOOOOK..',
      '....KOO..OOK....',
      '....KKK..KKK....',
    ],
  },

  cat_jangkung: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK....KK....',
      '...KPKK..KKPK...',
      '...KWWKKKKWWK...',
      '..KWEWWWWWEWWK..',
      '..KWWWWKKWWWWK..',
      '...KddLLLLddK...',
      '....KKWWWWKK....',
      '.....KWW.WWK....',
      '.....KWW.WWK....',
      '.....Kdd.ddK....',
      '....KWW..WWK....',
      '....KWW..WWK....',
      '...KKK...KKK....',
    ],
  },
  cat_jangkung_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#4df2ff',
    grid: [
      '...YKK....KKY...',
      '..YCKPKKKKPKCY..',
      '...KWWKKKKWWK...',
      '..KCEWWWWWECWK..',
      '..KWWWWKKWWWWK..',
      '...KYYLLLLYYK...',
      '....KKCCCCKK....',
      '.....KWW.WWK....',
      '....YKWW.WWKY...',
      '.....KCC.CCK....',
      '....KWW..WWK....',
      '....KWW..WWK....',
      '...KKK...KKK....',
    ],
  },

  cat_ojek: {
    palette: COMMON_PALETTE,
    grid: [
      '....KKKKKKKK....',
      '...KGGGGGGGGK...',
      '..KGGYGGGGGGGK..',
      '..KGGKWWWWWWWK..',
      '..KGGKWEWWEWWK..',
      '...KKKWWWKKWWK..',
      '..KGGGGGGGGGGK..',
      '.KGGGLLGGLLGGGK.',
      '.KGGKGGGGGGKGGK.',
      '..KK.KDDDDK.KK..',
      '...KDKD..KDKD...',
      '...KKK....KKK...',
    ],
  },
  cat_ojek_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#39c964',
    grid: [
      '....KKKKKKKK....',
      '...KGGYYYYGGK...',
      '..KGGGGGGGGGGK..',
      '..KCCKWWWWWWWK..',
      '..KCCKWEWWEWWK..',
      '...KKKWWWKKWWK..',
      '.KGGGGGGGGGGGGK.',
      'KRRGGYGGGGGGYGGK',
      'KRRGGGGGGGGGGGGK',
      '.KKDDKDDDDKDDKK.',
      '..KDKDK..KDKDK..',
      '..KKKK....KKKK..',
    ],
  },

  cat_garong: {
    palette: COMMON_PALETTE,
    grid: [
      '...KK......KK...',
      '..KDKK....KKDK..',
      '..KDDKKKKKKDDK..',
      '.KDDDWWWWWWDDDK.',
      '.KDDWEWWWWWEWDK.',
      '.KDDWWWWKKWWDDK.',
      '.KDDDDDDDDDDDDK.',
      'KLLKDDLLLLDDK...',
      'KLLKDDDDDDDDK...',
      '.KK.KDDWWDDK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
    ],
  },
  cat_garong_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ffd94a',
    grid: [
      '...KK......KK...',
      '..KDKK....KKDK..',
      '..KDDKKKKKKDDK..',
      '.KDDDWWWWWWDDDK.',
      '.KDKKEEKKKKEEDK.',
      '.KDDWWWWKKWWDDK.',
      'KRRKDDDDDDDDDDK.',
      'KRYKDDYYYYDDK...',
      'KRRKDDDDDDDDK...',
      '.KK.KDDWWDDK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
    ],
  },

  cat_titan: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KK....KK.....',
      '....KPKK..KKPK....',
      '....KddKKKKddK....',
      '...KWEWWWWWEWWK...',
      '...KWWWWKKWWWWK...',
      '..KKddLLLLLLddKK..',
      '.KdLLWWWWWWWWLLdK.',
      'KWWWKddWWWWddKWWWK',
      'KWWWKWWSSSSWWKWWWK',
      'KSSWKWWWWWWWWKWSSK',
      'KSSWKddSSSSddKWSSK',
      '.KKK.KWWWWWWK.KKK.',
      '.....KWW..WWK.....',
      '....KWWW..WWWK....',
      '....KKKK..KKKK....',
    ],
  },
  cat_titan_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ffd94a',
    grid: [
      '.....KKYYYYKK.....',
      '....KPKKYYKKPK....',
      '....KWWKKKKWWK....',
      '...KREWWWWWERWK...',
      '...KWWWWKKWWWWK...',
      '..KKYYYYYYYYYYKK..',
      '.KWWYYYYYYYYYYWWK.',
      'KYYWKWWWWWWWWKWYYK',
      'KYYWKWWYYYYWWKWYYK',
      'KSSWKWWWWWWWWKWSSK',
      'KSSWKWWYYYYWWKWSSK',
      '.KKK.KWWWWWWK.KKK.',
      '.....KYY..YYK.....',
      '....KWWW..WWWK....',
      '....KKKK..KKKK....',
    ],
  },

  cat_nelayan: {
    palette: COMMON_PALETTE,
    grid: [
      '....KKKKKKKK....',
      '...KYYYYYYYYK...',
      '..KYYYYYYYYYYK..',
      '...KWWWWWWWWK...',
      '...KWEWWWWEWK...',
      '...KWWWKKWWWK...',
      'CCKKBBBBBBBBK...',
      'TTKKBWWBBWWBK...',
      'TT..KBBBBBBK....',
      '....KWW..WWK....',
      '....KKK..KKK....',
    ],
  },
  cat_nelayan_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#4794ff',
    grid: [
      '...KKKKKKKKKK...',
      '..KDDDDYYDDDDK..',
      '..KDDDDDDDDDDK..',
      '...KWWWWWWWWK...',
      '...KKKWWWWEWK...',
      '...KWWWKKWWWK...',
      'KKDKRRRRRRRRK...',
      'KDDKRYYRRYYRK...',
      'KK..KRRRRRRK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
    ],
  },

  cat_dukun: {
    palette: COMMON_PALETTE,
    grid: [
      '....KKKKKKKK....',
      '...KTTTTTTTTK...',
      '..KTtTTTTTTtTK..',
      '...KWWWWWWWWK...',
      '..KWEWWWWWEWWK..',
      '..KWWWWKKWWWWK..',
      'CUKKUUUUUUUUUK..',
      'TTKKUWWUUWWUUK..',
      'TT..KUUUUUUUK...',
      'TT..KUU..UUK....',
      '....KKK..KKK....',
    ],
  },
  cat_dukun_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#9c52ff',
    grid: [
      '..CCKKKKKKKKCC..',
      '.CYYKUUUUUUKYYC.',
      '..KKUUUUUUUUUK..',
      '...KWWWWWWWWK...',
      '..KCEWWWWWECWK..',
      '..KWWWWKKWWWWK..',
      'CYKKUUUUUUUUUK..',
      'YYKKUCCUUCCUUK..',
      'TT..KUUUUUUUK...',
      'TT..KUU..UUK....',
      '....KKK..KKK....',
    ],
  },

  cat_ninja: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK....KK....',
      '...KDKK..KKDK...',
      '...KDDKKKKDDK...',
      '..KRRRRRRRRRRK..',
      '..KDDWWWWWWDDK..',
      '..KDDWEWWEWDDK..',
      '..KDDDDDDDDDDK..',
      'LLKKDDDDDDDDK...',
      '.LL.KDDWWDDK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
    ],
  },
  cat_ninja_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ff612b',
    grid: [
      '....KK....KK....',
      '...KoKK..KKoK...',
      '...KOOOKKOOOK...',
      '..KRRRRRRRRRRK..',
      '..KDDWWWWWWDDK..',
      '..KDDREWWERDDK..',
      'FFKKDDDDDDDDK...',
      'YFFKDOODDOODK...',
      '.FF.KDDYYDDK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
    ],
  },

  cat_bakso: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KK...KK....',
      '....KWWKKKWWK...',
      '...KWEWWWWEWWK..',
      '...KWWWKKWWWWK..',
      '..KKKKKKKKKKKK..',
      '.KTTTTTTTTTTTTK.',
      '.KTWWWWWWWWWWtK.',
      '.KTTWLLWWLLWTtK.',
      '.KTTTTTTTTTTTTK.',
      '.KttTTTTTTTTttK.',
      '..KKDDK..KDDKK..',
      '...KKK....KKK...',
    ],
  },
  cat_bakso_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#4df2ff',
    grid: [
      '.....KK...KK....',
      '....KLLKKKLLK...',
      '...KCEWWWWECWK..',
      '...KWWWKKWWWWK..',
      '.KKKKKKKKKKKKKK.',
      'KLLLLLLLLLLLLLLK',
      'KLCCWWWWWWWWCCLK',
      'KLLLWddWWddWLLLK',
      'KLLLLLLLLLLLLLLK',
      'KddLLLLLLLLLLddK',
      '..KKDDK..KDDKK..',
      '...KKK....KKK...',
    ],
  },

  cat_meongzilla: {
    palette: COMMON_PALETTE,
    auraColor: '#4df2ff',
    grid: [
      '......KK....KK....',
      '.....KGGK..KGGK.CC',
      '....KGGGGKKGGGGKCC',
      '...KGGCCGGGGCCGGKC',
      '...KGGGGGGGGGGGGK.',
      '..KGGWWWWWWWWWWGK.',
      '..KGGGGGGGGGGGGKCC',
      '.KGGGGGGCCCCGGGKCC',
      '.KGGGKGGGGGGKGGKC.',
      '.KGGGKGGCCGGKGGK..',
      '..KKK.KGGGGGGK....',
      '.....KGGG..GGGK...',
      '....KGGG....GGGK..',
      '....KKKK....KKKK..',
    ],
  },
  cat_meongzilla_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ffd94a',
    grid: [
      '.....KYKKYYKKYK...',
      '....KYYYYYYYYYYKYY',
      '....KGGGGKKGGGGKCC',
      '...KGGYYGGGGYYGGKC',
      '...KGGGGGGGGGGGGK.',
      '..KGGCCCCCCCCCCGK.',
      '..KGGGGGGGGGGGGKYY',
      '.KYYYYGGCCCCGGGKCC',
      '.KGGGKGGGGGGKGGKY.',
      '.KGGGKGGYYGGKGGK..',
      '..KKK.KGGGGGGK....',
      '.....KGGG..GGGK...',
      '....KYYY....YYYK..',
      '....KKKK....KKKK..',
    ],
  },

  // ================== ENEMIES ==================
  enemy_tikus: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK...KK.....',
      '...KPKK.KKPK....',
      '...KddKKKddK....',
      '..KddddddddddK..',
      '.KdddddddEdddPK.',
      'KPdddddddddWWPK.',
      '.KKddddddddddK..',
      '...KddddddddK...',
      '....Kdd..ddK....',
      '....KKK..KKK....',
    ],
  },
  enemy_anjing: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK....KK....',
      '...KTKK..KKTK...',
      '...KTTKKKKTTK...',
      '..KTTTTTTTTTTK..',
      '..KTTTTTETTETK..',
      '..KTTTTTTWWWTK..',
      '.KTTTTTTTTTKKK..',
      '.KTTKTTTTTTK....',
      '..KK.KTTTTK.....',
      '.....KTT.TTK....',
      '.....KKK.KKK....',
    ],
  },
  enemy_kecoa: {
    palette: COMMON_PALETTE,
    grid: [
      '.........K..K...',
      '..KKKKK...KK....',
      '.KTTtTTKKKTTK...',
      'KTTtTTTTTTtTTK..',
      'KttttTTTTTTTTK..',
      '.KTTTTTTTETETK..',
      '..KTTTTTTTTTTK..',
      '...K.K..K..K....',
      '..K..K..K...K...',
    ],
  },
  enemy_ayam: {
    palette: COMMON_PALETTE,
    grid: [
      '......KRKRK.....',
      '.....KRRRRRK....',
      '....KRRRRRRRK...',
      '...KRRRRRRERRK..',
      '..KRRRRRRRRRYYK.',
      '.KrrRRRRRRRRYYK.',
      '.KrrrRRRRRRrRK..',
      '..KrrRRRRRRRK...',
      '....KRRRRRRK....',
      '.....KYY.YYK....',
      '....KYY..YYK....',
      '....KKK..KKK....',
    ],
  },
  enemy_ular: {
    palette: COMMON_PALETTE,
    grid: [
      '..........KKKK..',
      '.........KGGGGK.',
      '........KGGGEGGK',
      '........KGGGGGGK',
      '.......KGGGK..RR',
      '..KKKKKGGGK.....',
      '.KGGGGGGGK......',
      'KGGgGGGGK.......',
      '.KKKKKKK........',
    ],
  },
  enemy_babi: {
    palette: COMMON_PALETTE,
    grid: [
      '....KK.....KK...',
      '...KDDKKKKKDDK..',
      '..KDDDDDDDDDDDK.',
      '.KDDDDDDDREDEDPK',
      '.KDDDDDDDDDDDPPK',
      'KDDDDDDDDDDDDPPK',
      '.KDDDDDDDDDDDDK.',
      '..KDDWWDDDDDDK..',
      '...KDD....DDK...',
      '...KKK....KKK...',
    ],
  },
  enemy_kera: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KKKKKK.....',
      '....KYYYYYYK....',
      '...KTTTTTTTTK...',
      '..KTTWWTTWWTTK..',
      '..KTTWETTWETTK..',
      '..KTTTWWWWTTTK..',
      '.KTTTTTTTTTTTTK.',
      '.KTTKTTTTTTKYYYK',
      '..KK.KTTTTK.YYYK',
      '.....KTT.TTK.Y..',
      '.....KKK.KKK....',
    ],
  },
  enemy_banteng: {
    palette: COMMON_PALETTE,
    grid: [
      '........WW....WW',
      '.......KWWK..KWW',
      '....KKKKRRKKKKWK',
      '...KRRRRRRRRRRK.',
      '..KRRRRRRRRERRRK',
      '.KrrRRRRRRRRRRRK',
      'KrrrRRRRRRRRRYYK',
      'KrrRRRRRRRRRRRRK',
      '.KRRRRRRRRRRRRK.',
      '..KrrRRRRRRrrK..',
      '...KRR....RRK...',
      '...KKK....KKK...',
    ],
  },
  enemy_gagak: {
    palette: COMMON_PALETTE,
    grid: [
      '..KKKK....KKKK..',
      '.KDDDDK..KDDDDK.',
      'KDDuDDKKKKDDuDDK',
      'KDDDDDDDDDDEDDDK',
      '.KDDDDDDDDDDYYYK',
      '..KKDDDDDDDDKKK.',
      '....KDDDDDDK....',
      '.....KDD.DDK....',
      '.....KYY.YYK....',
    ],
  },
  enemy_buaya: {
    palette: COMMON_PALETTE,
    grid: [
      '.....K..K..K....',
      '...KKKKKKKKKK...',
      '..KRRRRRRRRRRK..',
      '.KrrRRRRRRERRRK.',
      'KrrRRRRRRRRRRRRK',
      'KRRRRRRRWWWWWWRK',
      '.KRRRRRRKKKKKKK.',
      '..KrrRRRRRRrrK..',
      '...KRR....RRK...',
      '...KKK....KKK...',
    ],
  },
  boss_mandor: {
    palette: COMMON_PALETTE,
    auraColor: '#ffd94a',
    grid: [
      '.....KKKKKKKK.....',
      '....KYYYYYYYYK....',
      '...KYYYYYYYYYYK...',
      '..KddddddddddddK..',
      '.KdddddddddEddEdK.',
      '.KddddddddddWWWdPK',
      'KdddddddddddddddPK',
      'KddKKOOOOOOOOOKKK.',
      'KddKOOYYOOOOYYOK..',
      '.KK.KOOOOOOOOOK...',
      '....KddddddddK....',
      '....Kdd....ddK....',
      '...Kddd....dddK...',
      '...KKKK....KKKK...',
    ],
  },
  boss_jago: {
    palette: COMMON_PALETTE,
    auraColor: '#ff3b3b',
    grid: [
      '.....KFKFKFK......',
      '....KRRRRRRRK.....',
      '...KRRRRRRRRRK....',
      '..KRRRRRRRRERRK...',
      '.KFFRRRRRRRRRYYK..',
      'KFFFRRRRRRRRRYYYK.',
      'KYYFRRRRRRRRRRYYK.',
      'KFFRRRRRRRRRRRRK..',
      '.KrrRRRRRRRRRRK...',
      '..KrrRRRRRRRRK....',
      '...KRRRRRRRRK.....',
      '....KYY..YYK......',
      '...KYYY..YYYK.....',
      '...KKKK..KKKK.....',
    ],
  },
  boss_doge_titan: {
    palette: COMMON_PALETTE,
    auraColor: '#9c52ff',
    grid: [
      '.....KKYYYYKK.....',
      '....KDDYYYYDDK....',
      '...KDDDDDDDDDDK...',
      '..KDDDDDDuDDDDDK..',
      '..KDDDDDRDDDRDDK..',
      '.KDDDDDDDWWWDDDK..',
      'KuuKDDDDDDDDDDKuuK',
      'KCCKDDYYYYYYDDKCCK',
      'KuuKDDDDDDDDDDKuuK',
      '.KK.KDDDDDDDDK.KK.',
      '....KDDuDDuDDK....',
      '....KDD....DDK....',
      '...KDDD....DDDK...',
      '...KKKK....KKKK...',
    ],
  },
};

const spriteCache = new Map<string, HTMLCanvasElement>();
const dataUrlCache = new Map<string, string>();

function renderBlueprintToCanvas(
  key: string,
  pose: AnimPose,
  pixelScale = 3
): HTMLCanvasElement {
  const cacheKey = `${key}_${pose}_${pixelScale}`;
  const existing = spriteCache.get(cacheKey);
  if (existing) return existing;

  const bp = BLUEPRINTS[key] ?? BLUEPRINTS.cat_kampung;
  const rows = bp.grid.length;
  const cols = bp.grid[0].length;
  const pad = 2;
  const canvas = document.createElement('canvas');
  canvas.width = (cols + pad * 2) * pixelScale;
  canvas.height = (rows + pad * 2) * pixelScale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const legRowStart = rows - 3;

  if (bp.auraColor) {
    ctx.fillStyle = bp.auraColor;
    ctx.globalAlpha = pose === 'attack' ? 0.58 : 0.3;
    for (let y = 0; y < rows; y++) {
      const row = bp.grid[y];
      for (let x = 0; x < cols; x++) {
        if (row[x] !== '.') {
          ctx.fillRect((x + pad - 1) * pixelScale, (y + pad) * pixelScale, pixelScale, pixelScale);
          ctx.fillRect((x + pad + 1) * pixelScale, (y + pad) * pixelScale, pixelScale, pixelScale);
          ctx.fillRect((x + pad) * pixelScale, (y + pad - 1) * pixelScale, pixelScale, pixelScale);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  for (let y = 0; y < rows; y++) {
    const row = bp.grid[y];
    let dx = 0;
    let dy = 0;

    if (pose === 'walk1') {
      if (y < legRowStart) {
        dy = -1;
      } else {
        dx = y % 2 === 0 ? 1 : -1;
      }
    } else if (pose === 'attack') {
      const isEnemy = key.startsWith('enemy_') || key.startsWith('boss_');
      if (y < legRowStart) {
        dx = isEnemy ? 2 : -2;
      }
    } else if (pose === 'kb') {
      const isEnemy = key.startsWith('enemy_') || key.startsWith('boss_');
      dx = isEnemy ? -1 : 1;
      dy = -1;
    }

    for (let x = 0; x < cols; x++) {
      const ch = row[x];
      const color = bp.palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect((x + pad + dx) * pixelScale, (y + pad + dy) * pixelScale, pixelScale, pixelScale);
    }
  }

  if (pose === 'attack') {
    const isEnemy = key.startsWith('enemy_') || key.startsWith('boss_');
    const sx = isEnemy ? cols + pad : 0;
    ctx.fillStyle = bp.auraColor ?? '#fff275';
    ctx.fillRect(sx * pixelScale, (pad + 2) * pixelScale, pixelScale, 4 * pixelScale);
    ctx.fillRect((sx + (isEnemy ? 1 : -1)) * pixelScale, (pad + 3) * pixelScale, pixelScale, 2 * pixelScale);
  }

  if (pose === 'kb') {
    ctx.fillStyle = '#4df2ff';
    ctx.fillRect((pad + 1) * pixelScale, 0, pixelScale, 2 * pixelScale);
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect((cols + pad - 2) * pixelScale, 0, pixelScale, pixelScale);
  }

  spriteCache.set(cacheKey, canvas);
  return canvas;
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
  const ext = EXTERNAL_SPRITES[spriteKey];
  const extImg = ext ? getExternalImage(ext.src) : null;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(centerX), Math.round(groundY));

  const sx = opts?.scaleX ?? 1;
  const sy = opts?.scaleY ?? 1;

  if (ext && extImg) {
    const boost = ext.scaleBoost ?? 1.15;
    const aspect = extImg.naturalWidth / extImg.naturalHeight;
    const dh = Math.round(targetHeight * 1.45 * boost);
    const dw = Math.round(dh * aspect);

    // Dynamic ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(Math.round(-dw * 0.38), -3, Math.round(dw * 0.76), 6);

    if (opts?.tilt) ctx.rotate(opts.tilt);

    // Battle cats march LEFT, so flip if image naturally faces RIGHT (unless caller flips again)
    const shouldFlip = ext.naturalFacesRight ? !opts?.flipX : !!opts?.flipX;
    ctx.scale((shouldFlip ? -1 : 1) * sx, sy);

    // Evolved fiery knight aura behind the Armored Oyen!
    if (ext.auraColor) {
      const pulse = 0.35 + Math.sin((opts?.animTime ?? 0) * 10) * 0.16;
      ctx.fillStyle = ext.auraColor;
      ctx.globalAlpha = pulse;
      ctx.fillRect(Math.round(-dw * 0.56), Math.round(-dh * 0.98), Math.round(dw * 1.12), Math.round(dh * 0.96));
      ctx.globalAlpha = 1;
    }

    const bobY = pose === 'walk1' ? -3 : pose === 'attack' ? -2 : 0;
    const lungeX = pose === 'attack' ? 5 : 0;
    ctx.drawImage(extImg, Math.round(-dw / 2 + lungeX), Math.round(-dh + 3 + bobY), dw, dh);

    if (opts?.frozen) {
      ctx.fillStyle = 'rgba(77, 242, 255, 0.42)';
      ctx.fillRect(Math.round(-dw * 0.45), Math.round(-dh * 0.9), Math.round(dw * 0.9), Math.round(dh * 0.85));
    } else if (opts?.slowed) {
      ctx.fillStyle = 'rgba(156, 82, 255, 0.32)';
      ctx.fillRect(Math.round(-dw * 0.4), Math.round(-dh * 0.85), Math.round(dw * 0.8), Math.round(dh * 0.8));
    }

    if (opts?.flashWhite) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(Math.round(-dw * 0.42), Math.round(-dh * 0.92), Math.round(dw * 0.84), Math.round(dh * 0.88));
    }

    ctx.restore();
    return;
  }

  const sprite = renderBlueprintToCanvas(spriteKey, pose, 3);
  const scale = Math.min(targetWidth / sprite.width, targetHeight / sprite.height) * 1.36;
  const dw = Math.round(sprite.width * scale);
  const dh = Math.round(sprite.height * scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.fillRect(Math.round(-dw * 0.34), -3, Math.round(dw * 0.68), 6);

  if (opts?.tilt) {
    ctx.rotate(opts.tilt);
  }
  ctx.scale((opts?.flipX ? -1 : 1) * sx, sy);

  ctx.drawImage(sprite, Math.round(-dw / 2), Math.round(-dh + 4), dw, dh);

  if (opts?.frozen) {
    ctx.fillStyle = 'rgba(77, 242, 255, 0.42)';
    ctx.fillRect(Math.round(-dw * 0.4), Math.round(-dh * 0.85), Math.round(dw * 0.8), Math.round(dh * 0.8));
    ctx.strokeStyle = '#c8fbff';
    ctx.lineWidth = 2;
    ctx.strokeRect(Math.round(-dw * 0.4), Math.round(-dh * 0.85), Math.round(dw * 0.8), Math.round(dh * 0.8));
  } else if (opts?.slowed) {
    ctx.fillStyle = 'rgba(156, 82, 255, 0.32)';
    ctx.fillRect(Math.round(-dw * 0.35), Math.round(-dh * 0.82), Math.round(dw * 0.7), Math.round(dh * 0.75));
  }

  if (opts?.flashWhite) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(Math.round(-dw / 2), Math.round(-dh), dw, dh);
  }

  ctx.restore();
}

export function getSpriteDataUrl(spriteKey: string, pose: AnimPose = 'walk0'): string {
  const ext = EXTERNAL_SPRITES[spriteKey];
  if (ext) {
    return ext.src;
  }
  const cacheKey = `${spriteKey}_${pose}`;
  const cached = dataUrlCache.get(cacheKey);
  if (cached) return cached;
  const c = renderBlueprintToCanvas(spriteKey, pose, 4);
  const url = c.toDataURL('image/png');
  dataUrlCache.set(cacheKey, url);
  return url;
}

// Cute classic Battle Cats floating pixel soul spirit when a unit dies!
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

  // Golden halo
  ctx.fillStyle = isEnemy ? '#ff85a2' : '#ffd94a';
  ctx.fillRect(rx - 7, ry - 20, 14, 3);

  // Spirit body
  ctx.fillStyle = isEnemy ? '#e0c4ff' : '#ffffff';
  ctx.fillRect(rx - 8, ry - 14, 16, 14);
  ctx.fillRect(rx - 6, ry, 12, 4);
  ctx.fillRect(rx - 3, ry + 4, 6, 3);
  // Ears
  ctx.fillRect(rx - 8, ry - 17, 4, 3);
  ctx.fillRect(rx + 4, ry - 17, 4, 3);

  // Peaceful closed eyes
  ctx.fillStyle = '#181326';
  ctx.fillRect(rx - 5, ry - 9, 3, 2);
  ctx.fillRect(rx + 2, ry - 9, 3, 2);
  ctx.restore();
}

// Animated Medieval Cat Fortress (with waving banner, flickering torches & charging rune cannon!)
export function drawCatBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  hpRatio: number,
  cannonCharge: number,
  hitFlash: number,
  time = 0
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const bx = Math.round(x - 46);
  const by = Math.round(groundY - 138);

  // Waving medieval pennant flag on top right mast
  const wave = Math.round(Math.sin(time * 7) * 3);
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(bx + 70, by - 16, 4, 48);
  ctx.fillStyle = '#ff8e24';
  ctx.fillRect(bx + 74, by - 14, 14, 12);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(bx + 86, by - 13 + wave, 12, 10);
  ctx.fillStyle = '#e83845';
  ctx.fillRect(bx + 96, by - 11 + wave, 6, 6);

  // Stone tower body with medieval masonry shading
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : '#d8cfc4';
  ctx.fillRect(bx + 6, by + 34, 80, 104);
  ctx.fillStyle = '#afa499';
  ctx.fillRect(bx + 64, by + 34, 22, 104);

  // Pixel brick courses
  ctx.fillStyle = '#998e83';
  for (let row = 0; row < 5; row++) {
    const ry = by + 44 + row * 18;
    ctx.fillRect(bx + 10 + (row % 2) * 14, ry, 18, 3);
    ctx.fillRect(bx + 42 + (row % 2) * 10, ry, 16, 3);
  }

  // Iron-trimmed battlements
  ctx.fillStyle = '#5a6170';
  ctx.fillRect(bx + 2, by + 28, 88, 10);
  ctx.fillStyle = '#9da6b8';
  ctx.fillRect(bx + 4, by + 30, 84, 3);

  ctx.strokeStyle = '#0e0a14';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 6, by + 34, 80, 104);

  // Armored Cat Ears on citadel roof
  ctx.fillStyle = '#5a6170';
  ctx.fillRect(bx + 10, by + 10, 20, 22);
  ctx.fillRect(bx + 58, by + 10, 20, 22);
  ctx.fillStyle = '#ff96a8';
  ctx.fillRect(bx + 15, by + 15, 10, 13);
  ctx.fillRect(bx + 63, by + 15, 10, 13);
  ctx.strokeRect(bx + 10, by + 10, 20, 22);
  ctx.strokeRect(bx + 58, by + 10, 20, 22);

  // Golden Cat Emblem on tower facade
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(bx + 22, by + 52, 8, 8);
  ctx.fillRect(bx + 48, by + 52, 8, 8);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(bx + 24, by + 54, 4, 4);
  ctx.fillRect(bx + 50, by + 54, 4, 4);
  ctx.fillStyle = '#ff8e24';
  ctx.fillRect(bx + 35, by + 60, 8, 5);

  // Flickering wall torches
  const flicker = Math.sin(time * 18) > 0 ? 1 : 0;
  for (const tx of [bx + 14, bx + 68]) {
    ctx.fillStyle = '#5c361c';
    ctx.fillRect(tx, by + 84, 5, 12);
    ctx.fillStyle = '#ff5a26';
    ctx.fillRect(tx - 2, by + 76 - flicker, 9, 9 + flicker);
    ctx.fillStyle = '#ffd94a';
    ctx.fillRect(tx, by + 78 - flicker, 5, 5);
  }

  // Iron-arch fortress gate
  ctx.fillStyle = '#1b1426';
  ctx.fillRect(bx + 26, by + 86, 36, 52);
  ctx.fillStyle = '#705136';
  ctx.fillRect(bx + 22, by + 80, 44, 8);
  // Portcullis bars
  ctx.fillStyle = '#474c5c';
  for (let gx = bx + 32; gx < bx + 60; gx += 8) {
    ctx.fillRect(gx, by + 88, 3, 14);
  }

  // Meriam Meong Rune Cannon Turret
  const ready = cannonCharge >= 1;
  const glow = Math.sin(time * 10) * 0.5 + 0.5;
  ctx.fillStyle = ready ? '#4df2ff' : '#525969';
  ctx.fillRect(bx - 18, by + 18, 36, 15);
  ctx.fillStyle = '#b8c0cf';
  ctx.fillRect(bx - 14, by + 20, 28, 4);
  ctx.strokeStyle = '#0e0a14';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx - 18, by + 18, 36, 15);
  if (ready) {
    ctx.fillStyle = glow > 0.5 ? '#ffffff' : '#ffd94a';
    ctx.fillRect(bx - 22, by + 20, 7, 11);
  }

  if (hpRatio < 0.6) {
    ctx.fillStyle = '#0e0a14';
    ctx.fillRect(bx + 30, by + 42, 4, 18);
    ctx.fillRect(bx + 34, by + 56, 10, 4);
  }
  if (hpRatio < 0.3) {
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(bx + 52, by + 70, 9, 9);
  }

  ctx.restore();
}

// Animated Gothic Enemy Fortress
export function drawEnemyBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  biome: BiomeId,
  hpRatio: number,
  hitFlash: number,
  time = 0
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const bx = Math.round(x - 44);
  const by = Math.round(groundY - 136);

  const wallColors: Record<BiomeId, [string, string, string]> = {
    gang: ['#7d5c52', '#523831', '#ff7043'],
    warung: ['#4b7a5e', '#2d523d', '#ffd94a'],
    pasar: ['#a84638', '#6e261d', '#ffb74d'],
    sawah: ['#736345', '#4a3e28', '#8bc34a'],
    pelabuhan: ['#466887', '#27425c', '#ff5252'],
    lapangan: ['#943535', '#5e1c1c', '#ffd94a'],
    hutan: ['#423859', '#251e36', '#b388ff'],
    jembatan: ['#5c6573', '#363d47', '#4fc3f7'],
    merapi: ['#4d2828', '#291313', '#ff6d00'],
    istana: ['#312247', '#1a1029', '#ff4081'],
  };

  const [main, shadow, accent] = wallColors[biome];

  // Waving dark enemy banner
  const wave = Math.round(Math.sin(time * 6.5 + 1.2) * 3);
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(bx + 12, by - 16, 4, 42);
  ctx.fillStyle = '#a8182a';
  ctx.fillRect(bx - 12, by - 14 + wave, 24, 11);
  ctx.fillStyle = accent;
  ctx.fillRect(bx - 4, by - 12 + wave, 8, 6);

  // Fortress masonry
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : main;
  ctx.fillRect(bx + 4, by + 28, 82, 108);
  ctx.fillStyle = shadow;
  ctx.fillRect(bx + 4, by + 28, 20, 108);

  // Dark brick details
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let row = 0; row < 5; row++) {
    const ry = by + 40 + row * 18;
    ctx.fillRect(bx + 12 + (row % 2) * 14, ry, 20, 3);
    ctx.fillRect(bx + 46, ry + 6, 18, 3);
  }

  // Spiky battlement crown
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by + 20, 90, 12);
  ctx.fillRect(bx + 6, by + 8, 16, 14);
  ctx.fillRect(bx + 37, by + 6, 16, 16);
  ctx.fillRect(bx + 68, by + 8, 16, 14);

  ctx.strokeStyle = '#0e0a14';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 4, by + 28, 82, 108);

  // Glowing angry skull crest
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(bx + 30, by + 44, 30, 24);
  ctx.fillStyle = Math.sin(time * 8) > 0 ? '#ff384b' : '#ff9429';
  ctx.fillRect(bx + 35, by + 50, 7, 6);
  ctx.fillRect(bx + 48, by + 50, 7, 6);
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(bx + 38, by + 60, 14, 4);

  // Flickering enemy braziers
  const fl = Math.sin(time * 16 + 2) > 0 ? 1 : 0;
  ctx.fillStyle = accent;
  ctx.fillRect(bx + 14, by + 80 - fl, 8, 8 + fl);
  ctx.fillStyle = '#fff275';
  ctx.fillRect(bx + 16, by + 82 - fl, 4, 4);

  // Spawn gate
  ctx.fillStyle = '#140e1f';
  ctx.fillRect(bx + 36, by + 86, 36, 50);

  if (hpRatio < 0.5) {
    ctx.fillStyle = '#0e0a14';
    ctx.fillRect(bx + 22, by + 68, 6, 24);
    ctx.fillRect(bx + 28, by + 78, 10, 4);
  }

  ctx.restore();
}

interface BiomeTheme {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  farLit: string;
  farShadow: string;
  midColor: string;
  midAccent: string;
  groundTop: string;
  groundMain: string;
  groundBrick: string;
  stars?: boolean;
  sunColor?: string;
  waterColor?: string;
  ambient: 'leaves' | 'embers' | 'fireflies' | 'birds' | 'ash';
}

const BIOME_THEMES: Record<BiomeId, BiomeTheme> = {
  gang: {
    skyTop: '#2d7fe0',
    skyMid: '#63b8ff',
    skyBottom: '#d4f1ff',
    farLit: '#6c94c2',
    farShadow: '#496c99',
    midColor: '#546885',
    midAccent: '#e6a55c',
    groundTop: '#6ec953',
    groundMain: '#4f4642',
    groundBrick: '#6b5e58',
    sunColor: '#fff494',
    ambient: 'birds',
  },
  warung: {
    skyTop: '#cc5233',
    skyMid: '#ff964f',
    skyBottom: '#ffe6a8',
    farLit: '#9e6257',
    farShadow: '#6b3e3d',
    midColor: '#693c38',
    midAccent: '#ffd94a',
    groundTop: '#9c7148',
    groundMain: '#543928',
    groundBrick: '#6e4c36',
    sunColor: '#ffe169',
    ambient: 'leaves',
  },
  pasar: {
    skyTop: '#292459',
    skyMid: '#7d4675',
    skyBottom: '#e88b68',
    farLit: '#543b61',
    farShadow: '#372445',
    midColor: '#3b2847',
    midAccent: '#ffba52',
    groundTop: '#7a6c75',
    groundMain: '#423842',
    groundBrick: '#594c59',
    stars: true,
    ambient: 'fireflies',
  },
  sawah: {
    skyTop: '#d9534f',
    skyMid: '#ff8e53',
    skyBottom: '#ffdf85',
    farLit: '#6d824b',
    farShadow: '#4a5c32',
    midColor: '#396e35',
    midAccent: '#6ac949',
    groundTop: '#64c445',
    groundMain: '#523c2a',
    groundBrick: '#6e523a',
    sunColor: '#fff082',
    ambient: 'leaves',
  },
  pelabuhan: {
    skyTop: '#1b64c9',
    skyMid: '#4daef7',
    skyBottom: '#b8f0ff',
    farLit: '#2b6799',
    farShadow: '#1b476e',
    midColor: '#284c73',
    midAccent: '#ff6b6b',
    groundTop: '#8c96a6',
    groundMain: '#47505e',
    groundBrick: '#636e80',
    sunColor: '#fff6a6',
    waterColor: '#1f7fd4',
    ambient: 'birds',
  },
  lapangan: {
    skyTop: '#9e2626',
    skyMid: '#db683b',
    skyBottom: '#f7c986',
    farLit: '#823b3b',
    farShadow: '#542222',
    midColor: '#592929',
    midAccent: '#ffd94a',
    groundTop: '#7ea843',
    groundMain: '#574330',
    groundBrick: '#705840',
    sunColor: '#ffd452',
    ambient: 'embers',
  },
  hutan: {
    skyTop: '#0d1026',
    skyMid: '#1e2c54',
    skyBottom: '#354f78',
    farLit: '#1c2f42',
    farShadow: '#121f2e',
    midColor: '#15362c',
    midAccent: '#2b694f',
    groundTop: '#2c7046',
    groundMain: '#211c2b',
    groundBrick: '#322b40',
    stars: true,
    sunColor: '#edf4ff',
    ambient: 'fireflies',
  },
  jembatan: {
    skyTop: '#162f61',
    skyMid: '#3777b8',
    skyBottom: '#8de0ff',
    farLit: '#274d8a',
    farShadow: '#1a3461',
    midColor: '#3a4966',
    midAccent: '#ffd94a',
    groundTop: '#7d8899',
    groundMain: '#3e4654',
    groundBrick: '#596475',
    waterColor: '#1a5ca8',
    ambient: 'birds',
  },
  merapi: {
    skyTop: '#1f0810',
    skyMid: '#6e1918',
    skyBottom: '#cf481b',
    farLit: '#541a1a',
    farShadow: '#2e0d0f',
    midColor: '#361315',
    midAccent: '#ff6a1a',
    groundTop: '#594646',
    groundMain: '#291d20',
    groundBrick: '#402d32',
    stars: true,
    ambient: 'ash',
  },
  istana: {
    skyTop: '#0f061f',
    skyMid: '#321257',
    skyBottom: '#782475',
    farLit: '#361659',
    farShadow: '#1f0b36',
    midColor: '#230e3b',
    midAccent: '#ff4785',
    groundTop: '#644a9c',
    groundMain: '#241838',
    groundBrick: '#3a2859',
    stars: true,
    sunColor: '#ff477e',
    ambient: 'embers',
  },
};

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
  const theme = BIOME_THEMES[biome];

  // 16-bit Pixel Dithered Sky (12 crisp stepped bands with checkered dither seams!)
  const bands = 12;
  const skyH = groundY;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    const col =
      t < 0.5
        ? lerpHex(theme.skyTop, theme.skyMid, t * 2)
        : lerpHex(theme.skyMid, theme.skyBottom, (t - 0.5) * 2);
    const y0 = Math.floor((skyH / bands) * i);
    const y1 = Math.ceil((skyH / bands) * (i + 1));
    ctx.fillStyle = col;
    ctx.fillRect(0, y0, viewWidth, y1 - y0);

    // Subtle 4px pixel dither pattern along band transition
    if (i > 0) {
      ctx.fillStyle =
        t < 0.5
          ? lerpHex(theme.skyTop, theme.skyMid, Math.max(0, (i - 1) / (bands - 1) * 2))
          : lerpHex(theme.skyMid, theme.skyBottom, Math.max(0, ((i - 1) / (bands - 1) - 0.5) * 2));
      for (let dx = 0; dx < viewWidth; dx += 8) {
        ctx.fillRect(dx, y0, 4, 3);
      }
    }
  }

  // Twinkling diamond stars & occasional shooting star for night/dusk biomes
  if (theme.stars) {
    for (let i = 0; i < 42; i++) {
      const sx = (((i * 137 + 41 - cameraX * 0.06) % (viewWidth + 80)) + (viewWidth + 80)) % (viewWidth + 80) - 40;
      const sy = (i * 53 + 14) % Math.max(40, Math.floor(groundY * 0.62));
      const phase = Math.sin(time * 3.5 + i * 1.7);
      ctx.fillStyle = i % 5 === 0 ? '#ffd94a' : '#fff8d6';
      if (phase > 0.65) {
        ctx.fillRect(Math.floor(sx), Math.floor(sy) - 2, 2, 6);
        ctx.fillRect(Math.floor(sx) - 2, Math.floor(sy), 6, 2);
      } else {
        ctx.fillRect(Math.floor(sx), Math.floor(sy), 2, 2);
      }
    }
  }

  // Glowing Sun or Blood Moon with pulsing pixel halo
  if (theme.sunColor) {
    const sunX = Math.floor(viewWidth * 0.76 - cameraX * 0.04);
    const sunY = Math.floor(groundY * 0.26);
    const pulse = Math.round(Math.sin(time * 2.5) * 3);
    ctx.fillStyle = theme.sunColor;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(sunX - 30 - pulse, sunY - 30 - pulse, 60 + pulse * 2, 60 + pulse * 2);
    ctx.globalAlpha = 0.45;
    ctx.fillRect(sunX - 22, sunY - 22, 44, 44);
    ctx.globalAlpha = 1;
    ctx.fillRect(sunX - 16, sunY - 16, 32, 32);
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.65;
    ctx.fillRect(sunX - 10, sunY - 10, 12, 8);
    ctx.globalAlpha = 1;
  }

  // Multi-tone fluffy 16-bit pixel clouds drifting smoothly
  for (let i = 0; i < 8; i++) {
    const spd = 8 + (i % 3) * 5;
    const cx =
      (((i * 215 + time * spd - cameraX * 0.12) % (viewWidth + 260)) + (viewWidth + 260)) %
        (viewWidth + 260) -
      130;
    const cy = 22 + (i % 4) * 22;
    const rx = Math.floor(cx);
    ctx.fillStyle = theme.stars ? 'rgba(180, 160, 220, 0.22)' : 'rgba(255, 255, 255, 0.86)';
    ctx.fillRect(rx, cy, 66, 12);
    ctx.fillRect(rx + 12, cy - 8, 42, 10);
    ctx.fillRect(rx + 22, cy - 13, 20, 6);
    // Cloud underside shadow
    ctx.fillStyle = theme.stars ? 'rgba(60, 40, 100, 0.28)' : 'rgba(170, 195, 225, 0.55)';
    ctx.fillRect(rx + 4, cy + 9, 58, 4);
  }

  // Distant animated soaring pixel birds
  if (theme.ambient === 'birds' || theme.ambient === 'leaves') {
    ctx.fillStyle = '#1a1426';
    for (let i = 0; i < 4; i++) {
      const bx =
        (((i * 260 + time * (26 + i * 4) - cameraX * 0.16) % (viewWidth + 160)) + (viewWidth + 160)) %
          (viewWidth + 160) -
        80;
      const by = 46 + (i % 3) * 26 + Math.sin(time * 4 + i) * 5;
      const wingUp = Math.sin(time * 9 + i * 2) > 0;
      const rx = Math.floor(bx);
      const ry = Math.floor(by);
      ctx.fillRect(rx, ry, 4, 2);
      ctx.fillRect(rx - 4, wingUp ? ry - 2 : ry + 2, 4, 2);
      ctx.fillRect(rx + 4, wingUp ? ry - 2 : ry + 2, 4, 2);
    }
  }

  // Far parallax layered shaded mountains / medieval castle silhouettes
  const farScroll = Math.floor(cameraX * 0.24);
  for (let i = -1; i < Math.ceil(viewWidth / 150) + 3; i++) {
    const bx = i * 150 - (farScroll % 150);
    const peakH = 62 + ((i * 37 + 19) % 52);

    // Lit left slope & shadowed right slope (authentic 16-bit pixel mountain!)
    for (let step = 0; step < peakH; step += 6) {
      const halfW = Math.floor((step / peakH) * 90);
      ctx.fillStyle = theme.farLit;
      ctx.fillRect(bx + 75 - halfW, groundY - peakH + step, halfW, 6);
      ctx.fillStyle = theme.farShadow;
      ctx.fillRect(bx + 75, groundY - peakH + step, halfW, 6);
    }

    // Glowing lava vein on Merapi volcano peaks!
    if (biome === 'merapi' && i % 2 === 0) {
      ctx.fillStyle = Math.sin(time * 5 + i) > 0 ? '#ff9429' : '#ff4726';
      ctx.fillRect(bx + 71, groundY - peakH + 4, 8, 12);
      ctx.fillRect(bx + 74, groundY - peakH + 16, 4, 24);
    }
  }

  // Animated shimmering sea water for Pelabuhan & Jembatan
  if (theme.waterColor) {
    const waterY = groundY - 26;
    ctx.fillStyle = theme.waterColor;
    ctx.fillRect(0, waterY, viewWidth, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 18; i++) {
      const wx =
        (((i * 92 + time * 18 - cameraX * 0.35) % (viewWidth + 80)) + (viewWidth + 80)) %
          (viewWidth + 80) -
        40;
      const wy = waterY + 4 + (i % 3) * 6;
      ctx.fillRect(Math.floor(wx), wy, 18, 3);
    }
  }

  // Mid parallax detailed medieval villages / trees / bridge pylons
  const midScroll = Math.floor(cameraX * 0.46);
  for (let i = -1; i < Math.ceil(viewWidth / 108) + 3; i++) {
    const mx = i * 108 - (midScroll % 108);
    if (biome === 'jembatan') {
      ctx.fillStyle = theme.midColor;
      ctx.fillRect(mx + 44, groundY - 104, 16, 104);
      ctx.fillRect(mx, groundY - 52, 108, 6);
      ctx.fillStyle = theme.midAccent;
      ctx.fillRect(mx + 48, groundY - 98, 8, 6);
    } else if (biome === 'sawah' || biome === 'hutan' || biome === 'lapangan') {
      // Multi-tone 16-bit RPG trees swaying subtly
      const sway = Math.round(Math.sin(time * 2.2 + i) * 2);
      ctx.fillStyle = '#472a18';
      ctx.fillRect(mx + 40, groundY - 28, 10, 28);
      ctx.fillStyle = theme.midColor;
      ctx.fillRect(mx + 22 + sway, groundY - 58, 46, 32);
      ctx.fillRect(mx + 30 + sway, groundY - 72, 30, 16);
      ctx.fillStyle = theme.midAccent;
      ctx.fillRect(mx + 26 + sway, groundY - 54, 18, 12);
      ctx.fillRect(mx + 34 + sway, groundY - 68, 14, 8);
    } else {
      // Cozy medieval village cottages / dark citadel towers with pitched roofs & warm glowing windows
      const h = 34 + ((i * 43 + 11) % 36);
      ctx.fillStyle = theme.midColor;
      ctx.fillRect(mx + 12, groundY - h, 74, h);
      // Pitched roof
      ctx.fillStyle = theme.farShadow;
      ctx.fillRect(mx + 8, groundY - h - 8, 82, 10);
      ctx.fillRect(mx + 18, groundY - h - 16, 62, 8);
      // Glowing pixel windows
      ctx.fillStyle = theme.midAccent;
      ctx.fillRect(mx + 24, groundY - h + 8, 10, 10);
      ctx.fillRect(mx + 56, groundY - h + 8, 10, 10);
      // Little chimney smoke puff
      if (i % 2 === 0) {
        const puffY = (time * 16 + i * 19) % 28;
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(mx + 64, Math.floor(groundY - h - 20 - puffY), 8, 6);
      }
    }
  }

  // Detailed Cobblestone & Grass Foreground Ground
  ctx.fillStyle = theme.groundMain;
  ctx.fillRect(0, groundY, viewWidth, viewHeight - groundY);

  // Lush top turf / curb with pixel highlight
  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, groundY - 8, viewWidth, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, groundY - 6, viewWidth, 4);
  ctx.fillStyle = '#0e0a14';
  ctx.fillRect(0, groundY - 10, viewWidth, 3);
  ctx.fillRect(0, groundY + 7, viewWidth, 2);

  // Scrolling detailed pixel bricks & swaying grass tufts
  const tileStep = 48;
  const offset = Math.floor(cameraX) % tileStep;
  for (let x = -tileStep; x < viewWidth + tileStep; x += tileStep) {
    const gx = x - offset;
    ctx.fillStyle = theme.groundBrick;
    ctx.fillRect(gx + 4, groundY + 14, 24, 9);
    ctx.fillRect(gx + 22, groundY + 29, 22, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.fillRect(gx + 4, groundY + 21, 24, 2);
    ctx.fillRect(gx + 22, groundY + 36, 22, 2);

    // Swaying pixel grass blades along the turf edge
    const bladeSway = Math.round(Math.sin(time * 3.5 + x * 0.05) * 1.5);
    ctx.fillStyle = theme.groundTop;
    ctx.fillRect(gx + 10 + bladeSway, groundY - 13, 3, 5);
    ctx.fillRect(gx + 34 - bladeSway, groundY - 12, 3, 4);
  }

  // Distance milestone torches along the lane
  for (let wx = 220; wx < laneWidth - 180; wx += 240) {
    const sx = Math.floor(wx - cameraX);
    if (sx > -20 && sx < viewWidth + 20) {
      ctx.fillStyle = '#0e0a14';
      ctx.fillRect(sx, groundY - 22, 5, 14);
      ctx.fillStyle = Math.sin(time * 12 + wx) > 0 ? '#ffd94a' : '#ff7b29';
      ctx.fillRect(sx - 1, groundY - 26, 7, 5);
    }
  }

  // Live Ambient Atmospheric Particles (falling leaves, rising embers, glowing fireflies!)
  for (let i = 0; i < 16; i++) {
    if (theme.ambient === 'fireflies') {
      const fx =
        (((i * 97 + Math.sin(time * 0.9 + i) * 35 - cameraX * 0.3) % viewWidth) + viewWidth) %
        viewWidth;
      const fy = groundY - 24 - ((i * 41) % Math.max(40, Math.floor(groundY * 0.55))) + Math.sin(time * 2.5 + i) * 10;
      const glow = 0.35 + Math.sin(time * 5 + i * 2) * 0.35;
      ctx.fillStyle = `rgba(210, 255, 110, ${glow})`;
      ctx.fillRect(Math.floor(fx), Math.floor(fy), 4, 4);
    } else if (theme.ambient === 'embers' || theme.ambient === 'ash') {
      const ex =
        (((i * 89 + Math.sin(time * 1.4 + i) * 20 - cameraX * 0.35) % viewWidth) + viewWidth) %
        viewWidth;
      const ey = groundY - ((time * (28 + (i % 4) * 9) + i * 47) % Math.max(80, groundY));
      ctx.fillStyle = i % 2 === 0 ? '#ff9429' : '#ffd94a';
      ctx.fillRect(Math.floor(ex), Math.floor(ey), 3, 3);
    } else if (theme.ambient === 'leaves') {
      const lx =
        (((i * 103 - time * 24 - cameraX * 0.3) % viewWidth) + viewWidth) % viewWidth;
      const ly = ((time * (18 + (i % 3) * 7) + i * 53) % Math.max(80, groundY - 10));
      ctx.fillStyle = i % 2 === 0 ? '#ffd94a' : '#ff8e53';
      ctx.fillRect(Math.floor(lx + Math.sin(time * 3 + i) * 8), Math.floor(ly), 4, 3);
    }
  }
}

function lerpHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ra = (pa >> 16) & 255;
  const ga = (pa >> 8) & 255;
  const ba = pa & 255;
  const rb = (pb >> 16) & 255;
  const gb = (pb >> 8) & 255;
  const bb = pb & 255;
  const r = Math.round(ra + (rb - ra) * t);
  const g = Math.round(ga + (gb - ga) * t);
  const bl = Math.round(ba + (bb - ba) * t);
  return `rgb(${r},${g},${bl})`;
}
