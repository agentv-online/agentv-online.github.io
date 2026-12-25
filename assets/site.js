{
const R=document.documentElement,$=(s,e=document)=>[...e.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const fmt=(n,c)=>c==='usd'?'$'+n.toLocaleString('en-US'):'₹'+n.toLocaleString('en-IN');

// India or USA
const sw=$('.switch button'),set=c=>{R.dataset.c=c;sw.forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===c))};
let c0;try{c0=localStorage.getItem('country')}catch{}
set(c0||(/Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'inr':'usd'));
sw.forEach(x=>x.addEventListener('click',()=>{set(x.dataset.c);try{localStorage.setItem('country',x.dataset.c)}catch{}}));

// Single-page preview: one view at a time
const views=$('[data-view]');
if(views.length){
  const show=()=>{const h=location.hash.slice(1),v=views.find(x=>x.dataset.view===(h||'home'));if(!v)return;const go=()=>{views.forEach(x=>x.hidden=x!==v);scrollTo(0,0);frame()};if(document.startViewTransition&&!calm)document.startViewTransition(go).ready.catch(()=>{});else go()};
  addEventListener('hashchange',show);if(location.hash.length>1)setTimeout(show);
}

// Hero: a room from morning to lamplight
const day=$('.day')[0];let hero=null,mx=0,my=0,tx=0,ty=0;
if(day){
  const cv=$('canvas',day)[0],gl=!calm&&cv.getContext('webgl',{antialias:false});
  const load=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
  if(gl)Promise.all(['photos/living.jpg','photos/night.jpg','photos/depth.jpg'].map(load)).then(im=>{
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
    const p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D D,N,Z;uniform vec2 S,O,M;uniform float T,t;
float n(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec2 q=vec2(v.x,1.-v.y)*S+O;
 float d=texture2D(Z,q).r;q+=M*(d-.35);d=texture2D(Z,q).r;
 // breeze in the curtain and the palm
 float cu=smoothstep(.80,.88,q.x)*smoothstep(1.,.95,q.x)*smoothstep(.05,.7,q.y)*smoothstep(.95,.8,q.y);
 q.x+=cu*(sin(t*.9+q.y*5.)+.5*sin(t*1.7+q.x*22.))*.0042;
 vec2 pc=(q-vec2(.755,.44))/vec2(.11,.17);float pl=smoothstep(1.,.2,dot(pc,pc));
 q+=pl*vec2(sin(t*1.1+q.y*14.+q.x*9.),.5*sin(t*1.4+q.x*17.))*.0022;
 vec3 a=texture2D(D,q).rgb,b=texture2D(N,q).rgb;float g=dot(a,vec3(.3,.59,.11));
 // sun drops: gold, then blue dusk
 float gold=smoothstep(.12,.45,T)*(1.-smoothstep(.5,.66,T)),dusk=smoothstep(.46,.68,T);
 vec3 col=mix(a,pow(a,vec3(1.12))*vec3(1.16,.88,.58)+g*g*vec3(.12,.04,0.),gold);
 col=mix(col,(mix(vec3(g),a,.55)*vec3(.17,.2,.3)),dusk);
 // the lamp comes on, light spreads from the shade
 float r=distance(q*vec2(1.5,1.),vec2(.383*1.5,.385)),on=smoothstep(.735,.75,T),sp=smoothstep(r-.15,r+.25,(T-.735)*22.);
 float fl=1.+.012*sin(t*7.)*sin(t*3.1);
 col=mix(col,b*fl,on*sp);
 col+=(n(gl_FragCoord.xy+fract(t))-.5)*.022;
 gl_FragColor=vec4(col,1.);}`));
    gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
    im.forEach((m,k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const[x,y]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,x,y)});
    const u=k=>gl.getUniformLocation(p,k),U={S:u('S'),O:u('O'),M:u('M'),T:u('T'),t:u('t')};gl.uniform1i(u('D'),0);gl.uniform1i(u('N'),1);gl.uniform1i(u('Z'),2);
    hero=(T,t)=>{const d=Math.min(devicePixelRatio||1,1.75),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
      const ar=w/h,ia=1.5;let sx=ar>ia?1:ar/ia,sy=ar>ia?ia/ar:1;const z=.93-.05*sm(.55,1,T);sx*=z;sy*=z;
      const tall=ar<1,cx=tall?.74-.30*sm(.1,.72,T):.5-.03*sm(.55,1,T),cy=tall?.5:.5;
      gl.uniform2f(U.S,sx,sy);gl.uniform2f(U.O,cl(cx-sx/2,.01,.99-sx),cl(cy-sy/2,.01,.99-sy));
      gl.uniform2f(U.M,(mx+Math.sin(t*.25)*.35)*.018,(my+Math.cos(t*.21)*.25)*.012);gl.uniform1f(U.T,T);gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3)};
    R.classList.add('gl');frame();
  }).catch(e=>console.warn('Plain pictures used instead:',e));
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
}
const says=$('.say'),clock=$('.clock span')[0],f2=$('.f2')[0];
const paintDay=(T,t)=>{
  const o=[1-sm(.10,.2,T),sm(.27,.35,T)*(1-sm(.47,.54,T)),sm(.79,.85,T)];
  says.forEach((s,k)=>{s.style.opacity=o[k];s.classList.toggle('live',o[k]>.5);s.style.transform=`translateY(${(1-o[k])*(k?26:-26)}px)`});
  const m=Math.round(60*(T<.4?7+T/.4*10:T<.66?17+(T-.4)/.26*2:19+(T-.66)/.34*2)/10)*10,h=Math.floor(m/60);clock.textContent=`${(h+11)%12+1}:${String(m%60).padStart(2,'0')} ${h<12?'am':'pm'}`;clock.style.left=`calc(${T*100}% - ${T*70}px)`;
  if(hero)hero(T,t);else f2.style.opacity=sm(.45,.8,T);
};

// Chapters: rooms open out of the painting's ink shapes
const N=120,blob=k=>Array.from({length:N},(_,i)=>{const a=i/N*Math.PI*2,r=[.36+.05*Math.sin(a*2+1)+.035*Math.sin(a*3+.4),.35+.06*Math.cos(a*2)+.03*Math.sin(a*5),.36+.055*Math.sin(a*3)+.03*Math.cos(a*2+2)][k%3];return[.5+Math.cos(a)*r,.5+Math.sin(a)*r*1.12]});
const rect=Array.from({length:N},(_,i)=>{const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),m=Math.max(Math.abs(c),Math.abs(s));return[.5+c/m*.5,.5+s/m*.5]});
for(const q of[[0,0],[0,1],[1,0],[1,1]]){let b=0,d=9;rect.forEach((p,i)=>{const e=Math.hypot(p[0]-q[0],p[1]-q[1]);if(e<d){d=e;b=i}});rect[b]=q}
const ch=$('.chapter').map((el,k)=>({el,s:$('.shape',el)[0],i:$('.shape img',el)[0],b:blob(k)}));

// Rooms: the camera walks to each piece as you read
const rooms=$('.room').map(el=>({el,st:$('.stage',el)[0],cam:$('.cam',el)[0],steps:$('.step',el),dots:$('.dot',el),bars:$('.bar i',el),sum:$('.sum',el)[0],at:-1,shown:0}));
const focus=(r,k)=>{if(r.at===k)return;r.at=k;const s=r.steps[k],i=+s.dataset.i,d=r.dots[i-1];
  r.steps.forEach((x,j)=>x.classList.toggle('on',j===k));r.dots.forEach((x,j)=>x.classList.toggle('on',j===i-1));r.bars.forEach(b=>b.classList.toggle('done',i?+b.dataset.i<=i:k>0));
  const W=r.cam.offsetWidth,H=r.cam.offsetHeight,sw=r.st.clientWidth,sh=r.st.clientHeight;let z=1,x=0,y=0;
  if(d){z=1.75;const px=parseFloat(d.style.left)/100*W,py=parseFloat(d.style.top)/100*H,L=(sw-W)/2,Tp=(sh-H)/2;x=cl(sw/2-L-px*z,sw-L-W*z,-L);y=cl(sh*.46-Tp-py*z,sh-Tp-H*z,-Tp)}
  r.cam.style.transform=`translate(${x}px,${y}px) scale(${z})`;r.cam.style.setProperty('--z',z);count(r)};
const count=r=>{const c=R.dataset.c,to=+r.steps[Math.max(0,r.at)].dataset[c],from=r.shown,t0=performance.now();clearInterval(r.tm);
  const f=()=>{const p=calm?1:cl((performance.now()-t0)/900),e=1-(1-p)**3;r.shown=Math.round(from+(to-from)*e);r.sum.textContent=fmt(r.shown,c);if(p===1)clearInterval(r.tm)};r.tm=setInterval(f,16);f()};
sw.forEach(x=>x.addEventListener('click',()=>rooms.forEach(r=>{r.shown=+r.steps[Math.max(0,r.at)].dataset[R.dataset.c];count(r)})));
rooms.forEach(r=>r.dots.forEach((d,i)=>d.addEventListener('click',()=>{const s=r.steps.find(x=>+x.dataset.i===i+1),b=s.getBoundingClientRect(),off=innerWidth<=820?innerHeight*.52+(innerHeight*.48-b.height)/2:(innerHeight-b.height)/2;scrollTo({top:scrollY+b.top-off,behavior:calm?'auto':'smooth'})})));
addEventListener('resize',()=>{rooms.forEach(r=>{r.at=-1});frame()});

// Day or evening on a room picture
$('.time').forEach(t=>$('button',t).forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.t==='night',st=t.closest('.stage');$('.late',st).forEach(i=>i.loading='eager');st.classList.toggle('evening',n);$('button',t).forEach(x=>x.setAttribute('aria-pressed',x===b))})));

// The whole list: tick what you own and the budget goes down
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return[]}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const lists=$('.list').map(el=>{const key='have:'+el.dataset.room,boxes=$('.have input',el),had=store.get(key);boxes.forEach(b=>b.checked=had.includes(b.value));
  const draw=()=>{const left={inr:0,usd:0};let n=0;boxes.forEach(b=>{const li=b.closest('li');li.classList.toggle('owned',b.checked);if(b.checked)n++;else{left.inr+=+li.dataset.inr;left.usd+=+li.dataset.usd}});for(const c in left)$('.left .'+c,el)[0].textContent=fmt(left[c],c);$('.lefttext',el)[0].textContent=n===boxes.length?'left. You have it all':n?'left to spend':'for everything'};
  boxes.forEach(b=>b.addEventListener('change',()=>{store.set(key,boxes.filter(x=>x.checked).map(x=>x.value));draw()}));draw();return el});
const go=(el,f=1)=>{el.scrollIntoView({behavior:calm?'auto':'smooth'});if(f)el.focus({preventScroll:true})};
$('[data-list]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(document.getElementById(a.hash.slice(1)))}));
$('[data-jump]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go($('#rooms-start')[0])}));
$('.skip').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const m=$('main')[0];m.tabIndex=-1;m.focus()}));
$('[data-print]').forEach(b=>b.addEventListener('click',()=>print()));
$('[data-share]').forEach(b=>b.addEventListener('click',async()=>{const url=b.dataset.share,said=$('.said',b.parentNode)[0];try{if(navigator.share)await navigator.share({title:b.dataset.title,url});else{await navigator.clipboard.writeText(url);said.textContent='Link copied.'}}catch(e){if(e.name!=='AbortError')said.textContent=url}}));

// All rooms: filter by kind and budget
$('.chips').forEach(c=>{const box=c.parentNode,cards=$('.cards li',box),[gb,gm]=$(':scope>div',c),on=g=>$('[aria-pressed=true]',g)[0];
  const draw=()=>{const b=on(gb).dataset.b,m=on(gm),cur=R.dataset.c;let n=0;cards.forEach(x=>{const ok=(!b||x.dataset.b===b)&&(m.dataset.m==='0'||+x.dataset[cur]<=+m.dataset[cur]);x.hidden=!ok;n+=ok});$('.none',box)[0].hidden=n>0};
  [gb,gm].forEach(g=>$('button',g).forEach(b=>b.addEventListener('click',()=>{$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b));if(document.startViewTransition&&!calm)document.startViewTransition(draw).ready.catch(()=>{});else draw()})));sw.forEach(x=>x.addEventListener('click',draw))});

// Feedback
$('.fb').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f)),said=$('.said',f)[0],btn=$('button',f)[0],{endpoint,repo}=f.dataset;d.text=d.text.trim();if(!d.text){said.textContent='Write a message first.';return}
  if(!endpoint){const w=open(`https://github.com/${repo}/issues/new?`+new URLSearchParams({title:d.kind,body:d.text}),'_blank');if(w)w.opener=null;said.textContent=w?'GitHub is open in a new tab. Press Submit there to post it.':'Your browser blocked the new tab. Allow pop-ups for this page and try again.';return}
  btn.disabled=true;said.textContent='Sending…';try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw r.status;f.reset();said.textContent='Thank you. We have your message.'}catch(x){said.textContent=x===429?'Too many messages just now. Try again in a minute.':"That didn't send. Your message is still here, so please try again."}btn.disabled=false}));

const top=$('.top')[0];let ly=0;
function frame(){
  const vh=innerHeight,t=performance.now()/1000;let live=false,lit=false,hc='#f1efe6',sc='';
  if(day&&day.offsetParent!==null){const b=day.getBoundingClientRect(),T=cl(-b.top/(b.height-vh));if(b.bottom>0){paintDay(T,t);live=true;const lt=T<.24&&innerWidth>820;if(lt){hc='#1d211b';lit=true}day.style.setProperty('--shade',lt||T>.6?0:1)}}
  for(const x of ch){const b=x.el.getBoundingClientRect();if(!b.height||b.bottom<0||b.top>vh)continue;const p=calm?1:sm(.9,.15,b.top/vh>0?b.top/vh:0),v=(b.top+b.height/2-vh/2)/vh;
    x.s.style.clipPath=p>.999?'none':`polygon(${x.b.map((q,i)=>`${((q[0]+(rect[i][0]-q[0])*p)*100).toFixed(2)}% ${((q[1]+(rect[i][1]-q[1])*p)*100).toFixed(2)}%`).join()})`;
    if(!calm)x.i.style.transform=`translateY(${cl(-7.5+v*9,-15,0)}%)`;
    if(b.top<vh*.55&&b.bottom>vh*.45){document.body.style.backgroundColor=x.el.dataset.bg;document.body.style.setProperty('--live',x.el.style.getPropertyValue('--i'))}if(b.top<40&&b.bottom>40)hc=getComputedStyle(x.el).color}
  for(const r of rooms){if(r.el.offsetParent===null)continue;const b=r.el.getBoundingClientRect();if(b.bottom<0||b.top>vh){$('.jump',r.el)[0].classList.remove('show');continue}const mid=innerWidth<=820?vh*.76:vh*.5;let k=0;r.steps.forEach((s,i)=>{if(s.getBoundingClientRect().top<mid)k=i});focus(r,k);$('.jump',r.el)[0].classList.toggle('show',k>0&&k<r.steps.length-1&&b.bottom>vh);if(b.top<40&&b.bottom>40){hc='#fff';if(innerWidth>820)sc=getComputedStyle(r.el).color}}
  for(const e of $('.plain,.how,.list,.easy')){const b=e.getBoundingClientRect();if(b.height&&b.top<40&&b.bottom>40)hc='#1b211d'}
  top.classList.toggle('lit',lit);top.style.setProperty('--hc',hc);sc?top.style.setProperty('--sc',sc):top.style.removeProperty('--sc');const y=scrollY;if(Math.abs(y-ly)>6){top.classList.toggle('away',y>ly&&y>80&&!(live&&innerWidth>820));ly=y}return live}
let busy=false;const tick=()=>{mx+=(tx-mx)*.05;my+=(ty-my)*.05;busy=frame()&&!calm;if(busy)requestAnimationFrame(tick)};
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(tick)}},{passive:true});tick();
}
