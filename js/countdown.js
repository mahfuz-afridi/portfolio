// Dr. Doom countdown: a floating trigger that opens a full-screen countdown overlay.
// Target: 11:00 AM, 17 December 2027, Bangladesh time (UTC+6). Every visitor sees the same time.
(function () {
  'use strict';

  // 11:00 AM Bangladesh time is 05:00 UTC. To change the date, edit this one line.
  var TARGET_MS = Date.UTC(2027, 11, 17, 5, 0, 0);

  var BD_OFFSET_MS = 6 * 60 * 60 * 1000; // Bangladesh is always UTC+6 (no daylight saving)
  var SECOND = 1000;
  var MINUTE = 60 * SECOND;
  var HOUR = 60 * MINUTE;
  var DAY = 24 * HOUR;

  var fab = document.getElementById('doom-fab');
  var overlay = document.getElementById('doom-countdown');
  var closeButton = document.getElementById('doom-close');
  if (!fab || !overlay || !closeButton) return;

  var doneMessage = overlay.querySelector('.doom-overlay__done');
  var numbers = {
    months: overlay.querySelector('[data-unit="months"]'),
    days: overlay.querySelector('[data-unit="days"]'),
    hours: overlay.querySelector('[data-unit="hours"]'),
    minutes: overlay.querySelector('[data-unit="minutes"]'),
    seconds: overlay.querySelector('[data-unit="seconds"]')
  };

  var timerId = null;
  var isOpen = false;
  var lastSecondsLeft = -1;

  // Background music: downloads and plays only after the overlay opens.
  var audio = new Audio('audio/The Avengers Ringtone.mp3');
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = 'none';

  // Tick sound: a short clip, played once every second while the overlay is open.
  var tickSound = new Audio('audio/tick.mp3');
  tickSound.volume = 0.4;
  tickSound.preload = 'auto';

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function setText(element, value) {
    if (element) element.textContent = pad(value);
  }

  // Adds whole calendar months. If the day does not exist in the new month,
  // the month's last day is used (31 Oct + 1 month = 30 Nov, 31 Jan + 1 month = 28/29 Feb).
  // Dates here are Bangladesh wall-clock times, read with the UTC getters.
  function addMonths(date, count) {
    var year = date.getUTCFullYear();
    var month = date.getUTCMonth() + count;
    var lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    var day = Math.min(date.getUTCDate(), lastDay);
    return new Date(Date.UTC(
      year,
      month,
      day,
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds()
    ));
  }

  // Splits the time left into months, days, hours, minutes and seconds (Bangladesh calendar).
  function splitRemaining(nowMs) {
    var now = new Date(nowMs + BD_OFFSET_MS);
    var end = new Date(TARGET_MS + BD_OFFSET_MS);

    // Count whole months first. If that overshoots the target, step back one month.
    var months = (end.getUTCFullYear() - now.getUTCFullYear()) * 12 +
      (end.getUTCMonth() - now.getUTCMonth());
    if (months < 0) months = 0;
    while (months > 0 && addMonths(now, months).getTime() > end.getTime()) {
      months--;
    }

    // Whatever is left after the whole months is split into days, hours, minutes and seconds
    var rest = end.getTime() - addMonths(now, months).getTime();

    return {
      months: months,
      days: Math.floor(rest / DAY),
      hours: Math.floor((rest % DAY) / HOUR),
      minutes: Math.floor((rest % HOUR) / MINUTE),
      seconds: Math.floor((rest % MINUTE) / SECOND)
    };
  }

  function paint(parts) {
    setText(numbers.months, parts.months);
    setText(numbers.days, parts.days);
    setText(numbers.hours, parts.hours);
    setText(numbers.minutes, parts.minutes);
    setText(numbers.seconds, parts.seconds);
  }

  // Always computed from the clock, so refresh, reopen or a background tab never drifts
  function tick() {
    timerId = null;
    var nowMs = Date.now();
    var remaining = TARGET_MS - nowMs;

    if (remaining <= 0) {
      paint({ months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
      doneMessage.hidden = false;
      return;
    }

    // Repaint and play the tick only when the whole-second value actually changes
    var secondsLeft = Math.floor(remaining / SECOND);
    if (secondsLeft !== lastSecondsLeft) {
      lastSecondsLeft = secondsLeft;
      paint(splitRemaining(nowMs));
      doneMessage.hidden = true;

      tickSound.currentTime = 0;
      tickSound.play().catch(function () {}); // If the file is missing or blocked, the page still works
    }

    // TARGET_MS is a whole second, so the next wake-up lands exactly on the next second
    timerId = window.setTimeout(tick, remaining % SECOND || SECOND);
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    overlay.classList.add('is-open');
    document.documentElement.classList.add('doom-open');
    fab.setAttribute('aria-expanded', 'true');
    stopTimer(); // Never run two loops at once
    audio.play().catch(function () {}); // Started inside the click, so the browser allows it
    tick();
    closeButton.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    stopTimer();
    audio.pause();
    overlay.classList.remove('is-open');
    document.documentElement.classList.remove('doom-open');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus({ preventScroll: true });
  }

  fab.hidden = false;
  fab.addEventListener('click', open);
  closeButton.addEventListener('click', close);

  document.addEventListener('keydown', function (event) {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'Tab') {
      // Keep keyboard focus inside the overlay: its only control is the close button
      event.preventDefault();
      closeButton.focus();
    }
  });
})();
