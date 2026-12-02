
 // Black & Gold Luxury Flacons & Classical Paintings + Context-Matched Perfumes
const MYSTERY_FRESCO_URL = new URL('../assets/images/noctis-mystery.png', import.meta.url).href;

export function renderGoldFlaconSVG(shape = 'monolith', label = 'NOCTIS') {
  const uid = `${shape}-${Math.random().toString(36).slice(2, 7)}`;

  const shapes = {
    monolith: `<rect x="52" y="70" width="96" height="154" rx="3" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>
               <rect x="60" y="84" width="80" height="132" fill="url(#liq-${uid})" opacity="0.92"/>`,
    decanter: `<polygon points="62,72 138,72 156,142 136,224 64,224 44,142" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>
               <polygon points="68,86 132,86 146,142 130,214 70,214 54,142" fill="url(#liq-${uid})" opacity="0.92"/>`,
    prism: `<polygon points="72,68 128,68 148,224 52,224" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>
            <polygon points="75,86 125,86 140,216 60,216" fill="url(#liq-${uid})" opacity="0.92"/>`,
    amphora: `<path d="M62 94 C62 72, 138 72, 138 94 C154 135, 148 195, 132 224 L68 224 C52 195, 46 135, 62 94 Z" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>`,
    obelisk: `<polygon points="66,68 134,68 142,224 58,224" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>`,
    grenade: `<polygon points="74,66 126,66 146,115 146,182 126,224 74,224 54,182 54,115" fill="url(#obs-${uid})" stroke="#d4af37" stroke-width="1.4"/>
              <line x1="54" y1="138" x2="146" y2="138" stroke="#d4af37" stroke-width="2"/>
              <line x1="54" y1="158" x2="146" y2="158" stroke="#d4af37" stroke-width="2"/>`
  };

  return `
    <svg viewBox="0 0 200 250" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="goldCap-${uid}" x1="74" y1="18" x2="126" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f5e6be"/>
          <stop offset="45%" stop-color="#d4af37"/>
          <stop offset="100%" stop-color="#7c5d1e"/>
        </linearGradient>
        <linearGradient id="obs-${uid}" x1="45" y1="68" x2="155" y2="224" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#261f14"/>
          <stop offset="50%" stop-color="#070605"/>
          <stop offset="100%" stop-color="#1c160c"/>
        </linearGradient>
        <linearGradient id="liq-${uid}" x1="100" y1="80" x2="100" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#d4af37" stop-opacity="0.54"/>
          <stop offset="100%" stop-color="#080705" stop-opacity="0.96"/>
        </linearGradient>
      </defs>

      <rect x="76" y="18" width="48" height="36" rx="2" fill="url(#goldCap-${uid})"/>
      <rect x="85" y="54" width="30" height="14" fill="#14110b" stroke="#d4af37" stroke-width="1"/>
      ${shapes[shape] || shapes.monolith}
      <rect x="64" y="78" width="4" height="134" rx="2" fill="rgba(245,230,190,0.24)"/>

      <rect x="68" y="120" width="64" height="60" fill="#060504" stroke="#d4af37" stroke-width="1.2"/>
      <text x="100" y="142" fill="#f5e6be" font-family="Cinzel, serif" font-size="8.5" font-weight="700" text-anchor="middle" letter-spacing="2">${label}</text>
      <line x1="78" y1="149" x2="122" y2="149" stroke="#d4af37" stroke-width="0.9"/>
      <text x="100" y="161" fill="#d4af37" font-family="Space Mono, monospace" font-size="5.5" text-anchor="middle" letter-spacing="1.2">EXTRAIT DE PARFUM</text>
      <text x="100" y="171" fill="#8a6d2f" font-family="Space Mono, monospace" font-size="5">24K RESERVE</text>
    </svg>
  `;
}

// 9 Foto via Link Langsung: 2 Lukisan Klasik (Bukan Patung) + 1 Parfum Sesuai Teks per Panel
export function renderClassicalCardSVG(sceneKey = 'apollo') {
  const cards = {
    apollo: {
      tag: 'ARCHIVE // THE INITIATION',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Michelangelo_-_Creation_of_Adam_(cropped).jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=800&q=85',
      position: 'center 42%',
      filter: 'contrast(1.12) saturate(0.88) sepia(0.22) brightness(0.86)'
    },
    eros: {
      tag: 'ARCHIVE // SACRED FLAME',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Joseph_Wright_of_Derby_The_Alchemist.jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=85',
      position: 'center 36%',
      filter: 'contrast(1.14) saturate(0.95) brightness(0.88)'
    },
    priestess: {
      tag: 'NCT-01 // IGNIS RAW RESIN',
      img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=85',
      fallback: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=85',
      position: 'center center',
      filter: 'contrast(1.14) saturate(1.02) brightness(0.88)'
    },
    olympus: {
      tag: 'CRAFT // LATE-NIGHT MACERATION',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rembrandt_van_Rijn_-_The_Philosopher_in_Meditation_-_Google_Art_Project.jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85',
      position: 'center 48%',
      filter: 'contrast(1.15) saturate(0.92) brightness(0.9)'
    },
    tondo: {
      tag: 'TONDO // ANCIENT DISTILLATION',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Exekias_Dionysos_Staatliche_Antikensammlungen_2044.jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=85',
      position: 'center center',
      filter: 'contrast(1.14) saturate(0.94) brightness(0.9)'
    },
    alchemists: {
      tag: 'NCT-02 // LIQUID GOLD 24K',
      img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=85',
      fallback: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?auto=format&fit=crop&w=800&q=85',
      position: 'center center',
      filter: 'contrast(1.12) saturate(0.98) brightness(0.88)'
    },
    nymph: {
      tag: 'VAULT // BAROQUE RARITY',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Peter_Paul_Rubens_-_The_Fall_of_Phaeton_-_Google_Art_Project.jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=800&q=85',
      position: 'center 35%',
      filter: 'contrast(1.15) saturate(0.9) brightness(0.86)'
    },
    bespoke: {
      tag: 'NCT-03 // LIMITED AUCTION LOT',
      img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=85',
      fallback: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=85',
      position: 'center center',
      filter: 'contrast(1.15) saturate(0.92) brightness(0.86)'
    },
    dionysus: {
      tag: 'CUSTOM // BACCHUS RESERVE',
      img: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bacchus-Caravaggio_(1595).jpg?width=800',
      fallback: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=85',
      position: 'center 24%',
      filter: 'contrast(1.12) saturate(0.92) sepia(0.14) brightness(0.88)'
    }
  };

  const item = cards[sceneKey] || cards.apollo;

  return `
    <div class="classical-art-card">
      <img
        class="classical-art-photo"
        src="${item.img}"
        alt="${item.tag}"
        loading="lazy"
        referrerpolicy="no-referrer"
        style="object-position:${item.position};filter:${item.filter};"
        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${item.fallback}';}"
      />
      
    </div>
  `;
}

// Classical Creation of Adam Fresco + Carved Baroque Gold Frames + Glowing Golden Mystery Box
export function renderCreationGoldBannerSVG() {
  return `
    <div class="creation-fresco-stage">
      <img
        class="creation-fresco-img"
        src="${MYSTERY_FRESCO_URL}"
        alt="The Creation of Noctis Reserve"
        referrerpolicy="no-referrer"
        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1600&q=85';}"
      />

      <div class="creation-fresco-grade" aria-hidden="true"></div>

      <!-- Bingkai Ukiran Emas Klasik Kiri -->
      <div class="creation-gold-pillar left" aria-hidden="true">
        <svg viewBox="0 0 56 600" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="goldMoldingL" x1="0" y1="0" x2="56" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#1f1204"/>
              <stop offset="18%" stop-color="#8f6621"/>
              <stop offset="38%" stop-color="#f7e4b2"/>
              <stop offset="56%" stop-color="#b58734"/>
              <stop offset="82%" stop-color="#6e4b14"/>
              <stop offset="100%" stop-color="#291906"/>
            </linearGradient>
            <pattern id="baroqueCarvingL" width="56" height="64" patternUnits="userSpaceOnUse">
              <rect x="8" y="4" width="40" height="56" stroke="#3d2608" stroke-width="1.3" fill="none"/>
              <rect x="13" y="9" width="30" height="46" stroke="#fff2cc" stroke-width="0.8" stroke-opacity="0.6" fill="none"/>
              <ellipse cx="28" cy="32" rx="9" ry="15" stroke="#4d310c" stroke-width="1.2" fill="none"/>
              <circle cx="28" cy="32" r="4" fill="#fff3cf" fill-opacity="0.45"/>
            </pattern>
          </defs>
          <rect width="56" height="600" fill="url(#goldMoldingL)"/>
          <rect width="56" height="600" fill="url(#baroqueCarvingL)"/>
          <line x1="53" y1="0" x2="53" y2="600" stroke="#fff3d1" stroke-width="1.5" stroke-opacity="0.75"/>
        </svg>
      </div>

      <!-- Bingkai Ukiran Emas Klasik Kanan -->
      <div class="creation-gold-pillar right" aria-hidden="true">
        <svg viewBox="0 0 56 600" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="goldMoldingR" x1="0" y1="0" x2="56" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#291906"/>
              <stop offset="18%" stop-color="#6e4b14"/>
              <stop offset="44%" stop-color="#b58734"/>
              <stop offset="62%" stop-color="#f7e4b2"/>
              <stop offset="82%" stop-color="#8f6621"/>
              <stop offset="100%" stop-color="#1f1204"/>
            </linearGradient>
            <pattern id="baroqueCarvingR" width="56" height="64" patternUnits="userSpaceOnUse">
              <rect x="8" y="4" width="40" height="56" stroke="#3d2608" stroke-width="1.3" fill="none"/>
              <rect x="13" y="9" width="30" height="46" stroke="#fff2cc" stroke-width="0.8" stroke-opacity="0.6" fill="none"/>
              <ellipse cx="28" cy="32" rx="9" ry="15" stroke="#4d310c" stroke-width="1.2" fill="none"/>
              <circle cx="28" cy="32" r="4" fill="#fff3cf" fill-opacity="0.45"/>
            </pattern>
          </defs>
          <rect width="56" height="600" fill="url(#goldMoldingR)"/>
          <rect width="56" height="600" fill="url(#baroqueCarvingR)"/>
          <line x1="3" y1="0" x2="3" y2="600" stroke="#fff3d1" stroke-width="1.5" stroke-opacity="0.75"/>
        </svg>
      </div>

      
    </div>
  `;
}

const MYSTERY_HAND_URL = new URL('../mystery-hand.webp', import.meta.url).href;

// Real Enigma Mystery Hand Asset Overlapping MYSTERY BOX "X"
export function renderPointingHandSVG() {
  return `
    <img
      class="pointing-hand-img"
      src="${MYSTERY_HAND_URL}"
      alt=""
      onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='/mystery-hand.webp';}"
    />
  `;
}

// Classical Winged Cherub Perched Above "MY PRICE"
export function renderCherubBowSVG() {
  return `
    <svg viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cherubGold" x1="20" y1="20" x2="150" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f5e6be"/>
          <stop offset="55%" stop-color="#d4af37"/>
          <stop offset="100%" stop-color="#6b4e16"/>
        </linearGradient>
      </defs>
      <path d="M32 62 C12 34, 24 12, 54 24 C42 36, 46 48, 62 52 C44 58, 38 66, 32 62 Z" fill="url(#cherubGold)" opacity="0.9"/>
      <circle cx="64" cy="46" r="11" fill="url(#cherubGold)"/>
      <path d="M52 60 C60 56, 74 60, 78 76 C80 90, 68 106, 54 114 C44 104, 44 76, 52 60 Z" fill="url(#cherubGold)" opacity="0.94"/>
      <path d="M98 18 C126 42, 128 84, 100 112" stroke="#f5e6be" stroke-width="2.2" fill="none"/>
      <line x1="99" y1="20" x2="101" y2="110" stroke="rgba(245,230,190,0.45)" stroke-width="0.9"/>
      <line x1="62" y1="65" x2="156" y2="65" stroke="#f5e6be" stroke-width="1.5"/>
      <polygon points="158,65 147,60 147,70" fill="#d4af37"/>
    </svg>
  `;
}

// 4 Distinct Cinematic Diorama Scenes for LATEST FROM REBORN
export function renderRebornSceneSVG(idx = 0) {
  const scenes = [
    `<div style="width:100%;height:100%;position:relative;background:radial-gradient(circle at 65% 25%, #6e4e1e 0%, #1c1308 55%, #070504 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;">
      <div style="position:absolute;bottom:0;left:0;right:0;height:36%;background:linear-gradient(180deg, #2b1b0e, #120b05);border-top:1px solid rgba(250,244,235,0.32);"></div>
      <div style="width:165px;position:relative;z-index:2;transform:translateY(-10px);filter:drop-shadow(0 25px 30px rgba(0,0,0,0.95));">
        ${renderGoldFlaconSVG('amphora', '1998 OUD')}
      </div>
    </div>`,
    `<div style="width:100%;height:100%;position:relative;background:radial-gradient(circle at 30% 30%, #593e18 0%, #17120c 60%, #060504 100%);display:flex;align-items:center;justify-content:center;gap:1.2rem;overflow:hidden;">
      <div style="position:absolute;inset:24px;border:1px solid rgba(250,244,235,0.3);background:rgba(15,11,7,0.65);"></div>
      <div style="width:130px;position:relative;z-index:2;">${renderGoldFlaconSVG('monolith', 'MILANO')}</div>
      <div style="width:130px;position:relative;z-index:2;">${renderGoldFlaconSVG('prism', 'ARCHIVE')}</div>
    </div>`,
    `<div style="width:100%;height:100%;position:relative;background:radial-gradient(circle at 75% 22%, #a8792a 0%, #36240c 42%, #070605 90%);display:flex;align-items:center;justify-content:center;overflow:hidden;">
      <div style="position:absolute;right:18%;top:18%;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle, rgba(245,230,190,0.5), transparent 70%);"></div>
      <div style="width:160px;position:relative;z-index:2;">${renderGoldFlaconSVG('decanter', 'MYRRH')}</div>
    </div>`,
    `<div style="width:100%;height:100%;position:relative;background:radial-gradient(circle at 50% 45%, #4d3715 0%, #120e08 65%, #050505 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;">
      <div style="width:230px;height:230px;border:1px solid rgba(250,244,235,0.45);display:flex;align-items:center;justify-content:center;background:rgba(5,5,5,0.6);">
        <div style="width:145px;">${renderGoldFlaconSVG('obelisk', 'DROP 01')}</div>
      </div>
    </div>`
  ];
  return scenes[idx % scenes.length];
}
