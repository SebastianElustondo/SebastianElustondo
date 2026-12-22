/* OLIVA — a full day of the real game, filmed frame by frame (scripts/oliva-film.mjs) and played as video,
   so the page stays light. One second of film is one hour of the day: the slider is the video's clock.
   Nothing downloads until the window is close to the screen; the rain is a second film, fetched on demand. */
(function () {
  'use strict';
  var root = document.getElementById('oliva');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var view = q('.ol-view'), sun = q('.ol-sun'), wet = q('.ol-wet');
  var range = q('.ol-range'), hh = q('.ol-hh'), run = q('.ol-run'), rain = q('.ol-rain');
  var OPEN = 8, HOURS = 16, film = sun, near = false, seen = false, held = false, want = null, done = false;
  if ((navigator.connection && navigator.connection.saveData) || matchMedia('(prefers-reduced-motion: reduce)').matches) held = true;

  function finish() {
    if (done) return;
    done = true;
    root.dispatchEvent(new CustomEvent('toy:done', { bubbles: true, detail: { toy: 'oliva' } }));
  }
  function clock(v) {
    var m = Math.round(v * 60) % 1440, h = Math.floor(m / 60);
    m = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function show(hour) {
    hh.textContent = clock(Math.round(hour * 4) / 4);
    range.setAttribute('aria-valuetext', hh.textContent);
  }
  function at(v) { return Math.min(v - OPEN, HOURS - 0.05); }
  function load(v) {
    if (v.error) { v.load(); return; }
    if (v.src) return;
    var tries = 0;
    v.src = v.getAttribute(view.clientWidth > 700 ? 'data-src' : 'data-small');
    v.addEventListener('loadedmetadata', function () { v.currentTime = at(+range.value); });
    v.addEventListener('canplay', play);
    /* a dropped connection leaves the poster up: try again on its own, and once more on the next touch */
    v.addEventListener('error', function () { if (tries++ < 4) setTimeout(function () { if (v.error) v.load(); }, 800 * tries); });
    v.addEventListener('seeked', function () {
      if (v === film) { sun.classList.toggle('on', true); wet.classList.toggle('on', v === wet); }
      if (want !== null && v === film) { var t = want; want = null; v.currentTime = t; }
    });
  }
  function play() {
    run.textContent = held ? 'Let the day run' : 'Stop the clock';
    if (film.readyState < 2) return;
    if (held || !seen || document.hidden) film.pause();
    else if (film.paused) { var p = film.play(); if (p) p.catch(function () { held = true; run.textContent = 'Let the day run'; }); }
  }
  /* follow the film with the slider, only while it plays */
  function follow() {
    if (film.paused) return;
    var hour = OPEN + film.currentTime;
    range.value = hour;
    show(hour);
    requestAnimationFrame(follow);
  }
  sun.addEventListener('playing', follow);
  wet.addEventListener('playing', follow);

  range.addEventListener('input', function () {
    held = true;
    load(film);
    play();
    show(+range.value);
    if (film.readyState > 0) { if (film.seeking) want = at(+range.value); else film.currentTime = at(+range.value); }
    finish();
  });
  /* the track moves in 3-minute steps so it glides; the keyboard gets half hours */
  range.addEventListener('keydown', function (e) {
    var d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key];
    if (!d) return;
    e.preventDefault();
    range.value = +range.value + d;
    range.dispatchEvent(new Event('input', { bubbles: true }));
  });
  run.addEventListener('click', function () { held = !held; load(film); play(); finish(); });
  rain.addEventListener('click', function () {
    var on = rain.getAttribute('aria-pressed') !== 'true', old = film;
    rain.setAttribute('aria-pressed', on ? 'true' : 'false');
    rain.textContent = on ? 'Stop the rain' : 'Make it rain';
    film = on ? wet : sun;
    want = null;
    old.pause();
    if (film.src) film.currentTime = at(+range.value); else load(film);
    play();
    finish();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting && !near) { near = true; if (!held) load(sun); }
    }, { rootMargin: '500px 0px' }).observe(view);
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; play(); }, { threshold: 0.25 }).observe(view);
  } else { seen = true; load(sun); }
  document.addEventListener('visibilitychange', play);
  play();
})();
