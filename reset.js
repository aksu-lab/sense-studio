// Intersect the glass outline with cells around unevenly spaced fracture sites.
function shardCell(site,sites){
 let poly=[[0,70],[260,70],[260,295],[0,295]]
 for(const other of sites){
 if(other===site)continue
 const dx=other[0]-site[0],dy=other[1]-site[1]
 const side=([x,y])=>dx*(x-(site[0]+other[0])/2)+dy*(y-(site[1]+other[1])/2)
 const next=[]
 poly.forEach((p,i)=>{
 const q=poly[(i+1)%poly.length],a=side(p),b=side(q)
 if(a<=0)next.push(p)
 if((a<=0)!==(b<=0))next.push(p.map((v,k)=>v+(q[k]-v)*a/(a-b)))
 })
 poly=next
 }
 return poly.map(p=>p.join(',')).join(' ')
}
async function breakGlass(){
 const glass=$('glass'),svg=glass.querySelector('svg'),body=svg.querySelector('#mainBottle')
 const motion=(el,frames,duration,delay=0)=>el.animate(frames,{duration,delay,fill:'forwards'}).finished
 cancelAnimationFrame(frame)
 await motion(svg.querySelector('.pipette'),[{opacity:1},{opacity:0,transform:'translate(32px,-35px)'}],145)
 const defs=svg.querySelector('defs')
 defs.append(body)
 const sites=Array.from({length:34},()=>[34+Math.random()*192,85+Math.random()*199])
 for(let i=0;i<10;i++)sites.push([128+Math.random()*35,154+Math.random()*42])
 const ns=svg.namespaceURI
 function part(parent,name,attrs){
 const node=document.createElementNS(ns,name)
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
 parent.append(node);return node
 }
 const outline=part(defs,'clipPath',{id:'shard-outline'})
 part(outline,'path',{d:paths[d.form]})
 const pieces=sites.map(([x,y],i)=>{
 const points=shardCell(sites[i],sites),id='shard-'+i
 const mask=part(defs,'clipPath',{id})
 part(mask,'polygon',{points})
 const piece=part(svg,'g',{'class':'shard'})
 const cut=part(piece,'g',{'clip-path':'url(#'+id+')'})
 part(cut,'use',{href:'#mainBottle'})
 part(piece,'polygon',{points,'clip-path':'url(#shard-outline)',stroke:'#f2fffc','stroke-width':.85,fill:i%3===0?'#f7ffff35':'none'})
 piece.style.transformOrigin=x+'px '+y+'px'
 const vx=(x-143)*1.25+(Math.random()-.5)*95
 const vy=(y-210)*.81-50*Math.random()
 const spin=(Math.random()-.5)*520
 const frames=Array.from({length:21},(_,j)=>{
 const t=j/20
 return {transform:'translate('+vx*t+'px,'+(vy*t+490*t*t)+'px) rotate('+spin*t+'deg) scaleX('+(0.56+.44*Math.cos(t*spin*.026))+')',opacity:Math.min(1,(1-t)*3.2)}
 })
 return motion(piece,frames,560+Math.random()*180,96+Math.random()*42)
 })
 cue('break')
 await Promise.all(pieces)
}
let resetting=false
$('fresh').onclick=async()=>{
 if(resetting||sealing||(!Object.keys(d.mix).length&&!d.name))return
 checkpoint()
 resetting=true
 const lab=$('editor'),header=document.querySelector('header')
 lab.inert=header.inert=true
 const play=!reduced.matches&&Object.keys(d.mix).length>0
 try{
 if(play){
 window.scrollTo({top:0,behavior:'instant'})
 await breakGlass()
 }
 }finally{
 lab.inert=header.inert=false
 resetting=false
 load({name:'',form:0,tint:nextTint(d.tint??0),mix:{},percent:true})
 if(play)$('glass').querySelector('svg').animate([{opacity:0,transform:'translateY(15px) scale(.87)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
 }
}
