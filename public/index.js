(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const mq=matchMedia('(prefers-reduced-motion:reduce)');
let still=mq.matches;

/* ---------- Lil Deon (origin at his feet, facing right) ---------- */
function makeDeon(root){
  const body=el('g',{},root);
  const line=(w,c,p)=>el('path',{fill:'none',stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},p);
  const bArm=line(3.5,'#6b6b6f',body),bLeg=line(4,'#6b6b6f',body),fLeg=line(4.5,'#2B2B2E',body),torso=el('g',{},body);
  el('path',{d:'M-10-62Q-6-66-4-62Q0-58 4-62Q6-66 10-62L12-30Q0-26-12-30Z',fill:'#fff',stroke:'#2B2B2E','stroke-width':2.5,'stroke-linejoin':'round'},torso);
  const head=el('g',{},torso);
  el('circle',{cx:1,cy:-80,r:15,fill:'#F2F0EA',stroke:'#2B2B2E','stroke-width':3},head);
  el('path',{d:'M-14-83Q-18-101 1-102Q17-101 17-88L13-89L-5-89L-8-82Z',fill:'#2B2B2E'},head);
  for(let i=0;i<13;i++)el('circle',{cx:-11+i*2.2,cy:-99-Math.sin(i/12*Math.PI)*3+i%2,r:2.3,fill:'#2B2B2E'},head);
  for(let i=0;i<14;i++)el('circle',{cx:-14+(i%4)*2.6,cy:-82+Math.floor(i/4)*2.6,r:.8,fill:'#2B2B2E',opacity:.75-Math.floor(i/4)*.17},head);
  el('path',{d:'M2-72l2 4 2-3 2 4 2-3 2 2 2-5',fill:'none',stroke:'#2B2B2E','stroke-width':2},head);
  el('circle',{cx:8,cy:-82,r:2,fill:'#2B2B2E'},head);
  el('path',{d:'M-15-77L-3-91',stroke:'#B9892F','stroke-width':4},head);el('path',{d:'M-3-91l6-5-3 8z',fill:'#2B2B2E'},head);
  el('circle',{cx:-5,cy:-80,r:3,fill:'#F2F0EA',stroke:'#2B2B2E','stroke-width':1.5},head);
  const fArm=line(4,'#2B2B2E',torso),band=line(7,'#E8DC5A',torso),book=el('g',{},torso);
  el('path',{d:'M10-52l24-5 5 24-24 5z',fill:'#fff',stroke:'#2B2B2E','stroke-width':2},book);
  const scr=line(1.5,'#2B2B2E',book),pen=line(3,'#B9892F',book);
  const limb=(x,y,a,b,l)=>{const k=[x+Math.sin(a)*l,y+Math.cos(a)*l],f=[k[0]+Math.sin(b)*l,k[1]+Math.cos(b)*l];return{d:`M${x} ${y}L${k}L${f}`,k,f}};
  return function pose(o){
    const {state,phase,now,accent,tuck=0}=o,run=state==='jog'||state==='sprint'?1:0,skid=state==='skid',sketch=state==='sketch';
    const sw=state==='sprint'?1.1:.75,lean=state==='sprint'?24:run?8:skid?-22:0;
    const leg=off=>{const q=phase+off,th=Math.sin(q)*sw*run+tuck*1.5,kn=th-(.15+Math.max(0,Math.cos(q))*1.5)*run-tuck*2.2;
      if(skid)return limb(0,-30,off?.9:.45,off?.9:.1,16);
      return run?limb(0,-30,th,kn,16):limb(0,-30,off?.2:-.2,off?.08:-.08,15.5)};
    const arm=off=>{const th=Math.sin(phase+off)*sw*1.1;
      if(sketch)return limb(0,-56,off?.9:.35,off?1.9:2.1+Math.sin(now/70)*.12,13);
      if(skid)return limb(0,-56,off?1.8:-1.8,off?2.2:-2.2,13);
      return run?limb(0,-56,th,th+1.4,13):limb(0,-56,off?.25:-.25,off?.2:-.2,13)};
    fLeg.setAttribute('d',leg(0).d+'l7 0');bLeg.setAttribute('d',leg(Math.PI).d+'l7 0');
    const r=arm(Math.PI);fArm.setAttribute('d',r.d);bArm.setAttribute('d',arm(0).d);
    band.setAttribute('d',`M${r.f}L${r.f[0]*.82+r.k[0]*.18} ${r.f[1]*.82+r.k[1]*.18}`);band.setAttribute('stroke',accent);
    book.style.display=sketch?'':'none';
    if(sketch){const n=Math.floor(now/90)%14;let q='M16-46';for(let i=1;i<=n;i++)q+=`L${16+i*1.2} ${-46+Math.sin(i*2.3)*5+i*.4}`;scr.setAttribute('d',q);pen.setAttribute('d',`M${17+n*1.2} ${-46+n*.4}l9-12`)}
    torso.setAttribute('transform',`rotate(${lean+tuck*30} 0 -30)`);
    head.setAttribute('transform',sketch?'rotate(14 0 -68)':'');
    body.setAttribute('transform',`translate(0 ${-Math.abs(Math.sin(phase))*5*run+tuck*4})`);
  };
}
/* turns movement speed into a pose state, shared by both runners */
function makeMotion(){
  const m={v:0,phase:0,face:1,rest:9,peak:0};
  m.step=(ds,dt)=>{
    m.v+=(ds/dt-m.v)*(1-Math.exp(-dt*12));const sp=Math.abs(m.v);m.phase+=ds/(sp>800?110:70)*Math.PI;
    if(sp>25){m.face=m.v>0?1:-1;m.rest=0;m.peak=Math.max(m.peak*.96,sp);return sp>800?'sprint':'jog'}
    m.rest+=dt;if(m.rest<.45&&m.peak>500)return'skid';if(m.rest>.45)m.peak=0;return m.rest>1?'sketch':'stand';
  };
  return m;
}

/* ---------- zigzag track built around the real page layout ---------- */
const journey=$('#journey'),world=$('#world'),track=$('#track'),runner=$('#runner'),deon=makeDeon(runner);
const ledge=$('#ledge'),runner2=$('#runner2'),deon2=makeDeon(runner2);
const cedi=$('#cedi'),strip=$('.strip');
let samples=[],total=0,scale=.8,loop=[-1,-1];
const topOf=e=>e.getBoundingClientRect().top-journey.getBoundingClientRect().top;
function build(){
  const W=journey.clientWidth,H=journey.clientHeight,small=W<577,mid=W<993;
  scale=small?.46:mid?.62:.82;
  const L=small?40:mid?46:56,G=small?12:mid?28:52,R=small?48:78;
  world.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const pts=[],anchors=[];let side=1,loopIdx=[-1,-1];
  const xAt=(s,inner)=>s?W-(small?6:20)-(inner?0:G):L+(inner?G:0);
  const add=(x,y)=>pts.push([x,y]);
  const line=(x,y)=>{const [a,b]=pts[pts.length-1],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/8));for(let i=1;i<=n;i++)add(a+(x-a)*i/n,b+(y-b)*i/n)};
  const anchor=y=>anchors.push([pts.length-1,y]);
  /* short switchbacks down one gutter */
  const gutter=(y0,y1)=>{const n=Math.max(1,Math.round((y1-y0)/(G*.75+18)));for(let i=1;i<=n;i++)line(xAt(side,(n-i)%2===1),y0+(y1-y0)*i/n)};
  const startY=Math.min(innerHeight*.62,topOf($('.band'))-120);
  add(xAt(side),startY);anchor(startY);
  const kids=[...$('main').children].slice(1);
  let y=startY;
  const first=topOf(kids[0]);gutter(y,first);anchor(first);y=first;
  kids.forEach(k=>{
    const t=topOf(k),h=k.offsetHeight,end=t+h;
    if(k.classList.contains('band')){
      const other=1-side,from=pts[pts.length-1][0],to=xAt(other),mx=W/2;
      if(k.classList.contains('loop')){
        const fy=t+h*.58;line(mx-(to>from?1:-1)*R*1.2,fy);line(mx,fy);
        const dir=to>from?1:-1;loopIdx[0]=pts.length-1;
        for(let i=1;i<=60;i++){const a=i/60*2*Math.PI;add(mx+dir*R*Math.sin(a),fy-R+R*Math.cos(a))}
        loopIdx[1]=pts.length-1;line(mx+dir*R*1.2,fy);line(to,end);
      }else{
        /* ramp, landing, ramp back, landing, ramp: always running on a line */
        const a=xAt(other),b=xAt(side);
        line(a,t+h*.28);line(a+(other?-18:18),t+h*.33);line(b,t+h*.62);line(b+(side?-18:18),t+h*.67);line(to,end);
      }
      side=other;
    }else if(k.id==='cedi'){gutter(t,end)}
    else if(k.id==='contact'){const f=k.querySelector('.flag'),fy=topOf(f)+f.offsetHeight+4;gutter(t,Math.max(t+20,fy-30));line(side?W/2+150:W/2-150,fy);line(W/2+(side?55:-55),fy)}
    else gutter(t,end);
    anchor(k.id==='contact'?topOf(k)+220:end);y=end;
  });
  const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
  track.setAttribute('d',d);$('#track2').setAttribute('d',d);
  /* each point gets a scroll key, pinned to page height at section edges */
  const len=[0],raw=[0];
  for(let i=1;i<pts.length;i++){const dx=pts[i][0]-pts[i-1][0],dy=pts[i][1]-pts[i-1][1],l=Math.hypot(dx,dy);len[i]=len[i-1]+l;raw[i]=raw[i-1]+Math.max(dy,l*.35,.01)}
  samples=pts.map((p,i)=>({x:p[0],y:p[1],s:len[i],k:0}));
  for(let a=1;a<anchors.length;a++){const [i0,y0]=anchors[a-1],[i1,y1]=anchors[a];for(let i=i0;i<=i1;i++)samples[i].k=y0+(y1-y0)*(raw[i]-raw[i0])/((raw[i1]-raw[i0])||1)}
  total=len[len.length-1];loop=loopIdx.map(i=>i<0?-1:len[i]);
}
function lookup(key,v){
  let lo=0,hi=samples.length-1;
  if(v<=samples[0][key])return{...samples[0]};if(v>=samples[hi][key])return{...samples[hi]};
  while(hi-lo>1){const m=lo+hi>>1;samples[m][key]<v?lo=m:hi=m}
  const a=samples[lo],b=samples[hi],u=(v-a[key])/((b[key]-a[key])||1),o={};
  for(const k in a)o[k]=a[k]+(b[k]-a[k])*u;return o;
}

/* ---------- animation loop ---------- */
const accents=[['top','#E8DC5A'],['color','#C8353A'],['cedi','#5DBB3F'],['shop','#2F5FA8'],['contact','#E8DC5A']];
const rail=$$('.rail a'),secs=rail.map(a=>$(a.getAttribute('href')));
const m1=makeMotion(),m2=makeMotion();
let s=null,s2=0,last=performance.now(),accent='#E8DC5A',cur=-1,trail=[];
const focusY=()=>{const max=document.documentElement.scrollHeight-innerHeight,f=max?scrollY/max:0;return scrollY-(journey.getBoundingClientRect().top+scrollY)+innerHeight*(.55+.35*f**6)};
function frame(now){
  const dt=Math.min(.05,(now-last)/1000)||.016;last=now;
  const mark=scrollY+innerHeight*.45;let i=0;secs.forEach((e,n)=>{if(e.getBoundingClientRect().top+scrollY<=mark)i=n});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)i=secs.length-1;
  if(i!==cur){cur=i;rail.forEach((a,n)=>n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    accents.forEach(([id,c])=>{if(rail.findIndex(a=>a.hash==='#'+id)<=i)accent=c});document.documentElement.style.setProperty('--accent',accent)}
  const goal=lookup('k',focusY()).s;
  if(s===null||still)s=goal;
  const prev=s;s+=(goal-s)*(1-Math.exp(-dt*5));if(Math.abs(goal-s)<.4)s=goal;
  let state=m1.step(s-prev,dt);if(still)state='stand';
  const p=lookup('s',s),a=lookup('s',Math.max(0,s-6)),b=lookup('s',Math.min(total,s+6));
  const inLoop=s>loop[0]&&s<loop[1];
  if(inLoop&&(state==='sketch'||state==='skid'))state='stand';
  /* face the way he is travelling and stay upright on ramps */
  let dx=(b.x-a.x)*m1.face,dy=(b.y-a.y)*m1.face,mir=1,ang=Math.atan2(dy,dx)*180/Math.PI;
  const tan=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  if(inLoop){const travel=Math.sign((lookup('s',loop[0]+8).x-lookup('s',loop[0]).x))||1;mir=travel*m1.face;ang=travel>0?tan:tan-180}
  else if(dx<-.5){mir=-1;ang-=180}
  ang=((ang+540)%360)-180;if(!inLoop)ang=Math.max(-48,Math.min(48,ang));
  if(state==='sketch'||state==='stand'&&!inLoop)ang*=.5;
  runner.setAttribute('transform',`translate(${p.x} ${p.y-2}) rotate(${ang}) scale(${mir*scale} ${scale})`);
  deon({state,phase:m1.phase,now,accent,tuck:inLoop&&Math.abs(m1.v)>25?Math.min(1,Math.sin(Math.PI*(s-loop[0])/(loop[1]-loop[0]))*2):0});
  const st=$('#streak');st.textContent='';
  if(!still&&Math.abs(m1.v)>250){trail.push([p.x,p.y-30*scale]);if(trail.length>12)trail.shift();if(trail.length>1)el('path',{d:'M'+trail.join('L'),fill:'none',stroke:accent,'stroke-width':10*scale,'stroke-linecap':'round',opacity:.5},st)}else trail=[];
  /* the sideways cedi run */
  const r=cedi.getBoundingClientRect(),u=Math.max(0,Math.min(1,-r.top/((r.height-innerHeight)||1)));
  const pinned=!still&&r.top<innerHeight*.3&&r.bottom>innerHeight*.7;
  runner.style.display=pinned?'none':'';
  if(still){strip.style.transform='';ledge.style.display='none'}else{
    ledge.style.display='';
    const w=ledge.clientWidth||1,g2=u*(w-130),p2=s2;s2+=(g2-s2)*(1-Math.exp(-dt*5));if(Math.abs(g2-s2)<.4)s2=g2;
    strip.style.transform=`translateX(${-(w>130?s2/(w-130):0)*66.6667}%)`;
    deon2({state:m2.step(s2-p2,dt),phase:m2.phase,now,accent});
    runner2.setAttribute('transform',`translate(${65+s2} 106) scale(${m2.face} 1)`);
  }
  requestAnimationFrame(frame);
}

/* ---------- controls and form ---------- */
const btn=$('.motion');
function setStill(v){still=v;document.body.classList.toggle('still',v);btn.setAttribute('aria-pressed',v);btn.textContent=v?'Let Lil Deon run':'Pause Lil Deon';build()}
btn.addEventListener('click',()=>setStill(!still));
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();
  let y=t.getBoundingClientRect().top+scrollY;
  if(a.dataset.step!==undefined){if(still)y=$('#cedi-step-'+(+a.dataset.step+1)).getBoundingClientRect().top+scrollY;else y+=a.dataset.step/2*(t.offsetHeight-innerHeight)}
  if(a.dataset.art){$('#a').value=a.dataset.art;$('#i').value='Print'}
  if(a.dataset.interest)$('#i').value=a.dataset.interest;
  scrollTo({top:y,behavior:still?'auto':'smooth'});t.focus({preventScroll:true});
}));
$('form').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target,out=$('.status');
  if(!location.hostname.endsWith('.netlify.app')){out.textContent='Demo preview: your message was not sent.';return}
  try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(f)).toString()});if(!r.ok)throw 0;out.textContent='Thanks! Your demo message was received.';f.reset()}
  catch{out.textContent='Something went wrong and your message was not sent.'}
});
let t;new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>{build()},120)}).observe(journey);
addEventListener('load',build);
setStill(still);requestAnimationFrame(frame);
})();
