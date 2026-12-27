/* draws the layout on the GPU and lets only the trees move gently. If WebGL is missing, the still picture stays */
(()=>{const map=$('#map'),c=document.createElement('canvas'),gl=c.getContext('webgl');if(!gl)return;c.id='sway';map.before(c);
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0,1);}'));
gl.attachShader(p,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 q;uniform sampler2D a,b,m;uniform vec4 v;uniform vec3 n;uniform float t;
void main(){vec2 x=v.xy+q*v.zw,s=vec2(1920.,1080.),uv=x/s;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){gl_FragColor=vec4(.043,.059,.078,1.);return;}
float k=texture2D(m,uv).r;float gust=.75+.25*sin(t*.35+x.x*.004);vec2 d=vec2(sin(t*1.15+x.x*.045+x.y*.06),.35*sin(t*1.4+x.x*.07))*.85*k*gust;vec2 w=(x+d)/s;
gl_FragColor=distance(x,n.xy)<n.z?texture2D(b,w):texture2D(a,w);}`));
gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const U=k=>gl.getUniformLocation(p,k),uv=U('v'),un=U('n'),ut=U('t'),rc=$('#rc');
Promise.all(['day','night','mask'].map((k,i)=>new Promise(ok=>{const im=new Image;im.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(n=>gl.texParameteri(gl.TEXTURE_2D,n,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.uniform1i(U(['a','b','m'][i]),i);ok()};im.src=LAYOUT[k]}))).then(()=>{
map.querySelectorAll(':scope>image').forEach(e=>e.style.display='none');const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let prev=0;(function draw(now){requestAnimationFrame(draw);if(now-prev<30||document.querySelector('.v360')&&!document.querySelector('main.rush'))return;prev=now||0;
const d=Math.min(devicePixelRatio,1.5),w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
/* follow the drawing above exactly, including zoom and pan */
const vb=map.viewBox.baseVal,s=Math.min(map.clientWidth/vb.width,map.clientHeight/vb.height),vw=map.clientWidth/s,vh=map.clientHeight/s;
gl.viewport(0,0,w,h);gl.uniform4f(uv,vb.x-(vw-vb.width)/2,vb.y-(vh-vb.height)/2,vw,vh);gl.uniform3f(un,+rc.getAttribute('cx'),+rc.getAttribute('cy'),+rc.getAttribute('r'));gl.uniform1f(ut,calm?0:(now||0)/1000);gl.drawArrays(gl.TRIANGLES,0,3)})()})})();
