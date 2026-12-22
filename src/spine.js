(function(){
  'use strict';
  var html = document.documentElement;
  var sky = window.__sky, forced = sky.forced, partsIn = sky.partsIn, two = sky.two, baNow = sky.baNow;

  /* ---------- clocks + the dry line ---------- */
  var youTz = null;
  try{ youTz = Intl.DateTimeFormat().resolvedOptions().timeZone || null; }catch(e){}
  var whereEl = document.getElementById('clock-you-where');
  var city = youTz ? youTz.split('/').pop().replace(/_/g,' ') : 'Where you are';
  if(forced !== null) city = 'Where you are';
  var sameClock = false;
  function dryLine(h, t, diffH){
    var where = '';
    if(sameClock) where = ' Same clock as you.';
    else if(diffH !== null && diffH !== 0){ var a = Math.abs(diffH); where = ' ' + (a===1?'One hour':a+' hours') + (diffH>0?' ahead of you.':' behind you.'); }
    var line;
    if(h < 6)       line = "It's "+t+" here. Late, even for me. Leave a note, I read mail in the morning.";
    else if(h < 9)  line = "It's "+t+" here. Coffee, then code.";
    else if(h < 18) line = "It's "+t+" here. Working hours, and most of them overlap with yours if you're in the Americas.";
    else if(h < 20) line = "It's "+t+" here. The lights upstairs are about to come on.";
    else            line = "It's "+t+" here. This is when the things upstairs get built.";
    return line + where;
  }
  var youEl = document.getElementById('clock-you'), baEl = document.getElementById('clock-ba'), dryEl = document.getElementById('dry');
  function tick(){
    var d = new Date();
    var you = partsIn(youTz || undefined, d);
    var ba = baNow();
    var t = two(ba.h)+':'+two(ba.m);
    youEl.textContent = two(you.h)+':'+two(you.m);
    baEl.textContent = t;
    var diff = null;
    if(forced === null){
      diff = (ba.h*60+ba.m) - (you.h*60+you.m);
      if(diff > 720) diff -= 1440; if(diff < -720) diff += 1440;
      diff = Math.round(diff/60);
      sameClock = (diff === 0);
    }
    whereEl.textContent = sameClock ? 'You, same clock' : city;
    dryEl.textContent = dryLine(ba.h, t, diff);
    sky.applyState(sky.stateFor(ba.h));
  }
  tick();
  setInterval(tick, 10000);

  /* ---------- the block: a glazed top floor (Oliva) over 6 floors x 5 windows; build.py writes them dark, this lights them ---------- */
  var COLS = ['A','B','C','D','E'];
  var LIT = {
    oliva: {floor:7,col:-1,name:'Oliva',kind:'3D game',say:'Open a restaurant',bg:'#101B33',glow:'#ffc46b',ink:'#F2B45C',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M10 22 L40 8 L70 22" fill="none" stroke="#F2B45C" stroke-width="3" stroke-linejoin="round"/><path d="M12 24 h56 v8 a7 7 0 0 1 -14 0 a7 7 0 0 1 -14 0 a7 7 0 0 1 -14 0 a7 7 0 0 1 -14 0 Z" fill="#B5432F" stroke="#F6EAD2" stroke-width="1.5"/><path d="M26 24 v8 a7 7 0 0 0 14 0 v-8 Z M54 24 v8 a7 7 0 0 0 14 0 v-8 Z" fill="#F6EAD2"/><rect x="16" y="42" width="48" height="12" fill="#F2B45C"/><rect x="34" y="40" width="12" height="14" fill="#3B2318"/></svg>'},
    nutremis:{floor:6,col:1,name:'Nutremis',kind:'health SaaS',say:'Read a patient\u2019s chart as four people',bg:'#EAF0F6',glow:'#8fe6dc',ink:'#0F2D4A',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><circle cx="24" cy="13" r="7" fill="#0F2D4A"/><circle cx="56" cy="13" r="7" fill="#2EC4B6"/><rect x="17" y="23" width="14" height="31" rx="7" fill="#0F2D4A"/><rect x="49" y="23" width="14" height="31" rx="7" fill="#2EC4B6"/><path d="M20 25 Q26 21 33 27 L62 46 Q60 54 54 54 L27 32" fill="#2B6F8F" opacity=".85"/></svg>'},
    pulso: {floor:2,col:1,name:'Pulso',kind:'arcade',say:'Catch a heartbeat',bg:'#06090a',glow:'#39ff8f',ink:'#39ff8f',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="12" y="8" width="56" height="34" rx="2" fill="none" stroke="#39ff8f" stroke-width="3"/><polyline points="18,26 30,26 35,16 41,36 46,22 50,26 62,26" fill="none" stroke="#39ff8f" stroke-width="2.5" stroke-linejoin="round"/><rect x="34" y="44" width="12" height="6" fill="#39ff8f"/><rect x="24" y="50" width="32" height="3" fill="#39ff8f"/></svg>'},
    trazo: {floor:5,col:3,name:'TrazoLoco',kind:'multiplayer',say:'Draw a bicycle in 80 seconds',bg:'#f7f3e9',glow:'#ffe3ae',ink:'#2b2620',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M8 48 L8 16 Q24 10 40 16 L40 48 Q24 42 8 48 Z" fill="#fff" stroke="#2b2620" stroke-width="2.5"/><path d="M40 16 Q56 10 72 16 L72 48 Q56 42 40 48 Z" fill="#fff" stroke="#2b2620" stroke-width="2.5"/><circle cx="22" cy="34" r="6" fill="none" stroke="#d23b2f" stroke-width="2"/><circle cx="58" cy="34" r="6" fill="none" stroke="#2f6bd2" stroke-width="2"/><path d="M22 34 L34 22 L46 34 L58 34 M34 22 L44 22" fill="none" stroke="#2b2620" stroke-width="2"/><rect x="60" y="4" width="4" height="22" transform="rotate(35 62 15)" fill="#e0b52c" stroke="#2b2620" stroke-width="1.5"/></svg>'},
    quovra:{floor:4,col:0,name:'Quovra',kind:'SaaS platform',say:"Switch a barbershop's business on",bg:'#171310',glow:'#7fc99a',ink:'#F1EAE0',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="14" y="10" width="52" height="32" rx="2" fill="#221c17" stroke="#F1EAE0" stroke-width="2.5"/><rect x="18" y="14" width="44" height="24" fill="#2b241e"/><rect x="22" y="18" width="18" height="3" fill="#F1EAE0" opacity=".85"/><rect x="22" y="24" width="30" height="2" fill="#F1EAE0" opacity=".45"/><rect x="22" y="29" width="24" height="2" fill="#F1EAE0" opacity=".45"/><circle cx="56" cy="20" r="3.5" fill="#5FBF86"/><rect x="8" y="44" width="64" height="4" rx="1" fill="#F1EAE0"/></svg>'},
    reachr:{floor:3,col:2,name:'Reachr',kind:'CRM',say:'Collect a debt by dragging it',bg:'#FAF7F0',glow:'#cfe6c9',ink:'#2E6B4B',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="30" y="6" width="22" height="44" rx="4" fill="#fff" stroke="#2E6B4B" stroke-width="2.5"/><rect x="34" y="12" width="14" height="28" fill="#DCEBDD"/><circle cx="41" cy="45" r="1.8" fill="#2E6B4B"/><path d="M22 20 Q14 28 22 36" fill="none" stroke="#2E6B4B" stroke-width="2.5"/><path d="M58 20 Q66 28 58 36" fill="none" stroke="#2E6B4B" stroke-width="2.5"/><path d="M15 15 Q4 28 15 41" fill="none" stroke="#2E6B4B" stroke-width="2" opacity=".5"/><path d="M65 15 Q76 28 65 41" fill="none" stroke="#2E6B4B" stroke-width="2" opacity=".5"/></svg>'},
    cobro: {floor:2,col:4,name:'¿Cuánto cobro?',kind:'tool',say:'Price your hour in pesos',bg:'#FAF7F0',glow:'#f7e2b0',ink:'#1C1813',
      svg:'<svg viewBox="0 0 80 60" aria-hidden="true"><rect x="16" y="6" width="48" height="48" fill="#fff" stroke="#1C1813" stroke-width="2.5"/><line x1="22" y1="18" x2="58" y2="18" stroke="#1C1813" stroke-width="2"/><line x1="22" y1="27" x2="50" y2="27" stroke="#1C1813" stroke-width="1.5" opacity=".6"/><line x1="22" y1="34" x2="54" y2="34" stroke="#1C1813" stroke-width="1.5" opacity=".6"/><line x1="22" y1="41" x2="46" y2="41" stroke="#1C1813" stroke-width="1.5" opacity=".6"/><text x="44" y="51" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="#1F7A45">$</text></svg>'}
  };
  function apt(w){ return w.floor+'º'+(w.col < 0 ? '' : ' '+COLS[w.col]); }
  var byPos = {};
  Object.keys(LIT).forEach(function(k){ var w = LIT[k]; byPos[w.floor+'-'+w.col] = k; });

  var floors = document.getElementById('floors');
  Array.prototype.forEach.call(floors.querySelectorAll('.floor'), function(row, i){
    Array.prototype.forEach.call(row.querySelectorAll('.win'), function(dark, c){
      var key = byPos[(6-i)+'-'+c];
      if(!key) return;
      var w = LIT[key], win = document.createElement('a');
      win.href = '#'+key;
      win.className = 'win lit';
      win.setAttribute('data-win', key);
      win.setAttribute('aria-label', apt(w)+'. '+w.say+'. '+w.name+', '+w.kind+'.');
      win.style.setProperty('--wc', w.bg);
      win.style.setProperty('--wg', w.glow);
      win.innerHTML = w.svg;
      dark.parentNode.replaceChild(win, dark);
    });
  });

  /* hover / focus: brighten the window, print its sentence, echo it in the directory */
  var caption = document.getElementById('caption');
  var defaultCaption = caption.textContent;
  var dir = document.getElementById('dir');
  function hot(key, on){
    document.querySelectorAll('[data-win="'+key+'"]').forEach(function(el){ el.classList.toggle('hot', on); });
    if(on){
      var w = LIT[key];
      caption.innerHTML = '<span class="apt">'+apt(w)+'</span><b>'+w.say+'</b><br>'+w.name+' · '+w.kind+'. Click to go in.';
    }else{
      caption.textContent = defaultCaption;
    }
  }
  function wire(root){
    root.addEventListener('mouseover', function(e){ var a = e.target.closest('[data-win]'); if(a) hot(a.getAttribute('data-win'), true); });
    root.addEventListener('mouseout',  function(e){ var a = e.target.closest('[data-win]'); if(a) hot(a.getAttribute('data-win'), false); });
    root.addEventListener('focusin',   function(e){ var a = e.target.closest('[data-win]'); if(a) hot(a.getAttribute('data-win'), true); });
    root.addEventListener('focusout',  function(e){ var a = e.target.closest('[data-win]'); if(a) hot(a.getAttribute('data-win'), false); });
  }
  wire(document.getElementById('block')); wire(dir);

  /* ---------- intercom ---------- */
  var DRAFTS = {
    role: {subject:'A remote role', body:"Hi Sebastián,\n\nI'm [name] at [company]. We're hiring a [role] on a remote team ([time zone]). Your years at Mercado Libre and Conekta, plus the products you ship on your own, caught my eye.\n\nCould we talk this week?\n\n[name]"},
    build:{subject:'A fixed-scope build', body:"Hi Sebastián,\n\nI need [what] built. Rough scope: [scope]. Budget range: [range]. Timeline: [when].\n\nWould you take it on, and what do you need from me to quote it?\n\n[name]"},
    talk: {subject:'Just saying hi', body:"Hi Sebastián,\n\nNo job, no brief. I found the building and [what caught your eye].\n\n[whatever is on your mind]\n\n[name]"}
  };
  var about = null;
  var msg = document.getElementById('msg'), led = document.getElementById('led'), hint = document.getElementById('ring-hint');
  var btns = document.querySelectorAll('.about button');
  function draft(key, what){
    about = key;
    btns.forEach(function(x){ x.setAttribute('aria-pressed', x.getAttribute('data-about') === key ? 'true' : 'false'); });
    msg.value = what ? DRAFTS[key].body.replace('[what]', what) : DRAFTS[key].body;
    led.classList.add('on');
    hint.textContent = 'line open';
    msg.focus({preventScroll: !!what});
    try{ msg.setSelectionRange(msg.value.indexOf('['), msg.value.indexOf(']')+1); }catch(e){}
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){ draft(b.getAttribute('data-about')); }); });
  document.querySelectorAll('[data-ring]').forEach(function(b){
    b.addEventListener('click', function(){
      document.getElementById('contact').scrollIntoView({block:'start'});
      draft('build', b.getAttribute('data-ring'));
    });
  });
  document.getElementById('intercom').addEventListener('submit', function(e){
    e.preventDefault();
    var subject = about ? DRAFTS[about].subject : 'Ringing from your portfolio';
    var body = msg.value.trim() || 'Hi Sebastián,\n\n';
    hint.textContent = 'ringing…';
    location.href = 'mailto:sebastianelustondo@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    setTimeout(function(){ hint.textContent = about ? 'line open' : 'pick one'; }, 1600);
  });

  /* the street lamp's cone starts at the lamp head, wherever the layout put it */
  function aimCone(){
    var g = document.getElementById('ground'), lamp = g.querySelector('.lamp'), cone = g.querySelector('.cone');
    var gr = g.getBoundingClientRect(), lr = lamp.getBoundingClientRect();
    cone.style.setProperty('--cx', ((lr.left + lr.width/2 - gr.left) / gr.width * 100).toFixed(2) + '%');
    cone.style.setProperty('--cy', ((lr.top - gr.top) / gr.height * 100).toFixed(2) + '%');
    var fi = document.querySelector('.foot-in'), fr = fi.getBoundingClientRect();
    fi.style.setProperty('--lampx', Math.round(lr.left + lr.width/2 - fr.left) + 'px');
  }
  aimCone();
  window.addEventListener('resize', aimCone);

  /* ---------- facts reveal + résumé mode (spine) ---------- */
  function reveal(section){
    if(!section) return;
    var facts = section.querySelector('.facts');
    if(!facts || !facts.hidden) return;
    facts.hidden = false;
    section.classList.add('is-done');
    var peek = section.querySelector('.peek');
    if(peek) peek.setAttribute('aria-expanded','true');
  }
  document.addEventListener('toy:done', function(e){
    var section = e.target.closest ? e.target.closest('.world') : null;
    reveal(section);
  });
  document.querySelectorAll('.peek').forEach(function(btn){
    btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click', function(){ reveal(btn.closest('.world')); });
  });
  var toggle = document.getElementById('cv-toggle');
  function setCV(on, scroll){
    html.classList.toggle('cv', on);
    if(toggle) toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    try{ localStorage.setItem('se-mode', on ? 'cv' : 'play'); }catch(err){}
    if(on){ document.querySelectorAll('.facts[hidden]').forEach(function(f){ f.hidden = false; }); }
    if(scroll){ window.scrollTo({top:0, behavior:'auto'}); }
    setTimeout(aimCone, 50);
  }
  if(toggle) toggle.addEventListener('click', function(){ setCV(!html.classList.contains('cv'), true); });
  document.querySelectorAll('[data-cv="on"]').forEach(function(b){ b.addEventListener('click', function(){ setCV(true, true); }); });
  var saved = null;
  try{ saved = localStorage.getItem('se-mode'); }catch(err){}
  if(saved === 'cv') setCV(true, false);
})();
