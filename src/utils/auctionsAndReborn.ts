import auc01Image from '../assets/images/product/auc-01.png';
import auc02Image from '../assets/images/product/auc-02.png';
import auc03Image from '../assets/images/product/auc-03.png';
import auc04Image from '../assets/images/product/auc-04.png';

import reborn01Image from '../assets/images/reborn/reborn-01.png';
import reborn02Image from '../assets/images/reborn/reborn-02.png';
import reborn03Image from '../assets/images/reborn/reborn-03.png';
import reborn04Image from '../assets/images/reborn/reborn-04.png';

import type { ExtraitItem } from './topExtraits';

export interface AuctionLot {
  id: string;
  name: string;
  subtitle: string;
  batch: string;
  notes: string;
  currentBid: number;
  minIncrement: number;
  bidsCount: number;
  shape: ExtraitItem['shape'];
  accentColor: string;
  liquidTopColor: string;
  liquidBottomColor: string;
  capColor: string;
  imageUrl?: string;
  endsAt: number;
}

export interface RebornStory {
  id: string;
  title: string;
  author: string;
  date: string;
  caption: string;
  excerpt: string;
  shape: ExtraitItem['shape'];
  label: string;
  accentColor: string;
  liquidTopColor: string;
  liquidBottomColor: string;
  capColor: string;
  backdropGradient: string;
  imageUrl?: string;
}

export function createInitialAuctions(now = Date.now()): AuctionLot[] {
  return [
    {
      id: 'auc-01',
      imageUrl: auc01Image,
      name: 'SPICEBOMB DARK LEATHER',
      subtitle: 'Viktor & Rolf Vault 90ML',
      batch: 'VAULT EDITION // SEALED 90ML',
      notes: 'Black Pepper, Smoked Leather, Incense, Dark Tobacco',
      currentBid: 170,
      minIncrement: 10,
      bidsCount: 18,
      shape: 'prism',
      accentColor: '#ad6646',
      liquidTopColor: '#9e5032',
      liquidBottomColor: '#291109',
      capColor: '#d9b98c',
      endsAt: now + (4 * 86400 + 2 * 3600 + 46 * 60 + 21) * 1000,
    },
    {
      id: 'auc-02',
      imageUrl: auc02Image,
      name: 'GRASSE 24K MACERATION',
      subtitle: 'Noctis Reserve #03/10',
      batch: 'NUMBERED #03 OF 10 // WAX SEALED',
      notes: '40-Year Mysore Sandalwood, Rose de Mai, Pure Oud Oil',
      currentBid: 450,
      minIncrement: 20,
      bidsCount: 29,
      shape: 'decanter',
      accentColor: '#e59f35',
      liquidTopColor: '#f5b841',
      liquidBottomColor: '#8d4707',
      capColor: '#f3d285',
      endsAt: now + (4 * 86400 + 2 * 3600 + 46 * 60 + 19) * 1000,
    },
    {
      id: 'auc-03',
      imageUrl: auc03Image,
      name: 'OUD WOOD INTENSE 2017',
      subtitle: 'Private Blend Archive',
      batch: 'DISCONTINUED PRE-REFORMULATION',
      notes: 'Castoreum, Angelica Root, Cypress, Roasted Oud',
      currentBid: 620,
      minIncrement: 25,
      bidsCount: 37,
      shape: 'monolith',
      accentColor: '#4a9b7f',
      liquidTopColor: '#2d7a64',
      liquidBottomColor: '#0c231c',
      capColor: '#d7c39a',
      endsAt: now + (4 * 86400 + 2 * 3600 + 46 * 60 + 17) * 1000,
    },
    {
      id: 'auc-04',
      imageUrl: auc04Image,
      name: 'SPIRITUEUSE DOUBLE VANILLE',
      subtitle: 'Gold Bee Flacon 250ML',
      batch: 'ARCHIVE BEE BOTTLE // 250ML',
      notes: 'Aged Rum, Benzoin, Cedar, Smoky Bourbon Vanilla',
      currentBid: 890,
      minIncrement: 30,
      bidsCount: 44,
      shape: 'amphora',
      accentColor: '#c9883a',
      liquidTopColor: '#d99a45',
      liquidBottomColor: '#4a2907',
      capColor: '#f0d8a8',
      endsAt: now + (3 * 86400 + 14 * 3600 + 12 * 60) * 1000,
    },
  ];
}

export const REBORN_STORIES: RebornStory[] = [
  {
    id: 'story-1',
    imageUrl: reborn01Image,
    title: "FATHER'S AGED OUD",
    author: 'BY NOAH RICHARDSON',
    date: '04  08  2026',
    caption:
      'A sealed crystal flacon of 1998 Cambodian oud oil discovered inside an heirloom walnut cabinet in Geneva.',
    excerpt:
      'Wrapped in yellowed wax paper beneath old watch ledgers, the 1998 distillation still carried the smoke of sandalwood embers and rain-soaked cedar.',
    shape: 'amphora',
    label: '1998 OUD',
    accentColor: '#c98a42',
    liquidTopColor: '#d99e52',
    liquidBottomColor: '#3d2207',
    capColor: '#ebd09d',
    backdropGradient:
      'radial-gradient(circle at 65% 28%, rgba(173, 102, 70, 0.55) 0%, rgba(44, 24, 14, 0.9) 55%, #090807 100%)',
  },
  {
    id: 'story-2',
    imageUrl: reborn02Image,
    title: "THE BOTTLE I NEVER THOUGHT I'D UNSEAL",
    author: 'BY ETHAN BROOKS',
    date: '04  08  2026',
    caption:
      'Five years of hunting across private collectors in Milan for an untouched pre-reformulation leather extrait.',
    excerpt:
      'Three false leads, two customs holds, and one quiet handover near Porta Venezia finally brought the black-waxed flacon home.',
    shape: 'monolith',
    label: 'MILANO',
    accentColor: '#ad6646',
    liquidTopColor: '#9c4b30',
    liquidBottomColor: '#210d07',
    capColor: '#d4b483',
    backdropGradient:
      'radial-gradient(circle at 30% 35%, rgba(155, 86, 54, 0.52) 0%, rgba(28, 19, 14, 0.92) 58%, #070605 100%)',
  },
  {
    id: 'story-3',
    imageUrl: reborn03Image,
    title: 'THE LAST VIAL OF MYRRH',
    author: 'BY SOPHIA MARTINEZ',
    date: '04  08  2026',
    caption:
      'Inside the candlelit maceration cellar where raw golden resins steep for 180 nights in total darkness.',
    excerpt:
      'Before a single drop touches glass, wild Somalian myrrh tears rest alongside aged benzoin until the resin turns luminous amber.',
    shape: 'decanter',
    label: 'MYRRH',
    accentColor: '#e59f35',
    liquidTopColor: '#f5b841',
    liquidBottomColor: '#753904',
    capColor: '#f3d285',
    backdropGradient:
      'radial-gradient(circle at 75% 24%, rgba(212, 155, 58, 0.52) 0%, rgba(48, 30, 10, 0.92) 52%, #070605 100%)',
  },
  {
    id: 'story-4',
    imageUrl: reborn04Image,
    title: 'THE FIRST DROP',
    author: 'BY MICHAEL THOMSON',
    date: '04  08  2026',
    caption:
      'Unboxing the inaugural NOCTIS Coded Mystery Box: five numbered 10ml gold-capped vials.',
    excerpt:
      'Breaking the black seal revealed five numbered glass tubes and a single cipher card—each scent blended for after-midnight hours.',
    shape: 'obelisk',
    label: 'DROP 01',
    accentColor: '#5c84c4',
    liquidTopColor: '#547dc4',
    liquidBottomColor: '#13203b',
    capColor: '#ded6c8',
    backdropGradient:
      'radial-gradient(circle at 50% 40%, rgba(92, 132, 196, 0.4) 0%, rgba(20, 24, 34, 0.94) 60%, #070709 100%)',
  },
];

export function formatAuctionCountdown(
  endsAtMs: number,
  nowMs = Date.now()
): string {
  const diff = endsAtMs - nowMs;

  if (!Number.isFinite(diff) || diff <= 0) return 'CLOSED';

  const days = Math.floor(diff / 86400000);
  const hours = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
  const mins = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
  const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

  return `${days} ${hours} ${mins} ${secs}`;
}

export function validateBidAmount(
  amountInput: number | string,
  currentBid: number,
  minIncrement: number
): {
  valid: boolean;
  minRequired: number;
  parsedAmount: number;
  error: string | null;
} {
  const minRequired = currentBid + minIncrement;
  const parsedAmount = Number(amountInput);

  if (!Number.isFinite(parsedAmount) || parsedAmount < minRequired) {
    return {
      valid: false,
      minRequired,
      parsedAmount,
      error: `Minimum bid required is € ${minRequired.toFixed(2)}`,
    };
  }

  return {
    valid: true,
    minRequired,
    parsedAmount,
    error: null,
  };
}

export function getNextSlideOffset(
  currentIndex: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;

  return Math.min(
    total - 1,
    Math.max(0, Math.trunc(currentIndex) + Math.trunc(delta))
  );
}