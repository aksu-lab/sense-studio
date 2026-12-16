const starred=new Set()
let noteIndex=[]
const compact=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'')
function setupShelf(){
 try{for(const n of JSON.parse(localStorage.getItem('sense.favorites')||'[]'))if(catalog.has(n))starred.add(n)}catch{}
 const terms={Oud:'agarwood adlerholz oudh',Vanille:'vanilla',Zeder:'cedarwood',Karamell:'caramel',Moschus:'musk',Ambra:'ambergris',Amber:'ambré',Tonkabohne:'tonka bean',Patchouli:'patschuli',Bergamotte:'bergamot',Hedion:'hedione',Eichenmoos:'oakmoss',Meersalz:'salz',Leder:'leather',Zimt:'cinnamon',Kokosnuss:'kokos',Kakao:'cacao'}
 noteIndex=[...catalog].map(([n,v])=>({n,v,key:compact(n),aliases:new Set([...(searchAliases[n]||'').split(' '), compact(terms[n]||'')]),tags:[searchAliases[n],terms[n],v.group==='Weitere'?'':v.group,v.smell,stock.get(n)?.label].filter(Boolean).map(compact).join('|')}))
 $('inspire').onclick=()=>{
  if(!ready||!sumOf(d.mix))return
  show('Passende Noten','<div id="pairing">Duftprofile werden verglichen …</div>')
  engine.postMessage({suggest:seq})
 }
 $('list').addEventListener('click',e=>{
  const star=e.target.closest('.starNote')
  if(!star)return
  const name=star.closest('[data-note]').dataset.note
  if(starred.has(name))starred.delete(name)
  else starred.add(name)
  try{localStorage.setItem('sense.favorites',JSON.stringify([...starred]))}catch{notify('Favoriten nur in diesem Tab verfügbar.')}
  star.setAttribute('aria-pressed',String(starred.has(name)))
  if(mode==='Favoriten')keepLibrary(library)
 })
 $('content').addEventListener('click',e=>{
  const add=e.target.closest('[data-ingredient]')
  if(!add)return
  const n=add.dataset.ingredient
  if(!catalog.has(n)||d.mix[n])return
  $('modal').close()
  setPercent(n,1,$('list').getBoundingClientRect().top<innerHeight,Number(add.dataset.phase))
  if(d.mix[n])notify(n+' · 1 % hinzugefügt')
 })
}
function ingredientButton(n,phase){
 return '<button class="ingredient" data-phase="'+phase+'" data-ingredient="'+n+'" aria-label="'+n+' mit einem Prozent hinzufügen">'+escapeText(n)+' <b>＋</b></button>'
}
function showPairings(x){
 const box=$('pairing')
 if(!box||x.suggest!==seq)return
 if(!x.pairs.length){box.textContent='Zu dieser Mischung gibt es noch zu wenige gemeinsame Noten im Katalog.';return}
 box.innerHTML='<p>Welche Noten ergänzen deine Mischung? Diese kommen in den '+x.count+' ähnlichsten Duftprofilen vor und fehlen bisher bei dir.</p>'+
 x.pairs.map(([n,count])=>'<button class="pairing" data-ingredient="'+n+'">'+icon(n)+'<span>'+escapeText(n)+'<small>'+phaseNames[phaseOf(n)]+' · '+count+' von '+x.count+' Profilen</small></span><b>＋ 1 %</b></button>').join('')+
 '<small>Nach Häufigkeit sortiert. Bei 100 % siehst du vor der Änderung die neue Verteilung.</small>'
}
function matchesFor(query){
 const q=compact(query)
 const found=[]
 for(const item of noteIndex){
  const {n,v,key,tags}=item
  if($('family').value&&$('family').value!==v.group)continue
  if(mode!=='Alle'&&!(mode==='Gewählt'&&d.mix[n]||mode==='Favoriten'&&starred.has(n)||mode===phases[phaseOf(n)]))continue
  const rank=!q||q===key||item.aliases.has(q)?0:key.startsWith(q)?1:key.includes(q)?2:tags.includes(q)?3:4
  if(rank<4)found.push({n,v,rank})
 }
 return found.sort((a,b)=>a.rank-b.rank)
}
function noteCard({n,v}){
 return '<div data-note="'+n+'" class="'+(d.mix[n]?'active':'')+'"><span class="note">'+
 '<button class="starNote" title="Favorit umschalten" aria-label="'+n+' als Favorit" aria-pressed="'+starred.has(n)+'">'+icon(n)+'<svg class="heart" viewBox="0 0 24 24"><path d="M12 21 3.6 12.4C-2 5.2 7.3.2 12 6c4.7-5.8 14-.8 8.4 6.4Z"/></svg></button>'+
 '<span>'+escapeText(n)+'<small>'+(v.group==='Weitere'?'':v.group+' · ')+phaseNames[phaseOf(n)]+'</small></span></span>'+buttons(n,d.mix[n])+'</div>'
}
function library(){
 const found=matchesFor($('search').value)
 $('count').textContent=found.length.toLocaleString('de-DE')+' / '+catalog.size.toLocaleString('de-DE')
 $('filters').innerHTML=['Alle','Favoriten','Gewählt',...phases].map(x=>'<button aria-pressed="'+(mode===x)+'" data-mode="'+x+'">'+(phases.includes(x)?(x==='Weitere'?'Offen':x):x)+'</button>').join('')
 const empty=mode==='Favoriten'&&!starred.size?'Tippe auf das Bild einer Note, um sie hier zu merken.':mode==='Gewählt'&&!sumOf(d.mix)?'In deiner Mischung sind noch keine Noten.':'Keine passenden Noten gefunden.'
 $('list').innerHTML=found.slice(0,limit).map(noteCard).join('')||'<div class="blankList"><p>'+empty+'</p><button id="clearFilters">Alle Noten anzeigen</button></div>'
 if($('clearFilters'))$('clearFilters').onclick=()=>$('filters').firstChild.click()
 if(found.length>limit)$('list').insertAdjacentHTML('beforeend','<button onclick="limit+=80;library()">Mehr anzeigen</button>')
}
