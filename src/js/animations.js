import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createFluid } from '@elementalfx/fluid';

gsap.registerPlugin(ScrollTrigger);

// Cegah lonjakan tinggi viewport saat address bar mobile muncul/hilang
ScrollTrigger.config({
  ignoreMobileResize: true
});

function scrambleHeroWord(el) {
  const finalStr = el.dataset.text || el.textContent;
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let frame = 0;

  const timer = setInterval(() => {
    el.textContent = finalStr
      .split('')
      .map((ch, idx) => {
        if (ch === ' ') return ' ';
        if (idx < frame) return finalStr[idx];

        return glyphs[Math.floor(Math.random() * glyphs.length)];
      })
      .join('');

    if (frame >= finalStr.length) clearInterval(timer);

    frame += 0.45;
  }, 32);
}

export function initEnigmaMotion() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth <= 768 ||
    'ontouchstart' in window;

  // 1. Lenis hanya untuk desktop non-touch agar mobile mulus & diam saat berhenti scroll
  let lenis = null;

  if (!isTouchDevice) {
    lenis = new Lenis({
      duration: prefersReducedMotion ? 0.75 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReducedMotion
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const pauseScroll = () => lenis?.stop();
  const resumeScroll = () => lenis?.start();

  // 2. Continuous 3D Logo Rotation
  const navLogo = document.getElementById('brandFlipLogo');

  if (navLogo) {
    gsap.killTweensOf(navLogo);

    gsap.set(navLogo, {
      rotateY: 0,
      transformPerspective: 900,
      transformOrigin: '50% 50%'
    });

    gsap.to(navLogo, {
      rotateY: 360,
      duration: 7,
      ease: 'none',
      repeat: -1
    });
  }

  // 3. NOCTIS CUSTOM CURSOR — INSTANT FOLLOW
  const cursor = document.getElementById('customCursor');
  const cursorLabel = document.getElementById('cursorLabel');

  if (cursor && !isTouchDevice) {
    const setX = gsap.quickSetter(cursor, 'x', 'px');
    const setY = gsap.quickSetter(cursor, 'y', 'px');

    gsap.set(cursor, {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      force3D: true
    });

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;

      setX(event.clientX);
      setY(event.clientY);
    }, { passive: true });

    const interactiveSelector = [
      'a[href]',
      'button:not(:disabled)',
      '[role="button"]',
      'input:not(:disabled)',
      'select:not(:disabled)',
      'summary',
      '[onclick]',
      '[data-cursor]'
    ].join(',');

    document.addEventListener('mouseover', (event) => {
      if (!(event.target instanceof Element)) return;

      const target = event.target.closest(interactiveSelector);

      if (target) {
        cursor.classList.add('expanded');
        if (cursorLabel) {
          cursorLabel.textContent = target.getAttribute('data-cursor') || '';
        }
      } else {
        cursor.classList.remove('expanded');
        if (cursorLabel) {
          cursorLabel.textContent = '';
        }
      }
    });
  }

  // 4. FULLSCREEN MENU
  const menuBtn = document.getElementById('menuToggleBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const menuOverlay = document.getElementById('fullMenuOverlay');

  const menuLinks = menuOverlay
    ? Array.from(menuOverlay.querySelectorAll('.menu-big-link'))
    : [];

  const menuSocials = menuOverlay
    ? Array.from(menuOverlay.querySelectorAll('.full-menu-socials a'))
    : [];

  // 4A. WEBGL LIQUID SMOKE
  let menuOpen = false;
  let menuSmokeFluid = null;
  let menuSmokeReady = false;

  if (menuOverlay) {
    try {
      menuSmokeFluid = createFluid(menuOverlay, {
        preset: 'smoke',
        mode: 'background',
        interactive: true,
        ambient: 0,
        brightness: 0.18,
        dyeDissipation: 0.94,
        velocityDissipation: 0.22,
        curl: 24,
        splatRadius: 0.08,
        splatForce: 2400,
        shading: 1,
        opacity: 0.55,
        quality: 'auto',
        maxPixelRatio: 1.5,
        respectReducedMotion: true,
        pauseOffscreen: true,
        zIndex: 4
      });
    } catch (error) {
      console.error('NOCTIS could not create the WebGL smoke effect:', error);
    }

    if (menuSmokeFluid) {
      const markMenuSmokeCanvas = () => {
        menuOverlay.querySelectorAll('canvas').forEach((canvas) => {
          canvas.classList.add('menu-liquid-smoke');
        });
      };

      markMenuSmokeCanvas();

      const menuSmokeCanvasObserver = new MutationObserver(() => {
        markMenuSmokeCanvas();
      });

      menuSmokeCanvasObserver.observe(menuOverlay, {
        childList: true,
        subtree: true
      });

      Promise.resolve(menuSmokeFluid.ready)
        .then((available) => {
          markMenuSmokeCanvas();

          if (available === false) {
            console.warn('NOCTIS: WebGL fluid smoke is not supported on this device.');
            return;
          }

          menuSmokeReady = true;

          if (menuOpen) {
            menuSmokeFluid.play();
          } else {
            menuSmokeFluid.pause();
          }
        })
        .catch((error) => {
          console.error('NOCTIS liquid smoke initialization failed:', error);
        });

      menuOverlay.addEventListener(
        'pointerdown',
        (event) => {
          if (!menuOpen || !menuSmokeReady || !event.isPrimary) return;

          const rect = menuOverlay.getBoundingClientRect();

          menuSmokeFluid.burst(8, {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
          });
        },
        { passive: true }
      );

      window.addEventListener('pagehide', (event) => {
        if (!event.persisted) {
          menuSmokeCanvasObserver.disconnect();
          menuSmokeFluid.destroy();
        }
      });
    }
  }

  // 4B. MENU OPEN / CLOSE
  function setMenuOpen(open) {
    if (!menuBtn || !menuOverlay || menuOpen === open) return;

    menuOpen = open;

    if (open) {
      pauseScroll();
      document.documentElement.classList.add('menu-open');

      if (menuSmokeFluid && menuSmokeReady) {
        menuSmokeFluid.clear();
        menuSmokeFluid.play();
      }

      menuOverlay.classList.add('open');
      menuBtn.classList.add('active');

      menuBtn.setAttribute('aria-expanded', 'true');
      menuOverlay.setAttribute('aria-hidden', 'false');

      gsap.killTweensOf([...menuLinks, ...menuSocials]);

      gsap.fromTo(
        menuLinks,
        {
          y: 26,
          opacity: 0,
          filter: 'blur(7px)'
        },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.085,
          delay: 0.12
        }
      );

      gsap.fromTo(
        menuSocials,
        {
          y: 12,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power2.out',
          stagger: 0.045,
          delay: 0.48
        }
      );
    } else {
      gsap.killTweensOf([...menuLinks, ...menuSocials]);

      gsap.to([...menuLinks, ...menuSocials], {
        y: -10,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        stagger: 0.018
      });

      menuOverlay.classList.remove('open');
      menuBtn.classList.remove('active');

      menuBtn.setAttribute('aria-expanded', 'false');
      menuOverlay.setAttribute('aria-hidden', 'true');

      if (menuSmokeFluid && menuSmokeReady) {
        menuSmokeFluid.pause();
        menuSmokeFluid.clear();
      }

      document.documentElement.classList.remove('menu-open');
      resumeScroll();
    }
  }

  // MENU EVENTS
  if (menuBtn && menuOverlay) {
    menuBtn.addEventListener('click', () => {
      setMenuOpen(!menuOpen);
    });

    if (menuCloseBtn) {
      menuCloseBtn.addEventListener('click', () => {
        setMenuOpen(false);
        menuBtn.focus();
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    menuLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();

        const target = document.querySelector(link.getAttribute('href'));

        setMenuOpen(false);

        if (target) {
          gsap.delayedCall(0.26, () => {
            if (lenis) {
              lenis.scrollTo(target, {
                duration: 1.0,
                lock: false
              });
            } else {
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }
      });
    });
  }

  // 5. PRELOADER
  const preloaderEl = document.getElementById('preloader');
  const pctEl = document.getElementById('preloaderPercent');

  const prog = { v: 0 };

  const dismissPreloader = () => {
    if (!preloaderEl || preloaderEl.style.display === 'none') return;

    const tl = gsap.timeline({
      onComplete: () => {
        preloaderEl.style.display = 'none';
        ScrollTrigger.refresh();
      }
    });

    tl.to('#preloaderTextLayer', {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.out'
    })
      .add(() => {
        document.querySelectorAll('.scramble-hero').forEach(scrambleHeroWord);
      }, '-=0.1')
      .to(
        '#preloaderBlurLayer',
        {
          opacity: 0,
          duration: 0.85,
          ease: 'power2.inOut'
        },
        '-=0.1'
      );
  };

  if (preloaderEl) {
    gsap.to(prog, {
      v: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (pctEl) pctEl.textContent = `${Math.floor(prog.v)}%`;
      },
      onComplete: dismissPreloader
    });

    setTimeout(dismissPreloader, 3200);
  }

  // 6. HORIZONTAL SCROLL MANIFESTO GALLERY (JEDA 1 DETIK DI AWAL & AKHIR, SCRUB LANGSUNG)
  const manifestoSection = document.getElementById('manifesto-horizontal');
  const track = document.getElementById('horizontalTrack');

  if (manifestoSection && track) {
    const getHorizontalTravel = () =>
      Math.max(1, track.scrollWidth - window.innerWidth);

    // Durasi 1 detik jeda di awal & 1 detik jeda di akhir saat scroll
    const manifestoTl = gsap.timeline({
      scrollTrigger: {
        trigger: manifestoSection,
        start: 'top top',
        end: () => `+=${Math.round(getHorizontalTravel() + window.innerHeight * 0.6)}`,
        pin: true,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    manifestoTl
      .to({}, { duration: 1, ease: 'none' }) // Jeda ~1s saat masuk dari Hero ke Mini Manifesto
      .to(track, {
        x: () => -getHorizontalTravel(),
        duration: 4,
        ease: 'none'
      })
      .to({}, { duration: 1, ease: 'none' }); // Jeda ~1s di akhir Mini Manifesto sebelum ke Mystery Box

    gsap.utils.toArray('.manifesto-collage .art-frame').forEach((frame, i) => {
      const shift = i % 2 === 0 ? -18 : 18;

      gsap.fromTo(
        frame,
        { x: -shift },
        {
          x: shift,
          ease: 'none',
          scrollTrigger: {
            trigger: manifestoSection,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  // 7. MYSTERY BOX — JEDA 1 DETIK LALU TERBUKA PENUH TANPA SMOOTHING BERLEBIH
  const mysterySection = document.getElementById('mystery-box');
  const mysteryFresco = document.getElementById('mysteryFrescoInner');
  const mysteryZipLayer = document.getElementById('mysteryZipLayer');
  const mysteryCover = document.getElementById('mysteryHorizontalCover');
  const mysteryPull = document.getElementById('mysteryZipperPull');
  const mysteryCurtainTop = document.getElementById('mysteryCurtainTop');
  const mysteryCurtainBottom = document.getElementById('mysteryCurtainBottom');
  const mysteryInnerBtn = document.getElementById('mysteryInnerBtn');
  const pointingHand = document.getElementById('pointingHandAsset');

  if (
    mysterySection &&
    mysteryFresco &&
    mysteryCover &&
    mysteryPull &&
    mysteryCurtainTop &&
    mysteryCurtainBottom
  ) {
    gsap.set(mysteryCover, {
      clipPath: 'inset(0% 0% 0% 0%)',
      autoAlpha: 1
    });

    gsap.set(mysteryPull, {
      xPercent: 0,
      autoAlpha: 1
    });

    if (mysteryZipLayer) {
      gsap.set(mysteryZipLayer, { autoAlpha: 1 });
    }

    gsap.set(mysteryFresco, {
      scale: 1.04,
      transformOrigin: 'center center'
    });

    gsap.set([mysteryCurtainTop, mysteryCurtainBottom], {
      y: 0,
      autoAlpha: 1
    });

    if (mysteryInnerBtn) {
      gsap.set(mysteryInnerBtn, {
        scale: 0.92,
        autoAlpha: 0
      });
    }

    if (pointingHand) {
      gsap.fromTo(
        pointingHand,
        {
          x: 34,
          y: -12,
          opacity: 0
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: mysterySection,
            start: 'top 75%',
            once: true
          }
        }
      );
    }

    const mysteryTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: mysterySection,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 2.1)}`,
        pin: mysterySection,
        pinSpacing: true,
        scrub: true,
        invalidateOnRefresh: true
      }
    });

    // Jeda ~1s di awal Mystery Box sebelum animasi terbuka dimulai
    mysteryTimeline.to({}, { duration: 1, ease: 'none' }, 0);

    // STAGE 1 — ZIPPER OPENS FROM RIGHT TO LEFT
    mysteryTimeline.to(
      mysteryCover,
      {
        clipPath: 'inset(0% 101% 0% 0%)',
        duration: 1.1,
        ease: 'none'
      },
      1.0
    );

    mysteryTimeline.to(
      mysteryPull,
      {
        xPercent: -101,
        duration: 1.1,
        ease: 'none'
      },
      1.0
    );

    mysteryTimeline.to(
      mysteryZipLayer || [mysteryCover, mysteryPull],
      {
        autoAlpha: 0,
        duration: 0.08
      },
      2.1
    );

    // STAGE 2 — TOP & BOTTOM CURTAINS OPEN FULL
    mysteryTimeline.to(
      mysteryCurtainTop,
      {
        y: () => -(mysteryCurtainTop.offsetHeight - (window.innerWidth <= 768 ? 0 : 18)),
        duration: 1.7,
        ease: 'none'
      },
      2.1
    );

    mysteryTimeline.to(
      mysteryCurtainBottom,
      {
        y: () => (mysteryCurtainBottom.offsetHeight - (window.innerWidth <= 768 ? 0 : 20)),
        duration: 1.7,
        ease: 'none'
      },
      2.1
    );

    mysteryTimeline.to(
      mysteryFresco,
      {
        scale: 1,
        duration: 1.7,
        ease: 'none'
      },
      2.1
    );

    // STAGE 3 — CTA APPEARS
    if (mysteryInnerBtn) {
      mysteryTimeline.to(
        mysteryInnerBtn,
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.5,
          ease: 'none'
        },
        3.3
      );
    }

    // STAGE 4 — HOLD OPEN ARTWORK
    mysteryTimeline.to(
      {},
      {
        duration: 0.9,
        ease: 'none'
      },
      3.8
    );
  }

  // 8. SECTION HEADING SCROLL REVEALS (TANPA SCRUB SMOOTHING ANEH)
  gsap.utils.toArray('.mega-serif-heading').forEach((heading) => {
    gsap.from(heading, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: heading,
        start: 'top 88%',
        once: true
      }
    });
  });

  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

// TOP EXTRAITS — SCROLL SEQUENCE
export function bindTopExtraitsScroll(totalCount, onSelectIdx) {
  if (!totalCount || typeof onSelectIdx !== 'function') return;

  const section = document.getElementById('top-extraits');

  if (!section) return;

  const media = gsap.matchMedia();

  media.add('(min-width: 961px)', () => {
    let activeIndex = -1;

    function updateProduct(self) {
      const progress = gsap.utils.clamp(
        0,
        0.999999,
        self.progress
      );

      const nextIndex = Math.min(
        totalCount - 1,
        Math.floor(progress * totalCount)
      );

      if (nextIndex === activeIndex) return;

      activeIndex = nextIndex;
      onSelectIdx(nextIndex);
    }

    const trigger = ScrollTrigger.create({
      id: 'top-extraits-sequence',
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * totalCount)}`,
      pin: true,
      pinSpacing: true,
      scrub: true,
      invalidateOnRefresh: true,
      onEnter: updateProduct,
      onEnterBack: updateProduct,
      onUpdate: updateProduct,
      onLeaveBack: () => {
        activeIndex = 0;
        onSelectIdx(0);
      }
    });

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => trigger.kill();
  });

  return () => media.revert();
}