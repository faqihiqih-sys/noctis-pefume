import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REBORN_STORIES,
  createInitialAuctions,
  formatAuctionCountdown,
  getNextSlideOffset,
  validateBidAmount,
} from './auctionsAndReborn';

test('createInitialAuctions returns 4 auction lots with valid positive bids', () => {
  const lots = createInitialAuctions(1_700_000_000_000);
  assert.equal(lots.length, 4);
  for (const lot of lots) {
    assert.ok(lot.currentBid > 0);
    assert.ok(lot.minIncrement > 0);
    assert.ok(lot.endsAt > 1_700_000_000_000);
  }
});

test('REBORN_STORIES contains 4 stories with date and author metadata', () => {
  assert.equal(REBORN_STORIES.length, 4);
  for (const story of REBORN_STORIES) {
    assert.ok(story.title.length > 0);
    assert.ok(story.author.startsWith('BY '));
  }
});

test('formatAuctionCountdown formats remaining time as D HH MM SS or CLOSED', () => {
  const now = 1_700_000_000_000;
  const future = now + (4 * 86400 + 2 * 3600 + 46 * 60 + 21) * 1000;
  assert.equal(formatAuctionCountdown(future, now), '4 02 46 21');
  assert.equal(formatAuctionCountdown(now - 1000, now), 'CLOSED');
  assert.equal(formatAuctionCountdown(now, now), 'CLOSED');
});

test('validateBidAmount enforces currentBid + minIncrement minimum', () => {
  const low = validateBidAmount(175, 170, 10);
  assert.equal(low.valid, false);
  assert.equal(low.minRequired, 180);
  assert.match(low.error || '', /180\.00/);

  const exact = validateBidAmount(180, 170, 10);
  assert.equal(exact.valid, true);
  assert.equal(exact.parsedAmount, 180);
  assert.equal(exact.error, null);
});

test('getNextSlideOffset clamps within slide bounds', () => {
  assert.equal(getNextSlideOffset(0, -1, 4), 0);
  assert.equal(getNextSlideOffset(0, 1, 4), 1);
  assert.equal(getNextSlideOffset(3, 1, 4), 3);
  assert.equal(getNextSlideOffset(2, -1, 4), 1);
});
