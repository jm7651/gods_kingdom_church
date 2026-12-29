// Warm motes at different depths, with a brief wave when the selected year changes.
(()=>{
 const canvas=document.querySelector('.light')
 const hero=canvas.closest('.hero')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'})
 function fallback(){
  if(!hero)return
  const style=document.createElement('style')
  style.textContent='.hero:not(.second) .light{background:linear-gradient(118deg,transparent 39%,#ffedbb49 50%,#fff3d01f 55%,transparent 67%) center/140% 100%;animation:daylight 8s ease-in-out infinite alternate}@keyframes daylight{from{background-position:70% 50%}to{background-position:20% 50%}}@media(prefers-reduced-motion:reduce){.hero .light{animation:none!important}}'
  document.head.append(style)
 }
 if(!gl)return fallback()
 const program=gl.createProgram()
 function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 seed;
 uniform float t, wave, scale, sunlight, softness;
 uniform highp float axis;
 varying mediump float brightness; varying mediump vec2 uv;
 void main(){
 uv=seed.xy;
 if(seed.z<0.){gl_Position=vec4(uv*2.-1.,0.,1.);brightness=-1.;return;}
 float z=seed.z;
 float x=seed.x+0.016*sin(t*.18+z*40.)+.008*cos(seed.y*41.+t*.33)+wave*.015*z;
 float y=fract(seed.y+t*(.001+.009*(z-.5))+.016*sin(seed.x*85.+t*.23)+wave*.015*sin(x*6.));
 float lit=sunlight*exp(-50.*pow(abs(x-axis+.31*(1.-y)),2.));
 x+=.011*lit*sin(t*.65+seed.x*48.);
 gl_Position=vec4(2.*x-1.,2.*y-1.,0.,1.);
 gl_PointSize=scale*(1.5+z*z*1.9+wave*.4+lit*2.4+softness*(5.+4.*z));
 brightness=(1.-softness*.75)*(.18+.10*sin(t*.47+seed.x*130.)+.08*wave+lit*(.26+.17*sin(t*1.15+seed.y*65.)))*smoothstep(0.,.12,min(y,1.-y));
 }`)
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying mediump float brightness; varying mediump vec2 uv; uniform highp float t, axis;
 void main(){
 if(brightness<0.){
  // Soft daylight across the wall. Keep the left-hand title in shadow.
  float depth=1.-uv.y;
  float x=uv.x-axis+.31*depth;
  float w=.078+.052*depth;
  float wash=exp(-x*x/(w*w*2.6));
  float edge=x+.043+.018*sin(.91*t);
  float band=exp(-edge*edge/(.28*w*w));
  float outer=x-.135-.026*sin(t*.63);
  float haze=exp(-outer*outer/(.42*w*w));
  float glow=(wash*(.17+.045*sin(t*1.16))+.13*band+.066*haze)
   *smoothstep(.25,.53,uv.x)*(1.-.73*depth);
  gl_FragColor=vec4(vec3(1.,.855,.64)*glow,glow);
  return;
 }
 float r=length(gl_PointCoord-.5);float a=brightness*exp(-19.*r*r)*(1.-smoothstep(.34,.5,r));gl_FragColor=vec4(vec3(1.,.98,.93)*a,a);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback()
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,-1, 2,0,-1, 0,2,-1, ...Array.from({length:930},()=>Math.random())]),gl.STATIC_DRAW)
 const pos=gl.getAttribLocation(program,'seed')
 gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0)
 const [t,wave,scale,axis,sunlight,softness]=['t','wave','scale','axis','sunlight','softness'].map(n=>gl.getUniformLocation(program,n))
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 const auto=matchMedia('(hover: none), (pointer: coarse)')
 let aim=0,shift=0
 if(hero){
  hero.addEventListener('pointermove',e=>{
   if(auto.matches||e.pointerType!=='mouse')return
   const rect=hero.getBoundingClientRect()
   aim=((e.clientX-rect.left)/rect.width-.5)*.18
  })
  hero.addEventListener('pointerleave',()=>aim=0)
 }
 let start=-10000,frame=0,last=0,visible=false
 window.addEventListener('hashchange',()=>start=performance.now())
 function draw(now){
 frame=requestAnimationFrame(draw)
 if(now-last<33)return
 last=now
 const d=Math.min(devicePixelRatio,1)
 const width=Math.round(canvas.clientWidth*d),height=Math.round(canvas.clientHeight*d)
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
 gl.uniform1f(t,now/1000);gl.uniform1f(scale,d);gl.uniform1f(wave,Math.exp(-(now-start)/750))
 gl.clear(gl.COLOR_BUFFER_BIT)
 const lit=hero&&!hero.classList.contains('second')
 // Layer two slow cycles so the light drifts without following touch gestures.
 const sec=now/1000
 shift+=((auto.matches?0:aim)-shift)*.065
 const daylight=auto.matches
  ? .735+.107*Math.sin(sec*.52-.8)+.035*Math.sin(sec*.93+.5)
  : .72+.092*Math.sin(sec*.79-.9)
 gl.uniform1f(axis,daylight+shift)
 gl.uniform1f(sunlight,lit?1:0)
 gl.uniform1f(softness,hero?(canvas.clientWidth<760?1:.87):0)
 if(lit)gl.drawArrays(gl.TRIANGLES,0,3)
 gl.drawArrays(gl.POINTS,3,hero?(canvas.clientWidth<760?55:205):(width<700?110:310))
 }
 function update(){cancelAnimationFrame(frame);if(!reduce.matches&&visible&&!document.hidden)frame=requestAnimationFrame(draw);else gl.clear(gl.COLOR_BUFFER_BIT)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
 document.addEventListener('visibilitychange',update);reduce.addEventListener('change',update)
})()


