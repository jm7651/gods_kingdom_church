(()=>{
 const root='https://raw.githubusercontent.com/Mydefinary/gods_kingdom_church/'
 const path='docs/posts.json'
 async function load(url,api=false){
 const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5500),headers:api?{Accept:'application/vnd.github.raw+json'}:{}})
 if(!r.ok)throw Error('missing')
 const rows=await r.json()
 if(!Array.isArray(rows))throw Error('invalid')
 return rows.filter(x=>Number.isSafeInteger(x.id)&&x.id>0&&['공지','칼럼'].includes(x.kind)&&typeof x.title==='string'&&typeof x.body==='string'&&/^\d{4}\.\d{2}\.\d{2}$/.test(x.date)).map(x=>({...x,image:/^uploads\/[a-f0-9]{40}\.webp$/.test(x.image)?root+'main/docs/'+x.image:''}))
 }
 const direct='https://api.github.com/repos/Mydefinary/gods_kingdom_church/contents/'+path+'?ref=main'
 function update(){
 load(direct,true).catch(()=>load(root+'main/'+path+'?v='+Math.floor(Date.now()/60000))).catch(()=>load('posts.json')).then(items=>{
 if(JSON.stringify(items)===JSON.stringify(window.editorial||[]))return
 window.editorial=items
 dispatchEvent(new Event('churchposts'))
 }).catch(()=>{})
 }
 update()
 addEventListener('pageshow',e=>{if(e.persisted)update()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
})()
