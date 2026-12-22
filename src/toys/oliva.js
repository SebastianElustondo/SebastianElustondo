/* OLIVA — the real game, same build as the stores, in a same-origin iframe (public/oliva, see scripts/oliva.sh).
   Nothing loads until the visitor asks. The iframe takes no pointer events, so it never traps the page scroll;
   the controls below it drive the game through its own debug API. */
(function () {
  'use strict';
  var root = document.getElementById('oliva');
  if (!root) return;
  var q = function (s) { return root.querySelector(s); };
  var view = q('.ol-view'), open = q('.ol-open'), status = q('.ol-status'), desk = q('.ol-desk');
  var range = q('.ol-range'), hh = q('.ol-hh'), rain = q('.ol-rain');
  var frame = null, G = null, seen = true, done = false, slow = 0;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  function pause() { if (G && G.setPausa) G.setPausa('portfolio', !seen || document.hidden); }
  function fail() {
    clearTimeout(slow);
    if (frame) { frame.remove(); frame = null; }
    G = null;
    view.setAttribute('data-phase', 'failed');
    status.textContent = "This browser couldn't open it. The full game is linked below.";
    finish();
  }
  function ready(game) {
    G = game;
    clearTimeout(slow);
    if (G.audio && G.audio.silenciar) G.audio.silenciar('portfolio', true);
    /* start with the room half full instead of an empty restaurant */
    try { G.sim.populate(0.6); G.spawnCustomers(4); } catch (e) {}
    setTimeout(function () {
      if (!G) return;
      view.setAttribute('data-phase', 'open');
      status.textContent = '';
      desk.hidden = false;
      if (document.activeElement === document.body) range.focus({ preventScroll: true });
      pause();
    }, 700);
  }
  open.addEventListener('click', function () {
    if (frame) return;
    view.setAttribute('data-phase', 'loading');
    status.textContent = 'Building every chair, plate and lamp from code. It takes about ten seconds…';
    frame = document.createElement('iframe');
    frame.title = 'Oliva, the restaurant, running live';
    frame.tabIndex = -1;
    frame.src = '/oliva/?scene=demo&nosave&lang=en&noui&time=' + range.value;
    frame.addEventListener('load', function () {
      var tries = 0;
      (function wait() {
        if (!frame) return;
        var g = null;
        try { g = frame.contentWindow.__GAME__; } catch (e) { return fail(); }
        if (g && g.ready && g.loop) { Promise.resolve(g.ready).then(function () { ready(g); }, fail); return; }
        if (tries++ > 240) return fail();
        setTimeout(wait, 100);
      })();
    });
    view.insertBefore(frame, open);
    slow = setTimeout(function () { status.textContent = 'Almost there, seating the guests…'; slow = setTimeout(fail, 50000); }, 10000);
  });

  range.addEventListener('input', function () {
    hh.textContent = clock(+range.value);
    range.setAttribute('aria-valuetext', hh.textContent);
    if (G) G.setTime(+range.value % 24);
    finish();
  });
  q('.ol-crowd').addEventListener('click', function () { if (G) G.spawnCustomers(10); finish(); });
  q('.ol-turn').addEventListener('click', function () { if (G) G.camera.rotate(1); finish(); });
  rain.addEventListener('click', function () {
    var on = rain.getAttribute('aria-pressed') !== 'true';
    rain.setAttribute('aria-pressed', on ? 'true' : 'false');
    rain.textContent = on ? 'Stop the rain' : 'Make it rain';
    if (G && G.env && G.env.setWeather) G.env.setWeather(on ? 'rain' : 'clear', still);
    finish();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; pause(); }).observe(view);
  }
  document.addEventListener('visibilitychange', pause);
})();
