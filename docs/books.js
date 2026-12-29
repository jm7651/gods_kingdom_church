(()=>{
const catalog=document.querySelector('#catalog'),input=document.querySelector('.filter input')
const colors=['#ffda58','#203e75','#e1dbfa','#b6dfd5','#27272b','#f5c3ab','#d2e3ff','#f1eddf']
const inks=['#28251e','#dbeafe','#5234b1','#15594c','#ffda58','#932e20','#154e9d','#374957']
// Small line drawings shared by the jacket and inside cover.
const symbols={
 '마태복음':'M10 89Q10 74 31 68L33 59Q22 55 23 33C23 5 63 6 64 31L60 35L65 44L59 46Q60 61 53 65L44 61L43 69L57 77M24 36Q36 36 40 24Q49 32 62 29M43 39C36 31 33 45 43 48Q48 58 59 51M53 37h1M28 70L42 83L48 73M60 89L81 42M67 74Q58 51 90 30Q93 63 67 74ZM55 89H85',
 '다니엘서':'M29 28Q13 14 13 32L18 44Q7 67 31 78L50 91L69 78Q93 67 82 44L87 32Q87 14 71 28Q50 2 29 28ZM30 36Q50 18 70 36L72 56Q67 78 50 78Q33 78 28 56ZM36 46l6 3M64 46l-6 3M44 57h12L50 63ZM50 63Q45 70 39 65M50 63Q55 70 61 65',
 '요한일서':'M13 88Q15 71 35 68L36 58Q24 49 27 32C22 19 35 10 44 14Q62 6 67 23Q75 26 70 40Q76 55 63 61L63 69Q83 71 86 88M27 34Q43 33 51 23Q54 34 64 35L62 46Q56 60 44 60L36 58M36 41h1M54 41h1M44 49q4 3 7 0M30 71L50 88L67 71M50 77C31 65 48 60 50 67C56 58 69 68 50 77Z',
 '골로새서':'M14 89Q17 75 34 69L35 58Q21 53 22 34C23 5 66 6 66 33L62 37L68 44L62 46C66 59 59 72 50 77Q37 69 41 49C29 48 34 34 41 40L45 32M23 36Q26 26 34 30M53 36h5M54 41h1M47 55Q50 48 61 51M51 58l-1 9M28 74l13 14M63 70h28v20H63ZM63 71l14 10 14-10',
 '성례':'M24 14H76Q76 56 50 56Q24 56 24 14ZM26 29Q38 26 50 29T74 29M50 56V72Q50 82 30 84V88H70V84Q50 82 50 72M43 65H57',
 '하나님 나라':'M43 12H57V33H78V46H57V86H43V46H22V33H43ZM22 15L30 23M78 15L70 23M20 63L30 55M80 63L70 55',
 '언약':'M6 71L22 56L32 29Q35 23 40 29L51 45L61 31Q67 26 70 33L79 56L94 70M6 89L20 77L34 77Q41 78 48 69L55 60Q59 52 51 45M94 89L80 77L66 77Q59 77 52 69M37 42L45 55L40 62M63 43L56 54L62 62M23 55L32 49Q39 46 42 55M77 55L68 49Q61 46 58 55M30 63L36 59M70 63L64 59',
 '십계명':'M10 85V32A20 20 0 0 1 50 32V85ZM50 85V32A20 20 0 0 1 90 32V85ZM22 35H38M22 46H38M22 57H38M22 68H38M62 35H78M62 46H78M62 57H78M62 68H78',
 '산상수훈':'M5 79L27 43L36 54L54 24L88 79ZM22 79L36 54M42 44L49 47L54 41L62 49L66 44M54 42L48 59L54 65L42 79M17 61L24 58L28 62L33 58M65 64L76 48L94 79H88M10 86H89M22 19V9M11 24L5 19M33 24L39 18M12 36A10 10 0 0 1 32 36',
 '요한계시록':'M11 35L30 52L50 27L70 52L89 35L79 75H21ZM23 84H77M50 5V18M43 11H57M44 59L50 53L56 59L50 65Z',
 '마가복음':'M8 62H92L76 77H25ZM50 11V62M43 20L14 54H43ZM58 26L81 54H58ZM7 86Q16 78 26 86T46 86T66 86T86 86',
 '로마서':'M9 32L50 11L91 32ZM14 40H86M20 40V75M30 40V75M45 40V75M55 40V75M70 40V75M80 40V75M14 76H86M8 85H92',
 '야고보서':'M49 89V41M49 58Q13 61 13 24Q48 24 49 58ZM50 73Q54 40 88 41Q86 76 50 73ZM49 41Q32 22 49 8Q67 22 49 41ZM24 89Q48 78 76 89',
 '빌립보서':'M10 33H90V82H10ZM10 34L50 63L90 34M11 81L38 55M89 81L62 55M50 10V20M29 14L34 22M71 14L66 22',
 '쉬운성경방법론':'M47 83Q28 72 8 78V21Q30 15 47 26V83M47 26Q64 15 85 21V39M18 34L35 37M18 46L35 49M18 58L30 60M85 58A15 15 0 1 1 55 58A15 15 0 1 1 85 58ZM81 69L94 84',
 '믿음':'M50 9V83M40 18H60M22 42H78M22 42L7 67H37ZM78 42L63 67H93ZM29 86H71',
 '사도행전':'M50 90C8 85 19 45 32 37Q29 55 44 57C55 43 37 29 55 9Q54 29 73 46C88 62 78 87 50 90ZM50 90Q31 83 50 61Q69 83 50 90Z',
 '에베소서':'M11 89V44L50 19L89 44V89ZM50 19V4M43 10H57M39 89V67A11 11 0 1 1 61 67V89M23 53V65M77 53V65',
 '주제설교':'M13 71H87M21 81H79M50 70V26M35 39L50 26L65 39M20 63A30 30 0 0 1 80 63M50 7V14M25 14L30 21M75 14L70 21',
 '책':'M50 84Q32 73 8 78V20Q30 15 50 26Q70 15 92 20V78Q68 73 50 84ZM50 26V84M66 20V48L73 42L80 48V19M19 35L38 38M19 47L38 50'
}
symbols['산상수훈과 주기도문']=symbols['산상수훈']
function artwork(index){
 const drawing=symbols[library[index].title]||symbols['책']
 return '<svg class="cover-art" aria-hidden="true" viewBox="0 0 100 100"><path d="'+drawing+'"/></svg>'
}

function el(tag,text,parent,cls){
 const a=document.createElement(tag);a.textContent=text;if(cls)a.className=cls;parent.append(a);return a
}
const clean=s=>s.replace(/[.\s:~\[\]_-]/g,'')
window.refreshShelf=()=>{render();if(!reader.open)route()};let type='전체',topic='',expanded=false
function selected(b){return !window.churchYear||window.churchYear==='전체 연도'?b.vids:b.vids.filter(v=>(v[4]?.slice(0,4)||b.year)===window.churchYear)}
function render(){
 catalog.replaceChildren()
 const query=clean(input.value)
 if(!query){
  const tabs=el('div','',catalog,'types')
  for(const t of ['전체','주일설교','주제설교','강의']){
   const btn=el('button',t,tabs);btn.setAttribute('aria-pressed',type===t)
   btn.onclick=()=>{type=t;topic='';expanded=false;render()}
  }
  const year=el('select','',tabs,'yearpick');year.setAttribute('aria-label','연도별 설교')
  for(const y of ['전체 연도',...new Set(library.flatMap(b=>b.vids.map(v=>v[4]?.slice(0,4)||b.year)).filter(Boolean).sort().reverse())])el('option',y,year)
  year.value=window.churchYear||'전체 연도';year.onchange=()=>{window.churchYear=year.value;topic='';render()}
  const byYear=b=>selected(b).length>0
  const chips=el('div','',catalog,'topics')
  chips.setAttribute('role','group')
  chips.setAttribute('aria-label','성경과 주제 선택')
  const priority=['마태복음','다니엘서','요한일서','골로새서','마가복음','빌립보서','야고보서','로마서','언약','쉬운성경방법론','산상수훈','성례']
  const available=new Set(library.filter(byYear).filter(b=>type==='전체'||b.type===type).map(b=>b.title))
  const titles=[...priority.filter(t=>available.has(t)),...[...available].filter(t=>!priority.includes(t))]
  const limit=matchMedia('(max-width:610px)').matches?6:12
  titles.forEach((name,j)=>{
   if(!expanded&&j>=limit&&topic!==name)return
   const chip=el('button',name,chips)
   chip.setAttribute('aria-pressed',topic===name)
   chip.onclick=()=>{topic=topic===name?'':name;render()}
  })
  if(titles.length>limit){
   const more=el('button',expanded?'접기 −':'더보기 +',chips,'more-topics')
   more.setAttribute('aria-expanded',expanded)
   more.onclick=()=>{expanded=!expanded;render()}
  }
  const shelf=el('div','',catalog,'shelf')
  library.forEach((b,i)=>{
   if(!byYear(b)||(type!=='전체'&&type!==b.type)||(topic&&topic!==b.title))return
   const a=el('a','',shelf,'volume');a.href='#'+b.id;a.style.backgroundColor=colors[i%colors.length];a.style.color=inks[i%inks.length]
   el('span',(window.churchYear&&window.churchYear!=='전체 연도'?window.churchYear:b.year)+(b.type===b.title?'':'  ·  '+b.type),a,'edition')
   const title=el('strong',b.title,a);if(b.title.length>5)title.className='long'
   a.insertAdjacentHTML('beforeend',artwork(i))
   const bottom=el('span',selected(b).length+'편',a,'count');el('span','↗',bottom)
  })
  return
 }
 const back=el('button','← 책장으로',catalog,'return')
 back.onclick=()=>{input.value='';render()}
 el('h2','검색 결과',catalog)
 videos(library,query,catalog)
}
function videos(books,query,target){
 const seen=new Set()
 for(const b of books){
  for(const [id,title,playlist,duration,day,passage] of b.vids){
   const label=title.replace(/^(\d\d)(\d\d)(\d\d)\s*_?/,'20$1.$2.$3 ').replace(/[\[\]]/g,'').replaceAll('_',' ')
   if(seen.has(id)||query&&![day||"",passage||"",title,label,b.title+label,b.year+b.title].some(x=>clean(x).includes(query)))continue
   seen.add(id)
   const a=el('a','',target,'video');a.href='#watch/'+id;a.onclick=()=>{window.playQueue=books.flatMap(b=>b.vids.map(v=>v[0])).filter(k=>seen.has(k))}
   const date=label.match(/^20\d\d\.\d\d\.\d\d/)?.[0]
   
   const preview=el('span','',a,'vthumb'),img=el('img','',preview)
   img.loading='lazy';img.alt='';img.src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'
   img.onerror=()=>preview.hidden=true
   if(duration)el('small',duration,preview)
   const info=el('span','',a,'vinfo')
   el('time',day?day.replaceAll('-','.'):date||b.year,info)
   el('strong',label.slice(date?.length||0).trim()||passage||b.title,info)
   el('b','▶',a)
  }
 }
 if(!seen.size)el('p','일치하는 설교가 없습니다.',target)
}
const reader=el('dialog','',document.body,'reader')
reader.setAttribute('aria-labelledby','reader-title')
const bookcase=el('div','',reader,'spread')
const page=el('div','',bookcase,'pages')
const hinge=el('div','',bookcase,'hinge')
const inside=el('div','',hinge,'inside')
inside.setAttribute('aria-hidden','true')
const closeButton=el('button','×',reader,'close-book')
closeButton.setAttribute('aria-label','책 닫고 책장으로')
let motion,source
function dismiss(){
 motion?.kill()
 for(const element of [bookcase,hinge,page,closeButton])element.removeAttribute('style')
 reader.close()
 if(source){source.style.visibility='';source.focus({preventScroll:true})}
 source=null
}
function closeBook(){
 if(!reader.open)return
 history.replaceState(null,'',location.pathname+location.search)
 if(motion&&motion.progress()>0)motion.timeScale(1.45).reverse()
 else dismiss()
}
closeButton.onclick=closeBook
reader.oncancel=e=>{e.preventDefault();closeBook()}
reader.onclick=e=>{if(e.target===reader)closeBook()}
function openBook(book,from){
 if(reader.open)dismiss()
 const i=library.indexOf(book)
 source=from
 const front=from.cloneNode(true)
 front.removeAttribute('href')
 front.setAttribute('aria-hidden','true')
 front.classList.add('front')
 hinge.replaceChildren(front,inside)
 inside.replaceChildren()
 inside.style.color=inks[i%inks.length]
 inside.style.backgroundColor=colors[i%colors.length]
 el('div',book.year+'  ·  '+book.type,inside)
 el('strong',book.title,inside)
 inside.insertAdjacentHTML('beforeend',artwork(i))
 el('div','주의나라교회',inside)
 page.replaceChildren()
 const head=el('div','',page,'contents-title')
 el('h2',book.title,head).id='reader-title'
 el('span',selected(book).length+'편',head)
 const list=el('div','',page,'reading-list')
 list.tabIndex=0
 videos([{...book,vids:selected(book)}],'',list)
 reader.showModal()
 closeButton.focus({preventScroll:true})
 source.style.visibility='hidden'
 motion=null
 if(!window.gsap||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 // Keep CSS responsible for layout. Recompute the spine offset as the cover unfolds.
 const single=matchMedia('(max-width:760px), (max-height:520px)')
 const state={angle:0,scale:.9}
 function position(){
  const edge=Math.min(0,Math.cos(state.angle*Math.PI/180))
  const offset=single.matches?0:-(1+edge)*50*state.scale
  bookcase.style.transform='translateX('+offset+'%) scale('+state.scale+')'
  hinge.style.transform='rotateY('+(-state.angle)+'deg)'
 }
 position()
 motion=gsap.timeline({onUpdate:position,onReverseComplete:dismiss})
 .to(state,{scale:1,duration:.46,ease:'power2.out'},0)
 .fromTo(bookcase,{opacity:0},{opacity:1,duration:.22},0)
 .to(state,{angle:180,duration:.9,ease:'power2.inOut'},.16)
 .fromTo(page,{filter:'brightness(.70)'},{filter:'brightness(1)',duration:.64,clearProps:'filter'},.52)
 .fromTo([head,...Array.from(list.children).slice(0,10)],{opacity:0,y:9},{opacity:1,y:0,stagger:.029,duration:.35,clearProps:'opacity,transform'},.66)
 .fromTo(closeButton,{opacity:0},{opacity:1,duration:.2},.62)
}
function route(){
 const book=library.find(b=>location.hash==='#'+b.id)
 if(reader.open)dismiss()
 if(!book)return
 let link=catalog.querySelector('a[href="#'+book.id+'"]')
 if(!link){window.churchYear='';type='전체';topic='';input.value='';render();link=catalog.querySelector('a[href="#'+book.id+'"]')}
 openBook(book,link)
}
input.oninput=render
addEventListener('hashchange',route)
render()
route()

})()