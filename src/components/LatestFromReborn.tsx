import { useRef, useState } from 'react';
import { ExtraitBottleArtwork } from './ExtraitBottleArtwork';
import { REBORN_STORIES, type RebornStory } from '../utils/auctionsAndReborn';
import { getNextExtraitIndex, type ExtraitItem } from '../utils/topExtraits';

function storyToBottle(story: RebornStory): ExtraitItem {
  return {
    id: story.id,
    roman: '',
    num: '',
    code: `ARCHIVE // ${story.label}`,
    name: story.title,
    concentration: story.author,
    notes: story.caption,
    price: 0,
    shape: story.shape,
    accentColor: story.accentColor,
    liquidTopColor: story.liquidTopColor,
    liquidBottomColor: story.liquidBottomColor,
    capColor: story.capColor,
  };
}

export function LatestFromReborn() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openStory, setOpenStory] = useState<RebornStory | null>(null);
  const swipeRef = useRef({ active: false, moved: false, startX: 0, startY: 0 });

  const activeStory = REBORN_STORIES[activeIndex] ?? REBORN_STORIES[0];

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (window.innerWidth > 1023) return;
    swipeRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const swipe = swipeRef.current;
    if (!swipe.active || swipe.moved) return;

    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    if (Math.abs(dy) > Math.abs(dx)) {
      swipe.active = false;
      return;
    }
    if (Math.abs(dx) < 36) return;

    swipe.moved = true;
    const nextIdx = getNextExtraitIndex(
      activeIndex,
      dx < 0 ? 'next' : 'prev',
      REBORN_STORIES.length
    );
    setActiveIndex(nextIdx);
  };

  const handlePointerUp = () => {
    swipeRef.current.active = false;
  };

  return (
    <section id="reborn" className="lreborn-section" data-testid="latest-reborn-section">
      <div className="lreborn__decor" aria-hidden="true">
        <div className="lreborn__compass" />
      </div>

      <header className="lreborn__header-group">
        <span className="lreborn__eyebrow">CODEX // OLFACTORY ARCHIVE</span>
        <h2 className="lreborn__title">
          <span className="extrait-title-default">LATEST FROM REBORN</span>
          <span className="extrait-title-brush" aria-hidden="true">
            LATEST FROM REBORN
          </span>
        </h2>
      </header>

      <div className="lreborn__body">
        <ul className="lreborn__list">
          {REBORN_STORIES.map((story, idx) => {
            const isActive = idx === activeIndex;
            const indexLabel = String(idx + 1).padStart(2, '0');

            return (
              <li key={story.id}>
                <button
                  type="button"
                  className={`lreborn__row ${isActive ? 'is-active' : ''}`}
                  data-story-idx={idx}
                  aria-pressed={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => {
                    setActiveIndex(idx);
                    setOpenStory(story);
                  }}
                >
                  <span className="lreborn__row-num">{indexLabel}</span>
                  <span className="lreborn__row-title">{story.title}</span>
                  <span className="lreborn__row-meta">{story.author}</span>
                  <span className="lreborn__row-date">{story.date}</span>
                  <span className="lreborn__row-arrow" aria-hidden="true">
                    ↗
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <figure
          className="lreborn__figure"
          data-testid="reborn-preview-figure"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={() => setOpenStory(activeStory)}
        >
          <div className="lreborn__plate-frame" aria-hidden="true">
            <span className="plate-reticle plate-reticle--tl" />
            <span className="plate-reticle plate-reticle--tr" />
            <span className="plate-reticle plate-reticle--bl" />
            <span className="plate-reticle plate-reticle--br" />
          </div>

          <div key={activeStory.id} className="lreborn__plate-stage">
            {activeStory.imageUrl ? (
              <img
                className="lreborn__img"
                src={activeStory.imageUrl}
                alt={activeStory.title}
                draggable={false}
              />
            ) : (
              <div
                className="lreborn__diorama"
                style={{ background: activeStory.backdropGradient }}
              >
                <div className="lreborn__diorama-desk" aria-hidden="true" />
                <div className="lreborn__diorama-bottle">
                  <ExtraitBottleArtwork item={storyToBottle(activeStory)} />
                </div>
                <div className="lreborn__diorama-caption">
                  <span>{activeStory.date}</span>
                  <strong>{activeStory.title}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="lreborn__plate-footer">
            <span>
              PLATE {String(activeIndex + 1).padStart(2, '0')} // {activeStory.date}
            </span>
            <span>OPEN DOSSIER ↗</span>
          </div>

          <button
            type="button"
            className="home-swipe home-swipe--prev"
            aria-label="Previous story"
            disabled={activeIndex <= 0}
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(getNextExtraitIndex(activeIndex, 'prev', REBORN_STORIES.length));
            }}
          />
          <button
            type="button"
            className="home-swipe home-swipe--next"
            aria-label="Next story"
            disabled={activeIndex >= REBORN_STORIES.length - 1}
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(getNextExtraitIndex(activeIndex, 'next', REBORN_STORIES.length));
            }}
          />
        </figure>
      </div>

      {openStory && (
        <div
          className="enigma-modal"
          role="dialog"
          aria-modal="true"
          aria-label={openStory.title}
        >
          <div className="modal-backdrop" onClick={() => setOpenStory(null)} />
          <div className="modal-card small">
            <span className="modal-corner modal-corner--tl" aria-hidden="true" />
            <span className="modal-corner modal-corner--tr" aria-hidden="true" />
            <span className="modal-corner modal-corner--bl" aria-hidden="true" />
            <span className="modal-corner modal-corner--br" aria-hidden="true" />

            <div className="modal-header modal-stagger-1">
              <span className="mono-gold">REBORN ARCHIVE // {openStory.date}</span>
              <button
                type="button"
                className="close-x"
                aria-label="Close story modal"
                onClick={() => setOpenStory(null)}
              >
                ✕
              </button>
            </div>
            <h3 className="modal-serif-title modal-stagger-2">{openStory.title}</h3>
            <p className="mono-gold modal-stagger-2" style={{ marginBottom: '0.9rem' }}>
              {openStory.author}
            </p>
            <p className="modal-desc modal-stagger-3" style={{ marginBottom: '0.85rem' }}>
              {openStory.caption}
            </p>
            <p className="modal-desc modal-stagger-3">{openStory.excerpt}</p>
          </div>
        </div>
      )}
    </section>
  );
}