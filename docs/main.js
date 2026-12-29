const $=s=>document.querySelector(s)
const nav=$('#nav'),menu=$('#menu'),groups=[...nav.querySelectorAll('.group button')]
const desktop=matchMedia('(min-width:921px)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const surface=document.createElement('div'),highlight=document.createElement('div')
surface.className='nav-surface'
highlight.className='nav-highlight'
nav.prepend(surface,highlight)
let timer,current
const easing='cubic-bezier(.22,.78,.21,1)'
function place(el){
 if(!el||!desktop.matches){highlight.style.opacity=0;return}
 const rect=el.getBoundingClientRect()
 highlight.style.width=rect.width-10+'px'
 highlight.style.transform='translateX('+(rect.left+5-$('header').getBoundingClientRect().left)+'px)'
 highlight.style.opacity=1
}
function panel(active,marker=active){
 clearTimeout(timer)
 place(marker)
 if(current===active)return
 const old=current
 current=active
 const dir=old&&groups.indexOf(active)<groups.indexOf(old)?-1:1
 for(const btn of groups){
  const box=btn.nextElementSibling
  btn.setAttribute('aria-expanded',btn===active)
  box.inert=btn!==active
  box.getAnimations().forEach(a=>a.cancel())
  if(btn===active){
   box.hidden=false;window.churchMotion?.menu(box)
   if(reduced.matches)continue
   if(desktop.matches){
    box.animate([{opacity:0,transform:old?'translateX('+dir*24+'px)':'translateY(-10px)'},{opacity:1,transform:'none'}],{duration:300,delay:old?65:30,fill:'backwards',easing})
   }else{
    box.animate([{opacity:0,transform:'translateX('+dir*14+'px)'},{opacity:1,transform:'none'}],{duration:260,easing})
   }
  }else if(btn===old&&desktop.matches&&!reduced.matches){
   const frames=desktop.matches?[{opacity:1,transform:'none'},{opacity:0,transform:active?'translateX('+(-dir*15)+'px)':'translateY(-8px)'}]:[{height:box.offsetHeight+'px',opacity:1},{height:'0px',opacity:0,paddingBlock:'0px'}]
   const anim=box.animate(frames,{duration:desktop.matches?110:210,easing,fill:'forwards'})
   anim.onfinish=()=>{if(current!==btn)box.hidden=true;anim.cancel()}
  }else box.hidden=true
 }
 surface.style.height=active&&desktop.matches?active.nextElementSibling.offsetHeight+'px':'0px'
}
function closeMenu(){
 panel(null);nav.classList.remove('open');menu.setAttribute('aria-expanded',false)
}
menu.onclick=()=>{
 const open=!nav.classList.contains('open')
 closeMenu()
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)
 if(open)panel(groups.find(btn=>btn.classList.contains('active')||btn.nextElementSibling.querySelector('[aria-current]'))||groups[0])
 if(open&&!reduced.matches)nav.animate([{opacity:0,transform:'translateY(-9px)'},{opacity:1,transform:'none'}],{duration:240,easing})
}
for(const btn of groups){
 btn.setAttribute('aria-controls',btn.nextElementSibling.id)
 btn.onpointerenter=e=>{if(desktop.matches&&e.pointerType==='mouse')panel(btn)}
 btn.onclick=e=>!desktop.matches?panel(btn):panel(current!==btn||desktop.matches&&e.pointerType==='mouse'?btn:null)
 btn.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();panel(btn);btn.nextElementSibling.querySelector('a').focus()}}
 btn.nextElementSibling.onpointerenter=()=>clearTimeout(timer)
}
nav.onpointerleave=()=>{if(desktop.matches)timer=setTimeout(()=>panel(null),145)}
const direct=nav.querySelector(':scope > a')
direct.onpointerenter=()=>{if(desktop.matches)panel(null,direct)}
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!desktop.matches&&nav.classList.contains('open')){closeMenu();menu.focus()}else if(current){current.focus();panel(null)}else if(nav.classList.contains('open')){closeMenu();menu.focus()}}})
desktop.addEventListener('change',closeMenu)
window.addEventListener('resize',()=>{if(current&&desktop.matches){place(current);surface.style.height=current.nextElementSibling.offsetHeight+'px'}})

document.querySelectorAll('.controls button').forEach(button=>button.onclick=()=>{
 window.turnPaper?.(button===document.querySelector('.controls button:last-of-type'))
 const second=$('.hero').classList.toggle('second')
 document.querySelectorAll('.hero > .wrap .slide').forEach((s,i)=>s.hidden=i!==Number(second))
 $('.controls strong').textContent=second?'02':'01';window.churchMotion?.slide()
})
if($('#copy')) $('#copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText('경기 안산시 단원구 광덕동로 99, 현대타운 602호')
  $('#status').textContent='주소를 복사했습니다.'
 }catch{
  $('#status').textContent='주소를 선택해 복사하세요. 경기 안산시 단원구 광덕동로 99, 현대타운 602호'
 }
}



