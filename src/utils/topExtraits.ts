import noctis01Image from '../assets/images/product/noctis-01.png';
import noctis02Image from '../assets/images/product/noctis-02.png';
import noctis03Image from '../assets/images/product/noctis-03.png';
import noctis04Image from '../assets/images/product/noctis-04.png';
import noctis05Image from '../assets/images/product/noctis-05.png';

export interface ExtraitItem {
  id: string;
  imageUrl?: string;
  roman: string;
  num: string;
  code: string;
  name: string;
  concentration: string;
  notes: string;
  price: number;
  shape: 'monolith' | 'decanter' | 'prism' | 'amphora' | 'obelisk';
  accentColor: string;
  liquidTopColor: string;
  liquidBottomColor: string;
  capColor: string;
}

export const TOP_EXTRAITS: ExtraitItem[] = [
  {
    id: 'noctis-01',
    imageUrl: noctis01Image,
    roman: 'I',
    num: '01',
    code: 'NCT-01 // ROYAL OUD',
    name: 'Noctis Sovereign Oud',
    concentration: 'Extrait de Parfum 38%',
    notes: 'Aged Cambodian Oud, Burnt Frankincense, Black Saffron, Smoked Amber',
    price: 290,
    shape: 'monolith',
    accentColor: '#4a9b7f',
    liquidTopColor: '#2d7a64',
    liquidBottomColor: '#0c231c',
    capColor: '#d7c39a',
  },
  {
    id: 'noctis-02',
    imageUrl: noctis02Image,
    roman: 'II',
    num: '02',
    code: 'NCT-02 // LIQUID GOLD',
    name: 'Aurelia Ambergris',
    concentration: 'Extrait de Parfum 35%',
    notes: 'White Ambergris, Madagascar Vanilla Bean, Labdanum, Gold Benzoin',
    price: 320,
    shape: 'decanter',
    accentColor: '#e59f35',
    liquidTopColor: '#f5b841',
    liquidBottomColor: '#8d4707',
    capColor: '#f3d285',
  },
  {
    id: 'noctis-03',
    imageUrl: noctis03Image,
    roman: 'III',
    num: '03',
    code: 'NCT-03 // NOIR LEATHER',
    name: 'Obsidian Saddle & Myrrh',
    concentration: 'Extrait de Parfum 34%',
    notes: 'Tuscan Black Leather, Tears of Myrrh, Dark Plum, Birch Tar',
    price: 265,
    shape: 'prism',
    accentColor: '#c93a3a',
    liquidTopColor: '#a62626',
    liquidBottomColor: '#310909',
    capColor: '#c9a66b',
  },
  {
    id: 'noctis-04',
    imageUrl: noctis04Image,
    roman: 'IV',
    num: '04',
    code: 'NCT-04 // VELVET IRIS',
    name: 'Gilded Orris & Musk',
    concentration: 'Extrait de Parfum 32%',
    notes: 'Florentine Iris Butter, Ambrette Seed, Suede, Warm Sandalwood',
    price: 275,
    shape: 'amphora',
    accentColor: '#5c84c4',
    liquidTopColor: '#547dc4',
    liquidBottomColor: '#192a4a',
    capColor: '#ded6c8',
  },
  {
    id: 'noctis-05',
    imageUrl: noctis05Image,
    roman: 'V',
    num: '05',
    code: 'NCT-05 // MIDNIGHT RESIN',
    name: 'Solstice Dark Honey',
    concentration: 'Extrait de Parfum 40%',
    notes: 'Wild Black Honey, Cacao Absolute, Tonka Bean, Oud Wood',
    price: 340,
    shape: 'obelisk',
    accentColor: '#e0c453',
    liquidTopColor: '#d9ae2b',
    liquidBottomColor: '#593905',
    capColor: '#e6cf8b',
  },
];

export function clampExtraitIndex(
  index: number,
  total = TOP_EXTRAITS.length
): number {
  if (total <= 0 || !Number.isFinite(index)) return 0;

  return Math.min(total - 1, Math.max(0, Math.trunc(index)));
}

export function getNextExtraitIndex(
  currentIndex: number,
  direction: 'prev' | 'next',
  total = TOP_EXTRAITS.length
): number {
  const safeCurrent = clampExtraitIndex(currentIndex, total);

  return direction === 'next'
    ? clampExtraitIndex(safeCurrent + 1, total)
    : clampExtraitIndex(safeCurrent - 1, total);
}

export function computeParallaxOffset(
  pointerX: number,
  pointerY: number,
  bounds: {
    left: number;
    top: number;
    width: number;
    height: number;
  }
): { x: number; y: number } {
  if (bounds.width <= 0 || bounds.height <= 0) {
    return { x: 0, y: 0 };
  }

  const nx = Math.max(
    -0.5,
    Math.min(0.5, (pointerX - bounds.left) / bounds.width - 0.5)
  );

  const ny = Math.max(
    -0.5,
    Math.min(0.5, (pointerY - bounds.top) / bounds.height - 0.5)
  );

  return {
    x: Number((-nx * 14).toFixed(1)) || 0,
    y: Number((-ny * 10).toFixed(1)) || 0,
  };
}

export function decodeScentFormula(
  mood: string,
  noteFamily: string,
  sillage: string
): {
  cipher: string;
  perfume: ExtraitItem;
  message: string;
} {
  let match = TOP_EXTRAITS[0];

  if (noteFamily === 'amber' || mood === 'opulent') {
    match = TOP_EXTRAITS[1];
  } else if (noteFamily === 'leather' || mood === 'shadow') {
    match = TOP_EXTRAITS[2];
  } else if (noteFamily === 'iris') {
    match = TOP_EXTRAITS[3];
  } else if (noteFamily === 'honey' || sillage === 'nuclear') {
    match = TOP_EXTRAITS[4];
  }

  const hash =
    (mood.length * 37 + noteFamily.length * 91 + sillage.length * 53) % 9000;

  return {
    cipher: `AU-${1000 + hash}`,
    perfume: match,
    message:
      'Your olfactory signature has been encoded. Present this cipher to unlock your Noctis Gold Mystery Box.',
  };
}