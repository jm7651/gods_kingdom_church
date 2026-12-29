(()=>{
'use strict'
const $=s=>document.querySelector(s),form=$('#write'),e=form.elements,state=$('#state'),connect=$('#connect')
const repo='jm7651/gods_kingdom_church',api='https://api.github.com/repos/'+repo
const live='https://raw.githubusercontent.com/'+repo+'/main/docs/'
const local=['localhost','127.0.0.1'].includes(location.hostname)
if(self!==top||(!local&&(location.origin!=='https://jm7651.github.io'||!location.pathname.startsWith('/gods_kingdom_church/')))){
 $('#login').remove();state.textContent='교회 홈페이지의 글 관리 페이지를 새 창에서 열어 주세요.';return
}
let token='',posts=[],version='',selected=null,picture='',busy=false,dirty=false
function say(message){state.textContent=message;if(message)state.focus()}
function lock(on){busy=on;form.querySelector('fieldset').disabled=on;for(const b of document.querySelectorAll('aside button,#logout,#connect button,#key'))b.disabled=on}
async function request(path,data,method='POST'){
 const r=await fetch(api+path,{method:data?method:'GET',redirect:'error',credentials:'omit',cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json',...(data?{'Content-Type':'application/json'}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
async function snapshot(){
 const ref=await request('/git/ref/heads/main')
 const head=ref.object.sha
 const file=await request('/contents/docs/posts.json?ref='+head)
 if(!file.content)throw Error('large')
 const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))))
 if(!Array.isArray(data))throw Error('bad')
 return {head,version:file.sha,posts:data}
}
function displayPhoto(url){
 picture=url
 if(url)$('#preview').src=url.startsWith('data:')?url:live+url
 else $('#preview').removeAttribute('src')
 $('#remove').hidden=!url
}
function locationLabel(){$('#place').textContent=e.kind.value==='공지'?'메인 · 교회 소식':'담임목사 칼럼'}
function drawList(){
 $('#list').replaceChildren();$('#empty').hidden=posts.length>0
 for(const p of [...posts].reverse()){
 const b=document.createElement('button'),t=document.createElement('small')
 t.textContent=p.kind+' · '+p.date;b.append(t,p.title);b.setAttribute('aria-current',String(selected===p.id))
 b.onclick=()=>{if(!busy&&canLeave())open(p)};$('#list').append(b)
 }
}
function open(p){
 form.reset();selected=p?.id||null;dirty=false
 e.day.value=p?p.date.replaceAll('.','-'):new Date(Date.now()+32400000).toISOString().slice(0,10)
 e.kind.value=p?.kind||'공지';e.headline.value=p?.title||'';e.body.value=p?.body||''
 displayPhoto(p?.image||'');locationLabel();drawList();say('');$('#publish').textContent=p?'수정 게시':'게시하기'
}
function canLeave(){return !dirty||confirm('저장하지 않은 작성 내용이 사라집니다. 계속할까요?')}
function exit(){
 token='';posts=[];version='';open();$('#key').value=''
 $('#desk').hidden=$('#logout').hidden=true;$('#login').hidden=false
}
function explain(err){
 const m={'401':'인증이 만료되었거나 토큰이 잘못되었습니다.','403':'저장소의 Contents 쓰기 권한, 브랜치 보호 설정과 API 사용 한도를 확인해 주세요.','404':'교회 저장소 접근 권한이나 게시 파일을 확인해 주세요.','409':'다른 변경 사항이 먼저 저장됐습니다.','422':'변경이 충돌했거나 저장소가 직접 게시를 허용하지 않습니다.',large:'글 목록이 게시 용량을 넘었습니다.',changed:'다른 관리자가 먼저 글을 변경했습니다. 작성 내용을 복사한 뒤 새로고침해 주세요.',bad:'글 목록을 읽을 수 없습니다.'}
 say(m[err.message]||'통신이 원활하지 않습니다. 글 목록을 새 창에서 확인한 후 다시 시도해 주세요.')
}
connect.onsubmit=async ev=>{
 ev.preventDefault();if(busy)return
 token=$('#key').value.trim();$('#key').value=''
 if(!/^github_pat_[a-zA-Z0-9_]+$/.test(token)){token='';say('github_pat_로 시작하는 저장소 전용 토큰을 사용해 주세요.');return}
 lock(true);say('관리자 권한을 확인하고 있습니다.')
 try{
 const repoInfo=await request('')
 if(!repoInfo.permissions?.push)throw Error('403')
 const now=await snapshot();posts=now.posts;version=now.version
 $('#login').hidden=true;$('#desk').hidden=$('#logout').hidden=false;open()
 }catch(err){token='';explain(err)}finally{lock(false)}
}
$('#logout').onclick=()=>{if(canLeave())exit()}
$('#newpost').onclick=()=>{if(canLeave())open()}
e.kind.onchange=locationLabel;form.oninput=()=>dirty=true
$('#remove').onclick=()=>{displayPhoto('');e.pic.value='';dirty=true}
e.pic.onchange=async()=>{
 const file=e.pic.files[0];if(!file)return
 lock(true)
 try{
 if(file.size>20000000)throw Error()
 const m=await createImageBitmap(file),c=document.createElement('canvas'),s=Math.min(1,1600/Math.max(m.width,m.height))
 c.width=Math.max(1,m.width*s);c.height=Math.max(1,m.height*s);c.getContext('2d').drawImage(m,0,0,c.width,c.height);m.close()
 const url=c.toDataURL('image/webp',.85)
 if(!url.startsWith('data:image/webp;base64,'))throw Error()
 displayPhoto(url);dirty=true;say('')
 }catch{e.pic.value='';say('사진을 읽을 수 없습니다. 20MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.')}finally{lock(false)}
}
form.onsubmit=async ev=>{
 ev.preventDefault();if(busy||!token)return
 const title=e.headline.value.trim(),body=e.body.value.trim(),kind=e.kind.value
 if(!title||!body)return say('제목과 본문을 작성해 주세요.')
 lock(true);say('게시 중입니다. 창을 닫지 마세요.')
 try{
 const now=await snapshot()
 if(version!==now.version)throw Error('changed')
 const id=selected||Date.now(),tree=[],date=e.day.value.replaceAll('-','.')
 let image=picture
 if(image.startsWith('data:')){
 const blob=await request('/git/blobs',{content:image.split(',')[1],encoding:'base64'})
 image='uploads/'+blob.sha+'.webp'
 tree.push({path:'docs/'+image,mode:'100644',type:'blob',sha:blob.sha})
 }
 const post={id,date,kind,title,body,image}
 const next=now.posts.filter(p=>p.id!==id).concat(post).sort((a,b)=>a.date.localeCompare(b.date))
 const content=JSON.stringify(next)
 if(new TextEncoder().encode(content).length>950000)throw Error('large')
 const base=await request('/git/commits/'+now.head)
 const {sha}=await request('/git/blobs',{content,encoding:'utf-8'})
 if(sha===version){dirty=false;return say('변경된 내용이 없습니다.')}
 tree.push({path:'docs/posts.json',mode:'100644',type:'blob',sha})
 const built=await request('/git/trees',{base_tree:base.tree.sha,tree})
 const commit=await request('/git/commits',{message:'교회 '+kind+(selected?' 수정':' 게시'),tree:built.sha,parents:[now.head]})
 await request('/git/refs/heads/main',{sha:commit.sha,force:false},'PATCH')
 version=sha;posts=next;open(post)
 say('게시했습니다. 홈페이지에서 새 글을 확인하세요.')
 const link=document.createElement('a')
 link.href=(kind==='칼럼'?'column.html':'index.html')+'?post='+id+'&rev='+commit.sha+(kind==='칼럼'?'#1/'+id:'#news')
 link.textContent='게시글 보기 ↗';link.target='_blank';link.rel='noopener';state.append(link)
 }catch(err){explain(err)}finally{lock(false)}
}
addEventListener('beforeunload',ev=>{if(dirty||busy){ev.preventDefault();ev.returnValue=true}})
addEventListener('pagehide',()=>{token='';$('#key').value=''})
addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
})()
