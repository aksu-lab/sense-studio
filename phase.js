const phaseNames=['Kopfnote','Herznote','Basisnote','Nicht zugeordnet']
const phaseOf=n=>d.layers?.[n]??catalog.get(n).phase
const phaseText=['Erster Eindruck','Duftcharakter','Ausklang','Phase wählen']
function renderBlend(){
 const blend=$('blend'),previous=blend.scrollTop,entries=Object.entries(d.mix)
 blend.innerHTML=phaseNames.map((name,i)=>{
 const items=entries.filter(([n])=>phaseOf(n)===i)
 if(!items.length)return ''
 const percent=items.reduce((sum,[,v])=>sum+v,0)
 return `<div class="layer layer${i}" role="group" aria-label="${name}">
 <div class="layerTop"><strong>${name}</strong><small>${phaseText[i]}</small><b>${percent} %</b>${i===3?'':'<button data-layer="'+i+'" title="'+name+' hinzufügen" aria-label="'+name+' hinzufügen">+</button>'}</div>
 ${items.map(([n,v])=>`<div class="row" data-note="${n}"><button class="notePhase" title="Phase ändern" aria-label="${n}, ${name} ändern">${dot(n)}</button>${buttons(n,v,true)}</div>`).join('')}</div>`
 }).join('')||'<p>Womit möchtest du beginnen?</p>'+phaseNames.slice(0,3).map((name,i)=>`<button class="emptyPhase" data-layer="${i}">${name} hinzufügen <span>+</span></button>`).join('')
 blend.scrollTop=previous
}
document.getElementById('blend').addEventListener('click',e=>{
 const add=e.target.closest('[data-layer]')
 if(add){
 mode=phases[+add.dataset.layer]
 $('family').value=$('search').value=''
 library();$('list').scrollTop=0
 $('jump').click()
 return
 }
 const button=e.target.closest('.notePhase')
 if(!button)return
 const n=button.closest('[data-note]').dataset.note
 show(n,'<p>Wann soll die Note in deiner Komposition im Vordergrund stehen?</p>'+phaseNames.slice(0,3).map((s,i)=>`<button class="phaseChoice" aria-pressed="${phaseOf(n)===i}" data-p="${i}">${s}<small>${phaseText[i]}</small></button>`).join('')+'<p>Die gewählte Phase fließt direkt in den Vergleich ein. Deine Prozentanteile bleiben gleich.</p><button id="defaultPhase">Standard wiederherstellen</button>')
 const apply=i=>{
 checkpoint()
 d.layers??={}
 if(i===null)delete d.layers[n];else d.layers[n]=i
 dirty=true;$('modal').close();render()
 const row=[...$('blend').querySelectorAll('[data-note]')].find(el=>el.dataset.note===n)
 if(row)row.scrollIntoView({block:'nearest'})
 }
 $('content').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>apply(+b.dataset.p))
 $('defaultPhase').onclick=()=>apply(null)
})
