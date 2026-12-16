const phaseTones=['#77f9b9','#ffb9a2','#f1cb85','#afaacb']
let focusPhase=-1
function fitTitle(){
 const input=$('title')
 if(!input.clientWidth)return
 input.style.fontSize=''
 let size=parseFloat(getComputedStyle(input).fontSize)
 while(input.scrollWidth>input.clientWidth+1&&size>16)input.style.fontSize=(size-=1)+'px'
}


// An illustration of the phase shares, not a model of measured evaporation.
function contour(shares,selected){
 const shapes=[
  h=>'M0 94 C16 94 18 '+h+' 55 '+h+' S99 94 192 94',
  h=>'M36 94 C88 94 102 '+h+' 158 '+h+' S225 94 300 94',
  h=>'M101 94 C169 94 202 '+h+' 264 '+h+' S305 89 330 90'
 ]
 const total=shares[0]+shares[1]+shares[2]
 if(!total)return ''
 return '<svg class="contour" viewBox="0 0 330 98" preserveAspectRatio="none" aria-hidden="true">'+
 '<path d="M0 24H330 M0 59H330 M0 94H330" stroke="#92ffd233" stroke-dasharray="2 5"/>'+
 shapes.map((shape,i)=>{
  if(!shares[i])return ''
  const y=92-83*Math.sqrt(shares[i]/total)
  const c=phaseTones[i]
  return '<g opacity="'+(selected>=0&&selected!==i ? .22 : 1)+'" style="color:'+c+'"><path class="haze" d="'+shape(y)+' V94 Z" fill="currentColor"/><path d="'+shape(y)+'" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="'+[55,158,264][i]+'" cy="'+y+'" r="3.3" fill="currentColor"/></g>'
 }).join('')+'</svg>'
}
function updateSummary(m,names,sum){
 const groups=phases.map((_,p)=>names.filter(n=>phaseOf(n)===p))
 const shares=groups.map(g=>g.reduce((a,n)=>a+m[n],0))
 $('noteCount').textContent=names.length+' '+(names.length===1?'Note':'Noten')
 $('total').textContent=sum===100?'100 % belegt':sum+' % belegt · '+(100-sum)+' % frei'
 $('measure').innerHTML=shares.map((v,i)=>v?'<span style="width:'+v+'%;background:'+phaseTones[i]+'"></span>':'').join('')
 $('balance').hidden=sum===0||sum===100
 $('quickPDF').disabled=$('quickPlan').disabled=$('save').disabled=$('copy').disabled=!sum
 $('fresh').disabled=!sum&&!d.name
 if(!sum){
  focusPhase=-1
  $('analysis').innerHTML='<div class="blankProfile"><h3>Dein erster Akkord</h3><p>Beginne zum Beispiel mit einer frischen Kopfnote, einem blumigen Herzen und einer warmen Basis.</p><button data-start="citrus">Bergamotte, Neroli &amp; Zeder testen</button></div>'
  return
 }
 if(focusPhase!==-1&&!shares[focusPhase])focusPhase=-1
 const sorted=Object.entries(families(m)).sort((a,b)=>b[1]-a[1])
 const top=sorted.filter(([g])=>g!=='Weitere').slice(0,2).map(([g])=>g)
 const title=top.join(' · ')||'Individuell'
 const labels=['Kopf','Herz','Basis','Offen']
 const segments=shares.map((v,i)=>!v?'':'<button style="--tone:'+phaseTones[i]+'" data-focus="'+i+'" aria-pressed="'+(i===focusPhase)+'" aria-label="'+phaseNames[i]+', '+v+' Prozent im Detail"><i></i>'+labels[i]+' <b>'+v+' %</b></button>').join('')
 const selected=groups[focusPhase]
 const main=groups.slice(0,3).map(g=>g.length?escapeText(aroma[g[0]]||catalog.get(g[0]).smell):'')
 const parts=main.map((v,i)=>v?['im Auftakt an ','im Herzen an ','in der Basis an '][i]+v:'').filter(Boolean)
 const last=parts.pop()
 let description=last?'Erinnert '+(parts.length?parts.join(', ')+' und ':'')+last+'.':''
 if(groups[3].length)description+=' Ohne feste Phase ergänzt '+escapeText(groups[3][0])+' die Mischung.'
 const breakdown=sorted.map(([g,v])=>'<div class="familyLine"><span>'+g+'</span><div><span style="width:'+v+'%"></span></div><b>'+v+' %</b></div>').join('')
 $('analysis').innerHTML='<h3>'+title+'</h3>'+contour(shares,focusPhase)+'<div class="legend">'+segments+'</div>'+
 (selected?'<div class="phaseDetails"><div class="row"><strong>'+phaseNames[focusPhase]+'</strong><button data-focus="-1">Gesamtprofil</button></div>'+selected.map(n=>'<p><b>'+escapeText(n)+' · '+m[n]+' %</b><br>Erinnert an '+escapeText(aroma[n]||catalog.get(n).smell)+'</p>').join('')+'</div>':
 '<p class="description">'+description+'</p><div class="familyLines">'+breakdown+'</div>')
}
function setupProfile(){
 window.addEventListener('resize',fitTitle)
 document.fonts.ready.then(fitTitle)
 for(const parent of [$('analysis'),$('report')])parent.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.dataset.start&&sumOf(d.mix)===0){
   checkpoint();d.mix={Bergamotte:25,Neroli:35,Zeder:40};dirty=true;render()
   if(!reduced.matches)splash(294)
   return
  }
  if(button.dataset.focus===undefined)return
  const i=+button.dataset.focus
  focusPhase=i===focusPhase?-1:i
  analyze()
  $('report').innerHTML=$('analysis').innerHTML
  parent.scrollTop=0
  parent.querySelector('[data-focus="'+i+'"]')?.focus({preventScroll:true})
 }
}
