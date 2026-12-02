import gsap from 'gsap';
import { initCloudScenes } from './clouds.js';
import { initFooterClouds } from './footerclouds.js';
import {
  renderClassicalCardSVG,
  renderCreationGoldBannerSVG,
  renderPointingHandSVG,
  renderRebornSceneSVG
} from './assets.js';
import { initSoundEngine } from './audio.js';
import { initEnigmaMotion } from './animations.js';

// Jalankan animasi & preloader lebih dulu agar halaman langsung aktif
initEnigmaMotion();
initSoundEngine();

try {
  initCloudScenes();
} catch (err) {
  console.warn('[NOCTIS] Cloud scene skipped:', err);
}

try {
  initFooterClouds();
} catch (err) {
  console.warn('[NOCTIS] Footer cloud scene skipped:', err);
}

// Footer Cloud Mouse Parallax
(() => {
  const footerScene = document.getElementById('footerCloudScene');
  const footerSection = document.getElementById('og-updates');
  if (!footerScene || !footerSection) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  function resetFooterCloud() {
    footerScene.style.setProperty('--footer-front-x', '0px');
    footerScene.style.setProperty('--footer-front-y', '0px');
    footerScene.style.setProperty('--footer-back-x', '0px');
    footerScene.style.setProperty('--footer-back-y', '0px');
  }

  function updateFooterCloud(event) {
    if (event.pointerType === 'touch') return;

    const rect = footerSection.getBoundingClientRect();

    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!isInside) {
      resetFooterCloud();
      return;
    }

    const mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = 1 - ((event.clientY - rect.top) / rect.height) * 2;

    const frontX = mouseX * Math.min(rect.width * 0.035, 48);
    const frontY = -mouseY * Math.min(rect.height * 0.026, 24);

    const backX = frontX * 0.42;
    const backY = frontY * 0.42;

    footerScene.style.setProperty('--footer-front-x', `${frontX.toFixed(2)}px`);
    footerScene.style.setProperty('--footer-front-y', `${frontY.toFixed(2)}px`);
    footerScene.style.setProperty('--footer-back-x', `${backX.toFixed(2)}px`);
    footerScene.style.setProperty('--footer-back-y', `${backY.toFixed(2)}px`);
  }

  window.addEventListener('pointermove', updateFooterCloud, { passive: true });
  window.addEventListener('blur', resetFooterCloud);

  window.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) resetFooterCloud();
  });
})();

// Populate 9 Classical Greek & Baroque Chiaroscuro + Noctis Flacon Links
const manifestoArtMap = [
  ['artFrame1', 'apollo'],
  ['artFrame2', 'eros'],
  ['artFrame3', 'priestess'],
  ['artFrame4', 'olympus'],
  ['artFrame5', 'tondo'],
  ['artFrame6', 'alchemists'],
  ['artFrame7', 'nymph'],
  ['artFrame8', 'bespoke'],
  ['artFrame9', 'dionysus']
];

manifestoArtMap.forEach(([id, sceneKey]) => {
  const el = document.getElementById(id);
  if (el) el.innerHTML = renderClassicalCardSVG(sceneKey);
});

// Klik pada gambar Yunani/Parfum di Manifesto
document.querySelectorAll('.manifesto-art-link').forEach((link) => {
  link.addEventListener('click', (e) => {
    const href = link.getAttribute('href');

    if (!href || !href.startsWith('#')) return;

    const targetEl = document.querySelector(href);
    if (!targetEl) return;

    e.preventDefault();

    if (link.dataset.extraitIdx !== undefined) {
      selectExtrait(Number(link.dataset.extraitIdx));
    }

    targetEl.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  });
});

const pointingHandEl = document.getElementById('pointingHandAsset');
if (pointingHandEl) pointingHandEl.innerHTML = renderPointingHandSVG();

const creationArtEl = document.getElementById('creationArtwork');
if (creationArtEl) creationArtEl.innerHTML = renderCreationGoldBannerSVG();


let extraitsData = [];
let activeExtraitIdx = -1;
let auctionsData = [];
let cartCount = 0;


// ==========================================
// LOCAL PRODUCT ASSETS (src/assets/images/product)
// ==========================================

const productModules = import.meta.glob(
  '../assets/images/product/*.{png,PNG,webp,WEBP,jpg,JPG,jpeg,JPEG}',
  { eager: true, import: 'default' }
);

const PRODUCT_IMAGES = Object.fromEntries(
  Object.entries(productModules).map(([filePath, url]) => {
    const baseName = filePath
      .split('/')
      .pop()
      .replace(/\.[^.]+$/, '')
      .toLowerCase();
    return [baseName, url];
  })
);


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

async function initApp() {
  try {
    const res = await fetch('/api/init');

    if (!res.ok) {
      throw new Error(`API request failed: ${res.status}`);
    }

    const data = await res.json();

    extraitsData = (data.topExtraits || []).map((item, idx) => {
      const key = `noctis-0${idx + 1}`;
      return {
        ...item,
        imageFallback: item.imageUrl,
        imageUrl: PRODUCT_IMAGES[key] || item.imageUrl
      };
    });

    auctionsData = (data.auctions || []).map((lot, idx) => {
      const key = (lot.id || `auc-0${idx + 1}`).toLowerCase();
      return {
        ...lot,
        imageFallback: lot.imageUrl,
        imageUrl: PRODUCT_IMAGES[key] || lot.imageUrl
      };
    });

    renderTopExtraits();
    renderAuctions();
    startAuctionTimers();
    renderRebornStories(data.stories || []);

  } catch (err) {
    console.warn('[NOCTIS] API init error:', err);
  }
}

// ==========================================
// TOP EXTRAITS — PRODUCT LIST
// ==========================================

function renderTopExtraits() {

  const listEl = document.getElementById('extraitsRomanList');

  if (!listEl) return;

  listEl.innerHTML = extraitsData
    .map((item, idx) => `
      <div
        class="extrait-row-item ${idx === 0 ? 'active' : ''}"
        data-idx="${idx}"
        data-cursor="SELECT"
        role="button"
        tabindex="0"
        aria-pressed="${idx === 0 ? 'true' : 'false'}">

        <span>${item.name}</span>

        <span class="extrait-roman-tag">
          ${item.roman}
        </span>

      </div>
    `)
    .join('');


  // HOVER & CLICK PRODUCT SELECTION

  listEl.querySelectorAll('.extrait-row-item').forEach((row) => {

    const idx = Number(row.dataset.idx);

    // Desktop hover
    row.addEventListener('mouseenter', () => {
      selectExtrait(idx, true);
    });

    // Click / mobile tap
    row.addEventListener('click', () => {
      selectExtrait(idx, true);
    });

    // Keyboard support
    row.addEventListener('keydown', (event) => {

      if (event.key === 'Enter' || event.key === ' ') {

        event.preventDefault();

        selectExtrait(idx, true);

      }

    });

  });


  activeExtraitIdx = -1;

  // Initial product
  selectExtrait(0, false);

  // Initialize pointer parallax
  initExtraitPanelParallax();

}


function selectExtrait(idx, fromInteraction = false) {

  idx = Number(idx);

  if (!Number.isInteger(idx) || !extraitsData[idx]) return;
  if (idx === activeExtraitIdx) return;

  activeExtraitIdx = idx;

  const item = extraitsData[idx];

  const stage = document.getElementById('extraitVisualStage');
  const bottleEl = document.getElementById('activeExtraitBottle');


  // ========================================
  // ACTIVE PRODUCT LIST
  // ========================================

  document.querySelectorAll('.extrait-row-item').forEach((row, i) => {

    const active = i === idx;

    row.classList.toggle('active', active);

    row.setAttribute('aria-pressed', String(active));

  });


  // ========================================
  // PRODUCT NUMBER
  // ========================================

  function updateProductNumber() {

    const numEl = document.getElementById('giantOutlineNum');

    if (!numEl) return;

    gsap.killTweensOf(numEl);

    numEl.textContent = item.num;

    gsap.fromTo(
      numEl,
      {
        opacity: 0.25,
        y: 12
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power3.out',
        overwrite: 'auto'
      }
    );

  }


  // ========================================
  // PRODUCT IMAGE TRANSITION
  // ========================================

  if (bottleEl) {

    const requestId = String(
      Number(bottleEl.dataset.imageRequest || 0) + 1
    );

    bottleEl.dataset.imageRequest = requestId;


    // Clear previous transition timers

    window.clearTimeout(bottleEl._glassEndTimer);
    window.clearTimeout(bottleEl._glassColorTimer);

    bottleEl._glassEndTimer = null;
    bottleEl._glassColorTimer = null;


    if (stage) {
      stage.classList.remove('is-changing', 'is-glass-cycle');
    }


    // Create new image

    const photo = new Image();

    photo.className = 'extrait-product-photo';

    photo.alt = `${item.name} perfume bottle`;

    photo.draggable = false;

    photo.decoding = 'async';

    photo.loading = 'eager';


    const primaryUrl = item.imageUrl || '';

    const fallbackUrl = item.imageFallback || '';

    let fallbackUsed = !primaryUrl;

    let revealed = false;


    // ======================================
    // SHOW PRODUCT
    // ======================================

    function revealProduct() {

      if (revealed) return;

      if (bottleEl.dataset.imageRequest !== requestId) {

        photo.remove();

        return;

      }

      revealed = true;

      bottleEl.classList.remove('photo-unavailable');


      // Remove previous bottle

      bottleEl
        .querySelectorAll('.extrait-product-photo')
        .forEach((oldPhoto) => {

          if (oldPhoto !== photo) {
            oldPhoto.remove();
          }

        });


      // New image starts visible in grayscale

      photo.classList.add('is-visible');


      // ====================================
      // ENIGMA HOVER TRANSITION
      // ====================================

      if (fromInteraction && stage) {

        // Restart one-shot glass animation

        stage.classList.remove('is-changing');

        void stage.offsetWidth;

        stage.classList.add('is-changing');


        // Reveal original bottle color

        bottleEl._glassColorTimer = window.setTimeout(() => {

          if (bottleEl.dataset.imageRequest !== requestId) return;

          if (photo.isConnected) {
            photo.classList.add('is-color');
          }

        }, 120);


        // Stop glass after one animation

        bottleEl._glassEndTimer = window.setTimeout(() => {

          if (bottleEl.dataset.imageRequest !== requestId) return;

          stage.classList.remove('is-changing');

        }, 850);

      } else {

        // Initial product: no glass animation

        photo.classList.add('is-color');

      }


      updateProductNumber();

    }


    // IMAGE LOADED

    photo.onload = revealProduct;


    // IMAGE FALLBACK

    photo.onerror = () => {

      if (bottleEl.dataset.imageRequest !== requestId) {

        photo.remove();

        return;

      }

      if (!fallbackUsed && fallbackUrl) {

        fallbackUsed = true;

        photo.src = fallbackUrl;

        return;

      }

      photo.remove();

      if (!bottleEl.querySelector('.extrait-product-photo.is-visible')) {

        bottleEl.classList.add('photo-unavailable');

      }

      updateProductNumber();

    };


    bottleEl.appendChild(photo);


    const imageUrl = primaryUrl || fallbackUrl;

    if (imageUrl) {

      photo.src = imageUrl;

      // Handle cached images

      if (photo.complete && photo.naturalWidth > 0) {
        revealProduct();
      }

    } else {

      photo.remove();

      bottleEl.classList.add('photo-unavailable');

      updateProductNumber();

    }

  } else {

    updateProductNumber();

  }


  // ========================================
  // PRODUCT CODE
  // ========================================

  const codeEl = document.getElementById('activeExtraitCode');

  if (codeEl) {
    codeEl.textContent = item.code;
  }


  // ========================================
  // PRODUCT PRICE
  // ========================================

  const priceEl = document.getElementById('activeExtraitPrice');

  if (priceEl) {
    priceEl.textContent = `€ ${Number(item.price).toFixed(2)}`;
  }


  // ========================================
  // PRODUCT NOTES
  // ========================================

  const notesEl = document.getElementById('activeExtraitNotes');

  if (notesEl) {
    notesEl.textContent =
      `${item.concentration} — ${item.notes}`;
  }

}


// ==========================================
// TOP EXTRAITS — PRODUCT PARALLAX
// ==========================================

function initExtraitPanelParallax() {

  const stage = document.getElementById('extraitVisualStage');

  const bottle = document.getElementById('activeExtraitBottle');

  if (!stage || !bottle) return;

  // Avoid attaching duplicate listeners
  if (stage.dataset.parallaxReady === 'true') return;

  stage.dataset.parallaxReady = 'true';


  // FOLLOW POINTER

  stage.addEventListener('pointermove', (event) => {

    if (event.pointerType === 'touch') return;

    const rect = stage.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const nx = ((event.clientX - rect.left) / rect.width) - 0.5;

    const ny = ((event.clientY - rect.top) / rect.height) - 0.5;

    // Very subtle movement to preserve product stability
    bottle.style.setProperty(
      '--product-parallax-x',
      `${(-nx * 14).toFixed(1)}px`
    );

    bottle.style.setProperty(
      '--product-parallax-y',
      `${(-ny * 10).toFixed(1)}px`
    );

  }, { passive: true });


  // RESET WHEN POINTER LEAVES PANEL

  stage.addEventListener('pointerleave', () => {

    bottle.style.setProperty('--product-parallax-x', '0px');

    bottle.style.setProperty('--product-parallax-y', '0px');

  });

}
// ==========================================
// PRODUCT STAGE — CART
// ==========================================

document.getElementById('extraitVisualStage')?.addEventListener('click', (event) => {

  // Abaikan klik pada tombol atau link di dalam panel.
  if (event.target.closest('button, a')) return;

  cartCount += 1;

  const cartCounter = document.getElementById('cartCount');

  if (cartCounter) {
    cartCounter.textContent = String(cartCount);
  }

  document.getElementById('cartTrigger')?.setAttribute(
    'aria-label',
    `Vault cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`
  );

});


// ==========================================
// TRENDING AUCTIONS
// ==========================================

function renderAuctions() {
  const grid = document.getElementById('auctionsGrid');

  if (!grid) return;

  grid.innerHTML = auctionsData
    .map(
      (lot) => `
      <article class="auction-cell" data-cursor="BID">

        <div class="auction-bottle-stage">
          <img
            class="auction-product-photo"
            src="${lot.imageUrl || lot.imageFallback || ''}"
            alt="${lot.name} perfume bottle"
            loading="lazy"
            decoding="async"
            onerror="if(this.dataset.fb)return;this.dataset.fb='1';this.src='${lot.imageFallback || PRODUCT_IMAGES['auc-01'] || ''}';"
          />
        </div>

        <div>
          <div class="auction-meta-top">

            <h3 class="auction-lot-name">${lot.name}</h3>

            <div class="auction-time-box">
              <span>Time left</span>
              <strong class="lot-countdown" data-ends="${lot.endsAt}">
                4 02 46 21
              </strong>
            </div>

          </div>

          <div class="auction-bid-line">
            Current bid:
            <strong>€ ${lot.currentBid.toFixed(2)}</strong>
          </div>

          <div class="auction-btn-pair">
            <button class="pill-action-btn details-btn" data-id="${lot.id}">
              SHOW DETAILS
            </button>

            <button class="pill-action-btn bid-btn" data-id="${lot.id}">
              BID NOW
            </button>
          </div>

        </div>

      </article>
    `
    )
    .join('');


  // HORIZONTAL WHEEL SCROLL

  grid.addEventListener(
    'wheel',
    (e) => {

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {

        const maxScroll = grid.scrollWidth - grid.clientWidth;

        if (
          (e.deltaY > 0 && grid.scrollLeft < maxScroll) ||
          (e.deltaY < 0 && grid.scrollLeft > 0)
        ) {
          e.preventDefault();
          grid.scrollLeft += e.deltaY;
        }

      }

    },
    { passive: false }
  );


  // DRAG TO SCROLL

  let isDown = false;

  let startX = 0;

  let scrollStart = 0;

  grid.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - grid.offsetLeft;
    scrollStart = grid.scrollLeft;
  });

  window.addEventListener('mouseup', () => {
    isDown = false;
  });

  grid.addEventListener('mousemove', (e) => {

    if (!isDown) return;

    e.preventDefault();

    const x = e.pageX - grid.offsetLeft;

    grid.scrollLeft = scrollStart - (x - startX) * 1.4;

  });


  // AUCTION BUTTONS

  grid.querySelectorAll('.details-btn').forEach((button) => {
    button.addEventListener('click', () => {
      openAuctionModal(button.dataset.id, false);
    });
  });

  grid.querySelectorAll('.bid-btn').forEach((button) => {
    button.addEventListener('click', () => {
      openAuctionModal(button.dataset.id, true);
    });
  });

}


// ==========================================
// AUCTION COUNTDOWN
// ==========================================

function startAuctionTimers() {

  setInterval(() => {

    const now = Date.now();

    document.querySelectorAll('.lot-countdown').forEach((el) => {

      const diff = Number(el.dataset.ends) - now;

      if (diff <= 0) {
        el.textContent = 'CLOSED';
        return;
      }

      const d = Math.floor(diff / 86400000);

      const h = String(
        Math.floor((diff / 3600000) % 24)
      ).padStart(2, '0');

      const m = String(
        Math.floor((diff / 60000) % 60)
      ).padStart(2, '0');

      const s = String(
        Math.floor((diff / 1000) % 60)
      ).padStart(2, '0');

      el.textContent = `${d} ${h} ${m} ${s}`;

    });

  }, 1000);

}


// ==========================================
// LATEST FROM REBORN
// ==========================================

function renderRebornStories(stories) {
  const list = document.getElementById('rebornStoriesList');

  if (!list) return;

  list.innerHTML = stories
    .map(
      (st, i) => `
      <div class="reborn-item-row ${i === 0 ? 'active' : ''}" data-idx="${i}">

        <span>${st.title}</span>

        <span>${st.author}</span>

        <span style="text-align:right;">${st.date}</span>

      </div>
    `
    )
    .join('');


  function showStory(i) {

    document.querySelectorAll('.reborn-item-row').forEach((row, idx) => {
      row.classList.toggle('active', idx === i);
    });

    const previewEl = document.getElementById('rebornPreviewArt');

    if (previewEl) {
      previewEl.innerHTML = renderRebornSceneSVG(i);
    }

  }


  showStory(0);

  list.querySelectorAll('.reborn-item-row').forEach((row) => {

    row.addEventListener('mouseenter', () => {
      showStory(Number(row.dataset.idx));
    });

    row.addEventListener('click', () => {
      showStory(Number(row.dataset.idx));
    });

  });

}


// ==========================================
// DECODER MODAL
// ==========================================

const decoderModal = document.getElementById('decoderModal');

document.querySelectorAll('.open-decoder').forEach((btn) => {

  btn.addEventListener('click', (e) => {

    e.preventDefault();

    decoderModal?.classList.remove('hidden');

  });

});

document.getElementById('closeDecoderBtn')?.addEventListener('click', () => {
  decoderModal?.classList.add('hidden');
});


document.getElementById('decoderForm')?.addEventListener('submit', async (e) => {

  e.preventDefault();

  const fd = new FormData(e.target);

  const res = await fetch('/api/decode-scent', {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({
      mood: fd.get('mood'),
      noteFamily: fd.get('noteFamily'),
      sillage: fd.get('sillage')
    })

  });

  const data = await res.json();

  const out = document.getElementById('decoderResult');

  if (out) {

    out.classList.remove('hidden');

    out.innerHTML = `
      <span class="mono-gold">
        CIPHER UNLOCKED: ${data.cipher}
      </span>

      <h3 style="font-family:var(--font-serif);font-size:1.6rem;margin:0.4rem 0;">
        ${data.perfume.name}
      </h3>

      <p style="font-size:0.86rem;color:var(--muted);margin-bottom:0.5rem;">
        ${data.message}
      </p>

      <span class="mono-gold">
        NOTES: ${data.perfume.notes}
      </span>
    `;

  }

});


// ==========================================
// AUCTION MODAL
// ==========================================

const auctionModal = document.getElementById('auctionModal');

function openAuctionModal(id, focusBid) {

  const lot = auctionsData.find((a) => a.id === id);

  if (!lot || !auctionModal) return;

  document.getElementById('bidLotId').value = lot.id;

  document.getElementById('auctionModalTag').textContent = lot.batch;

  document.getElementById('auctionModalTitle').textContent = lot.name;

  document.getElementById('auctionModalDesc').textContent =
    `Olfactory Notes: ${lot.notes}`;

  document.getElementById('auctionModalBidInfo').textContent =
    `CURRENT BID: € ${lot.currentBid.toFixed(2)} · MIN NEXT BID: € ${(lot.currentBid + lot.minIncrement).toFixed(2)}`;

  const inp = document.getElementById('bidInput');

  inp.min = lot.currentBid + lot.minIncrement;

  inp.value = lot.currentBid + lot.minIncrement;

  document.getElementById('bidError').textContent = '';

  auctionModal.classList.remove('hidden');

  if (focusBid) inp.focus();

}


document.getElementById('closeAuctionModalBtn')?.addEventListener('click', () => {
  auctionModal?.classList.add('hidden');
});


document.getElementById('bidForm')?.addEventListener('submit', async (e) => {

  e.preventDefault();

  const auctionId = document.getElementById('bidLotId').value;

  const amount = document.getElementById('bidInput').value;

  const res = await fetch('/api/bid', {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({
      auctionId,
      amount
    })

  });

  const data = await res.json();

  if (!res.ok) {

    document.getElementById('bidError').textContent = data.error;

    return;

  }

  auctionsData = auctionsData.map((a) => {
    return a.id === auctionId ? data.auction : a;
  });

  renderAuctions();

  auctionModal?.classList.add('hidden');

});


// ==========================================
// FIND IT FOR ME
// ==========================================

document.getElementById('huntForm')?.addEventListener('submit', async (e) => {

  e.preventDefault();

  const query = document.getElementById('huntInput').value;

  const res = await fetch('/api/hunt-scent', {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({ query })

  });

  const data = await res.json();

  document.getElementById('huntFeedback').textContent =
    `[${data.ticket}] ${data.message}`;

  e.target.reset();

});


// ==========================================
// GOLDEN CIRCLE FORM
// ==========================================

document.getElementById('ogForm')?.addEventListener('submit', (e) => {

  e.preventDefault();

  document.getElementById('ogFeedback').textContent =
    'WELCOME TO THE GOLDEN INNER CIRCLE. YOU ARE LISTED.';

  e.target.reset();

});


// ==========================================
// FIND IT — SEQUENTIAL TYPEWRITER
// ==========================================

const huntInput = document.getElementById('huntInput');

if (huntInput) {

  const typingTexts = [
    'Vintage Guerlain',
    'Discontinued Oud',
    'Target €...'
  ];

  let textIndex = 0;

  let charIndex = 0;

  let deleting = false;

  let typingTimer;


  function typePlaceholder() {

    if (huntInput.value) return;

    const currentText = typingTexts[textIndex];

    huntInput.placeholder = currentText.slice(0, charIndex);

    if (!deleting) {

      if (charIndex < currentText.length) {

        charIndex++;

        typingTimer = setTimeout(typePlaceholder, 75);

      } else {

        deleting = true;

        typingTimer = setTimeout(typePlaceholder, 1300);

      }

    } else {

      if (charIndex > 0) {

        charIndex--;

        typingTimer = setTimeout(typePlaceholder, 35);

      } else {

        deleting = false;

        textIndex = (textIndex + 1) % typingTexts.length;

        typingTimer = setTimeout(typePlaceholder, 350);

      }

    }

  }


  huntInput.addEventListener('input', () => {

    clearTimeout(typingTimer);

    if (!huntInput.value) {

      charIndex = 0;

      deleting = false;

      typePlaceholder();

    }

  });

  typePlaceholder();

}


// ==========================================
// START APPLICATION
// ==========================================


initApp();