const map=$('#map'),NS=map.namespaceURI,add=(t,a,to=map)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);to.append(e);return e};
fit(map,[300,90,1350,850]);
let cur,compare=[],night=false;
VILLAS.forEach(v=>{const e=v.el=add('polygon',{points:v.p,class:'v',tabindex:0});e.style.setProperty('--c',ST[v.status][1]);e.setAttribute('aria-label',`Villa ${v.n}`);e.onpointermove=m=>{if(m.pointerType!='mouse')return;const t=$('#tip');t.hidden=false;t.innerHTML=`<i style="background:${ST[v.status][1]}"></i><b>Villa ${v.n}</b> ${v.orientation} · ${v.unit} sq ft`;t.style.left=Math.min(m.clientX+14,innerWidth-t.offsetWidth-8)+'px';t.style.top=m.clientY-44+'px'};e.onpointerleave=()=>$('#tip').hidden=true;e.onclick=()=>pick(v);e.onkeydown=k=>k.key=='Enter'&&pick(v)});
/* cars */
const road=add('g',{'clip-path':'url(#clip)',style:'pointer-events:none'});
const cars=[['#c8342e',60,1],['#f2f2f2',520,1],['#2a2d33',980,1],['#d9d9d9',1500,1],['#e9b52b',250,-1],['#f4f4f4',800,-1],['#35507e',1250,-1],['#9aa0a6',1760,-1]].map(([color,x,dir])=>{const g=add('g',{},road);
g.innerHTML=`<rect x="-15" y="-4" width="34" height="14" rx="5" fill="#000" opacity=".4"/><rect x="-17" y="-8" width="34" height="14" rx="5" fill="${color}"/><rect x="-8" y="-7" width="17" height="12" rx="3" fill="#1b2530"/><rect x="-4" y="-6" width="9" height="10" rx="2" fill="${color}"/><g class="lamp" fill="#fff2b0"><circle cx="${17*dir}" cy="-5" r="2.5"/><circle cx="${17*dir}" cy="3" r="2.5"/></g>`;return{g,x,dir}});
const place=c=>c.g.setAttribute('transform',`translate(${c.x} ${(c.dir>0?823:855)+c.x*.031}) rotate(1.8)`);cars.forEach(place);
let run=true,last=0;requestAnimationFrame(function move(t){const d=Math.min(t-last,50)/1000;last=t;if(run)cars.forEach(c=>{c.x=(c.x+c.dir*65*d+2040)%2040;place(c)});requestAnimationFrame(move)});
/* 360 pins */
const pins=add('g',{class:'pins'});Object.entries(PLACES).forEach(([id,p],i)=>{const at=add('g',{transform:`translate(${p.x} ${p.y})`},pins),g=add('g',{class:'pin',tabindex:0},at);g.style.animationDelay=i*.16+'s';
g.innerHTML=`<title>${p.name}, 360° view</title><circle class="hit" r="24"/><circle class="wave" r="16"/><circle class="rim" r="16"/><text class="deg" y="0">360°</text><g class="chip"><rect x="-48" y="22" width="96" height="18" rx="9"/><text y="31">${p.name}</text></g>`;
g.onclick=e=>open360(id,e);g.onkeydown=e=>e.key=='Enter'&&open360(id)});
/* one pin unit = one screen pixel, so pins never grow with the picture */
const sizePins=()=>{const k=1/map.getScreenCTM().a;Object.values(PLACES).forEach((p,i)=>pins.children[i].setAttribute('transform',`translate(${p.x} ${p.y}) scale(${k})`))};
new MutationObserver(sizePins).observe(map,{attributeFilter:['viewBox']});new ResizeObserver(()=>requestAnimationFrame(sizePins)).observe(map);
const mode360=on=>{sizePins();map.classList.toggle('show360',on);const b=[...document.querySelectorAll('#dock button')];b.forEach((x,n)=>x.classList.toggle('act',on?n==2:n==0))};
const show=h=>{$('#dlg').innerHTML='<button class="x" onclick="dlg.close()" aria-label="Close">✕</button>'+h;$('#dlg').showModal()};
const tours=$('#tours');tours.innerHTML=Object.entries(PLACES).map(([k,p])=>`<a href="tour.html?place=${k}"><img src="images/thumb-${k}.jpg" alt=""><span>${p.name}</span></a>`).join('');
const F={orientation:['Orientation',['North','South']],type:['Type',['Type 1','Type 2','Type 3']],unit:['Area (sq ft)',[...new Set(VILLAS.map(v=>v.unit))].sort((a,b)=>a-b)]},on={orientation:new Set,type:new Set,unit:new Set},box=$('#filters'),card=$('#card');
box.innerHTML='<header><h2>Filters</h2><button data-r="x">✕</button></header><b id="count"></b>'+Object.entries(F).map(([k,[t,o]])=>`<header><h3>${t}</h3><button data-r="${k}">Reset</button></header><div class="chips">${o.map(x=>`<button data-k="${k}" data-x="${x}">${x}</button>`).join('')}</div>`).join('')+'<p><button data-r="all">Reset all</button></p><label><input type="checkbox" id="hide"> Hide overlay</label><label><input type="checkbox" id="an" checked> Show animation</label>';
function apply(){const any=Object.values(on).some(s=>s.size);let n=0;VILLAS.forEach(v=>{const ok=Object.entries(on).every(([k,s])=>!s.size||s.has(String(v[k])));n+=ok;v.el.classList.toggle('tint',any&&ok);v.el.classList.toggle('dim',!ok)});box.querySelectorAll('[data-k]').forEach(c=>c.classList.toggle('on',on[c.dataset.k].has(c.dataset.x)));$('#count').textContent=n+' villas match';pick()}
box.onclick=e=>{const d=e.target.dataset;if(d.k){const s=on[d.k];s.has(d.x)?s.delete(d.x):s.add(d.x)}else if(d.r=='x'){box.hidden=true;return}else if(d.r)(d.r=='all'?Object.values(on):[on[d.r]]).forEach(s=>s.clear());else return;apply()};
function pick(v,e){cur=v;VILLAS.forEach(x=>x.el.classList.toggle('sel',x==v));card.hidden=!v;$('#tip').hidden=true;if(!v)return;box.hidden=true;tours.hidden=true;
card.innerHTML=`<header><h2>Villa ${v.n}</h2><button onclick="pick()" aria-label="Close">✕</button></header><img src="images/villa.webp" alt="">${dl(v)}<a class="btn go" href="villa.html?v=${v.n}">Explore villa</a><button onclick="wa('I am interested in villa ${v.n}')">Contact</button>`;
/* small popup right beside the villa that was tapped */
const q=v.el.getBoundingClientRect(),W=card.offsetWidth,H=card.offsetHeight;let x=q.right+12;if(x+W>innerWidth-8)x=q.left-W-12;card.style.left=Math.max(70,x)+'px';card.style.top=Math.max(8,Math.min(q.top+q.height/2-H/2,innerHeight-H-8))+'px'}
const icon=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const only=el=>{map.classList.remove('show360');const was=el&&el.hidden;pick();box.hidden=tours.hidden=true;if(el)el.hidden=!was};
[['Overview','M3 11l9-8 9 8M5 10v10h14V10',()=>only()],['Filters','M4 6h16M7 12h10M10 18h4',()=>only(box)],['360° View','M12 7c5 0 9 2 9 5s-4 5-9 5-9-2-9-5 4-5 9-5zM9 14l3 3-3 3',()=>{const on=!map.classList.contains('show360');only();setTimeout(()=>mode360(on))}],
['Gallery','M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',()=>show('<h2>Gallery</h2>'+['layout-day','layout-night','villa','floor-plan'].map(n=>`<img class="shot" src="images/${n}.webp" alt="">`).join(''))],
['Location','M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12zM12 7v4',()=>open(PROJECT.maps)],['Enquire','M4 5h16v11H9l-5 4z',()=>wa('I am interested in '+PROJECT.name)]
].forEach(([t,d,f])=>{const b=document.createElement('button');b.innerHTML=icon(d)+'<span>'+t+'</span>';b.onclick=()=>{f();const open=(t=='Filters'&&!box.hidden)||(t=='360° View');document.querySelectorAll('#dock button').forEach(x=>x.classList.toggle('act',open?x==b:x==$('#dock').firstChild))};if(t=='Overview')b.className='act';$('#dock').append(b)});
$('#fs').onclick=full;
/* day and night: the new light spreads out in a circle from the switch */
let r=0;$('#mode').onclick=e=>{night=!night;const b=$('#mode');b.classList.toggle('on2',night);b.setAttribute('aria-checked',night);map.classList.toggle('dark',night);
const q=b.getBoundingClientRect(),p=new DOMPoint(q.x+q.width/2,q.y+q.height/2).matrixTransform(map.getScreenCTM().inverse()),c=$('#rc');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);
const from=r,to=night?2600:0;let t0;requestAnimationFrame(function step(t){t0??=t;const k=Math.min((t-t0)/900,1);r=from+(to-from)*k*k*(3-2*k);c.setAttribute('r',r);if(k<1&&night==(to>0))requestAnimationFrame(step)})};
$('#an').onchange=e=>{run=e.target.checked};$('#hide').onchange=e=>map.classList.toggle('hide',e.target.checked);
/* zoom and pan the layout */
const vb=()=>map.viewBox.baseVal,pt=new Map;let span=0,travel=0;
function zoomAt(k,x,y){const v=vb(),q=new DOMPoint(x,y).matrixTransform(map.getScreenCTM().inverse()),W=Math.max(450,Math.min(1920,v.width*k)),s=W/v.width,H=v.height*s;move(q.x-(q.x-v.x)*s,q.y-(q.y-v.y)*s,W,H)}
function move(x,y,W,H){const lim=(p,size,max)=>size>max?(max-size)/2:Math.max(0,Math.min(p,max-size));map.setAttribute('viewBox',`${lim(x,W,1920)} ${lim(y,H,1080)} ${W} ${H}`)}
map.addEventListener('wheel',e=>zoomAt(e.deltaY>0?1.12:.89,e.clientX,e.clientY),{passive:true});
map.addEventListener('pointerdown',e=>{pt.set(e.pointerId,e);travel=0});
addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;pt.set(e.pointerId,e);const v=vb(),k=1/map.getScreenCTM().a;
if(pt.size==2){const[a,b]=[...pt.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(span)zoomAt(span/g,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);span=g;travel=99}else{travel+=Math.abs(e.clientX-o.clientX)+Math.abs(e.clientY-o.clientY);if(travel>6)move(v.x-(e.clientX-o.clientX)*k,v.y-(e.clientY-o.clientY)*k,v.width,v.height)}});
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{pt.delete(e.pointerId);span=0}));
map.addEventListener('click',e=>{if(travel>6)e.stopPropagation()},true);
$('#dock').firstChild.addEventListener('click',()=>fit(map,[300,90,1350,850]));
tours.onclick=e=>{const a=e.target.closest('a');if(a){e.preventDefault();tours.hidden=true;open360(new URL(a.href).searchParams.get('place'),e)}};
map.addEventListener('wheel',()=>cur&&pick(),{passive:true});addEventListener('resize',()=>cur&&pick());addEventListener('pointermove',e=>{if(cur&&pt.size&&travel>6)pick()});
