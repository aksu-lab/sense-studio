// The compact catalog encodes each note as 101 * note ID + prominence (0..100).
let rows=[],labels=[],index,keys=[],scores,custom=[],ready=false,query='',mix={},layers={}
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'')
function add(name,fr,pa,encoded,pop,masks='',url){
 const ix=rows.length
 const voted=encoded.some(x=>x%101)
 const values=encoded.map(x=>voted?0.12+0.88*(x%101)/100:1)
 const length=Math.hypot(...values)
 encoded.forEach((x,i)=>{const slot=index[Math.floor(x/101)];slot.push(ix,values[i]/length,Number(masks[i]||0))})
 rows.push([name,fr,pa,encoded,pop,url,voted,masks])
 keys.push(norm(name))
}
function addCustom(){
 for(const [name,notes,url] of custom){
 const encoded=notes.map(n=>{
 if(!ids.has(n)){ids.set(n,labels.length);labels.push(n);index.push([])}
 return ids.get(n)*101
 })
 add(name,'','',encoded,0,'',url)
 }
 custom=[]
 scores=new Float32Array(rows.length)
}
const ids=new Map()
function detail(i){
 const [name,fr,pa,encoded,pop,url,voted,masks]=rows[i]
 const notes=encoded.map(x=>labels[Math.floor(x/101)])
 return {id:i,name,fr,pa,url,voted,notes,masks,shared:notes.filter(n=>mix[n]),score:scores[i]}
}
function rank(){
 scores.fill(0)
 const length=Math.hypot(...Object.values(mix))
 if(!length)return []
 for(const [n,p] of Object.entries(mix)){
 const slot=index[ids.get(n)]
 if(!slot)continue
 const layer=layers[n]??3
 for(let j=0;j<slot.length;j+=3){
 const mask=slot[j+2]
 // A bit per tier preserves notes listed in more than one phase.
 const weight=layer===3||!mask ? .8 : (mask & (1<<layer)) ? 1 : (layer===1||mask&2) ? .75 : .5
 scores[slot[j]]+=100*p/length*slot[j+1]*weight
 }
 }
 const best=[],limit=12
 for(let i=0;i<rows.length;i++){
 if(!scores[i]||best.length===limit&&scores[i]<=scores[best[limit-1]])continue
 let j=0
 while(j<best.length&&scores[best[j]]>=scores[i])j++
 best.splice(j,0,i)
 if(best.length>limit)best.pop()
 }
 return best.map(detail)
}
function search(offset){
 const tokens=query.split(/\s+/).map(norm).filter(Boolean)
 // Keep punctuation-insensitive matching, but avoid treating 'Man' as
 // part of 'Woman'. Prefer exact scent names before editions and flankers.
 const strict=tokens.filter(t=>['man','men','woman','women','him','her','homme','femme'].includes(t))
 const exact=[],prefix=[],other=[]
 const q=tokens.join('')
 for(let i=0;i<keys.length;i++){
  const key=keys[i]
  if(!tokens.every(t=>key.includes(t)))continue
  if(strict.length){
   const words=rows[i][0].split(/[^\p{L}\p{N}]+/u).map(norm)
   if(!strict.every(t=>words.includes(t)))continue
  }
  if(q&&key===q)exact.push(i)
  else if(q&&key.endsWith(q))prefix.push(i)
  else other.push(i)
 }
 const found=exact.concat(prefix,other)
 postMessage({type:'search',query,offset,total:found.length,page:found.slice(offset,offset+25).map(detail)})
}
importScripts('catalog-data.js')
async function boot(){
 const r=await fetch('pyramid.gz')
 if(!r.ok)throw Error('Katalog fehlt')
 const data=await catalogJSON(r)
 labels=data[0];index=labels.map(()=>[])
 labels.forEach((n,i)=>ids.set(n,i))
 for(const row of data[1])add(...row)
 addCustom()
 ready=true
 postMessage({type:'ready',count:rows.length,labels})
}
onmessage=({data})=>{
 if(data.custom){custom.push(...data.custom);if(ready)addCustom()}
 if(!ready)return
 if(data.mix){mix=data.mix;layers=data.layers;postMessage({type:'rank',seq:data.seq,top:rank(),pin:rows[data.pin]?detail(data.pin):null,count:rows.length})}
 if(rows[data.inspect])postMessage({type:'inspect',item:detail(data.inspect),request:data.request})
 if(data.suggest!==undefined)pairings(data.suggest)
 if(data.query!==undefined){query=data.query;search(data.offset||0)}
}
boot().catch(e=>postMessage({type:'error',error:e.message}))

// Use distinct catalog entries, ordered by the same phase-aware score as the
// visible matches. Compute the larger sample only on explicit request.
function pairings(suggest){
 const best=[]
 for(let i=0;i<rows.length;i++){
  if(!scores[i]||best.length===100&&scores[i]<=scores[best[99]])continue
  let j=best.length
  while(j>0&&scores[best[j-1]]<scores[i])j--
  best.splice(j,0,i)
  if(best.length>100)best.pop()
 }
 const counts=new Map()
 for(const i of best)for(const n of detail(i).notes){
  if(!mix[n])counts.set(n,(counts.get(n)||0)+1)
 }
 const pairs=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,8)
 postMessage({type:'suggest',suggest,pairs,count:best.length})
}
