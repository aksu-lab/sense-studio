// Pick one representative per material so a blend never double-counts a stock.
const palette=[
 ['Bergamotte','Zitrone','Orange','Mandarine','Minze'],
 ['Rose','Jasmin','Neroli','Ylang-Ylang','Geranie','Veilchen','Iris'],
 ['Zeder','Sandelholz','Vetiver','Patchouli','Iso E Super'],
 ['Moschus','Ambroxan','Vanille','Tonkabohne','Leder','Karamell'],
 ['Cognac','Lavendel','Rosa Pfeffer','Kardamom','Wacholder','Ingwer','Veilchenblatt']
]
const pick=a=>a[Math.floor(Math.random()*a.length)]
const stems={Zitrone:'Lemon',Orange:'Orange',Mandarine:'Mandarin',Minze:'Mint',Neroli:'Neroli','Ylang-Ylang':'Ylang',Geranie:'Geranium',Veilchen:'Violet',Iris:'Iris','Rosa Pfeffer':'Pepper',Kardamom:'Cardamom',Wacholder:'Juniper',Ingwer:'Ginger',Veilchenblatt:'Leaf',Bergamotte:'Citrus',Cognac:'Oak',Lavendel:'Lavender',Rose:'Rose',Jasmin:'Jasmine',Zeder:'Cedar',Sandelholz:'Sandal',Vetiver:'Vetiver',Patchouli:'Earth','Iso E Super':'Veil',Moschus:'Silk',Ambroxan:'Amber',Vanille:'Vanilla',Tonkabohne:'Tonka',Leder:'Suede',Karamell:'Caramel'}
const adjectives='Velvet Silent Golden Pale Wild Lunar Electric Midnight Hidden Secret Soft Solar Liquid Ambered Lucid Misty Endless Dark Faded Blue'.split(' ')
const endings='Rain Bloom Ritual Afterglow Muse Echo Drift Noir Dusk Dawn Haze Air Tide Mist Smoke Sunday Hour Theory Light'.split(' ')
function createScent(){
 const count=6+Math.floor(Math.random()*13)
 const notes=palette.slice(0,3).map(pick)
 const extras=palette.flat().filter(n=>!notes.includes(n))
 while(notes.length<count)notes.push(extras.splice(Math.floor(Math.random()*extras.length),1)[0])
 // Reserve one point per note, then distribute the balance by largest remainder.
 const weights=notes.map(n=>.2+Math.random()**2*(['Karamell','Minze','Leder'].includes(n)?1:4))
 const total=weights.reduce((a,b)=>a+b)
 const exact=weights.map(w=>(100-count)*w/total)
 const amounts=exact.map(w=>1+Math.floor(w))
 const order=exact.map((_,i)=>i).sort((a,b)=>exact[b]%1-exact[a]%1)
 const left=100-amounts.reduce((a,b)=>a+b)
 for(let i=0;i<left;i++)amounts[order[i]]++
 const mix=Object.fromEntries(notes.map((n,i)=>[n,amounts[i]]).sort((a,b)=>b[1]-a[1]))
 const lead=stems[notes[amounts.indexOf(Math.max(...amounts))]]
 const name=Math.random()<.5?pick(adjectives)+' '+lead:lead+' '+pick(endings)
 return {name,mix,tint:nextTint(d.tint??0),form:Math.floor(Math.random()*paths.length),percent:true}
}
const trials=[]
function remember(v){
 if(!Object.keys(v.mix).length)return
 const key=JSON.stringify(v)
 const same=trials.findIndex(x=>JSON.stringify(x)===key)
 if(same>=0)trials.splice(same,1)
 trials.unshift(structuredClone(v))
 trials.length=Math.min(trials.length,20)
 $('trials').hidden=false
}
function showTrial(item){
 remember(d)
 checkpoint()
 load(item)
 dirty=true
 $('blend').scrollTop=0
 $('analysis').scrollTop=0
 if(!reduced.matches){
 splash(294)
 $('aura').animate([{opacity:0,transform:'scale(.64) rotate(-25deg)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'})
 $('title').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:450})
 }
}
$('shuffle').onclick=()=>{
 if(sealing||resetting||collectionGame.roll())return
 let item=createScent()
 for(let i=0;i<30&&(item.name===d.name||trials.some(x=>x.name===item.name));i++)item=createScent()
 showTrial(item)
 remember(item)
}
$('trials').onclick=()=>{
 show('Letzte Entwürfe','<p>Bis zu 20 Entwürfe aus dieser Sitzung. Speichere deine Favoriten in der Galerie.</p>'+trials.map((x,i)=>'<button class="trial" data-trial="'+i+'"><strong>'+escapeText(x.name||'Ohne Namen')+'</strong><small>'+Object.entries(x.mix).map(([n,p])=>escapeText(n)+' '+p+' %').join(' · ')+'</small></button>').join(''))
}
$('content').addEventListener('click',e=>{
 const item=trials[e.target.closest('[data-trial]')?.dataset.trial]
 if(!item)return
 $('modal').close();showTrial(item)
})
$('quickPDF').onclick=e=>downloadProfile({...d,name:d.name.trim()||'Entwurf'},e.currentTarget)
$('quickPlan').onclick=()=>displayPlan({...d,name:d.name.trim()||'Entwurf'})
$('gallerySearch').oninput=()=>{
 let hits=0
 Array.from($('cards').children).forEach((el,i)=>{
 const v=saved[i]
 el.hidden=!normalize(v.name+' '+Object.keys(v.mix).join(' ')).includes(normalize($('gallerySearch').value))
 if(!el.hidden)hits++
 })
 $('noHits').hidden=!!hits||!saved.length
}
// Use a single animation clock. Pause in the gallery, off screen or in a hidden tab.
const field=$('aura'),pen=field.getContext('2d')
let seed=0,clock=0,previous=0,animation=0,visible=true
const points=180
const angles=Array.from({length:points},(_,i)=>i*Math.PI*2/points)
const cx=angles.map(Math.cos),sy=angles.map(Math.sin)
function drawAura(){
 seed=13
 for(const ch of JSON.stringify(Object.entries(d.mix).sort()))seed=(seed*31+ch.charCodeAt(0))>>>0
 paintField()
}
function paintField(){
 const phase=seed%311/50, petals=3+seed%4
 pen.clearRect(0,0,1000,700)
 pen.lineWidth=1.5
 for(let k=0;k<32;k++){
 const u=k/31
 pen.beginPath()
 for(let j=0;j<points;j++){
 const t=angles[j]
 const ripple=Math.sin(petals*t+phase+u*3.4-clock*1.05)
 const swell=Math.cos(2*t-u*4.8+clock*.81)
 const r=1+.113*ripple+.083*swell
 const x=500+(242+u*170)*cx[j]*r
 const y=380+(162+u*95)*sy[j]*r+24*Math.sin(t+clock*1.35+u*3)
 if(!j)pen.moveTo(x,y);else pen.lineTo(x,y)
 }
 pen.closePath()
 pen.strokeStyle='rgba(87,255,164,'+(.055+.33*Math.sin(u*Math.PI)**1.6)+')'
 pen.stroke()
 }
}
function tick(now){
 if(previous===0||now-previous>=32){
 if(previous)clock+=Math.min(now-previous,80)/1000
 previous=now;paintField()
 }
 animation=requestAnimationFrame(tick)
}
function motionState(){
 cancelAnimationFrame(animation);previous=0
 if(!reduced.matches&&visible&&!document.hidden)animation=requestAnimationFrame(tick)
 else paintField()
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motionState()}).observe(field)
document.addEventListener('visibilitychange',motionState)
reduced.addEventListener('change',motionState)
drawAura()
collectionGame.enable()
