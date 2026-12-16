const stock=new Map()
for(const record of `Zitrone|Zitronenöl FCF|lemon-oil-fcf
Orange|Süßorangenöl|sweet-orange-oil
Mandarine|Grünes Mandarinenöl|mandarin-oil-green
Rosa Pfeffer|Rosa Pfefferöl (Molle)|pink-pepper-oil
Wacholder|Wacholderbeeröl|juniper-berry
Neroli|Neroliöl Tunesien|neroli-oil-tunisia-p-n
Ylang-Ylang|Ylang-Ylang Complete|ylang-ylang-complete
Geranie|Geranienöl Bourbon|geranium-bourbon
Veilchen|Beta-Ionon|ionone-beta
Kardamom|Kardamomöl|cardamom-signature-oil
Ingwer|Ingweröl|ginger-oil-cote-divoire
Minze|Grüne-Minze-Öl|spearmint-oil
Iris|Methyl Ionone Gamma Coeur|methyl-ionone-gamma-coeur
Veilchenblatt|Veilchenblatt-Absolue|violet-leaf-signature-absolute
Vanille,Vanillin|Vanillin|vanillin
Bergamotte|Bergamotteöl FCF|bergamot-oil-fcf
Rose,Phenylethylalkohol|Phenylethylalkohol|phenyl-ethyl-alcohol
Jasmin,Hedion,Hedione|Hedione|hedione
Zeder|Virginia-Zedernholzöl|cedarwood-extra-oil-virginia
Iso E Super|Iso E Super|iso-e-super
Ambroxan,Ambra|Ambroxan|ambroxan
Zuckerwatte,Ethylmaltol,Karamell|Ethylmaltol|ethyl-maltol
Tonkabohne,Cumarin|Cumarin|coumarin-synthetic
Cognac|Cognacöl White|cognac-oil-white
Sandelholz,Sandalore|Sandalore|sandalore
Leder|Royal Leather (Basis)|royal-leather
Lavendel|Lavendelöl Avice Hill|lavender-avice-hill
Patchouli|Patchouli Light Aceh PA38|patchouli-light
Vetiver|Vetiveröl Bourbon|vetiver-bourbon
Moschus,Weißer Moschus|Fixomusk (Basis)|fixomusk`.split('\n')){
 const [notes,label,slug]=record.split('|')
 notes.split(',').forEach(n=>stock.set(n,{label,slug}))
}
const sizes=[5,10,30,50,100]
const ml=(v,p)=>(v*p/100).toFixed(2).replace('.',',')
function plan(item){
 const entries=Object.entries(item.mix).sort((a,b)=>b[1]-a[1])
 const total=sumOf(item.mix)
 const missing=entries.reduce((s,[n,p])=>s+(stock.has(n)?0:p),0)
 return {entries,total,missing}
}
function displayPlan(v){
 const item=migrate(v)
 const {entries,total,missing}=plan(item)
 // Several virtual notes can refer to one and the same purchased solution.
 const groups=new Map()
 for(const [n,p] of entries){
  const info=stock.get(n),key=info?.slug||'open:'+n
  if(!groups.has(key))groups.set(key,{info,p:0,names:[]})
  const row=groups.get(key)
  row.p+=p;row.names.push([n,p])
 }
 const lines=[...groups.values()].sort((a,b)=>Number(!a.info)-Number(!b.info)||b.p-a.p)
 const counts=lines.filter(x=>x.info).length
 const tabs=sizes.map(n=>'<button data-ml="'+n+'" aria-pressed="'+(n===10)+'">'+n+' ml</button>').join('')
 const body=lines.map(({info,p,names})=>{
  const label=info?'<a target="_blank" rel="noopener noreferrer" href="https://fraterworks.com/products/'+info.slug+'">'+escapeText(info.label)+'</a>':'Offen · '+escapeText(supply(names[0][0]))
  const detail=names.map(([n,v])=>escapeText(n)+(names.length>1?' '+v+' %':'')).join(' · ')
  return '<tr><td>'+label+'<small>'+detail+'</small></td><td>'+p+' %</td><td '+(info?'data-amount="'+p+'"':'class="unknown"')+'>'+(info?'':'Offen')+'</td></tr>'
 }).join('')
 show(item.name,`<div id="quantity">
 <div class="row"><h3>Duftstreifen · Mengenplan</h3><button id="planExport" class="solid">↓ PDF</button></div>
 <p>Nur für Duftstreifen. Die Mengen gelten für fertige ethanolische 1-%-Lösungen (1 g je 100 ml fertiger Lösung). Keine puren Stoffe dosieren oder auf die Haut auftragen.</p>
 <div class="sizes" role="group" aria-label="Zielvolumen">${tabs}</div>
 <p id="planState">${missing?missing+' % ohne geprüfte Zuordnung. Vor dem Mischen fachlich klären.':counts+(counts===1?' Lösung':' Lösungen')+' für '+entries.length+(entries.length===1?' Note.':' Noten.')}${entries.length>lines.length?' Gleiche Lösungen sind zusammengefasst.':''}</p>
 <table><thead><tr><th>Lösung und Duftnote</th><th>Anteil</th><th id="mlHeader">Menge</th></tr></thead>
 <tbody>${body}<tr><td>Parfümalkohol, ca.</td><td>${100-total} %</td><td data-amount="${100-total}"></td></tr></tbody></table>
 <p>Eine mögliche Annäherung an deinen Duft. Die Links führen zu beispielhaften Grundstoffen. Geeignete 1-%-Lösungen separat anfragen.</p>
 <p>Mit Parfümalkohol bis zum Zielvolumen auffüllen. Anbieterhinweise und Sicherheitsdaten beachten. Gut lüften und von Zündquellen fernhalten.</p></div>`)
 function showSize(size){
  for(const btn of $('quantity').querySelectorAll('[data-ml]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.ml)===size))
  for(const td of $('quantity').querySelectorAll('[data-amount]'))td.textContent=ml(size,+td.dataset.amount)+' ml'
  $('mlHeader').textContent='Für '+size+' ml'
 }
 $('quantity').onclick=e=>{if(e.target.dataset.ml)showSize(+e.target.dataset.ml)}
 showSize(10)
 $('planExport').onclick=e=>downloadProfile(item,e.currentTarget)
}
// One possible olfactory reference per note. The blend weights are never doses.
const materials=new Map()
for(const line of `Bergamotte|Bergamotteöl FCF (furocumarinarm)
Orange|Süßorangenöl
Mandarine|Mandarinenöl
Zitrone|Destilliertes Zitronenöl
Limette|Destilliertes Limettenöl
Grapefruit|Grapefruitöl FCF
Neroli|Neroliöl aus Bitterorangenblüten
Orangenblüte|Orangenblüten-Absolue
Petitgrain|Petitgrain Bigarade
Rose|Rosen-Absolue oder Rosenbasis
Jasmin|Jasmin-Absolue oder Jasminbasis
Lavendel|Echtes Lavendelöl (L. angustifolia)
Ylang-Ylang|Ylang-Ylang-Öl
Geranie|Rosengeranienöl
Iris|Irisbasis mit Alpha-Isomethylionon
Veilchen|Beta-Ionon als Veilchenakzent
Magnolie|Magnolienblüten-Basis
Tuberose|Tuberosen-Absolue
Vanille|Vanillin oder Vanille-Absolue
Tonkabohne|Tonkabohnen-Absolue oder Cumarin
Karamell|Ethylmaltol als süßer Akzent
Zuckerwatte|Ethylmaltol
Kaffee|Kaffee-CO2-Extrakt für Parfümerie
Kakao|Kakao-Absolue
Kokosnuss|Gamma-Nonalacton
Pfirsich|Gamma-Undecalacton
Birne|Hexylacetat als fruchtiger Akzent
Himbeere|Himbeerketon als Fruchtnote
Kirsche|Kirschbasis mit Mandelakzent
Zeder|Virginia-Zedernholzöl
Sandelholz|Sandelholzöl oder Sandalore
Vetiver|Vetiveröl
Patchouli|Patchouliöl
Weihrauch|Olibanumöl
Benzoe|Benzoe Siam Resinoid
Labdanum|Labdanum-Resinoid
Myrrhe|Myrrhenöl
Leder|Lederbasis für Feinparfümerie
Wildleder|Weicher Wildleder-Akkord
Tabak|Nikotinfreie Tabakduftbasis
Oud|Oud-Basis für Feinparfümerie
Cognac|Cognac-Akkord oder Cognacöl
Rum|Rum-Akkord für Feinparfümerie
Amber|Amberbasis mit Labdanum und Benzoe
Ambra|Ambroxid als Ambra-Akzent
Moschus|Synthetische Moschusbasis, z. B. Habanolide
Weißer Moschus|Clean-Musk-Basis
Meerwasser|Calone als maritimer Akzent
Gras|cis-3-Hexenol
Minze|Grüne-Minze-Öl
Pfefferminze|Pfefferminzöl
Pfeffer|Schwarzes Pfefferöl
Rosa Pfeffer|Rosa-Pfeffer-Öl
Kardamom|Kardamomöl
Zimt|Zimtbasis für Feinparfümerie
Ingwer|Ingweröl
Safran|Safranbasis
Wacholder|Wacholderbeeröl
Basilikum|Basilikumbasis
Rosmarin|Rosmarinöl
Eichenmoos|Eichenmoos-Rekonstitution
Heu|Heubasis mit Cumarin
Eiche|Eichenholz-CO2-Extrakt
Hedion|Methyldihydrojasmonat (Hedione)`.split('\n')){
 const [n,m]=line.split('|');materials.set(n,m)
}
for(const n of 'Iso E Super|Ambroxan|Cashmeran|Calone|Ethylmaltol|Vanillin|Ethylvanillin|Cumarin|Linalool|Citronellol|Geraniol|Hedione|Sandalore|Javanol|Habanolide|Cetalox|Galaxolid|Maltol|Ionon|Phenylethylalkohol|Eugenol|Benzaldehyd|Timbersilk|Ebanol|Helvetolid|Florol|Helional|Ambrocenide|Norlimbanol|Akigalawood|Georgywood|Cedramber|cis-3-Hexenol'.split('|'))materials.set(n,n+' in Parfümeriequalität')
function supply(n){return materials.get(n)||'Passenden Duftakkord beim Fachhandel anfragen'}
async function compositionPDF(item){
 const {PDFDocument,StandardFonts,rgb}=PDFLib
 const doc=await PDFDocument.create()
 doc.setTitle('Sense Studio · '+item.name);doc.setAuthor('Sense Studio')
 const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const ink=h=>rgb(...h.match(/../g).map(a=>parseInt(a,16)/255))
 const mint='58FFA6',white='F2FFF8',dim='B0C7BD'
 const {entries,total,missing}=plan(item),pages=Math.ceil(entries.length/8)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=1190;canvas.height=380
 const glow=ctx.createRadialGradient(960,0,10,960,0,620)
 glow.addColorStop(0,'#10653c');glow.addColorStop(.64,'#052517');glow.addColorStop(1,'#040706')
 ctx.fillStyle=glow;ctx.fillRect(0,0,1190,380)
 const header=await doc.embedPng(canvas.toDataURL())
 const pending=[]
 for(let i=0;i<pages;i++){
 const page=doc.addPage([595,842])
 function box(x,y,w,h,color){page.drawRectangle({x,y:842-y-h,width:w,height:h,color:ink(color)})}
 function text(str,x,y,size,color=white,font=regular,width=515){
 str=String(str).normalize('NFC').replace(/[\r\n\t]/g,' ')
 let measured
 try{measured=font.widthOfTextAtSize(str,size)}catch{
 // Preserve non-Latin names using the browser's fallback fonts.
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const style=(font===bold?'700 ':'')+size*4+'px sans-serif'
 g.font=style;c.width=Math.ceil(g.measureText(str).width+8);c.height=size*6
 g.font=style;g.fillStyle='#'+color;g.fillText(str,2,size*4)
 const scale=Math.min(.25,width/c.width)
 pending.push(doc.embedPng(c.toDataURL()).then(img=>page.drawImage(img,{x,y:842-y-size*2*scale,width:c.width*scale,height:c.height*scale})))
 return
 }
 page.drawText(str,{x,y:842-y,size:Math.min(size,size*width/Math.max(1,measured)),font,color:ink(color)})
 }
 box(0,0,595,842,'040706')
 page.drawImage(header,{x:0,y:652,width:595,height:190})
 page.drawCircle({x:47,y:797,size:7,color:ink(mint)})
 text('Sense Studio',64,51,19,white,bold)
 text('DUFTPROFIL    /    '+String(i+1).padStart(2,'0')+'   VON   '+String(pages).padStart(2,'0'),413,49,9,mint,bold)
 text(item.name,40,114,36,white,bold)
 text(entries.length+(entries.length===1?' Duftnote':' Duftnoten')+'    /    '+total+' % belegt    /    '+(100-total)+' % frei',40,143,12,dim)
 box(40,161,515,4,'183629');box(40,161,515*total/100,4,mint)
 text('DUFTSTREIFEN    /    MENGEN IN ML',40,187,9,mint,bold)
 text('NOTE UND RIECHSTOFF',49,208,9,dim,bold)
 const number=(s,x,y,color=white)=>text(s,x-bold.widthOfTextAtSize(s,10),y,10,color,bold)
 const columns=(p,y,known=true)=>{
 number(p+' %',259,y,mint)
 sizes.forEach((v,j)=>number(known?ml(v,p):'–',315+j*57,y))
 }
 number('Anteil',259,208,dim)
 sizes.forEach((v,j)=>number(v+' ml',315+j*57,208,dim))
 const chunk=entries.slice(i*8,i*8+8)
 chunk.forEach(([n,value],j)=>{
 const y=219+j*39,info=stock.get(n)
 box(40,y,515,37,j%2?'08130F':'0F211A')
 text(n,49,y+15,11,white,bold,115)
 const layer=item.layers?.[n]??catalog.get(n)?.phase??typicalStages.get(n)??3
 text(['Kopf','Herz','Basis','Offen'][layer],171,y+15,9,mint,regular,38)
 text(info?info.label:'Offen · '+supply(n),49,y+29,9,dim,166)
 columns(value,y+22,!!info)
 })
 const y=224+chunk.length*39
 box(40,y,515,30,'123726')
 if(i===pages-1){
 text('Parfümalkohol, ca.',49,y+19,10,white,bold)
 columns(100-total,y+19)
 }else text('Weitere Noten folgen. Parfümalkohol ist auf der letzten Seite aufgeführt.',49,y+19,10,white,bold)
 text(missing?missing+' % ungeklärt · Erst nach Materialprüfung mischen.':'Alle Mengen beziehen sich auf fertige 1-%-Lösungen.',40,y+52,11,mint,bold)
 text('Einkauf für die Duftprobe',40,y+83,15,white,bold)
 text('Je Riechstoff eine ethanolische Lösung mit 1 g pro 100 ml fertiger Lösung anfragen.',40,y+104,11,dim)
 text('Dazu Parfümalkohol, Messpipetten, Messzylinder, Glasfläschchen und Teststreifen.',40,y+121,11,dim)
 text('Die Spalte für das Zielvolumen wählen. Gleiche Lösungen je Spalte zusammenzählen.',40,y+138,11,dim)
 box(40,y+155,515,94,'0A1B13');box(40,y+155,3,94,mint)
 text('Nur für Duftstreifen',55,y+176,12,mint,bold)
 text('Die Anteile sind ein Duftentwurf. Keine reinen Stoffe nach dieser Tabelle dosieren.',55,y+195,11,white)
 text('Mit Parfümalkohol bis zum Zielvolumen auffüllen. Nicht auf die Haut auftragen.',55,y+212,11,white)
 text('Sicherheitsdaten beachten, gut lüften und von Zündquellen fernhalten.',55,y+229,11,white)
 text('SENSE STUDIO     /     GALERIE',40,814,9,dim,bold)
 text('D I G I T A L E   K O M P O S I T I O N',389,814,8,dim,bold)
 }
 await Promise.all(pending)
 return doc.save()
}
async function downloadProfile(v,button){
 const original=button.innerHTML
 button.disabled=true;button.textContent='PDF wird erstellt …'
 try{
 const bytes=await compositionPDF(migrate(v))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 a.download='Sense Studio - '+v.name.replace(/[\\/:*?"<>|]/g,'-')+'.pdf'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch(error){console.error(error);notify('PDF konnte nicht erstellt werden. Bitte lade die Seite neu.')}
 finally{button.disabled=false;button.innerHTML=original}
}
