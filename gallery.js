function galleryArt(v,i){
 const entries=Object.entries(v.mix).sort((a,b)=>b[1]-a[1])
 const tint='#'+tints[v.tint??0][0]
 const proportions=phaseNames.map((name,j)=>{
  const amount=entries.reduce((a,[n,p])=>a+((v.layers?.[n]??catalog.get(n).phase)===j?p:0),0)
  return amount?'<span title="'+name+' · '+amount+' %" style="width:'+amount+'%;background:'+phaseTones[j]+'"></span>':''
 }).join('')
 return `<article style="--scent:${tint}">
 <div class="row"><small>${entries.length} ${entries.length===1?'Note':'Noten'} · ${sumOf(v.mix)} %</small>
 <button data-delete="${i}" aria-label="Duft löschen" title="Duft löschen"><svg viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/></svg></button></div>
 ${bottle(v)}<h2>${escapeText(v.name)}</h2>
 <p>${entries.slice(0,4).map(([n])=>escapeText(n)).join(' · ')}${entries.length>4?' · +'+(entries.length-4):''}</p>
 <div class="measure">${proportions}</div>
 <div class="cardControls"><button class="solid" data-open="${i}">Öffnen</button><button data-diff="${i}">Vergleichen</button>
 <button data-plan="${i}">Rohstoffe &amp; ml</button><button data-pdf="${i}">↓ PDF</button></div></article>`
}
function galleryView(){
 $('backup').disabled=!saved.length
 $('gallerySearch').hidden=!saved.length
 $('cards').innerHTML=saved.map(galleryArt).join('')||
  '<section class="emptyGallery">'+bottle({...d,form:1})+'<h2>Dein erster Flakon</h2><p>Gib deiner Mischung im Labor einen Namen und speichere sie hier.</p><button class="primary" id="backLab">Zum Labor</button></section>'
 if($('backLab'))$('backLab').onclick=()=>view(false)
 $('gallerySearch').oninput?.()
}
function difference(i,j){
 const a=j<0?d:saved[j],b=saved[i]
 const all=[...new Set([...Object.keys(a.mix),...Object.keys(b.mix)])]
 const layer=(v,n)=>v.layers?.[n]??catalog.get(n).phase
 const cell=(v,n)=>v.mix[n]?'<b>'+v.mix[n]+' %</b><small>'+phases[layer(v,n)]+'</small>':'–'
 const rows=all.sort((x,y)=>Math.abs((a.mix[y]||0)-(b.mix[y]||0))-Math.abs((a.mix[x]||0)-(b.mix[x]||0))).map(n=>{
  const diff=(b.mix[n]||0)-(a.mix[n]||0)
  const change=diff||layer(a,n)!==layer(b,n)
  return '<tr class="'+(change?'different':'')+'"><td>'+escapeText(n)+'</td><td>'+cell(a,n)+'</td><td>'+cell(b,n)+'</td></tr>'
 }).join('')
 const common=all.filter(n=>a.mix[n]&&b.mix[n]).length
 const option=(x,k)=>k===i?'':'<option value="'+k+'" '+(k===j?'selected':'')+'>'+escapeText(x.name)+'</option>'
 show('Mischungen vergleichen',`
 <p>Vergleiche <strong>${escapeText(b.name)}</strong> mit</p><select id="compareWith" aria-label="Zweite Mischung"><option value="-1">Labor · ${escapeText(d.name||'Entwurf')}</option>${saved.map(option).join('')}</select>
 <p>${common} von ${all.length} Noten gemeinsam · Unterschiede in Grün</p>
 <table class="differences"><thead><tr><th>Note</th><th>${escapeText(a.name||'Labor')}</th><th>${escapeText(b.name)}</th></tr></thead>
 <tbody>${rows}<tr><td>Frei</td><td>${100-sumOf(a.mix)} %</td><td>${100-sumOf(b.mix)} %</td></tr></tbody></table>
 <div class="modalActions"><button id="openCompared" class="solid">${escapeText(b.name)} öffnen</button></div>`)
 studioMenu($('compareWith'),'comparisons')
 $('compareWith').onchange=e=>difference(i,Number(e.target.value))
 $('openCompared').onclick=()=>{$('modal').close();checkpoint();load(b)}
}
function uniqueKey(v){
 const entries=Object.keys(v.mix).sort().map(n=>[n,v.mix[n],v.layers?.[n]??catalog.get(n).phase])
 return JSON.stringify([v.name,v.form,v.tint??0,entries])
}
function setupGallery(){
 $('backup').onclick=()=>{
  const data=JSON.stringify({format:'sense-studio-gallery',version:1,scents:saved},null,2)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  a.download='Sense Studio - Galerie '+new Date().toISOString().slice(0,10)+'.json'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 $('restore').onclick=()=>$('archiveFile').click()
 $('archiveFile').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
   if(file.size>15e6)throw Error()
   const data=JSON.parse(await file.text())
   if(data.format!=='sense-studio-gallery'||data.version!==1||!Array.isArray(data.scents))throw Error()
   const unique=new Set(saved.map(uniqueKey)),extra=[]
   for(const draft of data.scents){
    const v=cleanScent(draft)
    if(!v.name.trim()||!sumOf(v.mix))throw Error()
    const signature=uniqueKey(v)
    if(unique.has(signature))continue
    unique.add(signature)
    v.id=crypto.randomUUID()
    extra.push(v)
   }
   if(!extra.length)return notify('Alle Düfte aus der Datei sind bereits in der Galerie.')
   show('Sicherung einlesen','<p>'+extra.length+' neue '+(extra.length===1?'Kreation':'Kreationen')+'. Bestehende Düfte bleiben erhalten. Identische Einträge werden übersprungen.</p><p>'+extra.slice(0,6).map(v=>escapeText(v.name)).join(' · ')+(extra.length>6?' …':'')+'</p><button class="solid" id="merge">Zur Galerie hinzufügen</button>')
   $('merge').onclick=()=>{
    if(storeGallery([...saved,...extra])){
     $('modal').close()
     $('gallerySearch').value=''
     galleryView()
     notify('Sicherung eingelesen')
    }
   }
  }catch{notify('Keine lesbare Sense-Studio-Galerie. Die Galerie blieb unverändert.')}
 }
}
