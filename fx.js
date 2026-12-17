/* Scroll effects for every page. Nothing here hides content: with this file missing or
   "reduce motion" switched on, every page simply sits still.
   1. Shared: a ribbon threads down each page, scallops drift, photos move inside their frames.
   2. Per page: see the PAGES list at the bottom. */
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>1-(1-t)**3,NS='http://www.w3.org/2000/svg';
const css=document.createElement('style');
css.textContent=`.page{position:relative}.page>.band{overflow-x:clip}.page>.band>:is(.in,.rail){position:relative;z-index:1}
figure.wide{overflow:hidden}.scal::before{background-position:calc(50% + var(--sx,0px)) 0!important}
.thread{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none}
.thread path{fill:none;stroke-linecap:round}.roll{position:absolute;left:-7px;right:-7px;top:0;height:20px;border-radius:10px;background:linear-gradient(#d23a63,#b3153f 45%,#8a0d2f);pointer-events:none;z-index:3}`;
document.head.append(css);
let page,items=[],H=0,max=0,at=-1,raf=0,thread=null,busy=false,A=1; // A: how far things travel, smaller on phones

/* position helpers: measured once per layout, so scrolling only does maths */
const docY=el=>el.getBoundingClientRect().top+scrollY;
const add=(sel,fn,o={})=>page.querySelectorAll(sel).forEach((el,i)=>{if(el.getClientRects().length)items.push({el,fn,i,o})});
// 0 as it enters the screen, 1 once it has settled; anything on the first screen is already settled
const settle=(sel,fn,o)=>add(sel,(el,k,i)=>fn(el,k,i),{enter:true,...o});
// 1 below the screen, 0 at the middle, -1 above it
const drift=(sel,fn)=>add(sel,fn,{});

/* ---------- the ribbon ---------- */
function makeThread(){
 page.querySelector(':scope>.thread')?.remove();thread=null;
 const bands=[...page.querySelectorAll(':scope>.band')].filter(b=>b.offsetHeight),W=page.clientWidth,base=docY(page),h=page.offsetHeight;
 const first=page.dataset.page=='home'?0:1,ys=bands.slice(first).map(b=>docY(b)-base);if(!ys.length)return;
 const wide=W>1400,xl=wide?(W-1240)/4:W<700?-3:3,xr=W-xl,w=W<700?13:19,r=Math.min(64,W*.16);
 let side=1,d=`M${W+40} ${ys[0]-190}C${xr} ${ys[0]-170} ${xr} ${ys[0]-120} ${xr} ${ys[0]-r}`;
 ys.forEach((y,i)=>{const a=side>0?xr:xl,b=side>0?xl:xr,next=(ys[i+1]??h+80)-r,m=(y+r+next)/2,bow=(wide?26:5)*side;
  d+=`C${a} ${y+r*.8} ${b} ${y-r*.8} ${b} ${y+r}`;side*=-1;
  d+=`C${b+bow} ${y+r+(m-y-r)*.6} ${b+bow} ${m-(m-y-r)*.3} ${b} ${m}S${b} ${next-30} ${b} ${next}`});
 const s=document.createElementNS(NS,'svg');s.setAttribute('class','thread');s.setAttribute('aria-hidden','true');
 const P=(c,sw,dx)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.style.stroke=c;p.style.strokeWidth=sw;if(dx)p.setAttribute('transform',`translate(${dx} ${dx})`);s.append(p);return p};
 const ps=[P('#ee8fab',w),P('#f8b6c8',w*.34,-w*.16)],L=ps[0].getTotalLength();
 const tip=document.createElementNS(NS,'g');tip.innerHTML='<path style="fill:#d8436c;stroke:#fffafb;stroke-width:2.5;stroke-linejoin:round" d="M0 0C-12-17-32-21-36-12c-4 10-4 18 0 25 4 8 24 3 36-13C12 16 32 21 36 13c4-7 4-15 0-25C32-21 12-17 0 0Z"/><circle r="7.500" fill="#b3153f" stroke="#fffafb" stroke-width="2.500"/>';s.append(tip);
 page.append(s);
 const tab=[];for(let i=0;i<=220;i++){const l=L*i/220,p=ps[0].getPointAtLength(l);tab.push([p.y,l])}
 ps.forEach(p=>p.style.strokeDasharray=`${L} ${L}`);
 thread={draw(y){let l=L;y-=base;if(y<tab[0][0])l=0;else for(let i=1;i<tab.length;i++)if(tab[i][0]>=y){const[a,b]=[tab[i-1],tab[i]];l=a[1]+(b[1]-a[1])*cl((y-a[0])/((b[0]-a[0])||1));break}
  ps.forEach(p=>p.style.strokeDashoffset=L-l);const p=ps[0].getPointAtLength(l),q=ps[0].getPointAtLength(Math.max(0,l-6)),a=Math.atan2(p.y-q.y,p.x-q.x)*57.3-90;tip.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${(a||0)*.6}) scale(${W<700?.5:1})`);tip.style.display=l<4||l>=L-2?'none':''}}}

/* ---------- build and run ---------- */
const clear=()=>{items.forEach(({el})=>{el.style.translate=el.style.rotate=el.style.scale='';if(el.dataset.fxclip){el.style.clipPath='';delete el.dataset.fxclip}})};
function build(){
 if(!page||calm)return;busy=true;clear();items=[];H=innerHeight;A=innerWidth<700?.35:1;max=Math.max(0,document.documentElement.scrollHeight-H);
 add('.scal',(el,c)=>el.style.setProperty('--sx',(c*140).toFixed(1)+'px'));
 drift('.lace:not(.shot):not(.stamp) img,.wide img',(el,c)=>{el.style.scale=1.13;el.style.translate=`0 ${(c*-5.5).toFixed(2)}%`});
 PAGES[page.dataset.page]?.();
 items.forEach(it=>{const b=(it.o.by?it.el.closest(it.o.by):it.el).getBoundingClientRect();it.y=b.top+scrollY;it.h=b.height});
 makeThread();at=-1;go();requestAnimationFrame(()=>busy=false)}
function frame(){raf=0;const s=scrollY;if(at<0)at=s;at+=(s-at)*.16;if(Math.abs(s-at)<.3)at=s;
 for(const it of items){const{el,fn,y,h,i,o}=it;
  if(o.enter){const a=y-H*(o.from??.98),b=Math.min(y-H*(o.to??.56),max-4);const k=a<=0?1:cl((at-a)/Math.max(1,b-a));if(k!==it.k){it.k=k;fn(el,ease(k),i)}}
  else if(o.raw)fn(el,at,y,h);
  else{const c=cl((y+h/2-at-H/2)/((H+h)/2),-1,1);if(c!==it.k){it.k=c;fn(el,c,i)}}}
 thread?.draw(at+H*.72+Math.max(0,at-max+H*.3)*1.2);
 if(at!==s)go()}
const go=()=>{if(!raf)raf=requestAnimationFrame(frame)};
const clip=(el,v)=>{el.dataset.fxclip=1;el.style.clipPath=v};
const tilt=(deg,y,x=0)=>(el,k,i)=>{const s=i%2?1:-1;el.style.rotate=`${((1-k)*deg*s).toFixed(2)}deg`;el.style.translate=`${((1-k)*x*s*A).toFixed(1)}px ${((1-k)*y*(A<1?.6:1)).toFixed(1)}px`};
const slide=(x,y=0)=>(el,k)=>{el.style.translate=`${((1-k)*x*A).toFixed(1)}px ${((1-k)*y).toFixed(1)}px`};
const sew=(el,k)=>{el.style.strokeDasharray='1 1';el.style.strokeDashoffset=(1-k).toFixed(3)}; // line drawings draw themselves

const PAGES={
 home(){settle('.menu b',(el,k,i)=>slide(i%2?170:-170)(el,k),{by:'a'});
  settle('.day i',(el,k,i)=>slide(120+i*50)(el,k),{by:'li'});
  drift('.rail .lace',(el,c,i)=>{el.style.translate=`${(c*(60+i*26)*A).toFixed(1)}px 0`;el.style.rotate=`${(c*(i%2?5:-5)).toFixed(2)}deg`})},
 services(){ // price lines stitch across, the wide photo pulls back, booking steps drop into place
  settle('.row i',(el,k)=>{el.style.scale=`${k.toFixed(3)} 1`;el.style.transformOrigin='0 50%'},{by:'.row',to:.5});
  settle('.row b',slide(46),{by:'.row',to:.5});
  drift('.wide img',(el,c)=>{el.style.scale=(1.16+.3*Math.max(0,c)).toFixed(3);el.style.translate=`0 ${(c*-6).toFixed(2)}%`});
  settle('.steps li',(el,k,i)=>tilt(5,90+i*55)(el,k,i),{by:'.steps',to:.45})},
 gallery(){ // pictures land like they're being laid on a table; line drawings draw themselves
  page.querySelectorAll('symbol *').forEach(p=>p.setAttribute('pathLength',1));
  settle('.mosaic li',(el,k,i)=>tilt(4+i%3*3,110+i%4*40,30)(el,k,i),{to:.6});
  settle('.mosaic svg',sew,{from:.85,to:.4,by:'li'});settle('.guide article>svg',sew,{from:.85,to:.4});
  settle('.guide h3',slide(-80),{by:'article'})},
 about(){add('.hero h1',(el,s)=>{el.style.translate=`${Math.min(120,s*.16)*A.toFixed(1)}px ${(s*.1).toFixed(1)}px`},{raw:true});
  settle('.story .fill',tilt(-7,90));settle('.work ul li',slide(110));
  drift('.look .lace,.look figure',(el,c)=>{el.style.rotate=`${(c*7).toFixed(2)}deg`});
  drift('.review',(el,c)=>{el.style.translate=`${(c*120*A).toFixed(1)}px 0`})},
 morning(){ // the day ribbon unrolls as you scroll
  const hang=page.querySelector('.hang'),rib=page.querySelector('.rib');hang.querySelector('.roll')?.remove();
  const roll=document.createElement('div');roll.className='roll';rib.parentNode.insertBefore(roll,rib.nextSibling);rib.parentNode.style.position='relative';
  items.push({el:rib,i:0,o:{raw:true},fn(el,s,y){const h=el.offsetHeight,cut=cl(s+H*.86-y+Math.max(0,s-max+H*.4)*2,40,h+30),done=cut>=h;clip(el,done?'none':`inset(-60px -30px ${(h-cut).toFixed(1)}px -90px)`);roll.style.display=done?'none':'';roll.style.left=el.offsetLeft-7+'px';roll.style.right='auto';roll.style.width=el.offsetWidth+14+'px';roll.style.translate=`0 ${(el.offsetTop+cut-12).toFixed(1)}px`}});
  settle('.grp',tilt(2.5,80))},
 questions(){ // each question slips in like a pin
  settle('details',(el,k,i)=>slide(130+i%3*50)(el,k));settle('summary i',(el,k)=>{el.style.rotate=`${((1-k)*-200).toFixed(1)}deg`},{by:'details',to:.4});
  settle('.grp h2',slide(-120),{by:'.grp',from:.9,to:.45})},
 inquire(){ // the letter straightens up as you start reading
  add('.letter',(el,s)=>{const k=1-cl(s/(H*.45));el.style.rotate=`${(-2.2*k).toFixed(2)}deg`;el.style.translate=`0 ${(k*14).toFixed(1)}px`},{raw:true});
  drift('.stamp',(el,c)=>{el.style.rotate=`${(c*22).toFixed(1)}deg`});drift('aside .pic',(el,c,i)=>{el.style.translate=`0 ${(c*(i?70:30)).toFixed(1)}px`;el.style.rotate=`${(c*(i?5:-4)).toFixed(2)}deg`});
  settle('.next ol li',(el,k,i)=>slide(90+i*30)(el,k))}
};
if(!calm){
 let t,lw=0,lh=0;const ro=new ResizeObserver(()=>{if(busy||!page)return;const w=page.clientWidth,h=page.offsetHeight;if(Math.abs(w-lw)<1&&Math.abs(h-lh)<1)return;lw=w;lh=h;clearTimeout(t);t=setTimeout(build,120)});
 const use=n=>{clear();items=[];if(page){ro.unobserve(page);page.querySelector(':scope>.thread')?.remove()}page=document.querySelector(`[data-page=${n}]`);lw=page.clientWidth;build();lh=page.offsetHeight;ro.observe(page)};
 addEventListener('scroll',go,{passive:true});addEventListener('page:show',e=>use(e.detail));
 document.fonts.ready.then(()=>build());addEventListener('load',()=>build());
 use(document.querySelector('.page:not([hidden])').dataset.page)}
}
