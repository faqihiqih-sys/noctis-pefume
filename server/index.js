import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Data 5 Top Extraits (Roman Numerals I - V)
const TOP_EXTRAITS = [
  {
    roman: 'I',
    num: '01',
    code: 'NCT-01 // ROYAL OUD',
    name: 'Noctis Sovereign Oud',
    concentration: 'Extrait de Parfum 38%',
    notes: 'Aged Cambodian Oud, Burnt Frankincense, Black Saffron, Smoked Amber',
    volume: '100 ML / 3.4 FL.OZ',
    price: 290.00,
    shape: 'monolith',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=88',
    imageFallback: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=88'
  },
  {
    roman: 'II',
    num: '02',
    code: 'NCT-02 // LIQUID GOLD',
    name: 'Aurelia Ambergris',
    concentration: 'Extrait de Parfum 35%',
    notes: 'White Ambergris, Madagascar Vanilla Bean, Labdanum, Gold Benzoin',
    volume: '100 ML / 3.4 FL.OZ',
    price: 320.00,
    shape: 'decanter',
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=88',
    imageFallback: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=88'
  },
  {
    roman: 'III',
    num: '03',
    code: 'NCT-03 // NOIR LEATHER',
    name: 'Obsidian Saddle & Myrrh',
    concentration: 'Extrait de Parfum 34%',
    notes: 'Tuscan Black Leather, Tears of Myrrh, Dark Plum, Birch Tar',
    volume: '100 ML / 3.4 FL.OZ',
    price: 265.00,
    shape: 'prism',
    imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=88',
    imageFallback: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=1200&q=88'
  },
  {
    roman: 'IV',
    num: '04',
    code: 'NCT-04 // VELVET IRIS',
    name: 'Gilded Orris & Musk',
    concentration: 'Extrait de Parfum 32%',
    notes: 'Florentine Iris Butter, Ambrette Seed, Suede, Warm Sandalwood',
    volume: '100 ML / 3.4 FL.OZ',
    price: 275.00,
    shape: 'amphora',
    imageUrl: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=88',
    imageFallback: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=88'
  },
  {
    roman: 'V',
    num: '05',
    code: 'NCT-05 // MIDNIGHT RESIN',
    name: 'Solstice Dark Honey',
    concentration: 'Extrait de Parfum 40%',
    notes: 'Wild Black Honey, Cacao Absolute, Tonka Bean, Oud Wood',
    volume: '100 ML / 3.4 FL.OZ',
    price: 340.00,
    shape: 'obelisk',
    imageUrl: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=1200&q=88',
    imageFallback: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=88'
  }
];


// Data Trending Auctions
let TRENDING_AUCTIONS = [
  {
    id: 'auc-01',
    name: 'VIKTOR & ROLF SPICEBOMB DARK LEATHER',
    batch: 'VAULT EDITION // SEALED 90ML',
    notes: 'Black Pepper, Smoked Leather, Incense, Dark Tobacco',
    currentBid: 170.00,
    minIncrement: 10,
    bidsCount: 18,
    shape: 'grenade',
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=86',
    endsAt: Date.now() + (4 * 86400 + 2 * 3600 + 46 * 60 + 21) * 1000
  },
  {
    id: 'auc-02',
    name: 'NOCTIS × GRASSE 24K MACERATION RESERVE',
    batch: 'NUMBERED #03 OF 10 // WAX SEALED',
    notes: '40-Year Mysore Sandalwood, Rose de Mai, Pure Oud Oil',
    currentBid: 450.00,
    minIncrement: 20,
    bidsCount: 29,
    shape: 'decanter',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=86',
    endsAt: Date.now() + (4 * 86400 + 2 * 3600 + 46 * 60 + 19) * 1000
  },
  {
    id: 'auc-03',
    name: 'TOM FORD PRIVATE BLEND OUD WOOD INTENSE (2017)',
    batch: 'DISCONTINUED PRE-REFORMULATION',
    notes: 'Castoreum, Angelica Root, Cypress, Roasted Oud',
    currentBid: 620.00,
    minIncrement: 25,
    bidsCount: 37,
    shape: 'monolith',
    imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1000&q=86',
    endsAt: Date.now() + (4 * 86400 + 2 * 3600 + 46 * 60 + 17) * 1000
  },
  {
    id: 'auc-04',
    name: 'GUERLAIN SPIRITUEUSE DOUBLE VANILLE GOLD FLACON',
    batch: 'ARCHIVE BEE BOTTLE // 250ML',
    notes: 'Aged Rum, Benzoin, Cedar, Smoky Bourbon Vanilla',
    currentBid: 890.00,
    minIncrement: 30,
    bidsCount: 44,
    shape: 'amphora',
    imageUrl: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1000&q=86',
    endsAt: Date.now() + (3 * 86400 + 14 * 3600 + 12 * 60) * 1000
  }
];

// Latest From Reborn (Archive Stories)
const REBORN_STORIES = [
  {
    id: 'story-1',
    title: "FATHER'S AGED OUD",
    author: 'BY NOAH RICHARDSON',
    date: '04 08 2026',
    caption: 'A sealed crystal flacon of 1998 Cambodian oud oil discovered inside an heirloom walnut cabinet in Geneva.',
    scene: 'vault'
  },
  {
    id: 'story-2',
    title: 'THE BOTTLE I NEVER THOUGHT ID UNSEAL',
    author: 'BY ETHAN BROOKS',
    date: '04 08 2026',
    caption: 'Five years of hunting across private collectors in Milan for an untouched pre-reformulation leather extrait.',
    scene: 'atelier'
  },
  {
    id: 'story-3',
    title: 'THE LAST VIAL OF MYRRH',
    author: 'BY SOPHIA MARTINEZ',
    date: '04 08 2026',
    caption: 'Inside the candlelit maceration cellar where raw golden resins steep for 180 nights in total darkness.',
    scene: 'cellar'
  },
  {
    id: 'story-4',
    title: 'THE FIRST DROP',
    author: 'BY MICHAEL THOMSON',
    date: '04 08 2026',
    caption: 'Unboxing the inaugural NOCTIS Coded Mystery Box: five numbered 10ml gold-capped vials.',
    scene: 'unboxing'
  }
];

app.get('/api/init', (req, res) => {
  res.json({
    topExtraits: TOP_EXTRAITS,
    auctions: TRENDING_AUCTIONS,
    stories: REBORN_STORIES
  });
});

app.post('/api/bid', (req, res) => {
  const { auctionId, amount } = req.body;
  const lot = TRENDING_AUCTIONS.find((a) => a.id === auctionId);
  if (!lot) return res.status(404).json({ error: 'Auction lot not found.' });

  const val = Number(amount);
  const minBid = lot.currentBid + lot.minIncrement;

  if (isNaN(val) || val < minBid) {
    return res.status(400).json({
      error: `Minimum bid required is € ${minBid.toFixed(2)}`
    });
  }

  lot.currentBid = val;
  lot.bidsCount += 1;

  res.json({ success: true, auction: lot });
});

app.post('/api/decode-scent', (req, res) => {
  const { mood, noteFamily, sillage } = req.body;

  let match = TOP_EXTRAITS[0];

  if (noteFamily === 'amber' || mood === 'opulent') match = TOP_EXTRAITS[1];
  else if (noteFamily === 'leather' || mood === 'shadow') match = TOP_EXTRAITS[2];
  else if (noteFamily === 'iris') match = TOP_EXTRAITS[3];
  else if (noteFamily === 'honey' || sillage === 'nuclear') match = TOP_EXTRAITS[4];

  res.json({
    cipher: `AU-${Math.floor(1000 + Math.random() * 9000)}`,
    perfume: match,
    message: 'Your olfactory signature has been encoded. Present this cipher to unlock your Gold Mystery Box.'
  });
});

app.post('/api/hunt-scent', (req, res) => {
  const { query } = req.body;

  if (!query) return res.status(400).json({ error: 'Enter a perfume name first.' });

  res.json({
    ticket: `HUNT-${Math.floor(10000 + Math.random() * 90000)}`,
    message: `Hunters dispatched for "${query}". Our private vault curators will contact you with your exact price.`
  });
});

const distPath = path.join(__dirname, '../dist');

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`[NOCTIS BLACK & GOLD SERVER] Active on http://localhost:${PORT}`);
});