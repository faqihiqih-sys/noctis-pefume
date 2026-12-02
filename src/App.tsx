import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExtraitBottleArtwork } from './components/ExtraitBottleArtwork';
import { LatestFromReborn } from './components/LatestFromReborn';
import { ShelfOverlaySvg } from './components/ShelfOverlaySvg';
import { TrendingAuctions } from './components/TrendingAuctions';
import {
  TOP_EXTRAITS,
  computeParallaxOffset,
  decodeScentFormula,
  getNextExtraitIndex,
} from './utils/topExtraits';

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealSeq, setRevealSeq] = useState(0);
  const [isDecoderOpen, setIsDecoderOpen] = useState(false);
  const [mood, setMood] = useState('sovereign');
  const [noteFamily, setNoteFamily] = useState('oud');
  const [sillage, setSillage] = useState('velvet');
  const [decodedResult, setDecodedResult] = useState<ReturnType<typeof decodeScentFormula> | null>(
    null
  );

  const sectionRef = useRef<HTMLElement>(null);
  const bottleWrapRef = useRef<HTMLDivElement>(null);
  const swipeStateRef = useRef({ active: false, moved: false, startX: 0, startY: 0 });

  const activeExtrait = TOP_EXTRAITS[activeIndex] ?? TOP_EXTRAITS[0];

  // Kunci scroll halaman di tempat & tutup modal via tombol Escape saat modal terbuka
  useEffect(() => {
    if (!isDecoderOpen) return;

    document.documentElement.classList.add('noctis-modal-open');
    document.body.classList.add('noctis-modal-open');

    const lenis = (
      window as unknown as { lenis?: { stop?: () => void; start?: () => void } }
    ).lenis;
    lenis?.stop?.();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDecoderOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.classList.remove('noctis-modal-open');
      document.body.classList.remove('noctis-modal-open');
      lenis?.start?.();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDecoderOpen]);

  const triggerReveal = useCallback((idx: number) => {
    const section = sectionRef.current;
    if (section) {
      section.classList.add('is-instant');
      section.classList.remove('is-revealed');
    }
    setActiveIndex(idx);
    setRevealSeq((prev) => prev + 1);
  }, []);

  const hideReveal = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    section.classList.remove('is-instant');
    section.classList.remove('is-revealed');
  }, []);

  useLayoutEffect(() => {
    if (revealSeq === 0) return;
    const section = sectionRef.current;
    if (!section) return;

    section.classList.add('is-instant');
    section.classList.remove('is-revealed');
    void section.offsetWidth;
    section.classList.remove('is-instant');
    section.classList.add('is-revealed');
  }, [revealSeq]);

  const handleStagePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return;
    const bottleEl = bottleWrapRef.current;
    if (!bottleEl) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const { x, y } = computeParallaxOffset(event.clientX, event.clientY, rect);
    bottleEl.style.setProperty('--product-parallax-x', `${x}px`);
    bottleEl.style.setProperty('--product-parallax-y', `${y}px`);
  };

  const handleStagePointerLeave = () => {
    const bottleEl = bottleWrapRef.current;
    if (!bottleEl) return;
    bottleEl.style.setProperty('--product-parallax-x', '0px');
    bottleEl.style.setProperty('--product-parallax-y', '0px');
  };

  const handleFigurePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (window.innerWidth > 1023) return;
    swipeStateRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
    };
  };

  const handleFigurePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    handleStagePointerMove(event);
    const swipe = swipeStateRef.current;
    if (!swipe.active || swipe.moved) return;

    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    if (Math.abs(dy) > Math.abs(dx)) {
      swipe.active = false;
      return;
    }
    if (Math.abs(dx) < 36) return;

    swipe.moved = true;
    const nextIdx = getNextExtraitIndex(activeIndex, dx < 0 ? 'next' : 'prev');
    if (nextIdx !== activeIndex) {
      triggerReveal(nextIdx);
    }
  };

  const handleFigurePointerUp = () => {
    swipeStateRef.current.active = false;
  };

  const handleDecodeSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setDecodedResult(decodeScentFormula(mood, noteFamily, sillage));
  };

  const decoderPortal =
    isDecoderOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="enigma-modal noctis-unified-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Decode Your Scent"
            data-lenis-prevent
          >
            <div className="modal-backdrop" onClick={() => setIsDecoderOpen(false)} />
            <div className="modal-card" data-lenis-prevent>
              <span className="modal-corner modal-corner--tl" aria-hidden="true" />
              <span className="modal-corner modal-corner--tr" aria-hidden="true" />
              <span className="modal-corner modal-corner--bl" aria-hidden="true" />
              <span className="modal-corner modal-corner--br" aria-hidden="true" />

              <div className="modal-header modal-stagger-1">
                <span className="mono-gold">INITIATION // DECODE YOUR SCENT</span>
                <button
                  type="button"
                  className="close-x"
                  aria-label="Close modal"
                  data-cursor="CLOSE"
                  onClick={() => setIsDecoderOpen(false)}
                >
                  ✕
                </button>
              </div>

              <form className="decoder-form modal-stagger-2" onSubmit={handleDecodeSubmit}>
                <div className="form-group">
                  <span className="mono-gold">01. SELECT YOUR AURA</span>
                  <div className="pill-options">
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="mood"
                        value="sovereign"
                        checked={mood === 'sovereign'}
                        onChange={(e) => setMood(e.target.value)}
                      />
                      <span>Royal Smoke &amp; Oud</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="mood"
                        value="opulent"
                        checked={mood === 'opulent'}
                        onChange={(e) => setMood(e.target.value)}
                      />
                      <span>24K Amber &amp; Vanilla</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="mood"
                        value="shadow"
                        checked={mood === 'shadow'}
                        onChange={(e) => setMood(e.target.value)}
                      />
                      <span>Midnight Leather &amp; Ash</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <span className="mono-gold">02. CORE RAW EXTRACTION</span>
                  <div className="pill-options">
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="noteFamily"
                        value="oud"
                        checked={noteFamily === 'oud'}
                        onChange={(e) => setNoteFamily(e.target.value)}
                      />
                      <span>Cambodian Oud</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="noteFamily"
                        value="amber"
                        checked={noteFamily === 'amber'}
                        onChange={(e) => setNoteFamily(e.target.value)}
                      />
                      <span>White Ambergris</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="noteFamily"
                        value="leather"
                        checked={noteFamily === 'leather'}
                        onChange={(e) => setNoteFamily(e.target.value)}
                      />
                      <span>Tuscan Leather</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="noteFamily"
                        value="iris"
                        checked={noteFamily === 'iris'}
                        onChange={(e) => setNoteFamily(e.target.value)}
                      />
                      <span>Florentine Orris</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="noteFamily"
                        value="honey"
                        checked={noteFamily === 'honey'}
                        onChange={(e) => setNoteFamily(e.target.value)}
                      />
                      <span>Black Honey &amp; Cacao</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <span className="mono-gold">03. SILLAGE INTENSITY</span>
                  <div className="pill-options">
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="sillage"
                        value="velvet"
                        checked={sillage === 'velvet'}
                        onChange={(e) => setSillage(e.target.value)}
                      />
                      <span>Intimate Velvet</span>
                    </label>
                    <label className="pill-radio" data-cursor="SELECT">
                      <input
                        type="radio"
                        name="sillage"
                        value="nuclear"
                        checked={sillage === 'nuclear'}
                        onChange={(e) => setSillage(e.target.value)}
                      />
                      <span>Sovereign Projection</span>
                    </label>
                  </div>
                </div>

                <button type="submit" className="oval-btn full" data-cursor="DECODE">
                  <span>DECODE FORMULA</span>
                </button>
              </form>

              {decodedResult && (
                <div className="decoder-result modal-stagger-3">
                  <span className="mono-gold">CIPHER UNLOCKED: {decodedResult.cipher}</span>
                  <h3 className="modal-serif-title">{decodedResult.perfume.name}</h3>
                  <p className="modal-desc" style={{ marginBottom: '0.65rem' }}>
                    {decodedResult.message}
                  </p>
                  <span className="mono-gold">NOTES: {decodedResult.perfume.notes}</span>
                </div>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="react-sections-root">
      <section
        id="top-extraits"
        ref={sectionRef}
        className="top-extraits-section"
        data-testid="top-extraits-section"
      >
        <h2 className="extrait-title">
          <span className="extrait-title-default">TOP EXTRAITS</span>
          <span className="extrait-title-brush" aria-hidden="true">
            TOP EXTRAITS
          </span>
        </h2>

        <div className="extraits-frame-grid">
          <div className="extraits-left-col">
            <ol
              id="react-extraitsRomanList"
              className="extraits-roman-col"
              onMouseLeave={hideReveal}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  hideReveal();
                }
              }}
            >
              {TOP_EXTRAITS.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`extrait-row-item ${isActive ? 'is-active' : ''}`}
                      data-idx={idx}
                      aria-pressed={isActive}
                      onMouseEnter={() => triggerReveal(idx)}
                      onFocus={() => triggerReveal(idx)}
                      onClick={() => triggerReveal(idx)}
                    >
                      <span className="extrait-row-name">{item.name}</span>
                      <span className="extrait-roman-tag">{item.roman}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <figure
            className="extraits-center-col"
            id="react-extraitVisualStage"
            data-testid="extrait-visual-stage"
            onPointerDown={handleFigurePointerDown}
            onPointerMove={handleFigurePointerMove}
            onPointerUp={handleFigurePointerUp}
            onPointerCancel={handleFigurePointerUp}
            onPointerLeave={handleStagePointerLeave}
          >
            <span className="ruler-ticks-left" aria-hidden="true" />
            <span className="ruler-ticks-right" aria-hidden="true" />

            <ShelfOverlaySvg />

            <div className="active-bottle-render">
              <div
                ref={bottleWrapRef}
                className="extrait-product-stage"
                data-testid="extrait-product-stage"
              >
                <ExtraitBottleArtwork item={activeExtrait} />
              </div>
            </div>

            <span className="giant-outline-num" id="giantOutlineNum" aria-hidden="true">
              {activeExtrait.num}
            </span>

            <button
              type="button"
              className="home-swipe home-swipe--prev"
              aria-label="Previous extrait"
              disabled={activeIndex <= 0}
              onClick={() => triggerReveal(getNextExtraitIndex(activeIndex, 'prev'))}
            />
            <button
              type="button"
              className="home-swipe home-swipe--next"
              aria-label="Next extrait"
              disabled={activeIndex >= TOP_EXTRAITS.length - 1}
              onClick={() => triggerReveal(getNextExtraitIndex(activeIndex, 'next'))}
            />
          </figure>
        </div>

        <div className="extrait-cta-wrap">
          <button
            type="button"
            className="oval-btn"
            data-cursor="FORGE"
            onClick={() => setIsDecoderOpen(true)}
          >
            <span>FORGE YOURS</span>
          </button>
        </div>
      </section>

      <TrendingAuctions onOpenDecoder={() => setIsDecoderOpen(true)} />

      <LatestFromReborn />

      {decoderPortal}
    </div>
  );
}