/* =============================================
   STOPWATCH — Task 02
   js/script.js

   HOW IT WORKS (quick overview)
   ─────────────────────────────
   • We do NOT rely on setInterval alone to track
     elapsed time, because setInterval drifts.
   • Instead we store a "start timestamp" using
     performance.now() and calculate the elapsed
     time on every tick.  This keeps the display
     pixel-perfect even after hours of running.

   SECTIONS
   1.  Grab DOM elements
   2.  State variables
   3.  Helper – format ms → "HH:MM:SS.ms"
   4.  Helper – update the on-screen display
   5.  Helper – animate the SVG ring
   6.  Core – Start / Pause logic
   7.  Core – Lap recording
   8.  Core – Reset
   9.  Attach event listeners
   ============================================= */


/* ─────────────────────────────────────────────
   1. GRAB DOM ELEMENTS
   Cache every element we'll touch so we don't
   query the DOM hundreds of times per second.
   ───────────────────────────────────────────── */

// Timer display segments
const elHours   = document.getElementById('hours');
const elMinutes = document.getElementById('minutes');
const elSeconds = document.getElementById('seconds');
const elMillis  = document.getElementById('millis');

// SVG progress ring
const ringProgress = document.getElementById('ringProgress');

// Buttons
const btnStartPause = document.getElementById('btnStartPause');
const btnLap        = document.getElementById('btnLap');
const btnReset      = document.getElementById('btnReset');

// Lap list area
const lapsList      = document.getElementById('lapsList');
const lapsEmpty     = document.getElementById('lapsEmpty');


/* ─────────────────────────────────────────────
   2. STATE VARIABLES
   These track everything the stopwatch needs to
   know at any moment.
   ───────────────────────────────────────────── */

let isRunning   = false;        // is the timer currently ticking?
let startTime   = 0;            // performance.now() when we last hit Start
let elapsedTime = 0;            // total ms accumulated before this run
let intervalId  = null;         // ID returned by setInterval (for clearing)
let laps        = [];           // array of lap objects { split, total }
let lastLapTime = 0;            // total ms at the moment of the last lap

// SVG ring math
// circumference = 2 * π * radius  (radius = 88 from the SVG)
const RING_CIRCUMFERENCE = 2 * Math.PI * 88;  // ≈ 553.0


/* ─────────────────────────────────────────────
   3. HELPER — FORMAT MILLISECONDS
   Converts a raw ms number into an object with
   zero-padded strings: { hh, mm, ss, ms }
   
   Example:  formatTime(3661050)
             → { hh:"01", mm:"01", ss:"01", ms:"05" }
   ───────────────────────────────────────────── */
function formatTime(totalMs) {
  // Break total milliseconds into each unit
  const ms  = Math.floor(totalMs % 1000) / 10;   // keep two digits (centiseconds)
  const sec = Math.floor((totalMs / 1000) % 60);
  const min = Math.floor((totalMs / 60000) % 60);
  const hr  = Math.floor(totalMs / 3600000);

  // Pad every value to two digits with leading zeros
  return {
    hh: String(hr)  .padStart(2, '0'),
    mm: String(min) .padStart(2, '0'),
    ss: String(sec) .padStart(2, '0'),
    ms: String(Math.floor(ms)).padStart(2, '0')
  };
}


/* ─────────────────────────────────────────────
   4. HELPER — UPDATE THE ON-SCREEN DISPLAY
   Writes the formatted strings into the four
   <span> elements.  Called ~100× per second while
   the timer is running.
   ───────────────────────────────────────────── */
function updateDisplay(totalMs) {
  const { hh, mm, ss, ms } = formatTime(totalMs);
  elHours  .textContent = hh;
  elMinutes.textContent = mm;
  elSeconds.textContent = ss;
  elMillis .textContent = ms;
}


/* ─────────────────────────────────────────────
   5. HELPER — ANIMATE THE SVG RING
   The ring completes one full cycle every 60 s
   (one minute).  We map the current seconds +
   fraction into a stroke-dashoffset value.
   ───────────────────────────────────────────── */
function updateRing(totalMs) {
  // How far through the current minute are we? (0 – 1)
  const fractionOfMinute = (totalMs % 60000) / 60000;

  // dashoffset: full circle = CIRCUMFERENCE, zero = empty
  // We subtract from the circumference to "fill" clockwise.
  const offset = RING_CIRCUMFERENCE * (1 - fractionOfMinute);

  ringProgress.style.strokeDashoffset = offset;
}


/* ─────────────────────────────────────────────
   6. CORE — START / PAUSE
   Toggle between running and paused states.
   Uses performance.now() for drift-free timing.
   ───────────────────────────────────────────── */
function startPause() {

  if (isRunning) {
    // ── PAUSE ──
    // Save how much time has elapsed so far
    elapsedTime += performance.now() - startTime;

    // Stop the repeating tick
    clearInterval(intervalId);
    intervalId = null;

    // Flip UI into "paused" state
    isRunning = false;
    btnStartPause.textContent = 'START';
    btnStartPause.classList.remove('running');   // CSS colour swap
    btnLap.disabled = true;                      // can't lap while paused

  } else {
    // ── START (or resume) ──
    // Record the current timestamp as our reference point
    startTime = performance.now();

    // Tick every 10 ms (≈ 100 fps – smooth display)
    intervalId = setInterval(() => {
      // Current elapsed = previously accumulated + time since last Start
      const now = elapsedTime + (performance.now() - startTime);
      updateDisplay(now);
      updateRing(now);
    }, 10);

    // Flip UI into "running" state
    isRunning = true;
    btnStartPause.textContent = 'PAUSE';
    btnStartPause.classList.add('running');      // CSS colour swap
    btnLap.disabled   = false;                   // allow lapping
    btnReset.disabled = false;                   // allow reset while running
  }
}


/* ─────────────────────────────────────────────
   7. CORE — LAP RECORDING
   Captures the current total time, calculates
   the split (time since last lap), appends a new
   row to the lap list, and highlights the fastest
   split seen so far.
   ───────────────────────────────────────────── */
function recordLap() {
  // Only record if the timer is actually running
  if (!isRunning) return;

  // Current total elapsed time in ms
  const totalMs = elapsedTime + (performance.now() - startTime);

  // Split = time since the previous lap (or since start)
  const splitMs = totalMs - lastLapTime;

  // Remember this lap's total for next split calculation
  lastLapTime = totalMs;

  // Push the new lap into our array
  laps.push({ split: splitMs, total: totalMs });

  // ── Build the DOM row ──
  const li = document.createElement('li');
  li.className = 'lap-item';

  // Lap number badge
  const numSpan = document.createElement('span');
  numSpan.className   = 'lap-number';
  numSpan.textContent = String(laps.length).padStart(2, '0');

  // Split time
  const splitSpan = document.createElement('span');
  splitSpan.className   = 'lap-split';
  splitSpan.textContent = formatTimeDisplay(splitMs);

  // Total time
  const totalSpan = document.createElement('span');
  totalSpan.className   = 'lap-total';
  totalSpan.textContent = formatTimeDisplay(totalMs);

  // Assemble and insert at the TOP of the list
  li.appendChild(numSpan);
  li.appendChild(splitSpan);
  li.appendChild(totalSpan);
  lapsList.insertBefore(li, lapsList.firstChild);

  // Hide the "no laps" message now that we have at least one
  lapsEmpty.style.display = 'none';

  // ── Highlight the fastest split ──
  highlightFastestLap();
}


/* ─────────────────────────────────────────────
   HELPER — formatTimeDisplay
   Like formatTime, but returns a single string
   "MM:SS.ms" for the lap table columns.
   (Hours are omitted to keep columns compact;
    if total ever exceeds 59:59 we add hours.)
   ───────────────────────────────────────────── */
function formatTimeDisplay(totalMs) {
  const { hh, mm, ss, ms } = formatTime(totalMs);
  // Show hours only when non-zero
  if (hh !== '00') return `${hh}:${mm}:${ss}.${ms}`;
  return `${mm}:${ss}.${ms}`;
}


/* ─────────────────────────────────────────────
   HELPER — highlightFastestLap
   Finds the lap with the smallest split time and
   adds the .fastest CSS class to its <li>.
   Removes the class from all other items first.
   ───────────────────────────────────────────── */
function highlightFastestLap() {
  // Find the minimum split value
  const minSplit = Math.min(...laps.map(l => l.split));

  // Walk through every <li> in the list
  const items = lapsList.querySelectorAll('.lap-item');

  // laps are inserted at the top, so the DOM order is
  // reversed compared to the array.  We reverse-index.
  items.forEach((li, domIndex) => {
    // Map DOM index back to array index
    const arrayIndex = laps.length - 1 - domIndex;
    if (laps[arrayIndex].split === minSplit) {
      li.classList.add('fastest');
    } else {
      li.classList.remove('fastest');
    }
  });
}


/* ─────────────────────────────────────────────
   8. CORE — RESET
   Stops the timer and wipes everything back to
   the initial zero state.
   ───────────────────────────────────────────── */
function reset() {
  // Stop the interval if it's still ticking
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  // Zero out all state
  isRunning   = false;
  elapsedTime = 0;
  startTime   = 0;
  lastLapTime = 0;
  laps        = [];

  // Reset the display to 00:00:00.00
  updateDisplay(0);

  // Reset the SVG ring to fully empty
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE;

  // Reset button labels & disabled states
  btnStartPause.textContent = 'START';
  btnStartPause.classList.remove('running');
  btnLap.disabled   = true;
  btnReset.disabled = true;

  // Clear the lap list DOM
  lapsList.innerHTML = '';

  // Show the empty-state message again
  lapsEmpty.style.display = 'block';
}


/* ─────────────────────────────────────────────
   9. ATTACH EVENT LISTENERS
   Wire each button to its handler function.
   ───────────────────────────────────────────── */
btnStartPause.addEventListener('click', startPause);
btnLap       .addEventListener('click', recordLap);
btnReset     .addEventListener('click', reset);

/* ── Initial ring state ──
   Make sure the ring starts fully "empty" (offset = circumference)
   on page load, even before JS runs the first tick. */
ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE;
