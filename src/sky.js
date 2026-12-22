/* The palette for the real hour in Buenos Aires. Inlined before the hero so the first paint is already right. */
(function(){
  'use strict';
  var html = document.documentElement;
  var BA_TZ = 'America/Argentina/Buenos_Aires';

  /* ---------- hour override for previewing: ?ba=HH ---------- */
  var forced = null;
  try{ var m = /[?&]ba=(\d{1,2})/.exec(location.search); if(m) forced = Math.min(23, parseInt(m[1],10)); }catch(e){}

  function partsIn(tz, d){
    try{
      var f = new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:tz});
      var p = f.formatToParts(d), o = {};
      p.forEach(function(x){ o[x.type] = x.value; });
      return {h: parseInt(o.hour,10) % 24, m: parseInt(o.minute,10)};
    }catch(e){ return {h: d.getHours(), m: d.getMinutes()}; }
  }
  function two(n){ return (n<10?'0':'')+n; }
  function baNow(){
    var d = new Date(), p = partsIn(BA_TZ, d);
    if(forced !== null) p.h = forced;
    return p;
  }

  /* ---------- palette by hour ---------- */
  var STATES = {
    night:   {sky1:'#0A0E22',sky2:'#1D1A40',horizon:'#3E2C3C',plaster:'#2B2637',plaster2:'#241F30',slab:'#181423',frame:'#15111F',sill:'#3A3348',glass:'#111328',glass2:'#1C2040',ink:'#F1E9DC',dim:'#AEA6BE',rule:'rgba(241,233,220,.16)',lamp:'#F0A64A','lamp-glow':'rgba(240,166,74,.55)',sign:'#F2B45C',walk:'#2A2735','walk-line':'#1E1B28',curb:'#4A4458',asphalt:'#141220',bar:'rgba(10,14,34,.82)',stars:1,moon:1,'lit-boost':1},
    dawn:    {sky1:'#1B2150',sky2:'#7A5375',horizon:'#E6A377',plaster:'#3C3448',plaster2:'#322B3D',slab:'#231D2E',frame:'#1C1727',sill:'#544A62',glass:'#2A2B4E',glass2:'#4A4270',ink:'#F6EEE0',dim:'#C4B8CC',rule:'rgba(246,238,224,.18)',lamp:'#F0A64A','lamp-glow':'rgba(240,166,74,.4)',sign:'#F5C079',walk:'#39323F','walk-line':'#2A2431',curb:'#5A5165',asphalt:'#1E1A28',bar:'rgba(27,33,80,.82)',stars:.35,moon:.6,'lit-boost':.8},
    day:     {sky1:'#6FA8DC',sky2:'#BDD6EA',horizon:'#E6ECF0',plaster:'#DCD2C4',plaster2:'#C6BAAA',slab:'#9E9081',frame:'#5C5148',sill:'#B3A697',glass:'#5C7291',glass2:'#8AA3BF',ink:'#1E1A2A',dim:'#5C5468',rule:'rgba(30,26,42,.16)',lamp:'#B8792A','lamp-glow':'rgba(184,121,42,0)',sign:'#7A4E14',walk:'#B9B0A3','walk-line':'#9E958A',curb:'#8B8073',asphalt:'#4B4A52',bar:'rgba(189,214,234,.82)',stars:0,moon:0,'lit-boost':.45},
    dusk:    {sky1:'#1F2352',sky2:'#7B4A66',horizon:'#E48D4C',plaster:'#3A3040',plaster2:'#2F2735',slab:'#201A28',frame:'#191420',sill:'#54485C',glass:'#2A2748',glass2:'#5A4270',ink:'#F3EBDD',dim:'#C0B3C4',rule:'rgba(243,235,221,.18)',lamp:'#F0A64A','lamp-glow':'rgba(240,166,74,.5)',sign:'#F5C079',walk:'#332C3A','walk-line':'#251F2C',curb:'#564C60',asphalt:'#1B1725',bar:'rgba(31,35,82,.82)',stars:.45,moon:.8,'lit-boost':.9},
    evening: {sky1:'#0E1230',sky2:'#2B2150',horizon:'#5A3A48',plaster:'#2F2940',plaster2:'#272236',slab:'#1A1526',frame:'#161222',sill:'#3F374F',glass:'#141630',glass2:'#22224A',ink:'#F1E9DC',dim:'#B3AAC2',rule:'rgba(241,233,220,.16)',lamp:'#F0A64A','lamp-glow':'rgba(240,166,74,.55)',sign:'#F2B45C',walk:'#2B2839','walk-line':'#1F1C2B',curb:'#4C465A',asphalt:'#151223',bar:'rgba(14,18,48,.82)',stars:.85,moon:1,'lit-boost':1}
  };
  function stateFor(h){
    if(h < 5) return 'night';
    if(h < 7) return 'dawn';
    if(h < 18) return 'day';
    if(h < 20) return 'dusk';
    return 'evening';
  }
  var currentState = null;
  function applyState(name){
    if(name === currentState) return;
    currentState = name;
    var s = STATES[name];
    for(var k in s){ html.style.setProperty('--'+k, String(s[k])); }
    html.setAttribute('data-state', name);
  }
  applyState(stateFor(baNow().h));
  window.__sky = {forced: forced, partsIn: partsIn, two: two, baNow: baNow, stateFor: stateFor, applyState: applyState};
})();
