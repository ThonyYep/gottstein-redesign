const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Mobile menu: full-screen panel; a link, Escape or a wide screen closes it. Body scroll locks while open.
document.querySelectorAll('.top').forEach(top=>{
  const b=top.querySelector('.menu-btn');
  top.querySelectorAll('.links a').forEach((a,i)=>a.style.setProperty('--i',i));
  const set=o=>{top.classList.toggle('open',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
  b.onclick=()=>set(!top.classList.contains('open'));
  top.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>set(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&top.classList.contains('open')){set(false);b.focus()}});
  matchMedia('(min-width:961px)').addEventListener('change',e=>e.matches&&set(false));
});

// Parallax: hero background and the shop photo drift slower than the page.
// ponytail: offset is clamped to 7% of the box, inside the 8% bleed, so image edges never show.
const par=[...document.querySelectorAll('[data-par]')];
if(!calm&&par.length){
  let t=0;const run=()=>{t=0;par.forEach(el=>{const r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const y=((r.top+r.height/2)-innerHeight/2)*-(+el.dataset.par),m=r.height*.07;el.style.transform=`translate3d(0,${Math.max(-m,Math.min(m,y))}px,0)`})};
  addEventListener('scroll',()=>t||(t=requestAnimationFrame(run)),{passive:true});run();
}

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
    const items=g.matches('ul,ol,.svc,.locs,.safe')?[...g.children]:[g];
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
