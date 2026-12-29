(()=>{
 if(!window.gsap||!window.ScrollTrigger)return
 gsap.registerPlugin(ScrollTrigger)
 const media=gsap.matchMedia()
 media.add('(prefers-reduced-motion: no-preference)',()=>{
  const rise=(targets,delay=0)=>gsap.fromTo(targets,{opacity:0,y:14},{opacity:1,y:0,delay,duration:.55,ease:'power3.out',stagger:.06,overwrite:true,clearProps:'opacity,transform'})
  function slide(){
   const active=document.querySelector('.hero > .wrap .slide:not([hidden])')
   if(!active)return
   const lines=active.querySelectorAll('h1 span')
   gsap.timeline({delay:document.querySelector('.turning') ? .42 : 0,defaults:{overwrite:true,ease:'power3.out'}})
    .fromTo(active.querySelector('small'),{opacity:0,y:10},{opacity:1,y:0,duration:.5},0)
    .fromTo(lines,{opacity:0,y:25,clipPath:'inset(0 0 95% 0)'},{opacity:1,y:0,clipPath:'inset(-10% 0 -10% 0)',duration:.78,stagger:.13,clearProps:'clipPath,opacity,transform'},.08)
    .fromTo(active.querySelector('.cta'),{opacity:0,y:10},{opacity:1,y:0,duration:.55},.42)
  }
  function menu(box){
   rise(box.querySelectorAll('a span,a p'),.04)
   gsap.fromTo(box.querySelector('.thumb'),{clipPath:'inset(0 0 100% 0 round 8px)'},{clipPath:'inset(0 0 0% 0 round 8px)',duration:.52,ease:'power3.out',overwrite:true,clearProps:'clipPath'})
  }
  window.churchMotion={menu,slide}
  slide()
  if(document.querySelector('.banner'))rise('.banner small,.banner h1')
  for(const sel of ['.updates .video','.updates .archive','.partners article']){
   const els=gsap.utils.toArray(sel)
   if(els.length)gsap.from(els,{scrollTrigger:{trigger:els[0],start:'top 96%',once:true},opacity:0,y:22,duration:.68,ease:'power3.out',stagger:.09,clearProps:'transform,opacity'})
  }
  if(document.querySelector('.archive'))gsap.to('.archive',{backgroundPosition:'center 68%',ease:'none',scrollTrigger:{trigger:'.archive',start:'top bottom',end:'bottom top',scrub:.65}})
  return ()=>{window.churchMotion=null}
 })
})()


