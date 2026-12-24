// Dr. Doom countdown: a floating trigger that opens a full-screen countdown overlay.
// The target is a fixed instant, and months/days are counted on the Bangladesh calendar,
// so every visitor sees the same remaining time in any timezone.
(function () {
  'use strict';

  // 11:00 AM, 17 December 2027 in Bangladesh (UTC+6) is 5:00 AM UTC on the same day.
  // To change the date, edit this one line.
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
    seconds: overlay.querySelector('[data-unit="seconds"]'),
  };

  var timerId = null;
  var isOpen = false;

  // Background music: only downloads and plays once the overlay is opened.
  var audio = new Audio('audio/The Avengers Ringtone.mp3');
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = 'none';

  // Tick sound: a very short clip played once every second while the overlay is open.
  var tickSound = new Audio('audio/tick.mp3');
  tickSound.volume = 0.4;
  tickSound.preload = 'auto';

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  // Turns a real moment into a Date whose UTC getters show Bangladesh wall-clock time.
  function toBangladeshTime(ms) {
    return new Date(ms + BD_OFFSET_MS);
  }

  // Adds whole calendar months. If the day does not exist in the new month, it uses that
  // month's last day (31 Jan + 1 month = 28 or 29 Feb, 31 Oct + 1 month = 30 Nov).
  function addMonths(date, months) {
    var result = new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + months,
      1,
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds()
    ));
    var lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
    result.setUTCDate(Math.min(date.getUTCDate(), lastDay));
    return result;
  }

  // Splits the time left into months, days, hours, minutes and seconds.
  // Months are counted on the real calendar first, so 28, 30 and 31 day months are all handled.
  function splitRemaining(nowMs) {
    var now = toBangladeshTime(nowMs);
    var end = toBangladeshTime(TARGET_MS);

    var months = (end.getUTCFullYear() - now.getUTCFullYear()) * 12 +
      (end.getUTCMonth() - now.getUTCMonth());

    // The month count can overshoot (e.g. 31 Oct to 17 Dec), so step back when needed
    while (months > 0 && addMonths(now, months) > end) {
      months--;
    }

    // The leftover time after the last whole month is a fixed length (Bangladesh has no DST)
    var rest = end.getTime() - addMonths(now, months).getTime();

    return {
      months: months,
      days: Math.floor(rest / DAY),
      hours: Math.floor((rest % DAY) / HOUR),
      minutes: Math.floor((rest % HOUR) / MINUTE),
      seconds: Math.floor((rest % MINUTE) / SECOND),
    };
  }

  function paint(parts) {
    if (numbers.months) numbers.months.textContent = pad(parts.months);
    numbers.days.textContent = pad(parts.days);
    numbers.hours.textContent = pad(parts.hours);
    numbers.minutes.textContent = pad(parts.minutes);
    numbers.seconds.textContent = pad(parts.seconds);
  }

  // Remaining time is always computed from the clock, never counted down from a stored value,
  // so reopening, refreshing or a backgrounded tab cannot make it drift or restart.
  function tick() {
    var nowMs = Date.now();
    var remaining = Math.max(0, TARGET_MS - nowMs);

    if (remaining === 0) {
      paint({ months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
      doneMessage.hidden = false;
      timerId = null; // Reached the target: stop the loop, the display stays at zero
      return;
    }

    paint(splitRemaining(nowMs));
    doneMessage.hidden = true;

    tickSound.currentTime = 0; // Restart the clip so every second gets a fresh tick
    tickSound.play().catch(function () {}); // If the file is missing or blocked, the page still works

    // TARGET_MS falls on a whole second, so the digits change exactly on each second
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
    audio.play().catch(function () {}); // Start music inside the click, so the browser allows it
    tick();
    closeButton.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    stopTimer(); // No timer runs while the overlay is closed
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
      // Keep keyboard focus inside the overlay: its only control is the close button
      event.preventDefault();
      closeButton.focus();
    }
  });
})();
