// Crisp pixel-art UI icons rendered to cached data URLs (zero ugly OS emojis!)

const ICON_PALETTE: Record<string, string> = {
  '.': '',
  'K': '#120d1f',
  'W': '#ffffff',
  'C': '#4df2ff',
  'c': '#1aa8cc',
  'B': '#4794ff',
  'b': '#224c9e',
  'Y': '#ffd94a',
  'y': '#c98816',
  'O': '#ff9429',
  'o': '#c75a10',
  'R': '#ff4757',
  'r': '#a81c30',
  'G': '#39d368',
  'g': '#1b8242',
  'P': '#ff8fb8',
  'p': '#c44b7c',
  'U': '#a864ff',
  'u': '#5f29a8',
  'L': '#d7dde8',
  'l': '#8e97ad',
  'T': '#c28b59',
  't': '#784c29',
};

const ICON_GRIDS = {
  xp: [
    '....KKKK....',
    '...KCCCCK...',
    '..KCWWCCcK..',
    '.KCWCCCCccK.',
    '.KCCCCCCccK.',
    '..KCcCCccK..',
    '...KccccK...',
    '....KKKK....',
  ],
  fish: [
    '......KKKK..',
    'K...KKLLLLK.',
    'KK.KLWLLLLKK',
    'KLLKLLLKLLLK',
    'KLLKLLLLLLLK',
    'KK.KllLLLLKK',
    'K...KKllllK.',
    '......KKKK..',
  ],
  ticket: [
    '.KKKKKKKKKK.',
    'KPPYYYYYYPPK',
    'KPYWYYYYWYPK',
    '.KYYYYYYYYK.',
    'KPYWYYYYWYPK',
    'KPPYYYYYYPPK',
    '.KKKKKKKKKK.',
  ],
  crown: [
    '............',
    '.K...KK...K.',
    'KYK.KYYK.KYK',
    'KYYKYYYYKYYK',
    'KYYYYYYYYYYK',
    'KyYRYCYYRYyK',
    'KyyyyyyyyyyK',
    '.KKKKKKKKKK.',
  ],
  map: [
    '..KKKKKKKK..',
    '.KTTKTTTKTK.',
    '.KTTKTTKTtK.',
    '.KTtKRRTttK.',
    '.KTtKRRTttK.',
    '.KttKTTKttK.',
    '..KKKKKKKK..',
  ],
  sword: [
    '........KKK.',
    '.......KWWK.',
    '......KWLK..',
    '..KK.KWLK...',
    '...KKWLK....',
    '...KYYK.....',
    '..KTTK......',
    '.KKKK.......',
  ],
  upgrade: [
    '....KKKK....',
    '...KGGGGK...',
    '..KGGWWGGK..',
    '.KGGGGGGGGK.',
    '.KKKGGGGKKK.',
    '...KGGgGK...',
    '...KggggK...',
    '...KKKKKK...',
  ],
  gacha: [
    '...KKKKKK...',
    '..KRRRRRRK..',
    '.KRRWWRRRRK.',
    '.KKKKKKKKKK.',
    '.KLLKYYKLLK.',
    '.KLLKKKKLLK.',
    '..KLLLLLLK..',
    '...KKKKKK...',
  ],
  coin: [
    '...KKKKKK...',
    '..KYYYYYYK..',
    '.KYYWWYYyYK.',
    '.KYYWYYYyyK.',
    '.KYYYYYYyyK.',
    '..KyyyyyyK..',
    '...KKKKKK...',
  ],
  cannon: [
    '............',
    '.KKKKKKKKKK.',
    'KCCWWWWCCLLK',
    'KCCCCCCCCLLK',
    '.KKKKKKKKLLK',
    '.....KLLKLLK',
    '....KKKKKKKK',
  ],
  skull: [
    '..KKKKKKKK..',
    '.KWWWWWWWWK.',
    '.KWWKWWKWWK.',
    '.KWWWWWWWWK.',
    '..KWWKKWWK..',
    '..KWLWWLWK..',
    '...KKKKKK...',
  ],
  lock: [
    '...KKKKKK...',
    '..KLLKKLLK..',
    '..KLK..KLK..',
    '.KKKKKKKKKK.',
    '.KYYYYYYYYK.',
    '.KYYYKKYYyK.',
    '.KyyyyyyyyK.',
    '.KKKKKKKKKK.',
  ],
  home: [
    '....KKKK....',
    '...KRRRRK...',
    '..KRRRRRRK..',
    '.KRRRRRRRRK.',
    '..KWWWWWWK..',
    '..KWWTTWWK..',
    '..KWWTTWWK..',
    '..KKKKKKKK..',
  ],
  musicOn: [
    '....KKKKKK..',
    '...KCCCCCK..',
    '...KCK..CK..',
    '...KCK..CK..',
    '.KKKCKKKCK..',
    'KCCCKCCCK...',
    '.KKK.KKK....',
  ],
  musicOff: [
    'R...KKKKKK..',
    '.R.KllllKK..',
    '..RKll..lK..',
    '...KRl..lK..',
    '.KKKlRKKlK..',
    'KlllKllRK...',
    '.KKK.KKK.R..',
  ],
  sfxOn: [
    '....KK..C...',
    '...KWK...C..',
    '.KKWWK.C..C.',
    'KWWWWK..C.C.',
    '.KKWWK.C..C.',
    '...KWK...C..',
    '....KK..C...',
  ],
  sfxOff: [
    '....KK.R..R.',
    '...KlK..RR..',
    '.KKllK..RR..',
    'KllllK.R..R.',
    '.KKllK......',
    '...KlK......',
    '....KK......',
  ],
  pause: [
    '.KKKK..KKKK.',
    '.KWWK..KWWK.',
    '.KWWK..KWWK.',
    '.KWWK..KWWK.',
    '.KWWK..KWWK.',
    '.KWWK..KWWK.',
    '.KKKK..KKKK.',
  ],
  play: [
    '.KK.........',
    '.KGGK.......',
    '.KGGGGK.....',
    '.KGGGGGGK...',
    '.KGGGGK.....',
    '.KGGK.......',
    '.KK.........',
  ],
  speed: [
    '.KK....KK...',
    '.KYYK..KYYK.',
    '.KYYYK.KYYYK',
    '.KYYYYKKYYYY',
    '.KYYYK.KYYYK',
    '.KYYK..KYYK.',
    '.KK....KK...',
  ],
  camera: [
    '...KKKKKK...',
    '.KKLLLLLLKK.',
    'KLLKCCCCKLLK',
    'KLLKCWWCKLLK',
    'KLLKCCCCKLLK',
    '.KKKKKKKKKK.',
  ],
} as const;

export type PixelIconKey = keyof typeof ICON_GRIDS;

const iconCache = new Map<string, string>();

export function getPixelIconUrl(key: PixelIconKey, scale = 3): string {
  const ck = `${key}_${scale}`;
  const hit = iconCache.get(ck);
  if (hit) return hit;

  const grid = ICON_GRIDS[key];
  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const color = ICON_PALETTE[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }

  const url = canvas.toDataURL('image/png');
  iconCache.set(ck, url);
  return url;
}

export function pxIcon(key: PixelIconKey, size = 16, alt = ''): string {
  return `<img class="px-icon pixel-art" src="${getPixelIconUrl(key)}" width="${size}" height="${size}" alt="${alt}" />`;
}
