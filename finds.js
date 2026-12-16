// Display probabilities and the actual roll use the same probability intervals.
// Each interval is a percentage of *all* Random Scent clicks.
const ranks = [
 {name:'Klassisch',chance:10,ink:'#a8d7ca'},
 {name:'Besonders',chance:7,ink:'#70f3ac'},
 {name:'Selten',chance:4.5,ink:'#8cbfff'},
 {name:'Episch',chance:2.5,ink:'#c6a2ff'},
 {name:'Legendär',chance:1,ink:'#ffda8b'}
]
const findChance=ranks.reduce((a,r)=>a+r.chance,0)
const wishChance=.25
function drawFind(pools,wish,random=Math.random){
 let x=random()*100
 for(const [tier,rank] of ranks.entries()){
  if(x<rank.chance){
   if(wish?.tier===tier&&random()<wishChance)return wish
   const choices=pools[tier]
   return choices[Math.floor(random()*choices.length)]
  }
  x-=rank.chance
 }
 return null
}

const collectionGame=(()=>{
 const key='sense.collection.v1'
 const categories=['Designer','Nische','Arabisch','Pop & Beauty','Private Line']
 const pools=ranks.map(()=>[])
 const cards=new Map(),index=new Map()
 const brandNames=new Set()
 let shelf=[]
 const jewel='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9 8 3h8l5 6-9 12L3 9Zm0 0h18M8 3l-1 6 5 12 5-12-1-6m-9 6 5-6 5 6"/></svg>'
 const shine='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 1C13.5 9 15 10.5 23 12 15 13.5 13.5 15 12 23 10.5 15 9 13.5 1 12 9 10.5 10.5 9 12 1Z"/></svg>'
 const lock='<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>'
 let state={entries:{},wish:null,active:true}
 let loading=true,offline=false,memory=false,broken=false,studioReady=false
 const pageSize=24
 let tab='all',tier=-1,category=-1,page=1
 const num=n=>n.toLocaleString('de-DE',{maximumFractionDigits:3})
 const list=()=>Object.values(state.entries)
 const title=card=>escapeText(card.title)
 const brand=card=>escapeText(card.brand)
 const style=card=>'--rare:'+ranks[card.tier].ink
 const rate=card=>ranks[card.tier].chance*(wishChance+(1-wishChance)/pools[card.tier].length)
 const odds=n=>n.toLocaleString('de-DE',{maximumSignificantDigits:3})+' %'
 const date=time=>new Date(time).toLocaleDateString('de-DE',{day:'numeric',month:'short',year:'numeric'})
 const badge=card=>'<span class="rankBadge" style="'+style(card)+'">'+jewel+ranks[card.tier].name+'</span>'
 function validate(entries){
  const valid={}
  if(!entries||Array.isArray(entries)||typeof entries!=='object')throw Error()
  for(const [k,v] of Object.entries(entries)){
   if(!cards.has(+k)||String(+k)!==k||!v||!Number.isSafeInteger(v.times)||v.times<1||
      !Number.isSafeInteger(v.first)||!Number.isSafeInteger(v.last)||v.first<=0||v.last<v.first||
      v.last>8640000000000000||typeof v.claimed!=='boolean')throw Error()
   valid[k]={key:+k,times:v.times,first:v.first,last:v.last,claimed:v.claimed}
  }
  return valid
 }
 function read(){
  if(memory)return
  let data
  try{data=localStorage.getItem(key)}catch{memory=true;return}
  if(!data){state={entries:{},wish:null,active:true};return}
  try{
   const saved=JSON.parse(data)
   state={entries:validate(saved.entries),wish:cards.has(saved.wish)?saved.wish:null,active:saved.active!==false}
  }catch{broken=true;memory=true}
 }
 function write(){
  if(!broken){
   try{localStorage.setItem(key,JSON.stringify(state));memory=false}catch{memory=true}
  }
  sync()
 }
 function sync(){
  const pending=list().filter(v=>!v.claimed).length
  $('pendingMark').hidden=!pending
  $('pendingMark').textContent=pending
  $('odds').classList.toggle('noLuck',!state.active||offline)
  $('odds').querySelector('span').textContent=offline?'–':state.active?findChance+' %':'Aus'
  $('findStorage').textContent=memory?'Nur in diesem Tab verfügbar. Lade deine Sammlung als Sicherung herunter.':'Die Sammlung wird in diesem Browser gespeichert.'
  if(!$('finds').hidden&&!loading&&!offline)renderAlbum()
 }
 function setAvailability(){
  $('odds').disabled=loading
  $('how').disabled=loading
  $('shuffle').disabled=!studioReady||loading
  $('vaultShuffle').disabled=!studioReady||loading
 }
 async function start(){
  setAvailability()
  $('findsTab').onclick=()=>view(false,true)
  $('odds').onclick=$('how').onclick=rules
  $('vaultShuffle').onclick=()=>$('shuffle').click()
  $('findSearch').oninput=()=>{page=1;renderCards()}
  function goToPage(number){
   page=number
   renderCards()
   $('collectionsFilter').scrollIntoView({block:'start'})
   $('findList').querySelector('button')?.focus({preventScroll:true})
  }
  $('previousPage').onclick=()=>goToPage(page-1)
  $('nextPage').onclick=()=>goToPage(page+1)
  $('findPage').onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();e.target.blur()}
  }
  $('findPage').onchange=e=>goToPage(Math.floor(e.target.valueAsNumber)||page)
  $('vaultFiles').onclick=files
  $('finds').addEventListener('click',act)
  $('content').addEventListener('click',act)
  window.addEventListener('storage',e=>{
   if((e.key!==key&&e.key!==null)||!cards.size||memory)return
   if(e.newValue===null)state={entries:{},wish:null,active:true}
   else read()
   sync()
  })
  try{
   const response=await fetch('finds.gz?v=15')
   if(!response.ok)throw Error('catalog')
   const [labels,rows]=await catalogJSON(response)
   for(const [key,id,tier,group,year,name,fr,pa,encoded,masks] of rows){
    const [brand,...rest]=name.split(' · ')
    const title=rest.join(' · ')
    const alias=({'Yves Saint Laurent':'ysl','Parfums de Marly':'pdm','Maison Francis Kurkdjian':'mfk','Louis Vuitton':'lv','Jean Paul Gaultier':'jpg','Maison Martin Margiela':'replica','Giorgio Armani':'armani','Dolce&Gabbana':'dg','Rabanne':'paco rabanne','By Kilian':'kilian'})[brand]||''
    const colors=[[6,7,0],[4,0],[6],[3,2],[1,7,5]][tier]
    const form=(key^(key>>4)^id)%4,tint=colors[(key+id)%colors.length]
    const card={key,id,tier,group,year,name,fr,pa,encoded,masks,brand,title,form,tint,
     notes:encoded.map(x=>labels[Math.floor(x/101)]),search:compact(name+' '+alias+' '+year)}
    brandNames.add(brand)
    cards.set(key,card);index.set(id,card);pools[tier].push(card)
   }
   if(pools.some(p=>!p.length))throw Error('Empty tier')
   // Begin with prominent perfumes from the four largest shelves.
   // Preserve the catalog order of all other profiles and all draw pools.
   const all=[...cards.values()]
   const front=[1,0,2,4].map(group=>all.find(c=>c.group===group)).filter(Boolean)
   shelf=front.concat(all.filter(c=>!front.includes(c)))
   read()
  }catch{
   offline=true
   $('vaultIntro').textContent='Der Sammelkatalog konnte nicht geladen werden. Die freie Zufallsmischung bleibt verfügbar.'
   $('how').textContent='Erneut laden'
   $('how').onclick=()=>location.reload()
  }finally{loading=false;setAvailability();sync()}
 }
 function roll(){
  if(loading)return true
  if(offline)return false
  read()
  if(!state.active)return false
  const card=drawFind(pools,cards.get(state.wish))
  if(!card)return false
  const now=Date.now(),old=state.entries[card.key]
  const wished=state.wish===card.key
  state.entries[card.key]={key:card.key,times:(old?.times||0)+1,first:old?.first||now,last:now,claimed:!!old?.claimed}
  if(wished)state.wish=null
  write()
  reveal(card,wished?'Wunschduft gefunden':old?'Erneut gefunden':'Neuer Fund')
  return true
 }
 function link(item){
  const card=index.get(item.id)
  if(!card||card.fr!==item.fr||offline)return ''
  return '<button class="catalogFind" style="'+style(card)+'" data-show-find="'+card.key+'">'+badge(card)+'<span>'+(state.entries[card.key]?'Gefunden':state.wish===card.key?'Wunschduft':'Sammelkarte')+' ›</span></button>'
 }
 function art(card){
  const {form,tint}=card
  const sparks=Array.from({length:9},(_,i)=>{
   const a=(i*2*Math.PI/9)+(card.key%21)/21
   const radius=34+(i*19+card.key)%13
   return '<i style="left:'+(50+Math.cos(a)*radius).toFixed(2)+'%;top:'+(50+Math.sin(a)*radius).toFixed(2)+'%;--delay:-'+i*.41+'s">'+shine+'</i>'
  }).join('')
  return '<div class="relicArt" aria-hidden="true"><div class="relicStars">'+sparks+'</div>'+
    bottle({mix:{fill:60+card.key%35},tint,form})+'</div>'
 }
 function rules(){
  if(loading)return show('Sammelchancen','<p>Die Sammlung wird geladen …</p>')
  if(offline)return show('Sammlung nicht verfügbar','<p>Die Katalogdatei konnte nicht geladen werden. Bitte lade die Seite erneut.</p>')
  show('Sammelchancen',`
   <button id="gameToggle" role="switch" aria-checked="${state.active}">Sammelfunde bei Random Scent<span></span></button>
   <div id="gameSummary"></div>
   <div class="probabilities">${ranks.map((r,t)=>'<div>'+badge({tier:t})+'<small>'+num(pools[t].length)+' Düfte</small><strong>'+num(r.chance)+' %</strong></div>').join('')}</div>
   <p>Die Werte gelten pro Klick bei aktiven Sammelfunden. Innerhalb der gezogenen Stufe haben alle Düfte die gleiche Chance. Ein Wunschduft erhält bei seiner Stufe vorab eine zusätzliche Chance von 25 %. Die Stufe selbst bleibt gleich wahrscheinlich.</p>
   <p>Mehrfachfunde erhöhen den Zähler einer Karte. Auch wenn du das Fenster schließt, wartet ein neuer Duft in der Sammlung auf dich.</p>
   <details><summary>Wie wurden die Düfte ausgewählt?</summary><p>Die Edition berücksichtigt Bewertungen, Wunschlisten und Besitzangaben aus dem Katalog sowie die Resonanz im jeweiligen Duftbereich. Die Rarität ist eine Spielstufe. Sie sagt nichts über Preis, Qualität oder Verfügbarkeit im Handel aus.</p><a href="credits.html" target="_blank" rel="noopener">Daten und Auswahl</a></details>
   <button data-go-album class="primary">Sammlung ansehen</button>`)
  function update(){
   $('gameToggle').setAttribute('aria-checked',String(state.active))
   $('gameSummary').textContent=state.active?'75 % eigene Kreation · 25 % Katalogfund':'Ausgeschaltet · 100 % eigene Kreationen'
  }
  $('gameToggle').onclick=()=>{state.active=!state.active;write();update()}
  update()
 }
 function reveal(card,event=''){
  const entry=state.entries[card.key],wished=state.wish===card.key
  const pending=entry&&!entry.claimed
  const status=event||(entry?(pending?'Offener Fund':'Deine Sammlung'):'Sammelkarte')
  const tag=categories[card.group]+(card.year?' · '+escapeText(String(card.year)):'')
  const notice=memory?'<p class="memoryAlert">Nur in diesem Tab verfügbar. Bitte sichere deine Funde.</p>':''
  const action=pending?'<button class="take" data-claim="'+card.key+'">In Sammlung aufnehmen</button>':
   !entry?'<button class="take" data-wish="'+card.key+'">'+(wished?'Wunsch lösen':state.wish?'Wunschduft ersetzen':'Als Wunschduft wählen')+'</button>':
   '<button class="take" data-study="'+card.key+'">Als Studie mischen</button>'
  const currentWish=cards.get(state.wish)
  const base=ranks[card.tier].chance/pools[card.tier].length*(currentWish?.tier===card.tier?1-wishChance:1)
  const caption=entry?num(entry.times)+'× gefunden · '+date(entry.last):
   !state.active?'Sammelfunde sind ausgeschaltet.':
   wished?'Dein Wunschduft · '+odds(rate(card))+' pro Klick':
   odds(base)+' pro Klick · Als Wunschduft '+odds(rate(card))
  show(status,`<div class="relic ${event?'arriving':''}" style="${style(card)}">
   <div class="relicMeta">${badge(card)}<small>${tag}</small></div>
   ${art(card)}
   <div class="maker">${brand(card)}</div><h3>${title(card)}</h3>
   <small class="relicDate">${caption}</small>
   ${notice}<div class="relicActions">${action}
   ${entry?.claimed?'<button data-use-pin="'+card.id+'">Als Referenz</button>':''}</div>
   ${entry?.claimed?'<p class="studyHint">Die Studie schätzt Anteile aus den gelisteten Noten. Die Originalrezeptur ist unbekannt.</p>':''}
   ${!state.active&&!entry?'<button data-rules>Sammelfunde einschalten</button>':''}
   <div class="relicNotes">${pyramid(card)}</div>
   ${sources(card)}
   <button class="browse" data-go-album>Zur Duftsammlung →</button></div>`)
 }
 // Mirror the comparison engine's presence weights. Integer rounding retains
 // every published note. A multi-phase note uses its typical phase if possible.
 function study(card){
  if(!state.entries[card.key]?.claimed)return
  const weighted=card.encoded.some(x=>x%101)
  const weights=card.encoded.map(x=>weighted?1200+88*(x%101):10000)
  const mix=rescale(Object.fromEntries(card.notes.map((n,i)=>[n,weights[i]])),100)
  const layers={}
  card.notes.forEach((n,i)=>{
   const mask=Number(card.masks[i]||0),p=catalog.get(n).phase
   if(!mask)layers[n]=3
   else layers[n]=mask&(1<<p)?p:[0,1,2].find(k=>mask&(1<<k))
  })
  $('modal').close()
  setReference(card.id)
  showTrial({name:('Studie · '+card.title).slice(0,32),mix,layers,percent:true,form:card.form,tint:card.tint})
  notify('Studie aus dem Katalog · Anteile geschätzt')
 }
 function open(){
  tab=list().length?'mine':'all';tier=category=-1;page=1
  $('findSearch').value=''
  if(!loading&&!offline)renderAlbum()
 }
 function wishSlot(){
  const target=cards.get(state.wish)
  if(target){
   $('wishSlot').innerHTML=`<div class="wishActive" style="${style(target)}">
    <button class="wishImage" data-show-find="${target.key}" aria-label="Wunschduft ansehen">${art(target)}</button>
    <div><small>Dein Wunschduft · ${ranks[target.tier].name}</small>
    <h3>${title(target)}</h3><span>${brand(target)}</span>
    <small>${state.active?odds(rate(target))+' pro Klick':'Sammelfunde aus'}</small>
    <button class="wishChange" data-explore>Wechseln</button><button class="wishChange" data-wish="${target.key}">Lösen</button></div></div>`
  }else{
   $('wishSlot').innerHTML=`<div class="wishEmpty"><div><h3>Dein Wunschduft</h3>
   <p>Wähle eine Karte und erhöhe ihre Chance innerhalb der Stufe.</p>
   <button data-explore>Duft auswählen →</button></div>
   <div class="wishFan" aria-hidden="true">${[2,3,4].map(i=>'<div style="--rare:'+ranks[i].ink+'">'+jewel+'</div>').join('')}</div></div>`
  }
 }
 function renderAlbum(){
  const entries=list(),n=entries.filter(x=>x.claimed).length
  const pending=entries.length-n
  $('vaultBody').hidden=false
  $('vaultIntro').textContent=num(n)+' von '+num(cards.size)+' gesammelt · '+(pending?num(pending)+(pending===1?' offener Fund':' offene Funde'):num(brandNames.size)+' Marken')
  $('how').textContent=state.active?'Sammelchancen':'Sammelfunde aus'
  $('tiers').innerHTML=ranks.map((rank,i)=>{
   const count=entries.filter(x=>x.claimed&&cards.get(x.key).tier===i).length
   return '<button data-tier="'+i+'" style="--rare:'+rank.ink+'" aria-pressed="'+(tier===i)+'">'+badge({tier:i})+'<small>'+count+' / '+num(pools[i].length)+'</small></button>'
  }).join('')
  wishSlot()
  const modes=[['mine','Meine Funde'],['all','Alle Düfte']]
  if(pending)modes.push(['pending','Offen ('+pending+')'])
  else if(tab==='pending')tab='mine'
  $('findModes').innerHTML=modes.map(([id,text])=>'<button aria-pressed="'+(tab===id)+'" data-section="'+id+'">'+text+'</button>').join('')
  $('collectionsFilter').innerHTML=['Alle Bereiche',...categories].map((c,i)=>'<button data-group="'+(i-1)+'" aria-pressed="'+(category===i-1)+'">'+c+'</button>').join('')+
   (tier<0?'':'<button data-tier="-1">Stufe lösen ×</button>')+'<small id="findTotal" aria-live="polite"></small>'
  renderCards()
 }
 function renderCards(){
  const query=$('findSearch').value.split(/\s+/).map(compact).filter(Boolean)
  const base=tab==='all'?shelf:list().filter(v=>tab==='mine'||!v.claimed)
   .sort((a,b)=>Number(a.claimed)-Number(b.claimed)||b.last-a.last).map(v=>cards.get(v.key))
  const filtered=base.filter(c=>(tier===-1||tier===c.tier)&&(category===-1||category===c.group)&&query.every(q=>c.search.includes(q)))
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize))
  page=Math.max(1,Math.min(pages,page))
  $('findTotal').textContent=num(filtered.length)+(filtered.length===1?' Duft':' Düfte')
  $('findPages').hidden=pages===1
  $('findPageTotal').textContent='von '+pages
  $('findPage').value=page
  $('findPage').max=pages
  $('previousPage').disabled=page===1
  $('nextPage').disabled=page===pages
  $('findList').innerHTML=filtered.slice((page-1)*pageSize,page*pageSize).map(card=>{
   const saved=state.entries[card.key],wish=state.wish===card.key
   const label=saved?(saved.claimed?(saved.times>1?'✓ '+saved.times+'×':'✓ Gesammelt'):'Abholen'):wish?'★ Wunsch':lock
   return `<button class="findCard ${saved?'owned':''}" style="${style(card)}" data-show-find="${card.key}">
    <span class="relicMeta">${badge(card)}<span class="cardStatus">${label}</span></span>
    ${art(card)}<span class="maker">${brand(card)}</span>
    <strong>${title(card)}</strong><small>${categories[card.group]}${card.year?' · '+escapeText(String(card.year)):''}</small>
   </button>`
  }).join('')||'<section class="vaultEmpty"><h3>'+(tab==='mine'&&!base.length?'Noch keine Funde':'Kein passender Duft')+'</h3><p>'+(tab==='mine'&&!base.length?'Mit Random Scent kannst du deinen ersten Duft finden.':'Versuche einen anderen Namen oder zeige alle Sammelkarten an.')+'</p><button data-explore>Alle Düfte entdecken</button></section>'
 }
 function act(e){
  const button=e.target.closest('button')
  if(!button)return
  const opt=button.dataset
  if('showFind' in opt)return reveal(cards.get(+opt.showFind))
  if('rules' in opt)return rules()
  if('goAlbum' in opt){
   $('modal').close()
   view(false,true)
   return
  }
  if('usePin' in opt){
   setReference(+opt.usePin);view(false);return
  }
  if('study' in opt)return study(cards.get(+opt.study))
  if('wish' in opt){
   read()
   const id=+opt.wish
   if(state.entries[id])return reveal(cards.get(id))
   state.wish=state.wish===id?null:id
   write();reveal(cards.get(id),state.wish?'Wunschduft gewählt':'Wunsch gelöst')
   return
  }
  if('claim' in opt){
   read()
   const id=+opt.claim
   if(!state.entries[id])return
   state.entries[id].claimed=true
   write()
   cue('saved')
   reveal(cards.get(id),'In deiner Sammlung')
   return
  }
  if('explore' in opt){
   tier=category=-1;tab='all';$('findSearch').value=''
  }else if('tier' in opt)tier=tier===+opt.tier?-1:+opt.tier
  else if('group' in opt)category=+opt.group
  else if('section' in opt){tab=opt.section;tier=category=-1;$('findSearch').value=''}
  else return
  page=1;renderAlbum()
  if('explore' in opt){
   $('findSearch').scrollIntoView({block:'center'})
   $('findSearch').focus({preventScroll:true})
  }
 }
 function files(){
  show('Sammlung sichern',`<p>Speichere deine Sammelkarten und offenen Funde als Datei. Deine eigenen Kreationen sicherst du separat in der Galerie.</p>
   <button id="findExport" class="solid">Sammlung herunterladen</button>
   <p>Eine Sicherung ergänzt fehlende Karten. Bei doppelten Einträgen bleibt der höhere Zähler erhalten.</p>
   <button id="findImport">Sicherung laden</button><input id="findFile" type="file" accept=".json,application/json" hidden>
   <p id="fileStatus" role="status"></p>`)
  $('findExport').onclick=()=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({format:key,entries:state.entries})],{type:'application/json'}))
   a.download='Sense Studio - Duftsammlung.json'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
  $('findImport').onclick=()=>$('findFile').click()
  $('findFile').onchange=async e=>{
   const input=e.target,file=input.files[0]
   if(!file)return
   input.value=''
   try{
    if(file.size>5000000)throw Error()
    const src=JSON.parse(await file.text())
    if(src.format!==key)throw Error()
    const entries=validate(src.entries)
    if(!input.isConnected)return
    read()
    for(const [id,v] of Object.entries(entries)){
     const old=state.entries[id]||v
     state.entries[id]={key:v.key,first:Math.min(old.first,v.first),last:Math.max(old.last,v.last),times:Math.max(old.times,v.times),claimed:v.claimed||old.claimed}
    }
    if(state.entries[state.wish])state.wish=null
    tab='mine';tier=category=-1;page=1;$('findSearch').value=''
    write()
    $('fileStatus').textContent=memory?'Sicherung für diesen Tab geladen.':'Sammlung aktualisiert.'
   }catch{if(input.isConnected)$('fileStatus').textContent='Die Datei ist keine gültige Sammlung dieser Edition.'}
  }
 }
 return {start,roll,link,open,enable(){studioReady=true;setAvailability()}}
})()
