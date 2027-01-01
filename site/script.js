const captions = Object.fromEntries((window.MEDIA_ITEMS||[]).map(item=>[item.name,item.caption]));

const loveItems = [
  ['Your humour','Even when you’re being absolutely unserious.'],
  ['Your forgetfulness','Which honestly deserves its own award sometimes.'],
  ['That laugh','The way you make me laugh.'],
  ['Boring days','You turn a completely boring day into a good one.'],
  ['Your hugs','Especially when I don’t feel like letting go.'],
  ['The thoughtful stuff','Even in ways you probably don’t notice.'],
  ['Your stories','The random ones and the conversations that go nowhere.'],
  ['Your excitement','The way you get excited about things.'],
  ['Being silly','How I can be completely silly around you.'],
  ['Doing nothing','It’s still a good time if I’m doing nothing with you.'],
  ['And, you know… you','Even when you’re annoying. Especially when you’re annoying. 😂']
];

const notesGrid = document.querySelector('#notes-grid');
loveItems.forEach(([prompt,message],i)=>{
  const b=document.createElement('button'); b.className='love-note'; b.style.setProperty('--tilt',`${[-2,1.5,-1,2][i%4]}deg`);
  b.innerHTML=`<span class="note-heart">♡</span><span class="note-prompt">${prompt}</span><span class="note-message">${message}</span>`;
  b.setAttribute('aria-label',`Reveal note: ${prompt}`); b.addEventListener('click',()=>{b.classList.toggle('revealed');b.setAttribute('aria-expanded',b.classList.contains('revealed'))}); notesGrid.append(b);
});

const allMedia=window.MEDIA_ITEMS||[];
const gallery=document.querySelector('#memory-gallery');
const filters=[...document.querySelectorAll('.filter')];
const moreButton=document.querySelector('#load-more');
let activeFilter='all',visible=16,lightboxItems=[],lightboxIndex=0;
let galleryItemObserver=null;
const tileCaption=(item)=>captions[item.name]||'A little moment, kept close';
function renderGallery(){
  const filtered=allMedia.filter(x=>activeFilter==='all'||x.kind===activeFilter);
  const shown=filtered.slice(0,visible); gallery.replaceChildren();
  shown.forEach((item,index)=>{
    const figure=document.createElement('figure'); figure.className='memory-tile';
    const image=document.createElement('img'); image.src=item.kind==='video'&&item.poster?item.poster:item.src; image.alt=tileCaption(item); image.loading='lazy';
    figure.append(image); const cap=document.createElement('figcaption'); cap.innerHTML=`<span>${tileCaption(item)}</span><small>${item.kind==='video'?'▶ VIDEO':'♡ PHOTO'}</small>`; figure.append(cap);
    figure.addEventListener('click',()=>openLightbox(filtered,index)); gallery.append(figure);
    if(galleryItemObserver)galleryItemObserver.observe(figure);
  });
  moreButton.hidden=shown.length>=filtered.length;
}
filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(x=>x.classList.toggle('active',x===btn));activeFilter=btn.dataset.filter;visible=16;renderGallery()}));
moreButton.addEventListener('click',()=>{visible+=16;renderGallery()});

const dialog=document.querySelector('#lightbox'),box=dialog.querySelector('.lightbox-content'),caption=dialog.querySelector('.lightbox-caption');
function openLightbox(items,index){lightboxItems=items;lightboxIndex=index;showLightboxItem();dialog.showModal()}
function showLightboxItem(){const item=lightboxItems[lightboxIndex];box.replaceChildren();let media;if(item.kind==='video'){media=document.createElement('video');media.controls=true;media.autoplay=true;media.playsInline=true;media.preload='auto';if(item.poster)media.poster=item.poster}else{media=document.createElement('img');media.alt=tileCaption(item)}media.src=item.src;box.append(media);caption.textContent=tileCaption(item)}
function moveLightbox(step){lightboxIndex=(lightboxIndex+step+lightboxItems.length)%lightboxItems.length;showLightboxItem()}
dialog.querySelector('.close-lightbox').addEventListener('click',()=>dialog.close());dialog.querySelector('.lightbox-prev').addEventListener('click',()=>moveLightbox(-1));dialog.querySelector('.lightbox-next').addEventListener('click',()=>moveLightbox(1));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft')moveLightbox(-1);if(e.key==='ArrowRight')moveLightbox(1)});

document.querySelector('#open-world').addEventListener('click',()=>document.querySelector('#chapters').scrollIntoView({behavior:'smooth'}));
document.querySelector('#envelope').addEventListener('click',e=>{if(e.target.closest('button')){} document.querySelector('#envelope').classList.toggle('open')});
const menuButton=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav-links');
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}));
renderGallery();

// Layered scrapbook motion: reveal chapters as they enter view and let tiny hearts drift through the cover.
const motionOK=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(motionOK&&'IntersectionObserver' in window){
  const hero=document.querySelector('.hero');
  const field=document.createElement('div'); field.className='heart-field'; field.setAttribute('aria-hidden','true'); hero.prepend(field);
  const symbols=['♡','✦','✳','·'];
  for(let i=0;i<30;i++){
    const bit=document.createElement('span'); bit.className='float-bit'; bit.textContent=symbols[i%symbols.length];
    bit.style.setProperty('--x',`${Math.random()*100}%`); bit.style.setProperty('--delay',`${-Math.random()*22}s`);
    bit.style.setProperty('--duration',`${13+Math.random()*17}s`); bit.style.setProperty('--size',`${10+Math.random()*22}px`);
    bit.style.setProperty('--drift',`${-70+Math.random()*140}px`); field.append(bit);
  }
  const revealTargets=document.querySelectorAll('.section-kicker,.intro-grid,.story-card,.chapter-heading,.first-card,.trips-top,.trip-collage,.birthday-feature,.meaning-head,.meaning-grid,.anniv-band,.little-heading,.love-note,.little-photo,.gallery-header,.gallery-filters,.memory-tile,.future .eyebrow,.future h2,.future-sub,.bucket-list,.future-end,.letter-wrap');
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('in-view');revealObserver.unobserve(entry.target)}
  }),{threshold:.13,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--reveal-delay',`${Math.min(i%5,4)*75}ms`);revealObserver.observe(el)});
  const staggerObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){[...entry.target.children].forEach((child,i)=>{child.style.setProperty('--stagger',`${i*85}ms`);child.classList.add('in-view')});staggerObserver.unobserve(entry.target)}
  }),{threshold:.12});
  document.querySelectorAll('.notes-grid,.memory-gallery,.firsts-grid').forEach(el=>staggerObserver.observe(el));
  galleryItemObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');galleryItemObserver.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -18px 0px'});
  document.querySelectorAll('.memory-tile').forEach(el=>galleryItemObserver.observe(el));
  document.querySelectorAll('.hero h1,.hero-sub,.hero .eyebrow,.hero .primary-button').forEach((el,i)=>{el.classList.add('hero-arrive');el.style.setProperty('--hero-delay',`${180+i*170}ms`)});
}

const progressBar=document.querySelector('.scroll-progress span');
let scrollTick=false;
window.addEventListener('scroll',()=>{
  if(scrollTick)return;scrollTick=true;
  requestAnimationFrame(()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progressBar.style.transform=`scaleX(${max>0?window.scrollY/max:0})`;scrollTick=false});
},{passive:true});

const dockLinks=[...document.querySelectorAll('.mobile-dock a')];
if('IntersectionObserver' in window){
  const sectionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){dockLinks.forEach(link=>link.classList.toggle('current',link.hash===`#${entry.target.id}`))}
  }),{rootMargin:'-42% 0px -42% 0px'});
  ['chapters','little-things','gallery','letter'].forEach(id=>{const el=document.getElementById(id);if(el)sectionObserver.observe(el)});
}

// A small tactile sparkle follows a mouse; touch screens get the dock and swipe gestures instead.
if(motionOK&&matchMedia('(pointer:fine)').matches){
  let lastSparkle=0;
  document.addEventListener('pointermove',event=>{
    if(performance.now()-lastSparkle<75)return;lastSparkle=performance.now();
    const sparkle=document.createElement('i');sparkle.className='cursor-sparkle';sparkle.textContent=Math.random()>.55?'✦':'·';
    sparkle.style.left=`${event.clientX}px`;sparkle.style.top=`${event.clientY}px`;document.body.append(sparkle);setTimeout(()=>sparkle.remove(),850);
  },{passive:true});
  const cover=document.querySelector('.hero');
  cover.addEventListener('pointermove',event=>{const r=cover.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;cover.style.setProperty('--wash-x',`${-x*13}px`);cover.style.setProperty('--wash-y',`${-y*13}px`)});
  cover.addEventListener('pointerleave',()=>{cover.style.setProperty('--wash-x','0px');cover.style.setProperty('--wash-y','0px')});
}

let touchStartX=0;
dialog.addEventListener('touchstart',event=>{touchStartX=event.changedTouches[0].clientX},{passive:true});
dialog.addEventListener('touchend',event=>{const dx=event.changedTouches[0].clientX-touchStartX;if(Math.abs(dx)>55)moveLightbox(dx<0?1:-1)},{passive:true});
