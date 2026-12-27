/* one 360 viewer for every page. It opens on top of the current screen, so there is no page load and no blank frame */
(()=>{const loaded={},flat={streetView:150};let layer=null,origin=null;
const all=id=>PLACES[id]?PLACES:ROOMS;
const fetchPano=id=>loaded[id]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`js/pano-${id}.js`;s.onload=()=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=ROOMPANO[id]};s.onerror=no;document.body.append(s)});
const drop=l=>{l.dead=true;l.gl.getExtension('WEBGL_lose_context')?.loseContext();l.remove()};
window.open360=async(id,e)=>{const img=await fetchPano(id),P=all(id)[id],old=layer,x=e?.clientX||innerWidth/2,y=e?.clientY||innerHeight/2;
const v=document.createElement('div');v.className='v360';v.innerHTML=`<canvas></canvas><div class="spots"></div><div class="vtop"><button data-a="back">‹ Back</button><button data-a="home">⌂ Home</button><b>${P.name}</b></div><div class="vright"><button data-a="mk">Hide markers</button><button data-a="fs">⛶</button></div><div class="vdock">${Object.entries(all(id)).map(([k,p])=>`<button data-id="${k}" class="${k==id?'on':''}"><img src="images/${PLACES[k]?'thumb':'room'}-${k}.jpg" alt=""><span>${p.name}</span></button>`).join('')}</div>`;
document.body.append(v);layer=v;
const c=v.querySelector('canvas'),gl=v.gl=c.getContext('webgl'),hf=(flat[id]||360)*Math.PI/180,part=hf<6;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0,1);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 q;uniform sampler2D t;uniform float yaw,pit,asp,z,hf,hh;
void main(){vec3 d=normalize(vec3(q.x*asp*z,q.y*z,1.));float c=cos(pit),s=sin(pit);d=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);float lon=atan(d.x,d.z)+yaw;
float u=hh>0.?lon/hf+.5:fract(lon/6.2831853+.5);float w=hh>0.?.5-d.y/length(d.xz)/(2.*hh):.5-asin(d.y)/3.1415927;gl_FragColor=texture2D(t,vec2(u,w));}`));
gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
let src=img;const max=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
const pow=n=>Math.min(max,2**Math.ceil(Math.log2(n)));const k=document.createElement('canvas');k.width=pow(src.width);k.height=pow(src.height);k.getContext('2d').drawImage(src,0,0,k.width,k.height);
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,k);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(n=>gl.texParameteri(gl.TEXTURE_2D,n,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
/* half height of a partial panorama on a unit cylinder, from the picture's own proportions */
const hh=part?hf/(img.width/img.height)/2:0,U={};['yaw','pit','asp','z','hf','hh'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
let yaw=id=='tennisCourt'?-2.3:0,pit=0,zt=part?hh*.8:.8,z=zt*1.45,vel=0,drag=null,idle=true,gap=0;const pts=new Map;
const spots=Object.entries(all(id)).filter(([k])=>k!=id).slice(0,3).map(([k,p],i)=>{const b=document.createElement('button');b.className='spot';b.dataset.id=k;b.textContent='➜ '+p.name;v.querySelector('.spots').append(b);return{b,yaw:part?[.5,-.5,0][i]:[.75,-.75,2.6][i]}});
const clamp=(n,m)=>Math.max(-m,Math.min(m,n));
function draw(){if(v.dead)return;const dpr=Math.min(devicePixelRatio,1.75),w=c.clientWidth,h=c.clientHeight,asp=w/h;if(c.width!=Math.round(w*dpr)||c.height!=Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
z+=(zt-z)*.045;if(!drag){yaw+=vel;vel*=.92;if(idle)yaw+=part?0:.0012}
if(part){const lim=Math.min(zt,hh/1.05,(hf/2)*.6/asp);zt=Math.max(lim*.5,lim);z=Math.min(z,hh);const m=Math.max(0,hf/2-Math.atan(asp*z));yaw=clamp(yaw,m);pit=clamp(pit,Math.max(0,Math.atan(hh)-Math.atan(z))*.5)}
gl.viewport(0,0,c.width,c.height);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.pit,pit);gl.uniform1f(U.asp,asp);gl.uniform1f(U.z,z);gl.uniform1f(U.hf,hf);gl.uniform1f(U.hh,hh);gl.drawArrays(gl.TRIANGLES,0,3);
spots.forEach(s=>{const l=s.yaw-yaw,x=Math.sin(l),f=Math.cos(l),cp=Math.cos(pit),sp=Math.sin(pit),y=-.12,dy=y*cp-f*sp,dz=f*cp+y*sp;s.b.style.display=dz>.1?'':'none';s.b.style.transform=`translate(-50%,-50%) translate(${(x/dz/(asp*z)+1)*w/2}px,${(1-dy/dz/z)*h/2}px)`});requestAnimationFrame(draw)}
c.onpointerdown=e=>{pts.set(e.pointerId,e);drag=e;idle=false;vel=0;c.setPointerCapture(e.pointerId)};
c.onpointerup=c.onpointercancel=e=>{pts.delete(e.pointerId);gap=0;drag=null};
c.onpointermove=e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);if(pts.size>1){const[a,b]=[...pts.values()],g=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(gap)zt=Math.max(.35,Math.min(1.2,zt*gap/g));gap=g;return}
if(!drag)return;const s=2*z/c.clientHeight;vel=-(e.clientX-drag.clientX)*s;yaw+=vel;pit=clamp(pit+(e.clientY-drag.clientY)*s,1.3);drag=e};
c.onwheel=e=>zt=Math.max(.35,Math.min(1.2,zt+e.deltaY*.001));
v.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;const a=b.dataset.a;
if(b.dataset.id){if(b.dataset.id!=id)open360(b.dataset.id,ev)}else if(a=='back')close360();else if(a=='home'){if(document.body.classList.contains('home'))close360();else location.href='index.html'}else if(a=='fs')full();else if(a=='mk'){const s=v.querySelector('.spots');s.hidden^=1;b.textContent=s.hidden?'Show markers':'Hide markers'}};
/* walk in: what you see rushes past while the room grows out of the same point */
draw();if(!old){origin=$('main');const r=origin.getBoundingClientRect();origin.style.transformOrigin=`${x-r.x}px ${y-r.y}px`;origin.classList.add('rush')}
const ease='cubic-bezier(.65,0,.25,1)';
v.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`}],{duration:950,easing:ease});
c.style.transformOrigin=`${x}px ${y}px`;c.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:1200,easing:'cubic-bezier(.2,.6,.2,1)'});
if(old){old.querySelector('canvas').animate([{transform:'scale(1)'},{transform:'scale(1.8)'}],{duration:950,easing:ease,fill:'forwards'});setTimeout(()=>drop(old),970)}};
window.close360=()=>{const v=layer;if(!v)return;layer=null;origin?.classList.remove('rush');v.animate([{opacity:1},{opacity:0,transform:'scale(.6)'}],{duration:450,fill:'forwards'}).onfinish=()=>drop(v)};
addEventListener('keydown',e=>e.key=='Escape'&&close360());
/* fetch pictures early so a tap opens at once */
addEventListener('load',()=>setTimeout(()=>Object.keys(document.body.classList.contains('home')?PLACES:document.body.classList.contains('planpage')?ROOMS:{}).forEach(fetchPano),900));
})();
