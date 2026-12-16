// The working copy is independent of the gallery. Use a tab-specific copy first
// so refreshing one tab never pulls in edits from a different open tab.
const draftKey='sense.draft.1'
const past=[],future=[]
let previousChange='',lastEdit=0,localFailure=false,sessionFailure=false

function cleanScent(item){
 if(!item||typeof item.name!=='string'||item.name.length>96||!Number.isInteger(item.form)||!paths[item.form])throw Error('Ungültiger Duft')
 if(!item.mix||Array.isArray(item.mix)||typeof item.mix!=='object')throw Error('Mischung fehlt')
 const entries=Object.entries(item.mix)
 if(entries.some(([n,v])=>!catalog.has(n)||!Number.isSafeInteger(v)||v<1)||sumOf(item.mix)>100)throw Error('Unbekannte Note oder ungültiger Anteil')
 const clean={name:item.name,mix:Object.fromEntries(entries),form:item.form,percent:true,tint:Number.isInteger(item.tint)&&tints[item.tint]?item.tint:0}
 if(item.id&&typeof item.id==='string'&&item.id.length<128)clean.id=item.id
 if(item.layers)clean.layers=Object.fromEntries(Object.entries(item.layers).filter(([n,p])=>catalog.has(n)&&[0,1,2,3].includes(p)))
 return clean
}
function restoreDraft(){
 let state
 for(const store of ['sessionStorage','localStorage']){
  try{
   state=JSON.parse(window[store].getItem(draftKey))
   if(!state)continue
   const current=cleanScent(state.current)
   if(current.id&&!saved.some(x=>x.id===current.id))delete current.id
   d=current
   if(Number.isInteger(state.pin)&&state.pin>=0){pin=state.pin;if(state.baseline?.id===pin&&Number.isFinite(state.baseline.score))baseline=state.baseline}
   if(Array.isArray(state.past))past.push(...state.past.slice(-30).map(cleanScent))
   if(Array.isArray(state.future))future.push(...state.future.slice(-30).map(cleanScent))
   break
  }catch{state=null}
 }
 historyState()
 if(state)$('draftStatus').textContent='Entwurf wiederhergestellt'
}
function historyState(){
 $('undo').disabled=!past.length
 $('redo').disabled=!future.length
}
function persistDraft(){
 const json=JSON.stringify({current:d,past:past.slice(-30),future:future.slice(-30),pin,baseline})
 try{sessionStorage.setItem(draftKey,json);sessionFailure=false}catch{sessionFailure=true}
 try{localStorage.setItem(draftKey,json);localFailure=false}catch{localFailure=true}
 $('draftStatus').textContent=localFailure?(sessionFailure?'Entwurf nicht gesichert':'Nur in diesem Tab gesichert'):'Entwurf lokal gesichert'
 $('draftStatus').classList.toggle('warn',localFailure)
 historyState()
}
function checkpoint(kind=''){
 const now=performance.now()
 if(!kind||kind!==previousChange||now-lastEdit>800){
  past.push(structuredClone(d))
  if(past.length>30)past.shift()
 }
 previousChange=kind
 lastEdit=now
 future.length=0
}
function travel(from,to){
 if(!from.length||sealing||typeof resetting!=='undefined'&&resetting||$('modal').open)return
 previousChange=''
 to.push(structuredClone(d))
 d=from.pop()
 if(d.id&&!saved.some(x=>x.id===d.id))delete d.id
 cancelAnimationFrame(frame);displayLevel=null;wave.fill(0);speed.fill(0)
 dirty=true
 render()
}
function setupHistory(){
 $('undo').onclick=()=>travel(past,future)
 $('redo').onclick=()=>travel(future,past)
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||!(e.ctrlKey||e.metaKey)||$('editor').hidden||$('modal').open||e.target.matches('input,textarea,[contenteditable]'))return
  const k=e.key.toLowerCase()
  if(k!=='z'&&k!=='y')return
  e.preventDefault()
  $(k==='y'||e.shiftKey?'redo':'undo').click()
 })
}
// Water filling with a 1-point floor and largest remainders. Preserve all
// existing notes, even when a large addition compresses the smaller shares.
function rescale(mix,total){
 let active=Object.entries(mix)
 if(total<active.length||!active.length&&total)return null
 const allocation={}
 while(active.length){
  const sum=active.reduce((a,[,v])=>a+v,0)
  const tiny=active.filter(([,v])=>v*total<sum)
  if(!tiny.length){
   const ranked=active.map(([n,v])=>{
    allocation[n]=Math.floor(v*total/sum)
    return {n,r:v*total%sum}
   }).sort((a,b)=>b.r-a.r)
   let left=total-active.reduce((a,[n])=>a+allocation[n],0)
   for(let i=0;i<left;i++)allocation[ranked[i].n]++
   break
  }
  for(const [n] of tiny)allocation[n]=1
  total-=tiny.length
  active=active.filter(([n])=>!allocation[n])
 }
 return Object.fromEntries(Object.keys(mix).map(n=>[n,allocation[n]]))
}
function proposeBalance(note,value,fromList=false,layer){
 const other={...d.mix}
 if(note)delete other[note]
 const newMix=rescale(other,100-value)
 if(!newMix){notify('Jede Note braucht mindestens 1 %. Bitte zuerst eine Note entfernen oder einen kleineren Anteil wählen.');return}
 if(note)newMix[note]=value
 const changes=Object.entries(newMix).filter(([n,v])=>d.mix[n]!==v).sort(([a],[b])=>Number(b===note)-Number(a===note))
 show(note?note+' auf '+value+' % setzen?':'Auf 100 % verteilen?',
  '<p>'+(note?'Für diesen Anteil reicht der freie Platz nicht. Die übrigen Noten lassen sich proportional verkleinern.':'Die freien '+(100-sumOf(d.mix))+' % werden im Verhältnis deiner bisherigen Anteile verteilt.')+' Jede Note behält mindestens 1 %.</p>'+
  '<div class="changes">'+changes.map(([n,v])=>'<div><span>'+escapeText(n)+'</span><s>'+(d.mix[n]||0)+' %</s><b>'+v+' %</b></div>').join('')+'</div><div class="row modalActions"><button id="leaveMix">Abbrechen</button><button class="solid" id="takeMix">Übernehmen</button></div>')
 $('leaveMix').onclick=()=>$('modal').close()
 $('takeMix').onclick=()=>{
  $('modal').close()
  checkpoint()
  const old=level(d.mix)
  d.mix=newMix
  if(layer<3){d.layers??={};d.layers[note]=layer}
  dirty=true
  if(fromList){keepLibrary(()=>render(mode!=='Gewählt'&&!(layer<3)));libraryEditSeq=seq}
  else render()
  if(!reduced.matches)splash(old)
  cue('add')
 }
}
