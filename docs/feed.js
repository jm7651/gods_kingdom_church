const channelData='https://raw.githubusercontent.com/Mydefinary/gods_kingdom_church/main/'
const byVideo=new Map()
for(const b of library)for(const v of b.vids)byVideo.set(v[0],{v,b})
const latestVideos=()=>[...byVideo.values()].filter(o=>o.v[4]).sort((a,b)=>b.v[4].localeCompare(a.v[4]))
const videoName=v=>v[5]||v[1].replace(/^\d{6}\s*/,'').replace(/[\[\]]/g,'')||v[1]
const thumb=id=>'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'
const fresh=fetch(channelData+'church-feed.json',{cache:'no-cache',signal:AbortSignal.timeout(7000)}).then(r=>r.ok?r.json():[]).then(rows=>{
 let changed=false
 for(const row of rows.slice().reverse()){
 const {id,title,published}=row
 if(!/^[\w-]{11}$/.test(id)||byVideo.has(id)||typeof title!=='string'||!/^\d{4}-\d\d-\d\d$/.test(published))continue
 const m=title.match(/^(\d\d)(\d\d)(\d\d)\s*\[([^\]]+)\]/)
 const date=m?'20'+m[1]+'-'+m[2]+'-'+m[3]:published
 const year=date.slice(0,4)
 let b=m&&library.find(g=>g.type==='주일설교'&&m[4].startsWith(g.title)&&g.year===year)
 if(!b)b=library.find(g=>g.id==='channel'+year)
 if(!b){b={id:'channel'+year,title:'새 영상',year,type:'YouTube',vids:[]};library.unshift(b)}
 const v=[id,title,'','',date,m?.[4]||''];b.vids.unshift(v);byVideo.set(id,{b,v});changed=true
 }
 if(changed)window.refreshShelf?.()
}).catch(()=>{})

