/* =====================================================
   countdown.css: countdown (floating trigger + full-screen overlay)
   Self-contained palette, so it looks the same in the light and dark site theme.
   ===================================================== */

/* ----- Floating trigger (bottom-right) ----- */
.doom-fab {
  position: fixed;
  right: max(18px, env(safe-area-inset-right, 0px));
  bottom: max(18px, env(safe-area-inset-bottom, 0px));
  z-index: 900;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  padding: 0;
  border: 1px solid rgba(57, 255, 20, 0.25);
  border-radius: 50%;
  background: radial-gradient(circle at 50% 35%, #173a1d 0%, #060d08 72%);
  cursor: pointer;
  box-shadow: 0 0 12px rgba(57, 255, 20, 0.12);
  transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease,
    opacity 0.5s ease, visibility 0.5s ease;
}

.doom-fab[hidden] {
  display: none;
}

.doom-fab:hover,
.doom-fab:focus-visible {
  transform: translateY(-2px) scale(1.06);
  border-color: rgba(57, 255, 20, 0.7);
  box-shadow: 0 0 22px rgba(57, 255, 20, 0.45), 0 0 48px rgba(57, 255, 20, 0.16);
}

.doom-fab:focus-visible {
  outline: 2px solid #39ff14;
  outline-offset: 4px;
}

.doom-fab__img {
  display: block;
  width: 34px;
  height: 34px;
  object-fit: contain;
}

/* Fade the trigger away while the overlay is open; it returns on close */
html.doom-open .doom-fab {
  opacity: 0;
  visibility: hidden;
  transform: scale(0.8);
}

/* Stop the page behind the overlay from scrolling */
html.doom-open {
  overflow: hidden;
}

/* ----- Full-screen overlay ----- */
.doom-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  padding: clamp(4.5rem, 10vh, 6rem) clamp(1rem, 4vw, 2.5rem) clamp(2rem, 6vh, 3.5rem);
  overflow-y: auto;
  background: #000;
  color: #e9ffe4;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.7s ease, visibility 0.7s ease;
}

.doom-overlay.is-open {
  opacity: 1;
  visibility: visible;
}

/* Clips the background layers so they cannot make the overlay scroll */
.doom-overlay__stage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.doom-overlay__bg,
.doom-overlay__shade,
.doom-overlay__fog,
.doom-overlay__scan,
.doom-overlay__video {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* Base gradient: visible when the video is missing */
.doom-overlay__bg {
  background: radial-gradient(ellipse at 50% 35%, #123419 0%, #050a06 58%, #000 100%);
}

/* Background video: src is set in the HTML. Covers the screen, centred */
.doom-overlay__video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.doom-overlay__shade {
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0.25) 40%, rgba(0, 0, 0, 0.8) 100%),
    radial-gradient(ellipse at 50% 45%, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.75) 70%);
}

.doom-overlay__fog {
  inset: -25%;
  background: radial-gradient(closest-side, rgba(57, 255, 20, 0.12), transparent 70%);
  opacity: 0.6;
  animation: doom-fog 18s ease-in-out infinite alternate;
}

.doom-overlay__scan {
  opacity: 0.35;
  background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0) 0 2px, rgba(0, 0, 0, 0.35) 2px 3px);
}

/* Slow zoom on the video while the overlay is open */
.doom-overlay.is-open .doom-overlay__video {
  animation: doom-zoom 14s ease-out both;
}

@keyframes doom-zoom {
  from { transform: scale(1.08); }
  to   { transform: scale(1); }
}

@keyframes doom-fog {
  from { transform: translate3d(-6%, -2%, 0) scale(1); }
  to   { transform: translate3d(6%, 3%, 0) scale(1.12); }
}

@keyframes doom-sep {
  0%, 100% { opacity: 0.35; }
  50%      { opacity: 1; }
}

/* Close button */
.doom-overlay__close {
  position: absolute;
  top: max(18px, env(safe-area-inset-top, 0px));
  right: max(18px, env(safe-area-inset-right, 0px));
  z-index: 3;
  padding: 0.55rem 1.1rem;
  border: 1px solid rgba(57, 255, 20, 0.45);
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.35);
  color: #c9ffc0;
  font: 600 0.78rem/1 'Inter', system-ui, sans-serif;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.3s ease, border-color 0.3s ease, background 0.3s ease, box-shadow 0.3s ease;
}

.doom-overlay__close:hover,
.doom-overlay__close:focus-visible {
  color: #39ff14;
  border-color: #39ff14;
  background: rgba(57, 255, 20, 0.08);
  box-shadow: 0 0 18px rgba(57, 255, 20, 0.35);
}

.doom-overlay__close:focus-visible {
  outline: 2px solid #39ff14;
  outline-offset: 3px;
}

/* ----- Content ----- */
.doom-overlay__content {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: clamp(1rem, 2.5vw, 1.75rem);
  width: min(100%, 1100px);
  margin: auto;
  text-align: center;
}

.doom-overlay__kicker {
  margin: 0;
  font: 500 0.75rem/1.4 'Inter', system-ui, sans-serif;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  color: rgba(57, 255, 20, 0.8);
}

.doom-overlay__title {
  margin: 0;
  font: 700 clamp(1.05rem, 2.4vw, 1.5rem)/1.2 'Orbitron', 'Inter', system-ui, sans-serif;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #eafff0;
  text-shadow: 0 0 18px rgba(57, 255, 20, 0.35);
}

/* ----- Timer: all five units on ONE line ----- */
.doom-timer {
  --doom-num: clamp(2rem, 5vw, 5rem); /* number + colon size: change only here */
  display: flex;
  flex-wrap: nowrap;                  /* never wraps to a new line */
  align-items: flex-start;
  justify-content: center;
  gap: clamp(0.5rem, 1.6vw, 1.5rem);
  width: 100%;
  max-width: 100%;
}

.doom-unit {
  display: grid;
  justify-items: center;
  gap: 0.6rem;
  flex: 0 0 auto;                     /* keeps its own size, never shrinks */
}

.doom-unit__num,
.doom-timer__sep {
  font-family: 'Orbitron', 'Inter', system-ui, sans-serif;
  font-weight: 700;
  font-size: var(--doom-num);
  line-height: 1;
  white-space: nowrap;
}

.doom-unit__num {
  display: block;
  min-width: 2ch;
  font-variant-numeric: tabular-nums;
  color: #d9d9d4;
  text-shadow: 0 0 10px rgba(255, 255, 255, 0.18), 0 0 30px rgba(255, 255, 255, 0.08);
}

.doom-unit__label {
  font: 600 0.72rem/1 'Inter', system-ui, sans-serif;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  white-space: nowrap;
  color: rgba(217, 217, 212, 0.6);
}

.doom-timer__sep {
  flex: 0 0 auto;
  color: rgba(217, 217, 212, 0.55);
  animation: doom-sep 2s ease-in-out infinite;
}

.doom-overlay__target {
  margin: 0;
  font-size: 0.85rem;
  letter-spacing: 0.08em;
  color: rgba(220, 255, 215, 0.62);
}

.doom-overlay__done {
  margin: 0;
  font: 700 clamp(1rem, 2.4vw, 1.4rem)/1.3 'Orbitron', 'Inter', system-ui, sans-serif;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #39ff14;
  text-shadow: 0 0 16px rgba(57, 255, 20, 0.6);
}

/* ----- Responsive ----- */

/* Phones: colons hidden, smaller numbers, so all five units fit in one line */
@media (max-width: 640px) {
  .doom-overlay__video {
    object-position: 62% center;
  }

  .doom-timer {
    --doom-num: clamp(1.4rem, 7vw, 2.4rem);
    gap: 0.4rem;
  }

  .doom-timer__sep {
    display: none;
  }

  .doom-unit__label {
    font-size: 0.55rem;
    letter-spacing: 0.06em;
  }
}

/* Short landscape screens: keep the numbers from pushing the layout off screen */
@media (min-width: 641px) and (max-height: 560px) {
  .doom-timer {
    --doom-num: clamp(1.8rem, 9vh, 3.5rem);
  }
}

/* ----- Reduced motion: no drifting, zooming, pulsing or video ----- */
@media (prefers-reduced-motion: reduce) {
  .doom-overlay__fog,
  .doom-timer__sep,
  .doom-overlay.is-open .doom-overlay__video {
    animation: none;
  }

  .doom-overlay__video {
    display: none;
  }

  .doom-fab,
  .doom-overlay,
  .doom-overlay__close {
    transition: none;
  }
}
