// Dr. Doom countdown (Avengers Doomsday): floating trigger, full-screen overlay, background video and sounds.
// The target is a fixed instant, so every visitor sees the same countdown in any timezone.
(function () {
  'use strict';

  // 11:00 AM on December 17, 2027 in Bangladesh (UTC+6) is 5:00 AM on December 17, 2027 in UTC.
  // To change the date, edit this one line.
  var TARGET_MS = Date.UTC(2027, 11, 17, 5, 0, 0);
  var BD_OFFSET_MS = 6 * 60 * 60 * 1000;

  var SECOND = 1000;
  var MINUTE = 60 * SECOND;
  var HOUR = 60 * MINUTE;
  var DAY = 24 * HOUR;

  var UNITS = ['years', 'months', 'days', 'hours', 'minutes', 'seconds'];
  var ZERO = { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };

  var fab = document.getElementById('doom-fab');
  var overlay = document.getElementById('doom-countdown');
  var closeButton = document.getElementById('doom-close');
  if (!fab || !overlay || !closeButton) return;

  var video = overlay.querySelector('.doom-overlay__video');
  var doneMessage = overlay.querySelector('.doom-overlay__done');
  var numbers = {};
  UNITS.forEach(function (unit) {
    numbers[unit] = overlay.querySelector('[data-unit="' + unit + '"]');
  });

  var timerId = null;
  var isOpen = false;

  // Sounds. A missing or unsupported file is reported in the console; the page keeps working.
  var audio = new Audio('audio/doomsday.mp3');
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = 'none';

  var tickSound = new Audio('audio/tick.mp3');
  tickSound.volume = 0.4;
  tickSound.preload = 'auto';
  var tickWarned = false;

  if (video) {
    var source = video.querySelector('source');
    if (source) {
      source.addEventListener('error', function () {
        console.warn('Background video not found: check assets/video/doom-background.mp4 (MP4, H.264).');
      });
    }
  }

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  }

  // Years, months, days, hours, minutes and seconds left, counted on the Bangladesh calendar.
  // Shifted by UTC+6 and read with UTC getters, so the visitor's own timezone has no effect.
  function calendarRemaining(now) {
    var start = new Date(now + BD_OFFSET_MS);
    var end = new Date(TARGET_MS + BD_OFFSET_MS);
    var endMs = end.getTime();
    var startIndex = start.getUTCFullYear() * 12 + start.getUTCMonth();
    var endIndex = end.getUTCFullYear() * 12 + end.getUTCMonth();

    // Start plus a number of months, keeping the day and time.
    // Clamps to the last day of a short month: 31 January plus one month is 28 or 29 February.
    function addMonths(count) {
      var total = startIndex + count;
      var year = Math.floor(total / 12);
      var month = total - year * 12;
      var day = Math.min(start.getUTCDate(), daysInMonth(year, month));
      return Date.UTC(year, month, day,
        start.getUTCHours(), start.getUTCMinutes(), start.getUTCSeconds(), start.getUTCMilliseconds());
    }

    var months = endIndex - startIndex;
    var anchor = addMonths(months);
    if (anchor > endMs) {
      months -= 1;
      anchor = addMonths(months);
    }

    var rest = endMs - anchor;
    return {
      years: Math.floor(months / 12),
      months: months % 12,
      days: Math.floor(rest / DAY),
      hours: Math.floor((rest % DAY) / HOUR),
      minutes: Math.floor((rest % HOUR) / MINUTE),
      seconds: Math.floor((rest % MINUTE) / SECOND)
    };
  }

  function paint(parts) {
    UNITS.forEach(function (unit) {
      numbers[unit].textContent = pad(parts[unit]);
    });
  }

  function playTick() {
    tickSound.currentTime = 0;
    tickSound.play().catch(function (error) {
      if (!tickWarned) console.warn('Tick sound not played: check audio/tick.mp3', error);
      tickWarned = true;
    });
  }

  function tick() {
    var now = Date.now();
    var remaining = Math.max(0, TARGET_MS - now);
    paint(remaining > 0 ? calendarRemaining(now) : ZERO);
    doneMessage.hidden = remaining > 0;

    if (remaining === 0) {
      timerId = null; // Target reached: stop the loop, the display stays at zero
      return;
    }

    playTick();

    // TARGET_MS falls on a whole second, so the digits change exactly when remaining % 1000 reaches 0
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
    if (video) {
      video.play().catch(function (error) { console.warn('Background video did not play:', error); });
    }
    audio.play().catch(function (error) { console.warn('Music did not play: check audio/doomsday.mp3', error); });
    tick();
    closeButton.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    stopTimer();
    if (video) video.pause();
    audio.pause();
    overlay.classList.remove('is-open');
    document.documentElement.classList.remove('doom-open');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus({ preventScroll: true });
  }

  fab.hidden = false; // Only offered when JavaScript can open it
  fab.addEventListener('click', open);
  closeButton.addEventListener('click', close);

  document.addEventListener('keydown', function (event) {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      close();
    } else if (event.key === 'Tab') {
      event.preventDefault(); // The close button is the only control, so focus stays on it
      closeButton.focus();
    }
  });
})();
