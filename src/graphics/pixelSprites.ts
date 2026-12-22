import type { BiomeId } from '../types';

export type AnimPose = 'walk0' | 'walk1' | 'attack' | 'kb';

interface SpriteBlueprint {
  grid: string[];
  palette: Record<string, string>;
  // Optional pixel overlays for evolved/attack poses
  attackExtra?: { x: number; y: number; w: number; h: number; color: string }[];
  auraColor?: string;
}

const COMMON_PALETTE: Record<string, string> = {
  '.': '',
  'K': '#161221', // dark pixel outline
  'W': '#f7f5f2', // white fur
  'S': '#d6d2df', // shaded white
  'P': '#ff9bb3', // pink inner ear/blush
  'E': '#1a1528', // eye black
  'R': '#e83b3b', // bright red
  'r': '#9e1f2d', // dark red
  'O': '#ff9429', // oyen orange
  'o': '#cc5f14', // dark orange stripe
  'Y': '#ffd94a', // gold/yellow
  'y': '#c78c18', // dark gold
  'G': '#39c964', // ojek green / emerald
  'g': '#1e7a44', // dark green
  'B': '#4794ff', // blue
  'b': '#224c9e', // dark blue
  'C': '#4df2ff', // cyan energy
  'U': '#9c52ff', // purple magic
  'u': '#532596', // dark purple
  'T': '#a87449', // brown wood/fur
  't': '#664026', // dark brown
  'D': '#38344a', // dark grey / black fur
  'd': '#5a5570', // mid grey
  'L': '#c7cdd9', // light steel
  'F': '#ff612b', // flame orange-red
};

// All cat sprites face LEFT (towards enemy base on the left).
// All enemy sprites face RIGHT (towards cat base on the right).
const BLUEPRINTS: Record<string, SpriteBlueprint> = {
  cat_kampung: {
    palette: COMMON_PALETTE,
    grid: [
      '................',
      '....KK....KK....',
      '...KPKK..KKPK...',
      '...KWWKKKKWWK...',
      '..KWWWWWWWWWWK..',
      '..KWEWWWWWEWWK..',
      '..KWWWPWWPWWWK..',
      '..KWWWWKKWWWWK..',
      '..KSSWWWWWWSSK..',
      '...KWWWWWWWWK...',
      '...KSSWWWWSSK...',
      '....KWW..WWK....',
      '....KKK..KKK....',
      '................',
    ],
  },
  cat_kampung_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ff4757',
    grid: [
      '....KK....KK....',
      '...KPKK..KKPK...',
      '...KWWKKKKWWK...',
      '..KRRRRRRRRRRK..',
      '..KWEWWWWWEWWK..',
      '..KWWWPWWPWWWK..',
      '..KWWWWKKWWWWK..',
      '.KKRRRRRRRRRRK..',
      'KRRKWWWWWWWWK...',
      '.KK.KSSWWSSK....',
      '....KWW..WWK....',
      '....KKK..KKK....',
      '................',
    ],
  },

  cat_gendut: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KK...KK....',
      '....KPKKKKPK....',
      '...KWWWWWWWWK...',
      '..KWWWWWWWWWWK..',
      '..KWEWWWWWEWWK..',
      '..KWWWWKKWWWWK..',
      '.KWWWWWWWWWWWWK.',
      '.KWWSSSSSSSSWWK.',
      '.KWWWWWWWWWWWWK.',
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
      '.KBCCBBBBBBCCBK.',
      '.KBCWWWWWWWWCBK.',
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
      '................',
      '....KK....KK....',
      '...KoKK..KKoK...',
      '...KOoKKKKoOK...',
      '..KOOoOOOOoOOK..',
      '..KOEOOOOOEOOK..',
      '..KOOOWWWOOOOK..',
      '..KOOOWKKWOOOK..',
      '..KoOOWWWWOoOK..',
      '...KOOOOOOOOOK..',
      '...KoOOOOOOoOK..',
      '....KOO..OOK....',
      '....KKK..KKK....',
      '................',
    ],
  },
  cat_oyen_evo: {
    palette: COMMON_PALETTE,
    auraColor: '#ff9429',
    attackExtra: [{ x: -4, y: 4, w: 4, h: 8, color: '#ff612b' }],
    grid: [
      '..FFKK....KK....',
      '.FYYKoKK..KKoK..',
      '..FFKOoKKKKoOK..',
      '..KOOoOOOOoOOK..',
      '.KTKEOOOOOEOOK..',
      '.KTKOOOWWWOOOK..',
      '.KTKOOOWKKWOOK..',
      '.KFKRRRRRRRRRK..',
      '..KKOOOOOOOOOK..',
      '...KoOOOOOOoOK..',
      '....KOO..OOK....',
      '....KKK..KKK....',
      '................',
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
      '...KWWWWWWWWK...',
      '....KKWWWWKK....',
      '.....KWW.WWK....',
      '.....KWW.WWK....',
      '.....KWW.WWK....',
      '.....KWW.WWK....',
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
      '...KYYWWWWYYK...',
      '....KKCCCCKK....',
      '.....KWW.WWK....',
      '....YKWW.WWKY...',
      '.....KWW.WWK....',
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
      '.KGGGWWGGWWGGGK.',
      '.KGGKGGGGGGKGGK.',
      '..KK.KDDDDK.KK..',
      '...KDKD..KDKD...',
      '...KKK....KKK...',
      '................',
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
      '................',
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
      'KLLKDDWWWWDDK...',
      'KLLKDDDDDDDDK...',
      '.KK.KDDWWDDK....',
      '....KDD..DDK....',
      '....KKK..KKK....',
      '................',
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
      '................',
    ],
  },

  cat_titan: {
    palette: COMMON_PALETTE,
    grid: [
      '.....KK....KK.....',
      '....KPKK..KKPK....',
      '....KWWKKKKWWK....',
      '...KWEWWWWWEWWK...',
      '...KWWWWKKWWWWK...',
      '..KKWWWWWWWWWWKK..',
      '.KWWWWWWWWWWWWWWK.',
      'KWWWKWWWWWWWWKWWWK',
      'KWWWKWWSSSSWWKWWWK',
      'KSSWKWWWWWWWWKWSSK',
      'KSSWKWWSSSSWWKWSSK',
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
      '................',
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
      '................',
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
      '................',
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
      '................',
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
      '................',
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
      '................',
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

  // ================== ENEMIES (facing RIGHT) ==================
  enemy_tikus: {
    palette: COMMON_PALETTE,
    grid: [
      '................',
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
      '................',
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
      '................',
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
      '................',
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
      '................',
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
      '................',
    ],
  },

  enemy_buaya: {
    palette: COMMON_PALETTE,
    grid: [
      '................',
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
  const pad = 2; // extra pixels around for aura/motion
  const canvas = document.createElement('canvas');
  canvas.width = (cols + pad * 2) * pixelScale;
  canvas.height = (rows + pad * 2) * pixelScale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const legRowStart = rows - 3;

  // Optional aura glow pixels for evolved / boss sprites
  if (bp.auraColor) {
    ctx.fillStyle = bp.auraColor;
    ctx.globalAlpha = pose === 'attack' ? 0.55 : 0.28;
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
        dy = -1; // bouncy walk bob
      } else {
        dx = y % 2 === 0 ? 1 : -1;
      }
    } else if (pose === 'attack') {
      // Lunge forward (cats face left -> -1, enemies face right -> +1)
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

  // Attack slash sparkle
  if (pose === 'attack') {
    const isEnemy = key.startsWith('enemy_') || key.startsWith('boss_');
    const sx = isEnemy ? cols + pad : 0;
    ctx.fillStyle = bp.auraColor ?? '#fff275';
    ctx.fillRect(sx * pixelScale, (pad + 2) * pixelScale, pixelScale, 4 * pixelScale);
    ctx.fillRect((sx + (isEnemy ? 1 : -1)) * pixelScale, (pad + 3) * pixelScale, pixelScale, 2 * pixelScale);
  }

  // Knockback sweat drop / dizzy spark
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
  }
) {
  const sprite = renderBlueprintToCanvas(spriteKey, pose, 3);
  const scale = Math.min(targetWidth / sprite.width, targetHeight / sprite.height) * 1.32;
  const dw = Math.round(sprite.width * scale);
  const dh = Math.round(sprite.height * scale);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(centerX), Math.round(groundY));

  if (opts?.tilt) {
    ctx.rotate(opts.tilt);
  }
  if (opts?.flipX) {
    ctx.scale(-1, 1);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.fillRect(Math.round(-dw * 0.34), -3, Math.round(dw * 0.68), 6);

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
  const cacheKey = `${spriteKey}_${pose}`;
  const cached = dataUrlCache.get(cacheKey);
  if (cached) return cached;
  const c = renderBlueprintToCanvas(spriteKey, pose, 4);
  const url = c.toDataURL('image/png');
  dataUrlCache.set(cacheKey, url);
  return url;
}

export function drawCatBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  hpRatio: number,
  cannonCharge: number,
  hitFlash: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const bx = Math.round(x - 42);
  const by = Math.round(groundY - 128);

  // Main Cat Castle Tower
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : '#f2ede4';
  ctx.fillRect(bx + 6, by + 32, 74, 96);
  ctx.fillStyle = '#d4cbbd';
  ctx.fillRect(bx + 62, by + 32, 18, 96);

  // Pixel outline
  ctx.strokeStyle = '#181425';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 6, by + 32, 74, 96);

  // Cute Cat Ears on roof
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(bx + 10, by + 12, 18, 22);
  ctx.fillRect(bx + 56, by + 12, 18, 22);
  ctx.fillStyle = '#ff9bb3';
  ctx.fillRect(bx + 14, by + 16, 10, 14);
  ctx.fillRect(bx + 60, by + 16, 10, 14);
  ctx.strokeRect(bx + 10, by + 12, 18, 22);
  ctx.strokeRect(bx + 56, by + 12, 18, 22);

  // Cat Face on base
  ctx.fillStyle = '#181425';
  ctx.fillRect(bx + 20, by + 50, 8, 8);
  ctx.fillRect(bx + 44, by + 50, 8, 8);
  ctx.fillStyle = '#ff9bb3';
  ctx.fillRect(bx + 32, by + 58, 8, 5);
  // Whiskers
  ctx.fillStyle = '#181425';
  ctx.fillRect(bx + 10, by + 58, 10, 3);
  ctx.fillRect(bx + 54, by + 58, 10, 3);

  // Door arch where cats spawn
  ctx.fillStyle = '#2d233d';
  ctx.fillRect(bx + 18, by + 84, 34, 44);
  ctx.fillStyle = '#ff9429';
  ctx.fillRect(bx + 14, by + 78, 42, 8);

  // Meriam Meong Turret on roof
  const ready = cannonCharge >= 1;
  ctx.fillStyle = ready ? '#4df2ff' : '#5e6478';
  ctx.fillRect(bx - 16, by + 22, 34, 14);
  ctx.strokeStyle = '#181425';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx - 16, by + 22, 34, 14);
  if (ready) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 18, by + 24, 6, 10);
  }

  // Cracks when low HP
  if (hpRatio < 0.6) {
    ctx.fillStyle = '#181425';
    ctx.fillRect(bx + 28, by + 40, 4, 16);
    ctx.fillRect(bx + 32, by + 52, 8, 4);
  }
  if (hpRatio < 0.3) {
    ctx.fillStyle = '#ff4757';
    ctx.fillRect(bx + 50, by + 68, 8, 8);
  }

  ctx.restore();
}

export function drawEnemyBase(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  biome: BiomeId,
  hpRatio: number,
  hitFlash: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const bx = Math.round(x - 42);
  const by = Math.round(groundY - 126);

  const wallColors: Record<BiomeId, [string, string, string]> = {
    gang: ['#7d5a4f', '#543931', '#ff7043'],
    warung: ['#4b7a5e', '#2d523d', '#ffd94a'],
    pasar: ['#b84a39', '#7a2b20', '#ffb74d'],
    sawah: ['#7a6845', '#4f4128', '#8bc34a'],
    pelabuhan: ['#466b8c', '#2a4661', '#ff5252'],
    lapangan: ['#9c3838', '#662020', '#ffd94a'],
    hutan: ['#423859', '#282138', '#b388ff'],
    jembatan: ['#636c7a', '#3d444f', '#4fc3f7'],
    merapi: ['#4d2c2c', '#2b1616', '#ff6d00'],
    istana: ['#312447', '#1a1129', '#ff4081'],
  };

  const [main, shadow, accent] = wallColors[biome];

  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : main;
  ctx.fillRect(bx + 4, by + 26, 78, 100);
  ctx.fillStyle = shadow;
  ctx.fillRect(bx + 4, by + 26, 18, 100);

  // Spiky battlement roof
  ctx.fillStyle = accent;
  ctx.fillRect(bx, by + 18, 86, 12);
  ctx.fillRect(bx + 6, by + 6, 14, 14);
  ctx.fillRect(bx + 36, by + 6, 14, 14);
  ctx.fillRect(bx + 66, by + 6, 14, 14);

  ctx.strokeStyle = '#14101c';
  ctx.lineWidth = 4;
  ctx.strokeRect(bx + 4, by + 26, 78, 100);

  // Angry skull / doge emblem
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(bx + 28, by + 42, 30, 24);
  ctx.fillStyle = '#e83b3b';
  ctx.fillRect(bx + 34, by + 48, 6, 6);
  ctx.fillRect(bx + 46, by + 48, 6, 6);
  ctx.fillStyle = '#14101c';
  ctx.fillRect(bx + 36, by + 58, 14, 4);

  // Spawn gate
  ctx.fillStyle = '#171121';
  ctx.fillRect(bx + 34, by + 82, 36, 44);

  if (hpRatio < 0.5) {
    ctx.fillStyle = '#14101c';
    ctx.fillRect(bx + 20, by + 66, 6, 22);
    ctx.fillRect(bx + 26, by + 76, 10, 4);
  }

  ctx.restore();
}

interface BiomeTheme {
  skyTop: string;
  skyBottom: string;
  farColor: string;
  midColor: string;
  groundTop: string;
  groundMain: string;
  groundStripe: string;
  stars?: boolean;
  sunColor?: string;
}

const BIOME_THEMES: Record<BiomeId, BiomeTheme> = {
  gang: {
    skyTop: '#4aa8ff',
    skyBottom: '#bce7ff',
    farColor: '#7b9ec7',
    midColor: '#566f94',
    groundTop: '#768291',
    groundMain: '#4d5563',
    groundStripe: '#636d7d',
    sunColor: '#fff282',
  },
  warung: {
    skyTop: '#ff9654',
    skyBottom: '#ffe0a3',
    farColor: '#b37464',
    midColor: '#7d4d48',
    groundTop: '#8f6b4b',
    groundMain: '#5c412d',
    groundStripe: '#755339',
    sunColor: '#ffe066',
  },
  pasar: {
    skyTop: '#3e3d78',
    skyBottom: '#d97b6c',
    farColor: '#5c4466',
    midColor: '#3f2c4a',
    groundTop: '#706573',
    groundMain: '#463e4a',
    groundStripe: '#594f5e',
    stars: true,
  },
  sawah: {
    skyTop: '#ff7e5f',
    skyBottom: '#feb47b',
    farColor: '#7a8a56',
    midColor: '#4c753e',
    groundTop: '#6ec449',
    groundMain: '#543e2b',
    groundStripe: '#478f34',
    sunColor: '#ffd54f',
  },
  pelabuhan: {
    skyTop: '#2b7de9',
    skyBottom: '#93e5ff',
    farColor: '#2d689e',
    midColor: '#1f4d78',
    groundTop: '#8d99ae',
    groundMain: '#4a5568',
    groundStripe: '#6c7a89',
    sunColor: '#fff59d',
  },
  lapangan: {
    skyTop: '#c44536',
    skyBottom: '#f2b880',
    farColor: '#8c3f3f',
    midColor: '#5e2c2c',
    groundTop: '#88ab49',
    groundMain: '#5e4934',
    groundStripe: '#72943a',
    sunColor: '#ffca28',
  },
  hutan: {
    skyTop: '#12152e',
    skyBottom: '#2b3961',
    farColor: '#1c2b3d',
    midColor: '#16302b',
    groundTop: '#2e6b46',
    groundMain: '#241f2e',
    groundStripe: '#1f4f34',
    stars: true,
    sunColor: '#e6f0ff',
  },
  jembatan: {
    skyTop: '#1e3c72',
    skyBottom: '#6dd5fa',
    farColor: '#2a5298',
    midColor: '#3b4f73',
    groundTop: '#788496',
    groundMain: '#414a59',
    groundStripe: '#e6c229',
  },
  merapi: {
    skyTop: '#260b14',
    skyBottom: '#96281b',
    farColor: '#541818',
    midColor: '#361214',
    groundTop: '#5c4b4b',
    groundMain: '#2b2024',
    groundStripe: '#ff5722',
    stars: true,
  },
  istana: {
    skyTop: '#120824',
    skyBottom: '#4b1c71',
    farColor: '#311352',
    midColor: '#200c38',
    groundTop: '#674ea7',
    groundMain: '#271a3d',
    groundStripe: '#8e6bd1',
    stars: true,
    sunColor: '#ff4081',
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

  // Pixel banded sky gradient (retro 16-bit feel)
  const bands = 8;
  const skyH = groundY;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    ctx.fillStyle = lerpHex(theme.skyTop, theme.skyBottom, t);
    const y0 = Math.floor((skyH / bands) * i);
    const y1 = Math.ceil((skyH / bands) * (i + 1));
    ctx.fillRect(0, y0, viewWidth, y1 - y0);
  }

  // Stars for night biomes
  if (theme.stars) {
    ctx.fillStyle = '#fff9d6';
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 137 + 41) % (viewWidth + 200)) - ((cameraX * 0.08) % 200);
      const sy = (i * 53 + 17) % Math.max(40, Math.floor(groundY * 0.65));
      const twinkle = Math.sin(time * 3 + i) > 0.2 ? 3 : 2;
      ctx.fillRect(Math.floor(sx), Math.floor(sy), twinkle, twinkle);
    }
  }

  // Sun or Moon
  if (theme.sunColor) {
    const sunX = Math.floor(viewWidth * 0.72 - cameraX * 0.05);
    const sunY = Math.floor(groundY * 0.25);
    ctx.fillStyle = theme.sunColor;
    ctx.fillRect(sunX - 18, sunY - 18, 36, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(sunX - 24, sunY - 12, 48, 24);
    ctx.fillRect(sunX - 12, sunY - 24, 24, 48);
  }

  // Drifting pixel clouds
  ctx.fillStyle = theme.stars ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.72)';
  for (let i = 0; i < 7; i++) {
    const cx = (((i * 230 + time * 12 - cameraX * 0.14) % (viewWidth + 240)) + (viewWidth + 240)) % (viewWidth + 240) - 120;
    const cy = 28 + (i % 3) * 28;
    ctx.fillRect(Math.floor(cx), cy, 56, 12);
    ctx.fillRect(Math.floor(cx) + 10, cy - 8, 36, 10);
  }

  // Far parallax mountains / skyline
  ctx.fillStyle = theme.farColor;
  const farScroll = Math.floor(cameraX * 0.25);
  for (let i = -1; i < Math.ceil(viewWidth / 120) + 3; i++) {
    const bx = i * 120 - (farScroll % 120);
    if (biome === 'gang' || biome === 'warung' || biome === 'pasar' || biome === 'istana') {
      const h = 48 + ((i * 37 + 19) % 52);
      ctx.fillRect(bx, groundY - h, 108, h);
    } else {
      // Pixel mountain triangle
      const peakH = 56 + ((i * 29 + 11) % 44);
      for (let step = 0; step < peakH; step += 6) {
        const w = Math.floor((step / peakH) * 140);
        ctx.fillRect(bx + 60 - Math.floor(w / 2), groundY - peakH + step, w, 6);
      }
    }
  }

  // Mid parallax trees / houses / bridge towers
  ctx.fillStyle = theme.midColor;
  const midScroll = Math.floor(cameraX * 0.45);
  for (let i = -1; i < Math.ceil(viewWidth / 96) + 3; i++) {
    const mx = i * 96 - (midScroll % 96);
    if (biome === 'jembatan') {
      ctx.fillRect(mx + 38, groundY - 96, 16, 96);
      ctx.fillRect(mx, groundY - 46, 96, 6);
    } else if (biome === 'sawah' || biome === 'hutan' || biome === 'lapangan') {
      // Pixel trees
      ctx.fillRect(mx + 36, groundY - 26, 10, 26);
      ctx.fillRect(mx + 22, groundY - 52, 38, 28);
      ctx.fillRect(mx + 28, groundY - 64, 26, 14);
    } else {
      const h = 28 + ((i * 43 + 7) % 34);
      ctx.fillRect(mx + 10, groundY - h, 68, h);
      // Warm pixel windows
      ctx.fillStyle = theme.stars ? '#ffd94a' : 'rgba(255,255,255,0.28)';
      ctx.fillRect(mx + 20, groundY - h + 8, 8, 8);
      ctx.fillRect(mx + 42, groundY - h + 8, 8, 8);
      ctx.fillStyle = theme.midColor;
    }
  }

  // Ground layer
  ctx.fillStyle = theme.groundMain;
  ctx.fillRect(0, groundY, viewWidth, viewHeight - groundY);

  // Top grass / asphalt curb
  ctx.fillStyle = theme.groundTop;
  ctx.fillRect(0, groundY - 6, viewWidth, 14);
  ctx.fillStyle = '#181425';
  ctx.fillRect(0, groundY - 8, viewWidth, 3);

  // Scrolling ground pixel tiles so movement & camera pan feel tactile
  ctx.fillStyle = theme.groundStripe;
  const tileStep = 48;
  const offset = Math.floor(cameraX) % tileStep;
  for (let x = -tileStep; x < viewWidth + tileStep; x += tileStep) {
    ctx.fillRect(x - offset, groundY + 14, 22, 6);
    ctx.fillRect(x - offset + 16, groundY + 32, 18, 6);
  }

  // Distance marker posts along lane
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let wx = 200; wx < laneWidth - 150; wx += 220) {
    const sx = wx - cameraX;
    if (sx > -20 && sx < viewWidth + 20) {
      ctx.fillRect(Math.floor(sx), groundY - 14, 4, 10);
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
