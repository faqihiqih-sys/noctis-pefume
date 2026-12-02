const soundModules = import.meta.glob(
  '/src/assets/sound/*.{mp3,wav,ogg,m4a,aac,flac}',
  { eager: true, query: '?url', import: 'default' }
);

const SOUND_SRC =
  Object.values(soundModules)[0] || '/src/assets/sound/violin.mp3';

export function initSoundEngine() {
  const btn = document.getElementById('soundToggle');
  const text = document.getElementById('soundText');
  if (!btn || !text) return;

  const TARGET_VOLUME = 0.45;
  let audio = null;
  let active = false;
  let fadeRaf = null;

  const ensureAudio = () => {
    if (audio) return audio;
    audio = new Audio(SOUND_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    return audio;
  };

  const fadeVolume = (target, durationMs, onComplete) => {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }

    const track = ensureAudio();
    const startVolume = track.volume;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - progress, 2);
      track.volume = Math.max(
        0,
        Math.min(1, startVolume + (target - startVolume) * eased)
      );

      if (progress < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (onComplete) onComplete();
      }
    };

    fadeRaf = requestAnimationFrame(step);
  };

  btn.addEventListener('click', async () => {
    const track = ensureAudio();

    if (!active) {
      try {
        await track.play();
        active = true;
        btn.classList.add('active');
        text.textContent = 'SOUND ON';
        fadeVolume(TARGET_VOLUME, 1000);
      } catch (err) {
        active = false;
        btn.classList.remove('active');
        text.textContent = 'SOUND OFF';
        console.error('Gagal memutar audio dari src/assets/sound:', err);
      }
    } else {
      active = false;
      btn.classList.remove('active');
      text.textContent = 'SOUND OFF';
      fadeVolume(0, 700, () => {
        if (!active) track.pause();
      });
    }
  });
}