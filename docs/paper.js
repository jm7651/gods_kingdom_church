(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const hero=document.querySelector('.hero')
if(hero){
 let turn
 window.turnPaper=forward=>{
  turn?.kill()
  hero.querySelector('.turning')?.remove()
  if(reduce.matches||!window.gsap)return
  const sheet=document.createElement('div')
  sheet.className='turning'+(hero.classList.contains('second')?' second':'')
  sheet.setAttribute('aria-hidden','true')
  sheet.innerHTML='<div class="window"></div><div class="curl"></div>'
  const copy=hero.querySelector('.wrap').cloneNode(true)
  copy.querySelector('.controls').remove()
  copy.querySelector('.window').remove()
  copy.inert=true
  sheet.append(copy)
  hero.append(sheet)
  const old=sheet.firstChild,curl=sheet.lastChild
  const state={p:0}
  const update=()=>{
   const t=state.p,sign=forward?1:-1
   const bend=Math.sin(t*Math.PI),width=bend*Math.min(170,hero.offsetWidth*.19)
   const edge=hero.offsetWidth*(forward?1-t:t)
   const angle=sign*bend*(7+3*Math.cos(t*Math.PI))
   const tilt=hero.offsetHeight*.5*Math.tan(angle*Math.PI/180)
   const a=edge+tilt,b=edge-tilt
   old.style.clipPath=forward?'polygon(0 0,'+a+'px 0,'+b+'px 100%,0 100%)':'polygon('+a+'px 0,100% 0,100% 100%,'+b+'px 100%)'
   copy.style.opacity=Math.max(0,1-t*4)
   curl.style.width=width+'px'
   curl.style.left=edge+'px'
   curl.style.opacity=Math.min(1,8*bend)
   curl.style.transform='skewX('+(-angle)+'deg) scaleX('+sign+') translateX(-100%)'
   curl.style.clipPath='polygon(0 0,100% 0,100% 100%,0 100%,'+(14*bend)+'% 50%)'
  }
  update()
  turn=gsap.to(state,{p:1,duration:.94,ease:'power2.inOut',onUpdate:update,onComplete:()=>sheet.remove()})
 }
 return
}
// Mesh of thin pages hinged along the binding. Wind lifts the free edge first.
const banner=document.querySelector('.sermon-art')
if(!banner||reduce.matches)return
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
if(!gl)return
const program=gl.createProgram()
function shader(type,source){
 const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,`attribute vec2 position;
uniform float time,leaf,wind,ratio;
varying vec2 paper;
varying float shade;
void main(){
 float u=position.x,v=position.y;
 paper=position;
 float gust=.5+.5*sin(time*1.3-leaf*.62+v*.85);
 float lift=.08+leaf*.064+wind*.62+gust*.2;
 float a=lift*u*2.3;
 float wiggle=sin(u*5.-time*1.75+leaf*.7+v*.8);
 float z=(1.-cos(a))/(2.3*lift)+.026*wiggle*u;
 float x=.665+.099*v-sin(a)/(2.3*lift)*(.198+.05*v);
 float y=.249+v*.647+(.114-.112*v)*u-z*.27+wiggle*.014*u;
 y=.5+(y-.5)*ratio/2.5;
 shade=.855+.07*cos(a+wiggle*.28)-.12*exp(-u*7.)-.05*(2.-leaf)+.04*wiggle;
 gl_Position=vec4(2.*x-1.,1.-y*2.,0.,1.);
}`)
shader(gl.FRAGMENT_SHADER,`precision mediump float;
varying vec2 paper;varying float shade;
void main(){
 float edge=min(min(paper.x,1.-paper.x),min(paper.y,1.-paper.y));
 vec2 q=paper;
 float margin=step(.115,q.x)*step(q.x,.89)*step(.12,q.y)*step(q.y,.89)*step(.035,abs(q.x-.5));
 float ink=margin*step(.57,fract(q.y*46.))*step(.2,fract(q.x*91.+floor(q.y*46.)*.317));
 vec3 c=vec3(1.,.982,.935)*(shade+.075)-.14*ink-.055*(1.-smoothstep(0.,.009,edge));
 gl_FragColor=vec4(c,1.);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
gl.useProgram(program)
const points=[]
for(let i=0;i<56;i++)for(let j=0;j<12;j++){
 const x=i/56,y=j/12,a=(i+1)/56,b=(j+1)/12
 points.push(x,y,a,y,x,b,x,b,a,y,a,b)
}
const pos=gl.getAttribLocation(program,'position')
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
const [time,leaf,wind,ratio]=['time','leaf','wind','ratio'].map(n=>gl.getUniformLocation(program,n))
banner.prepend(canvas)
let gust=0,power=0,frame,last=0,visible=false
banner.addEventListener('pointermove',e=>{gust=Math.min(1,Math.max(gust,.3+Math.abs(e.movementX)*.02))})
banner.addEventListener('pointerdown',()=>gust=1)
function draw(now){
 frame=requestAnimationFrame(draw)
 if(now-last<32)return
 last=now
 const w=Math.round(canvas.clientWidth*Math.min(1.5,devicePixelRatio)),h=Math.round(canvas.clientHeight*Math.min(1.5,devicePixelRatio))
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 power+=(gust-power)*.105;gust*=.956
 gl.clear(gl.COLOR_BUFFER_BIT)
 gl.uniform1f(time,now*.001);gl.uniform1f(wind,power);gl.uniform1f(ratio,w/h)
 for(let i=0;i<3;i++){gl.uniform1f(leaf,i);gl.drawArrays(gl.TRIANGLES,0,points.length/2)}
}
function play(){
 cancelAnimationFrame(frame)
 canvas.hidden=reduce.matches
 if(!document.hidden&&visible&&!reduce.matches)frame=requestAnimationFrame(draw)
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(banner)
document.addEventListener('visibilitychange',play)
reduce.addEventListener('change',play)
})()

