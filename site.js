const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Menu: full-screen panel on mobile (a link, Escape or a wide screen closes it; body scroll locks while open).
// Mega menus open on hover/focus on desktop (CSS); the chevron button toggles them for keyboard and touch.
document.querySelectorAll('.top').forEach(top=>{
  const b=top.querySelector('.menu-btn'),mms=[...top.querySelectorAll('.mm')];
  top.querySelectorAll('.links>a,.links>.mm').forEach((a,i)=>a.style.setProperty('--i',i));
  const shut=()=>mms.forEach(m=>{m.classList.remove('open');m.querySelector('.mm-b').setAttribute('aria-expanded',false)});
  const set=o=>{top.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';if(!o)shut()};
  b.onclick=()=>set(!top.classList.contains('open'));
  mms.forEach(m=>{const t=m.querySelector('.mm-b');t.onclick=()=>{const o=!m.classList.contains('open');shut();m.classList.toggle('open',o);t.setAttribute('aria-expanded',o)};
    m.addEventListener('mouseleave',()=>top.classList.remove('mm-off'))});
  top.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>{set(false);if(a.closest('.panel')){top.classList.add('mm-off');a.blur()}}));
  addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(top.classList.contains('open')){set(false);b.focus()}else{shut();top.classList.add('mm-off');document.activeElement?.blur()}});
  document.addEventListener('click',e=>{if(!top.contains(e.target))shut()});
  matchMedia('(min-width:961px)').addEventListener('change',e=>e.matches&&set(false));
});

// Parallax on every page: hero backgrounds, the shop photo, and content images (framed so edges never show).
// ponytail: offset is clamped inside each image's bleed (8% for backgrounds, scale 1.14 for framed images).
document.querySelectorAll('.sv .cols img,.split img,.ind-ph img').forEach(img=>{
  const w=document.createElement('div');w.className='pxw';img.before(w);w.append(img);
  if(img.hasAttribute('data-rv')){img.removeAttribute('data-rv');w.setAttribute('data-rv','')}
  img.dataset.par='.08';img.dataset.s='1.14';
});
document.querySelectorAll('.svc img').forEach(img=>{img.dataset.par='.06';img.dataset.s='1.16'}); // cards already clip their photo
const par=[...document.querySelectorAll('[data-par]')],heroTx=document.querySelector('.hero .wrap');
if(!calm){
  let t=0;const run=()=>{t=0;
    // read every position first, then write every transform: one layout per frame, not one per image
    const vh=innerHeight,rs=par.map(el=>el.parentNode.getBoundingClientRect()),hh=heroTx&&heroTx.parentNode.offsetHeight,sy=scrollY;
    par.forEach((el,i)=>{const r=rs[i];if(r.bottom<0||r.top>vh)return;
      const s=+(el.dataset.s||1),m=s>1?r.height*(s-1)/2*.9:r.height*.07,y=((r.top+r.height/2)-vh/2)*-(+el.dataset.par);
      el.style.transform=`translate3d(0,${Math.max(-m,Math.min(m,y)).toFixed(1)}px,0)${s>1?` scale(${s})`:''}`});
    // hero text drifts up and fades a little as the page scrolls away from it
    if(heroTx){const y=Math.min(sy,hh);heroTx.style.transform=`translate3d(0,${(y*-.12).toFixed(1)}px,0)`;heroTx.style.opacity=(1-y/hh*.6).toFixed(3)}
  };
  const tk=()=>t||(t=requestAnimationFrame(run));addEventListener('scroll',tk,{passive:true});addEventListener('resize',tk);tk();
}

// Map links. Android: geo: opens the default map app, or Android's own "Open with" chooser when several are installed.
// iPhone: iOS has no chooser for websites, so we show an iOS-style action sheet (like Yelp or OpenTable do). Each option is the app's
// universal link: it opens the installed app, or that map on the web if the app is missing. Desktop: Google Maps in a new tab.
// ponytail: add ?ios to the URL to preview the iPhone sheet on any device.
const ua=navigator.userAgent,droid=/Android/i.test(ua),ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||/[?&]ios(&|$)/.test(location.search);
const mapUrls=(ll,label,dir)=>({apple:`https://maps.apple.com/?${dir?'daddr':'ll'}=${ll}&q=${label}`,
  google:dir?`https://www.google.com/maps/dir/?api=1&destination=${ll}`:`https://www.google.com/maps/search/?api=1&query=${ll}`,
  waze:`https://waze.com/ul?ll=${ll}${dir?'&navigate=yes':''}`});
const setMapLink=(a,li,dir)=>{const ll=li.dataset.ll,name=li.querySelector('b').textContent,label=encodeURIComponent('Gottstein Corporation, '+name),u=mapUrls(ll,label,dir);
  a.href=droid?`geo:0,0?q=${ll}(${label})`:ios?u.apple:u.google;
  Object.assign(a.dataset,{mll:ll,mname:name,mdir:dir?1:''});
  if(droid||ios)a.removeAttribute('target')};
if(ios){
  const sh=document.createElement('div');sh.className='ios-sheet';sh.hidden=true;
  sh.innerHTML='<div class="ios-bg"></div><div class="ios-box" role="dialog" aria-modal="true" aria-labelledby="ios-t"><div class="ios-group"><p id="ios-t"></p><a data-p="apple">Apple Maps</a><a data-p="google">Google Maps</a><a data-p="waze">Waze</a></div><button type="button" class="ios-cancel">Cancel</button></div>';
  document.body.append(sh);let back=null;
  const close=()=>{sh.classList.remove('up');setTimeout(()=>sh.hidden=true,250);if(back)back.focus()};
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-mll]');if(!a)return;e.preventDefault();back=a;
    const d=a.dataset,u=mapUrls(d.mll,encodeURIComponent('Gottstein Corporation, '+d.mname),!!d.mdir);
    sh.querySelector('p').textContent=(d.mdir?'Directions to ':'Open ')+d.mname+' in';
    sh.querySelectorAll('.ios-group a').forEach(x=>x.href=u[x.dataset.p]);
    sh.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>sh.classList.add('up')));sh.querySelector('.ios-group a').focus({preventScroll:true})});
  sh.querySelector('.ios-bg').onclick=sh.querySelector('.ios-cancel').onclick=close;
  sh.querySelectorAll('.ios-group a').forEach(x=>x.addEventListener('click',()=>setTimeout(close,300)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sh.hidden)close()});
}

// Maps: static map images cross-fade per office. "Interactive map" swaps in the live Google map for the office on screen.
document.querySelectorAll('.where').forEach(w=>{
  const map=w.querySelector('.map'),offices=[...w.querySelectorAll('.office')];
  let timer,cur=offices[0],frame;
  const live=()=>{
    if(!frame){frame=document.createElement('iframe');frame.referrerPolicy='no-referrer-when-downgrade';frame.onload=()=>frame.classList.add('on');map.append(frame);map.classList.add('is-live')}
    frame.title='Map: '+cur.querySelector('b').textContent;
    frame.src='https://maps.google.com/maps?q='+encodeURIComponent(cur.dataset.q)+'&z=14&output=embed';
  };
  const show=li=>{
    if(li===cur&&!frame)return;cur=li;
    offices.forEach(o=>o.classList.toggle('on',o===li));
    const img=map.querySelector(`img[data-id="${li.id}"]`);
    if(img.dataset.srcset){img.srcset=img.dataset.srcset;img.removeAttribute('data-srcset')}
    const go=()=>{if(cur===li)map.querySelectorAll('img').forEach(i=>i.classList.toggle('on',i===img))};
    img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true});
    if(frame)live();
    setMapLink(ob,li,false);
  };
  map.querySelector('.live').addEventListener('click',live);
  // Open in maps / Directions hand off to the phone's own map app (a web page can't see which apps are installed; the OS can):
  // Android: a geo: link opens the default map app, or the system "Open with" chooser when several apps are installed and none is default.
  // iPhone: Apple Maps (iOS has no chooser for web links). Desktop: Google Maps in a new tab.
  const ob=map.querySelector('.openin-b');
  offices.forEach(li=>setMapLink(li.querySelector('.dir'),li,true));
  setMapLink(ob,cur,false);
  map.querySelectorAll('img').forEach(i=>i.addEventListener('click',()=>ob.click()));
  offices.forEach(li=>{
    li.addEventListener('mouseenter',()=>{clearTimeout(timer);timer=setTimeout(()=>show(li),120)});
    li.addEventListener('mouseleave',()=>clearTimeout(timer));
    const p=li.querySelector('.pick');p.addEventListener('focus',()=>show(li));p.addEventListener('click',()=>show(li));
  });
  const pickHash=()=>{const li=offices.find(o=>'#'+o.id===location.hash);if(li){show(li);li.scrollIntoView({block:'center'})}};
  addEventListener('hashchange',pickHash);pickHash();
});

const io=(fn,opt)=>'IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(fn),opt):null;

// Verbs light up one by one the first time they scroll into view.
document.querySelectorAll('.verbs').forEach(v=>{
  const li=[...v.children],go=()=>li.forEach((l,i)=>setTimeout(()=>l.classList.add('lit'),calm?0:i*220));
  const o=io(e=>{if(e.isIntersecting){go();o.disconnect()}},{threshold:.6});o?o.observe(v):go();
});

// Reveal: direct children of sections fade up (grids stagger their items).
if(!calm){
  const o=io(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);e.target.classList.add('in')},{rootMargin:'0px 0px -8% 0px'});
  if(o)document.querySelectorAll('[data-rv]').forEach(g=>{
    const items=g.matches('ul,ol,.svc,.safe')?[...g.children]:[g];
    items.forEach((k,i)=>{k.classList.add('rv');k.style.setProperty('--d',(i%4)*80+'ms');o.observe(k)});
  });
}

// About timeline: blue bar fills with scroll; passed years turn on.
document.querySelectorAll('.tl').forEach(tl=>{
  const bar=tl.querySelector('.bar'),items=[...tl.querySelectorAll('li')];
  const run=()=>{const r=tl.getBoundingClientRect(),mid=innerHeight*.6;
    bar.style.setProperty('--p',Math.max(0,Math.min(100,(mid-r.top)/r.height*100))+'%');
    items.forEach(li=>li.classList.toggle('on',li.getBoundingClientRect().top<mid))};
  addEventListener('scroll',run,{passive:true});addEventListener('resize',run);run();
});

// Services page: highlight the index entry for the section on screen.
const toc=document.querySelectorAll('.toc a');
if(toc.length){
  const o=io(e=>{if(e.isIntersecting)toc.forEach(a=>{const on=a.hash==='#'+e.target.id;a.classList.toggle('on',on);if(on&&getComputedStyle(a.parentNode.parentNode).display==='flex')a.parentNode.parentNode.scrollTo({left:a.offsetLeft-20,behavior:'smooth'})})},{rootMargin:'-40% 0px -55% 0px'});
  o&&document.querySelectorAll('.sv').forEach(s=>o.observe(s));
}

// Services and Locations mega menus: hover an item, the card fades to its photo or map and links to it
document.querySelectorAll('.pcard.sw').forEach(card => {
  const [lab, title] = [card.querySelector('.mono'), card.querySelector('b')];
  const base = [card.getAttribute('href'), lab.textContent, title.textContent];
  const set = (k, a) => {
    card.querySelectorAll('img,i[data-sw]').forEach(i => i.classList.toggle('on', k ? i.dataset.sw === k : !i.dataset.sw));
    card.classList.toggle('pinned', !!k);
    [card.href, lab.textContent, title.textContent] = a ? [a.href, (a.dataset.lab || a.querySelector('.n').textContent + (card.dataset.suf || '')), a.querySelector('b').textContent] : base;
  };
  card.parentElement.querySelectorAll('a[data-sw]').forEach(a => ['mouseenter', 'focus'].forEach(e => a.addEventListener(e, () => set(a.dataset.sw, a))));
  card.closest('.mm').addEventListener('mouseleave', () => set());
});

// Footer services: hover or focus a link, its photo fades in behind the footer
document.querySelectorAll('footer').forEach(f => {
  const set = k => f.querySelectorAll('.fbg img').forEach(i => i.classList.toggle('on', i.dataset.fb === k));
  f.querySelectorAll('a[data-fb]').forEach(a => {
    ['mouseenter', 'focus'].forEach(e => a.addEventListener(e, () => set(a.dataset.fb)));
    ['mouseleave', 'blur'].forEach(e => a.addEventListener(e, () => set()));
  });
});

// Menu cards and footer backgrounds load their photos on first use, not on page load
const loadImgs=root=>root.querySelectorAll('img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});
document.querySelectorAll('.mm').forEach(m=>['mouseenter','focusin'].forEach(e=>m.addEventListener(e,()=>loadImgs(m),{once:true})));
document.querySelectorAll('footer').forEach(f=>f.querySelectorAll('a[data-fb]').forEach(a=>['mouseenter','focus'].forEach(e=>a.addEventListener(e,()=>loadImgs(f),{once:true}))));

// Split an element's text into word spans (inline tags like <span> or <b> are kept and split inside).
const splitWords=(el,cls)=>{const out=[];const walk=n=>[...n.childNodes].forEach(c=>{
  if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t))f.append(t);else{const s=document.createElement('span');s.className=cls;s.textContent=t;f.append(s);out.push(s)}});c.replaceWith(f)}
  else if(c.nodeType===1&&!c.matches('svg,img,br'))walk(c)});walk(el);return out};
if(!calm&&'IntersectionObserver' in window){
  // Section titles fill in word by word, like the verbs, the first time they scroll into view.
  // ponytail: words are split only when a title or paragraph nears the screen, so page load does no layout work for them.
  const near=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;near.unobserve(e.target);const h=e.target;
    h.setAttribute('aria-label',h.textContent.trim());const w=splitWords(h,'tw');
    const o=new IntersectionObserver(([x])=>{if(!x.isIntersecting)return;o.disconnect();w.forEach((s,i)=>setTimeout(()=>s.classList.add('lit'),i*130))},{threshold:.6});o.observe(h)}),{rootMargin:'0px 0px 60% 0px'});
  document.querySelectorAll('main h2, main .tl h3').forEach(h=>near.observe(h));
  // Text under titles: words brighten with the scroll position (and dim again when you scroll back up).
  // Text already on screen at load stays solid; nothing dims until the first scroll.
  const ps=new Map([...document.querySelectorAll('main .head > p, main h2 ~ p:not(.note):not(.eyebrow), main .sv .cols > div > p')].map(p=>[p,{p,w:null}]));
  let armed=false;
  const live=new Set(),vis=new IntersectionObserver(es=>{es.forEach(e=>{const x=ps.get(e.target);
    if(!x.w){if(!e.isIntersecting)return;if(!armed&&e.boundingClientRect.top<innerHeight){vis.unobserve(e.target);return}x.w=splitWords(x.p,'rw')}
    e.isIntersecting?live.add(x):live.delete(x)});tick()},{rootMargin:'20% 0px'});
  ps.forEach(x=>vis.observe(x.p));
  let raf=0;const paint=()=>{raf=0;if(!armed)return;const vh=innerHeight;live.forEach(({p,w})=>{
    const k=Math.min(1,Math.max(0,(vh*.92-p.getBoundingClientRect().top)/(vh*.5)))*w.length*1.1;
    w.forEach((s,i)=>{s.style.opacity=.16+.84*Math.min(1,Math.max(0,k-i))})})};
  const tick=()=>raf||(raf=requestAnimationFrame(paint));addEventListener('scroll',()=>{armed=true;tick()},{passive:true});addEventListener('resize',tick);
}

// Home hero slideshow. ponytail: plain setTimeout loop, no slider lib
{const sl=[...document.querySelectorAll('.hero .bg .sl')],dots=document.querySelector('.sdots');
if(sl.length>1&&dots){const db=[...dots.querySelectorAll('button:not(.spause)')],pb=dots.querySelector('.spause'),D=6000;let i=0,t,paused=calm;
const ld=n=>sl[n%sl.length].classList.add('ld');
const go=n=>{i=(n+sl.length)%sl.length;ld(i);setTimeout(()=>ld(i+1),D/2);sl.forEach((s,k)=>s.classList.toggle('on',k===i));db.forEach((b,k)=>b.toggleAttribute('aria-current',k===i));sched()};
const sched=()=>{clearTimeout(t);if(!paused&&!document.hidden)t=setTimeout(()=>go(i+1),D)};
const setP=p=>{paused=p;dots.classList.toggle('paused',p);pb.setAttribute('aria-label',p?'Play slideshow':'Pause slideshow');pb.innerHTML=p?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/></svg>';sched()};
dots.style.setProperty('--sd',D+'ms');db.forEach((b,k)=>b.onclick=()=>go(k));pb.onclick=()=>setP(!paused);
document.addEventListener('visibilitychange',sched);
addEventListener('load',()=>{setP(paused);go(0)});}}
