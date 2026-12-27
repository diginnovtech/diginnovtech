const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
const ST={a:['Available','#2fd48a'],h:['On hold','#ffbd3e'],s:['Booked','#ff5f57']};
const villa=VILLAS[(+Q.get('v')||1)-1]||VILLAS[0];
const facts=v=>[['Status',ST[v.status][0]],['Type',v.type],['Land',v.cents+' cents'],['Area',v.unit+' sq ft'],['Facing',v.orientation]];
const dl=v=>'<dl>'+facts(v).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')+'</dl>';
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();
const landscape=async()=>{try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){$('#rotate p').textContent='Please turn your phone sideways. Turn off rotation lock if the screen stays upright.'}};
const wa=t=>open(`https://wa.me/${PROJECT.whatsapp}?text=${encodeURIComponent(t)}`);
function bar(back,title,extra){$('#bar').innerHTML=`<a class="btn" href="${back}">‹ Back</a><a class="btn" href="index.html">⌂ Home</a><b>${PROJECT.name} <small>${title}</small></b><nav>${extra}</nav><button onclick="full()"><svg class="i" viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>`}
/* fill the screen while keeping the box [x,y,w,h] fully visible */
function fit(svg,[x,y,w,h],cover){const run=()=>{const a=svg.clientWidth/svg.clientHeight;if(!a)return;let W=Math.max(w,h*a);if(cover)W=Math.min(W,1920,1080*a);const H=W/a,at=(c,size,max)=>size>max?(max-size)/2:Math.max(0,Math.min(c-size/2,max-size));svg.setAttribute('viewBox',`${at(x+w/2,W,1920)} ${at(y+h/2,H,1080)} ${W} ${H}`)};new ResizeObserver(run).observe(svg)}
/* "walking in": the view rushes towards the tapped point, then the next scene settles into place */
function go(url,e,el=$('main')){const r=el.getBoundingClientRect(),x=e&&e.clientX?e.clientX:r.x+r.width/2,y=e&&e.clientY?e.clientY:r.y+r.height/2;el.style.transformOrigin=`${x-r.x}px ${y-r.y}px`;document.body.classList.add('enter');
let f=$('#fade');if(!f){f=document.createElement('div');f.id='fade';document.body.append(f);f.offsetWidth}f.classList.add('on');setTimeout(()=>location.href=url,750)}
addEventListener('pageshow',()=>{document.body.classList.remove('enter');$('#fade')?.classList.remove('on')});
