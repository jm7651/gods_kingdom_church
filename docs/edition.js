const one=s=>document.querySelector(s)
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function get(k,f){try{return JSON.parse(localStorage.getItem('church:'+k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem('church:'+k,JSON.stringify(v))}catch{}}
async function sharePage(btn){
 try{if(navigator.share){await navigator.share({title:document.title,url:location.href});return}
 await navigator.clipboard.writeText(location.href);btn.textContent='복사 완료';setTimeout(()=>btn.textContent='공유',1800)
 }catch(e){if(e.name!=='AbortError')prompt('주소 복사',location.href)}
}
function edition(box,a,list,filter){
 window.onscroll=null
 if(!a){
 const lead=box.querySelector('.jgrid a')
 if(lead&&list.length>1){
 lead.classList.add('jlead')
 const copy=document.createElement('div');copy.append(...Array.from(lead.children).slice(1))
 const p=document.createElement('p');const tmp=document.createElement('div');tmp.innerHTML=list[0].html
 const excerpt=[...tmp.querySelectorAll('p')].find(x=>x.textContent.length>70)?.textContent||''
 p.textContent=excerpt.slice(0,95)+(excerpt.length>95?'…':'')
 copy.append(p);copy.insertAdjacentHTML('beforeend','<b>글 읽기　→</b>');lead.append(copy)
 }
 return
 }
 const read=box.querySelector('.jread'),source=read.querySelector('.jsource')
 const size=()=>read.style.setProperty('--reading',get('size',18)+'px');size()
 source.insertAdjacentHTML('afterend','<div class="tools"><span>약 '+Math.max(1,Math.ceil(read.textContent.length/500))+'분 읽기</span><button aria-label="글자 작게">가−</button><button aria-label="글자 크게">가+</button><button>공유</button></div><div class="jprogress"></div>')
 const buttons=read.querySelectorAll('button')
 buttons.forEach((btn,i)=>btn.onclick=()=>{if(i===2)return sharePage(btn);put('size',Math.max(15,Math.min(26,get('size',18)+(i?2:-2))));size();progress()})
 const line=read.querySelector('.jprogress')
 function progress(){const r=read.getBoundingClientRect();line.style.transform='scaleX('+Math.min(1,Math.max(0,(100-r.top)/Math.max(1,r.height-innerHeight+100)))+')'}
 window.onscroll=progress;requestAnimationFrame(progress)
 const n=list.indexOf(a),link=(item,text)=>item?'<a href="#'+filter+'/'+item.id+'"><small>'+text+'</small>'+item.title+'</a>':'<span></span>'
 read.lastElementChild.insertAdjacentHTML('beforebegin','<div class="siblings">'+link(list[n+1],'← 이전 글')+link(list[n-1],'다음 글 →')+'</div>')
 const related=list.filter(t=>t.kind===a.kind&&t!==a&&Math.abs(list.indexOf(t)-n)>1).slice(0,2)
 if(related.length)read.insertAdjacentHTML('afterend','<div class="moreRead"><h3>함께 읽을 글</h3>'+related.map(t=>link(t,t.date)).join('')+'</div>')
}
if(one('#latest')){
 const show=()=>{
 const rows=latestVideos().filter(x=>x.b.type==='주일설교'||x.b.type==='YouTube').slice(0,4)
 one('#latest').innerHTML=rows.map(({v},i)=>'<a href="word.html#watch/'+v[0]+'">'+(i===0?'<img src="https://i.ytimg.com/vi/'+v[0]+'/hqdefault.jpg" alt="">':'')+(i===0?'<time>최근 영상</time>':'<time>'+v[4].replaceAll('-','.')+'</time>')+'<strong>'+safe(videoName(v))+'</strong><i>▶</i></a>').join('')
 }
 show();fresh.then(show)
 window.showPosts=()=>{
 one('#columns3').innerHTML=columns.filter(a=>a.kind==="칼럼").slice(0,3).map(a=>'<a href="column.html#1/'+a.id+'"><img loading="lazy" src="'+a.img+'" alt=""><small>'+(a.no?'복음의 눈으로 세상읽기 · '+a.no+'회':'김솔찬 목사')+'</small><strong>'+a.title+'</strong><time>'+a.date+'</time></a>').join('')
 one('#news').innerHTML=columns.filter(a=>a.kind!=="칼럼").slice(0,2).map(a=>'<a href="column.html#0/'+a.id+'"><time>'+a.date+'　'+a.kind+'</time>'+a.title+'</a>').join('')
 Promise.resolve((window.editorial||[]).filter(x=>x.kind==='공지').reverse()).then(items=>{if(items.length)one('#news').innerHTML=items.map(x=>'<details'+(new URLSearchParams(location.search).get('post')===String(x.id)?' open':'')+'><summary><time>'+safe(x.date)+'</time>'+safe(x.title)+'</summary>'+(x.image?'<img loading=lazy style="width:100%" src="'+safe(x.image)+'" alt="">':'')+'<p>'+safe(x.body)+'</p></details>').join('');if(location.hash==='#news')one('#news details[open]')?.scrollIntoView({behavior:'instant'})}).catch(()=>{})
 }
 showPosts()
 function tick(){let d=new Date(Date.now()+32400000),t=new Date(d);t.setUTCDate(d.getUTCDate()+(7-d.getUTCDay())%7);t.setUTCHours(11,0,0,0);if(t<d)t.setUTCDate(t.getUTCDate()+7)
 let m=Math.ceil((t-d)/60000);one('#sunday').textContent=(t.getUTCMonth()+1)+'월 '+t.getUTCDate()+'일 오전 11시 · '+(m>=1440?Math.floor(m/1440)+'일 ':'')+Math.floor(m%1440/60)+'시간 '+m%60+'분 전'}
 tick();setInterval(tick,60000)
}
if(one('#library')){
 const lib=one('#library'),stage=document.createElement('div')
 stage.id='watch';lib.prepend(stage)
 const personal=document.createElement('div');personal.className='personal';stage.after(personal)
 let current='',player,timer,queue=[],lastBook='',openPanel='',seq=0
 const marks=new Set(get('marks',[])),records=get('history',{})
 function drawer(){
 personal.innerHTML=['저장한 설교','시청 기록'].map(x=>'<button aria-pressed="'+(x===openPanel)+'">'+x+'</button>').join('')
 personal.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{openPanel=openPanel===btn.textContent?'':btn.textContent;drawer()})
 if(!openPanel)return
 const ids=(openPanel==='저장한 설교'?[...marks].reverse():Object.keys(records).sort((a,b)=>records[b].at-records[a].at)).filter(id=>byVideo.has(id))
 personal.insertAdjacentHTML('beforeend','<div>'+ (ids.map(id=>'<a href="#watch/'+id+'">'+safe(videoName(byVideo.get(id).v))+' ↗</a>').join('')||'아직 내역이 없습니다.')+(ids.length&&openPanel==='시청 기록'?'<button>기록 지우기</button>':'')+'</div>')
 const clear=personal.querySelector('div button');if(clear)clear.onclick=()=>{for(let k in records)delete records[k];put('history',records);drawer()}
 }
 function remember(done=false){if(!current||!player?.getCurrentTime)return;const pos=Math.floor(player.getCurrentTime());if(!done&&(!pos||player.getPlayerState?.()===0))return;records[current]={at:Date.now(),pos:done?0:pos};put('history',records)}
 function stop(){clearInterval(timer);remember();player?.destroy?.();player=null;current='';stage.replaceChildren()}
 let ready
 function api(){if(window.YT?.Player)return Promise.resolve()
 if(!ready)ready=new Promise(resolve=>{window.onYouTubeIframeAPIReady=resolve;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';document.head.append(s)})
 return ready}
 async function watch(){
 const token=++seq,id=location.hash.split('/')[1]
 stop();drawer();document.title='설교 동영상 | 주의나라교회'
 if(!location.hash.startsWith('#watch/'))return
 if(!byVideo.has(id))await fresh
 if(token!==seq)return
 if(!byVideo.has(id)){stage.innerHTML='<p>영상을 찾을 수 없습니다. 아래에서 설교를 검색해 주세요.</p>';return}
 current=id
 const {v,b}=byVideo.get(id)
 if(window.playQueue?.includes(id)){queue=window.playQueue;window.playQueue=null}
 if(!queue.includes(id))queue=b.vids.map(row=>row[0])
 const i=queue.indexOf(id),start=records[id]?.pos||0
 const step=(k,label)=>queue[k]?'<a href="#watch/'+queue[k]+'">'+label+'</a>':''
 document.title=videoName(v)+' | 주의나라교회'
 stage.innerHTML='<div class="watchhead"><a href="#'+b.id+'">← '+safe(b.title)+' 목록</a><a href="#library">책장으로</a></div><div class="screen"><iframe id="ytwatch" title="설교 영상" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture" src="https://www.youtube.com/embed/'+id+'?enablejsapi=1&playsinline=1&rel=0&autoplay=1&start='+start+'&origin='+encodeURIComponent(location.origin)+'"></iframe></div><div class="watchhead"><time>'+safe(v[4]||b.year)+'</time><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'">YouTube에서 보기 ↗</a></div><h2>'+safe(videoName(v))+'</h2><div class="actions"><button id="savevid"></button><button id="sharevid">공유</button>'+step(i-1,'← 이전')+step(i+1,'다음 →')+'</div>'
 const mark=one('#savevid'),paint=()=>{mark.textContent=marks.has(id)?'★ 저장됨':'☆ 저장';mark.setAttribute('aria-pressed',marks.has(id))};paint()
 mark.onclick=()=>{if(marks.has(id))marks.delete(id);else marks.add(id);put('marks',[...marks]);paint();drawer()}
 one('#sharevid').onclick=e=>sharePage(e.currentTarget)
 stage.scrollIntoView({behavior:'instant'})
 await api();if(token!==seq)return
 player=new YT.Player('ytwatch',{events:{onStateChange:e=>{
 if(token!==seq)return
 clearInterval(timer)
 if(e.data===1){records[id]={at:Date.now(),pos:Math.floor(e.target.getCurrentTime())};put('history',records);drawer();timer=setInterval(()=>remember(),5000)}
 if(e.data===2)remember()
 if(e.data===0){remember(true);if(queue[i+1])location.hash='watch/'+queue[i+1]}
 }}})
 }
 addEventListener('pagehide',()=>remember());addEventListener('hashchange',watch);watch()
}


