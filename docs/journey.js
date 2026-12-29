(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const rail=$('.rail'),track=$('.track'),grid=$('.journey-grid'),chapters=all('.chapter'),links=all('.rail a'),rows=all('.chapter li')
const pics=[1,6,7,2,3,4,5,6,'nav-education.webp',8,9,11,7,10,'music',7,14,12,6,4,9,10,13,9,14,10,2,6,9,14,10,'church.webp',16,6,7,9,15,10,6,7,13,'nav-education.webp']
let step=0,current=-1,top=0
function show(n){
 if(n===current)return
 const direction=Math.sign(n-current)
 current=n
 const row=rows[n],section=row.closest('section'),i=chapters.indexOf(section),pic=pics[n]
 chapters.forEach((c,j)=>{c.hidden=j!==i;links[j].toggleAttribute('aria-current',i===j)})
 rows.forEach(r=>r.classList.toggle('selected',r===row))
 $('#year').textContent=section.id
 $('.year-title').textContent=section.querySelector('h2').lastChild.textContent
 $('.date small').textContent=Array.from(row.parentElement.children).indexOf(row)+1+' / '+row.parentElement.children.length
 $('.caption').textContent=row.querySelector('span').textContent
 $('.meter').style.transform='scaleX('+((n+1)/rows.length)+')'
 $('#prev').disabled=n===0;$('#next').disabled=n===rows.length-1
 const scene=$('.scene')
 scene.style.background=typeof pic==='number'?'url(events.png) '+(.3+((pic-1)%4)*33.13)+'% '+(.3+Math.floor((pic-1)/4)*33.13)+'% / 404% auto':pic==='music'?'url(banners.png) center bottom / auto 410%':'url('+pic+') center/cover'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)scene.animate([{opacity:.38,transform:'translateX('+direction*20+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
 const pane=$('.chapters')
 if(row===section.querySelector('li'))pane.scrollTop=0
 else if(row.offsetTop+row.offsetHeight>pane.scrollTop+pane.clientHeight||row.offsetTop<pane.scrollTop)pane.scrollTop=row.offsetTop-pane.clientHeight/2
}
function sync(){show(Math.max(0,Math.min(rows.length-1,Math.round((scrollY-top)/step))))}
function resize(){
 step=Math.round(Math.max(235,innerHeight*.4))
 top=track.getBoundingClientRect().top+scrollY-rail.offsetHeight-$('header').offsetHeight
 track.style.height=grid.offsetHeight+step*(rows.length-1)+'px'
 sync()
}
function go(n){if(rows[n]){scrollTo({top:top+n*step,behavior:'instant'});show(n)}}
function year(id){const section=chapters.find(c=>'#'+c.id===id);if(section)go(rows.indexOf(section.querySelector('li')))}
links.forEach(a=>a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();history.pushState(null,'',a.hash);year(a.hash)}})
rows.forEach((r,i)=>{const b=document.createElement('button');b.append(...r.childNodes);r.append(b);b.onclick=()=>go(i)})
const stage=$('.photo-stage')
let touch=null
stage.addEventListener('touchstart',e=>{
 touch=e.touches.length===1?e.touches[0]:null
},{passive:true})
stage.addEventListener('touchcancel',()=>{touch=null},{passive:true})
stage.addEventListener('touchend',e=>{
 if(!touch)return
 const end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY
 touch=null
 if(Math.abs(dx)>38&&Math.abs(dx)>1.4*Math.abs(dy))go(current-Math.sign(dx))
},{passive:true})
$('#prev').onclick=()=>go(current-1)
$('#next').onclick=()=>go(current+1)
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',resize)
addEventListener('hashchange',()=>year(location.hash))
let last=0
addEventListener('wheel',e=>{
 if(e.ctrlKey||e.defaultPrevented||!e.deltaY||grid.offsetHeight>innerHeight||e.target.closest('header'))return
 const d=Math.sign(e.deltaY)
 if(scrollY<top-2||scrollY>top+(rows.length-1)*step+2||!rows[current+d])return
 e.preventDefault()
 const now=performance.now(),elapsed=now-last
 last=now
 if(elapsed>145)go(current+d)
},{passive:false})
show(0);resize();year(location.hash)
addEventListener('load',()=>{resize();year(location.hash)})
})()
