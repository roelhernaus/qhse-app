/* AppVoorVeiligheid - gedeeld thema (licht / donker / automatisch)
   Wordt door elke pagina in de app ingeladen. De keuze staat in localStorage
   ('avv_thema': 'licht' | 'donker' | 'auto') en geldt voor deze browser.
   De shell (qhse-shell.html) schrijft de keuze; alle open pagina's volgen direct
   via het 'storage'-event. Standaard is 'licht'. */
(function(){
  var SLEUTEL = 'avv_thema';

  function leesKeuze(){
    try{
      var v = localStorage.getItem(SLEUTEL);
      return (v === 'donker' || v === 'auto') ? v : 'licht';
    }catch(e){ return 'licht'; }
  }
  function systeemDonker(){
    try{ return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
    catch(e){ return false; }
  }
  function isDonker(){
    var k = leesKeuze();
    return k === 'donker' || (k === 'auto' && systeemDonker());
  }
  function pas(){
    var root = document.documentElement;
    root.classList.toggle('donker', isDonker());
  }

  // Beschikbaar voor de shell
  window.AVVThema = {
    sleutel: SLEUTEL,
    keuze: leesKeuze,
    isDonker: isDonker,
    zet: function(k){
      try{ localStorage.setItem(SLEUTEL, k); }catch(e){}
      pas();
    },
    pas: pas
  };

  // Ruimte onderaan: op telefoons valt anders tekst of een knop onder de onderrand of de onderbalk.
  // Niet voor de shell zelf en het oude beheerdersdashboard (die beheren hun eigen hoogte).
  var eigenHoogte = /qhse-shell\.html|qhse-beheerdersdashboard\.html/.test(location.pathname);
  var witruimte = eigenHoogte ? '' : [
    'body{ box-sizing:border-box; padding-bottom:calc(40px + env(safe-area-inset-bottom)); }',
    '.overlay{ padding-bottom:calc(20px + env(safe-area-inset-bottom)); }',
    '.overlay .paneel{ max-height:min(88vh, calc(100dvh - 40px)); }'
  ].join('\n');

  var css = [
    /* extra tinten die in licht gelijk blijven aan de oude vaste kleuren */
    ':root{ --bg-soft:#fafaf9; --bg-track:#eeeeee; --bg-hover:#f7f8f6; --bg-warn:#fbf0e2; --tekst-warn:#8a5416; --bg-info:#e8f0f7; --tekst-info:#2c5878; }',
    'html.donker{',
    '  color-scheme:dark;',
    '  --bg:#15181a; --card:#1e2225; --bg-card:#1e2225; --border:#2c3134;',
    '  --text:#f2f3f1; --text-soft:#a8ada9; --text-primary:#f2f3f1; --text-secondary:#a8ada9; --text-tertiary:#6d726e;',
    '  --bg-soft:#252a2d; --bg-track:#33393d; --bg-hover:#252a2d;',
    '  --bg-warn:#3a2d14; --tekst-warn:#e8b878; --bg-info:#1d2e3b; --tekst-info:#8fc0e6;',
    '  --amber:#d9a03a; --amber-dim:#3d3011;',
    '  --red:#e0564a; --red-dim:#3a1d1a;',
    '  --green:#2fae80; --green-dim:#12332a;',
    '  --blue:#6f9be0;',
    '}',
    'html.donker input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=file]):not([type=color]), html.donker select, html.donker textarea{ background-color:var(--bg); color:var(--text); border-color:var(--border); }',
    'html.donker input::placeholder, html.donker textarea::placeholder{ color:var(--text-soft); opacity:.7; }'
  ].join('\n') + '\n' + witruimte;

  var st = document.createElement('style');
  st.setAttribute('data-avv-thema', '1');
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  pas();

  // Andere vensters/frames (de shell) wijzigen de keuze
  window.addEventListener('storage', function(e){
    if(e.key === SLEUTEL || e.key === null) pas();
  });
  // Bij 'automatisch': meebewegen met de instelling van het apparaat
  try{
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var bijWijziging = function(){ if(leesKeuze() === 'auto') pas(); };
    if(mq.addEventListener) mq.addEventListener('change', bijWijziging);
    else if(mq.addListener) mq.addListener(bijWijziging);
  }catch(e){}
})();
