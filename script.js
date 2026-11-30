// inline search icon (dependency-free, works on every page)
const SEARCH_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m21 21-4.3-4.3"></path></svg>';

// theme
const root=document.documentElement, btn=document.getElementById('themeBtn');
const saved=localStorage.getItem('theme'); if(saved) root.setAttribute('data-theme',saved);
const setIcon=()=>{ if(btn) btn.textContent = root.getAttribute('data-theme')==='dark'?'🌙':'☀️'; };
setIcon();
if(btn) btn.addEventListener('click',()=>{
  const t=root.getAttribute('data-theme')==='dark'?'light':'dark';
  root.setAttribute('data-theme',t); localStorage.setItem('theme',t); setIcon();
});

// year
const yr=document.getElementById('yr'); if(yr) yr.textContent=new Date().getFullYear();

// mobile menu
const menuBtn=document.getElementById('menuBtn'), navLinks=document.getElementById('navLinks');
if(menuBtn && navLinks){
  const closeMenu=()=>{ navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false'); menuBtn.textContent='☰'; };
  menuBtn.addEventListener('click',()=>{
    const open=navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded',open); menuBtn.textContent=open?'✕':'☰';
  });
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
}

// scroll progress bar
const bar=document.getElementById('progress');
if(bar){
  const onScroll=()=>{ const h=document.documentElement;
    const sc=(h.scrollTop)/(h.scrollHeight-h.clientHeight); bar.style.width=(sc*100)+'%'; };
  document.addEventListener('scroll',onScroll,{passive:true}); onScroll();
}

// reveal on scroll
const io=new IntersectionObserver((es)=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// count-up
const animate=(el)=>{
  const end=parseFloat(el.dataset.count), pre=el.dataset.prefix||'', suf=el.dataset.suffix||'';
  const dur=1100, t0=performance.now();
  const step=(t)=>{ const p=Math.min((t-t0)/dur,1); const e=1-Math.pow(1-p,3);
    el.textContent=pre+Math.round(end*e)+suf; if(p<1)requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const cio=new IntersectionObserver((es)=>es.forEach(e=>{ if(e.isIntersecting){ animate(e.target); cio.unobserve(e.target);} }),{threshold:.6});
document.querySelectorAll('.num[data-count]').forEach(el=>cio.observe(el));

// ---- Intent-aware search ----
// Each entry carries synonyms/intent words in `k` so meaning-based queries match,
// not just literal page text.
const SEARCH_INDEX=[
  {t:"AI agent skills", p:"impact.html", s:"Usecase-centric Cursor skills for Payments drafting, terminology gates, training teammates.",
   k:"ai agents skills cursor usecase payments drafting automation prompt engineering industry"},
  {t:"API Changelog automation", p:"impact.html", s:"OpenAPI delta to automatic draft PRs — manual changelog reinvented.",
   k:"api changelog openapi automation generate-api-changelog pull request monthly release"},
  {t:"Payments documentation", p:"impact.html", s:"Stripe Adyen Mollie dLocal hubs, Payment Optimization, chargebacks, transaction sync.",
   k:"payments stripe adyen mollie dlocal razorpay chargeback optimization gateways apm"},
  {t:"Featured live docs", p:"work.html", s:"Public Chargebee Payments hubs and deep pages for hiring reviews.",
   k:"work artifacts portfolio proof links documentation"},
  {t:"Pendo & audits", p:"impact.html", s:"In-product guides plus Beta/EAP and unsupported accuracy audits.",
   k:"pendo audits accuracy aeo beta eap unsupported terminology"},
  {t:"How I work", p:"approach.html", s:"AI skills, docs-as-code, release ops, audits for modern TW roles.",
   k:"approach how I work docs as code ai agents"},
  {t:"Skills toolbox", p:"skills.html", s:"Cursor, OpenAPI, Git, Pendo, Trainn, Python.",
   k:"skills tools stack"},
  {t:"Career journey", p:"experience.html", s:"Chargebee Senior TW India Remote, Casepoint, Matrix, Parul University.",
   k:"experience journey career india remote resume"},
  {t:"Contact", p:"index.html", s:"Email and LinkedIn — India Remote Senior TW+.",
   k:"contact email linkedin hire remote india"}
];

(function setupSearch(){
  const navRight=document.querySelector('.nav-right');
  if(!navRight) return;
  // trigger button
  const sBtn=document.createElement('button');
  sBtn.className='toggle'; sBtn.id='searchBtn'; sBtn.setAttribute('aria-label','Search'); sBtn.innerHTML=SEARCH_SVG;
  navRight.insertBefore(sBtn, navRight.firstChild);
  // overlay
  const ov=document.createElement('div');
  ov.className='search-overlay'; ov.id='searchOverlay';
  ov.innerHTML=
    '<div class="search-modal" role="dialog" aria-label="Search">'
    +'<div class="search-top"><span class="si">'+SEARCH_SVG+'</span>'
    +'<input class="search-input" id="searchInput" type="text" placeholder="Search by topic or question — e.g. “how do you cut support cost?”" autocomplete="off">'
    +'<span class="search-esc">Esc</span></div>'
    +'<div class="search-results" id="searchResults"></div>'
    +'<div class="search-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span><span><kbd>↵</kbd> to open</span><span>Tip: ask in plain words</span></div>'
    +'</div>';
  document.body.appendChild(ov);
  const input=ov.querySelector('#searchInput'), results=ov.querySelector('#searchResults');
  let sel=-1, current=[];

  const open=()=>{ ov.classList.add('open'); input.value=''; render(''); input.focus(); };
  const close=()=>{ ov.classList.remove('open'); sel=-1; };
  sBtn.addEventListener('click',open);
  ov.addEventListener('click',e=>{ if(e.target===ov) close(); });

  function score(entry, terms, q){
    let sc=0; const t=entry.t.toLowerCase(), k=entry.k.toLowerCase(), s=entry.s.toLowerCase();
    if(q.length>2 && (t.includes(q)||k.includes(q)||s.includes(q))) sc+=4;
    terms.forEach(term=>{
      if(!term) return;
      if(t.includes(term)) sc+=3;
      if(k.includes(term)) sc+=2;
      if(s.includes(term)) sc+=1;
    });
    return sc;
  }
  function render(q){
    q=q.trim().toLowerCase();
    const terms=q.split(/\s+/).filter(w=>w.length>1);
    let list;
    if(!q){ list=SEARCH_INDEX.slice(0,8); }
    else{
      list=SEARCH_INDEX.map(e=>({e,sc:score(e,terms,q)})).filter(x=>x.sc>0)
        .sort((a,b)=>b.sc-a.sc).slice(0,8).map(x=>x.e);
    }
    current=list; sel=-1;
    if(!list.length){ results.innerHTML='<div class="search-empty">No matches. Try a topic like “AI”, “leadership”, “metrics”, or “support cost”.</div>'; return; }
    results.innerHTML=list.map((e,i)=>
      '<a class="search-result" data-i="'+i+'" href="'+e.p+'">'
      +'<div class="r-page">'+e.p.replace('.html','').replace('index#','').replace('#',' › ')+'</div>'
      +'<div class="r-title">'+e.t+'</div><div class="r-snip">'+e.s+'</div></a>').join('');
  }
  function move(d){
    if(!current.length) return;
    sel=(sel+d+current.length)%current.length;
    results.querySelectorAll('.search-result').forEach((el,i)=>el.classList.toggle('sel',i===sel));
    const cur=results.querySelector('.sel'); if(cur) cur.scrollIntoView({block:'nearest'});
  }
  input.addEventListener('input',()=>render(input.value));
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){ e.preventDefault(); move(1); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); move(-1); }
    else if(e.key==='Enter'){ const target=current[sel<0?0:sel]; if(target) window.location.href=target.p; }
    else if(e.key==='Escape'){ close(); }
  });
  document.addEventListener('keydown',e=>{
    if((e.key==='/'|| (e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey))) && !ov.classList.contains('open')){
      const tag=(document.activeElement&&document.activeElement.tagName)||'';
      if(tag==='INPUT'||tag==='TEXTAREA') return;
      e.preventDefault(); open();
    } else if(e.key==='Escape'){ close(); }
  });
})();

// active-section highlighting (index page only)
if(navLinks){
  const linkMap={};
  navLinks.querySelectorAll('a[href^="#"]').forEach(a=>linkMap[a.getAttribute('href').slice(1)]=a);
  if(Object.keys(linkMap).length){
    const secObs=new IntersectionObserver((es)=>es.forEach(e=>{
      const a=linkMap[e.target.id]; if(!a) return;
      if(e.isIntersecting){ Object.values(linkMap).forEach(x=>x.classList.remove('active')); a.classList.add('active'); }
    }),{rootMargin:'-45% 0px -50% 0px'});
    ['impact','work-approach','work-samples','vision','leadership','journey','skills','contact'].forEach(id=>{
      const el=document.getElementById(id); if(el) secObs.observe(el);
    });
  }
}

// make preview tiles clickable — whole card navigates to its section's detail page,
// while real links inside the card keep working (no nested <a>), keyboard-accessible.
document.querySelectorAll('section .card').forEach(card=>{
  if(card.tagName==='A' || card.closest('a')) return;      // already a link
  let href=card.dataset.href;                              // deep-link to the specific block
  if(!href){                                               // fallback: the section's detail page
    const sec=card.closest('section');
    const more=sec ? [...sec.querySelectorAll('a.more')].filter(a=>!a.closest('.card'))[0] : null;
    href=more ? more.getAttribute('href') : null;
  }
  if(!href) return;
  card.classList.add('clickable');
  card.setAttribute('role','link');
  card.setAttribute('tabindex','0');
  const go=()=>{ window.location.href=href; };
  card.addEventListener('click',e=>{ if(e.target.closest('a')) return; go(); });
  card.addEventListener('keydown',e=>{ if(e.key==='Enter' && !e.target.closest('a')){ e.preventDefault(); go(); } });
});

// smart "back": the top back-link returns the user to the exact page/section
// they came from (preserving scroll) when they navigated here from within the
// site; otherwise it falls back to its href (the homepage). The bottom
// page-nav back-link is left as an explicit link home.
(function smartBack(){
  let internal=false;
  try{
    const ref=document.referrer;
    internal = !!ref && new URL(ref).origin===location.origin && new URL(ref).href!==location.href;
  }catch(e){}
  if(!(internal && history.length>1)) return;
  document.querySelectorAll('.back-link').forEach(a=>{
    if(a.closest('.page-nav')) return;             // keep the footer link as an explicit "home"
    a.addEventListener('click',e=>{ e.preventDefault(); history.back(); });
  });
})();

// nav dropdowns: hover/focus opens on desktop (CSS); click/tap toggles for
// touch and keyboard, with click-outside to close. On mobile it's an accordion.
document.querySelectorAll('.nav-parent').forEach(p=>{
  p.addEventListener('click',e=>{
    e.preventDefault(); e.stopPropagation();
    const item=p.closest('.nav-item');
    const open=item.classList.toggle('open');
    p.setAttribute('aria-expanded', open?'true':'false');
    document.querySelectorAll('.nav-item.open').forEach(o=>{
      if(o!==item){ o.classList.remove('open'); const b=o.querySelector('.nav-parent'); if(b) b.setAttribute('aria-expanded','false'); }
    });
  });
});
document.addEventListener('click',e=>{
  if(e.target.closest('.nav-item')) return;
  document.querySelectorAll('.nav-item.open').forEach(o=>{ o.classList.remove('open'); const b=o.querySelector('.nav-parent'); if(b) b.setAttribute('aria-expanded','false'); });
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') document.querySelectorAll('.nav-item.open').forEach(o=>{ o.classList.remove('open'); const b=o.querySelector('.nav-parent'); if(b) b.setAttribute('aria-expanded','false'); }); });

// highlight the current page in the nav (top-level link and its dropdown parent)
(function markActiveNav(){
  const file=(location.pathname.split('/').pop()||'index.html');
  if(file==='index.html'||file==='') return;
  document.querySelectorAll('#navLinks a').forEach(a=>{
    if((a.getAttribute('href')||'').split('#')[0]===file){
      a.classList.add('active');
      const item=a.closest('.nav-item'); if(item){ const b=item.querySelector('.nav-parent'); if(b) b.classList.add('active'); }
    }
  });
})();

// render Lucide icons where the library is present (pages that load it)
if(window.lucide && typeof window.lucide.createIcons==='function'){
  try{ window.lucide.createIcons(); }catch(e){}
}
