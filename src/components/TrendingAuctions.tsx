import { useCallback, useEffect, useRef, useState } from 'react';
import { ExtraitBottleArtwork } from './ExtraitBottleArtwork';
import type { ExtraitItem } from '../utils/topExtraits';
import {
  type AuctionLot,
  createInitialAuctions,
  formatAuctionCountdown,
  getNextSlideOffset,
  validateBidAmount,
} from '../utils/auctionsAndReborn';

interface TrendingAuctionsProps {
  onOpenDecoder: () => void;
}

const ROMAN_LOTS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

function toBottleItem(lot: AuctionLot): ExtraitItem {
  return {
    id: lot.id,
    roman: '',
    num: '',
    code: lot.batch,
    name: lot.name,
    concentration: lot.subtitle,
    notes: lot.notes,
    price: lot.currentBid,
    shape: lot.shape,
    accentColor: lot.accentColor,
    liquidTopColor: lot.liquidTopColor,
    liquidBottomColor: lot.liquidBottomColor,
    capColor: lot.capColor,
  };
}

export function TrendingAuctions({ onOpenDecoder }: TrendingAuctionsProps) {
  const [auctions, setAuctions] = useState<AuctionLot[]>(() => createInitialAuctions());
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeSlide, setActiveSlide] = useState(0);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1200px)').matches
  );
  const [desktopSlotIds, setDesktopSlotIds] = useState<string[]>(() =>
    auctions.slice(0, 3).map((lot) => lot.id)
  );
  const [animatingSlots, setAnimatingSlots] = useState<number[]>([]);
  const [isDesktopAnimating, setIsDesktopAnimating] = useState(false);
  const [mobileAnimating, setMobileAnimating] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<'next' | 'prev'>('next');
  const desktopStartIndexRef = useRef(0);
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidError, setBidError] = useState<string | null>(null);
  const [bidSuccess, setBidSuccess] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const bidInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const animationTimersRef = useRef<number[]>([]);
  const mobileAnimationTimerRef = useRef<number | null>(null);
  const lastMobileSlideRef = useRef(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1200px)');
    const updateViewport = () => setIsDesktop(media.matches);
    updateViewport();
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    return () => {
      animationTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      if (mobileAnimationTimerRef.current !== null) {
        window.clearTimeout(mobileAnimationTimerRef.current);
      }
    };
  }, []);

  const triggerMobileSlideAnimation = (nextIndex: number) => {
    if (isDesktop || nextIndex === lastMobileSlideRef.current) return;

    setTransitionDirection(nextIndex > lastMobileSlideRef.current ? 'next' : 'prev');
    lastMobileSlideRef.current = nextIndex;
    setMobileAnimating(true);

    if (mobileAnimationTimerRef.current !== null) {
      window.clearTimeout(mobileAnimationTimerRef.current);
    }

    mobileAnimationTimerRef.current = window.setTimeout(() => {
      setMobileAnimating(false);
    }, 560);
  };

  const rotateDesktop = useCallback(
    (direction: 1 | -1) => {
      if (!isDesktop || isDesktopAnimating || auctions.length === 0) return;

      const nextStart =
        (desktopStartIndexRef.current + direction + auctions.length) % auctions.length;
      const nextIds = [0, 1, 2].map(
        (slot) => auctions[(nextStart + slot) % auctions.length].id
      );
      const order = direction === 1 ? [0, 1, 2] : [2, 1, 0];

      setTransitionDirection(direction === 1 ? 'next' : 'prev');
      setIsDesktopAnimating(true);
      desktopStartIndexRef.current = nextStart;

      order.forEach((slot, step) => {
        const timer = window.setTimeout(() => {
          setDesktopSlotIds((current) =>
            current.map((id, index) => (index === slot ? nextIds[slot] : id))
          );
          setAnimatingSlots((current) => [...current.filter((index) => index !== slot), slot]);

          const clearAnimationTimer = window.setTimeout(() => {
            setAnimatingSlots((current) => current.filter((index) => index !== slot));
          }, 520);
          animationTimersRef.current.push(clearAnimationTimer);
        }, step * 160);

        animationTimersRef.current.push(timer);
      });

      const finishTimer = window.setTimeout(() => {
        setIsDesktopAnimating(false);
      }, (order.length - 1) * 160 + 540);
      animationTimersRef.current.push(finishTimer);
    },
    [auctions, isDesktop, isDesktopAnimating]
  );

  const scrollToSlide = useCallback((targetIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll<HTMLElement>('.trend__card');
    const clamped = Math.max(0, Math.min(cards.length - 1, targetIdx));
    const card = cards[clamped];
    if (!card) return;

    const offsetBefore = Math.max(
      0,
      (window.innerWidth - Math.min(0.89 * window.innerWidth, 1710)) / 2
    );
    track.scrollTo({
      left: Math.max(0, card.offsetLeft - offsetBefore),
      behavior: 'smooth',
    });
    setActiveSlide(clamped);
  }, []);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>('.trend__card'));
    const offsetBefore = Math.max(
      0,
      (window.innerWidth - Math.min(0.89 * window.innerWidth, 1710)) / 2
    );
    let closestIdx = 0;
    let minDist = Infinity;
    cards.forEach((card, idx) => {
      const dist = Math.abs(card.offsetLeft - offsetBefore - track.scrollLeft);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    triggerMobileSlideAnimation(closestIdx);
    setActiveSlide(closestIdx);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button, a')) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScroll: track.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!dragRef.current.active || !track) return;

    const dx = event.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;

    if (!isDesktop) {
      track.scrollLeft = dragRef.current.startScroll - dx * 1.15;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;

    const dx = event.clientX - dragRef.current.startX;
    if (isDesktop && dragRef.current.moved && Math.abs(dx) > 48) {
      rotateDesktop(dx < 0 ? 1 : -1);
    }

    dragRef.current.active = false;
  };

  const handlePointerCancel = () => {
    dragRef.current.active = false;
  };

  const openModal = (lot: AuctionLot, focusBid: boolean) => {
    setSelectedLotId(lot.id);
    setBidAmount(String(lot.currentBid + lot.minIncrement));
    setBidError(null);
    setBidSuccess(null);
    if (focusBid) {
      window.setTimeout(() => bidInputRef.current?.focus(), 60);
    }
  };

  const selectedLot = auctions.find((lot) => lot.id === selectedLotId) || null;
  const desktopLots = desktopSlotIds
    .map((id) => auctions.find((lot) => lot.id === id))
    .filter((lot): lot is AuctionLot => Boolean(lot));
  const displayedLots = isDesktop ? desktopLots : auctions;

  const adjustBidStep = (delta: number) => {
    if (!selectedLot) return;
    const minAllowed = selectedLot.currentBid + selectedLot.minIncrement;
    const current = Number(bidAmount) || minAllowed;
    const next = Math.max(minAllowed, current + delta);
    setBidAmount(String(next));
    setBidError(null);
  };

  const handleBidSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedLot) return;

    const result = validateBidAmount(
      bidAmount,
      selectedLot.currentBid,
      selectedLot.minIncrement
    );
    if (!result.valid) {
      setBidError(result.error);
      setBidSuccess(null);
      return;
    }

    setAuctions((prev) =>
      prev.map((lot) =>
        lot.id === selectedLot.id
          ? {
              ...lot,
              currentBid: result.parsedAmount,
              bidsCount: lot.bidsCount + 1,
            }
          : lot
      )
    );
    setBidError(null);
    setBidSuccess(`VAULT BID SEALED // € ${result.parsedAmount.toFixed(2)}`);
    setBidAmount(String(result.parsedAmount + selectedLot.minIncrement));
  };

  return (
    <section id="auctions" className="trend-section" data-testid="trending-auctions-section">
      {/* Rotating Celestial Astrolabe Linework */}
      <svg
        className="trend__orbit-bg"
        viewBox="0 0 1440 760"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <g className="noctis-spin-slow">
          <circle
            cx="720"
            cy="380"
            r="510"
            stroke="rgba(255, 205, 159, 0.08)"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle cx="720" cy="380" r="350" stroke="rgba(255, 205, 159, 0.06)" strokeWidth="1" />
        </g>
        <line x1="0" y1="380" x2="1440" y2="380" stroke="rgba(255, 205, 159, 0.05)" strokeWidth="1" />
      </svg>

      <header className="trend__header-group">
        <span className="trend__eyebrow">VAULT CONSIGNMENT // LIVE BIDS</span>
        <h2 className="trend__title">
          <span className="extrait-title-default">TRENDING AUCTIONS</span>
          <span className="extrait-title-brush" aria-hidden="true">
            TRENDING AUCTIONS
          </span>
        </h2>
      </header>

      <div className="trend__slider-wrap">
        <button
          type="button"
          className="trend__nav trend__nav--prev"
          aria-label="Previous auction"
          disabled={isDesktop ? isDesktopAnimating : activeSlide <= 0}
          onClick={() =>
            isDesktop
              ? rotateDesktop(-1)
              : scrollToSlide(getNextSlideOffset(activeSlide, -1, auctions.length))
          }
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
            <path
              d="M15 5L8 12L15 19"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          className="trend__nav trend__nav--next"
          aria-label="Next auction"
          disabled={isDesktop ? isDesktopAnimating : activeSlide >= auctions.length - 1}
          onClick={() =>
            isDesktop
              ? rotateDesktop(1)
              : scrollToSlide(getNextSlideOffset(activeSlide, 1, auctions.length))
          }
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
            <path
              d="M9 5L16 12L9 19"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div
          ref={trackRef}
          className="trend__track"
          role="list"
          onScroll={isDesktop ? undefined : handleTrackScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          {displayedLots.map((lot, index) => {
            const globalIdx = auctions.findIndex((a) => a.id === lot.id);
            const romanTag = ROMAN_LOTS[globalIdx] || ROMAN_LOTS[index] || 'I';

            return (
              <article
                key={isDesktop ? `desktop-slot-${index}` : lot.id}
                style={{ '--stagger': index } as React.CSSProperties}
                className={`trend__card${
                  (isDesktop && animatingSlots.includes(index)) ||
                  (!isDesktop && mobileAnimating && activeSlide === index)
                    ? ` trend__card--entering trend__card--entering-${transitionDirection}`
                    : ''
                }`}
                role="listitem"
                data-testid={`auction-card-${lot.id}`}
              >
                <div className="trend__card-sheen" aria-hidden="true" />

                <div className="trend__card-seal">
                  <span className="trend__lot-roman">
                    LOT {romanTag} // {lot.batch}
                  </span>
                  <span className="trend__live-pill">
                    <i aria-hidden="true" /> LIVE
                  </span>
                </div>

                <div className="trend__media">
                  <div className="trend__arch-halo" aria-hidden="true" />
                  <div className="trend__arch-halo trend__arch-halo--outer" aria-hidden="true" />
                  <div className="trend__glow-bar" aria-hidden="true" />
                  <div className="trend__bottle-wrap">
                    {lot.imageUrl ? (
                      <img
                        src={lot.imageUrl}
                        alt={lot.name}
                        className="trend__product-img"
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />
                    ) : (
                      <ExtraitBottleArtwork item={toBottleItem(lot)} />
                    )}
                  </div>
                </div>

                <div className="trend__head">
                  <div className="trend__title-col">
                    <h3 className="trend__name">{lot.name}</h3>
                    <p className="trend__sub">{lot.subtitle}</p>
                  </div>

                  <div className="trend__time">
                    <span className="trend__label">Closes in</span>
                    <strong className="trend__timer">
                      {formatAuctionCountdown(lot.endsAt, nowMs)}
                    </strong>
                  </div>
                </div>

                <div className="trend__current">
                  <span className="trend__label">
                    Current Valuation ({lot.bidsCount} bids)
                  </span>
                  <strong className="trend__amount">€ {lot.currentBid.toFixed(2)}</strong>
                </div>

                <div className="trend__cta">
                  <button
                    type="button"
                    className="trend__details"
                    onClick={() => openModal(lot, false)}
                  >
                    INSPECT LOT
                  </button>
                  <button
                    type="button"
                    className="trend__bid"
                    onClick={() => openModal(lot, true)}
                  >
                    PLACE BID
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="trend__viewall-wrap">
        <button type="button" className="oval-btn" onClick={onOpenDecoder}>
          <span>FORGE YOURS</span>
        </button>
      </div>

      {selectedLot && (
        <div
          className="enigma-modal"
          role="dialog"
          aria-modal="true"
          aria-label={selectedLot.name}
        >
          <div className="modal-backdrop" onClick={() => setSelectedLotId(null)} />
          <div className="modal-card vault-modal-card">
            <span className="modal-corner modal-corner--tl" aria-hidden="true" />
            <span className="modal-corner modal-corner--tr" aria-hidden="true" />
            <span className="modal-corner modal-corner--bl" aria-hidden="true" />
            <span className="modal-corner modal-corner--br" aria-hidden="true" />

            <div className="modal-header modal-stagger-1">
              <span className="mono-gold">VAULT LOT // {selectedLot.batch}</span>
              <button
                type="button"
                className="close-x"
                aria-label="Close auction modal"
                onClick={() => setSelectedLotId(null)}
              >
                ✕
              </button>
            </div>

            <div className="vault-modal-showcase modal-stagger-2">
              <div className="vault-modal-relic">
                <div className="vault-modal-ring" aria-hidden="true" />
                <div className="vault-modal-ring vault-modal-ring--inner" aria-hidden="true" />
                <div className="vault-modal-bottle">
                  {selectedLot.imageUrl ? (
                    <img src={selectedLot.imageUrl} alt={selectedLot.name} />
                  ) : (
                    <ExtraitBottleArtwork item={toBottleItem(selectedLot)} />
                  )}
                </div>
              </div>

              <div className="vault-modal-meta">
                <span className="vault-modal-timer-tag">
                  CLOSES IN {formatAuctionCountdown(selectedLot.endsAt, nowMs)}
                </span>
                <h3 className="modal-serif-title">{selectedLot.name}</h3>
                <p className="modal-desc">{selectedLot.notes}</p>
                <div className="vault-modal-stats">
                  <div>
                    <span>CURRENT BID</span>
                    <strong>€ {selectedLot.currentBid.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span>MIN NEXT</span>
                    <strong>
                      € {(selectedLot.currentBid + selectedLot.minIncrement).toFixed(2)}
                    </strong>
                  </div>
                  <div>
                    <span>LEDGER</span>
                    <strong>{selectedLot.bidsCount} BIDS</strong>
                  </div>
                </div>
              </div>
            </div>

            <form className="bid-form modal-stagger-3" onSubmit={handleBidSubmit}>
              <div className="bid-quick-chips">
                <button
                  type="button"
                  onClick={() =>
                    setBidAmount(String(selectedLot.currentBid + selectedLot.minIncrement))
                  }
                >
                  MIN (+€{selectedLot.minIncrement})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBidAmount(String(selectedLot.currentBid + selectedLot.minIncrement * 2))
                  }
                >
                  +€{selectedLot.minIncrement * 2}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBidAmount(String(selectedLot.currentBid + selectedLot.minIncrement * 4))
                  }
                >
                  +€{selectedLot.minIncrement * 4}
                </button>
              </div>

              <div className="bid-stepper-row">
                <button
                  type="button"
                  className="bid-step-btn"
                  aria-label="Decrease bid"
                  onClick={() => adjustBidStep(-selectedLot.minIncrement)}
                >
                  − {selectedLot.minIncrement}
                </button>
                <input
                  ref={bidInputRef}
                  id="bidInput"
                  type="number"
                  step="5"
                  min={selectedLot.currentBid + selectedLot.minIncrement}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  aria-label="Bid amount in Euros"
                  required
                />
                <button
                  type="button"
                  className="bid-step-btn"
                  aria-label="Increase bid"
                  onClick={() => adjustBidStep(selectedLot.minIncrement)}
                >
                  + {selectedLot.minIncrement}
                </button>
              </div>

              <div className="modal-orbit-submit">
                <button type="submit" className="oval-btn">
                  <span>CONFIRM VAULT BID</span>
                </button>
              </div>
            </form>

            {bidError && <p className="error-text">{bidError}</p>}
            {bidSuccess && (
              <p className="mono-gold bid-sealed-banner">{bidSuccess}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}