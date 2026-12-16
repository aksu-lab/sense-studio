// Local Web Audio only. One master gain lets mute silence even sounds in flight.
const soundButton=document.getElementById('sound')
let audio,master,enabled=true,lastTap=-1
try{enabled=localStorage.getItem('sense.sound')!=='off'}catch{}
function updateSound(){
 soundButton.setAttribute('aria-pressed',String(enabled))
 soundButton.title=enabled?'Ton ausschalten':'Ton einschalten'
 soundButton.setAttribute('aria-label',soundButton.title)
}
function unlock(){
 if(!enabled)return
 try{
 if(!audio){
 const C=window.AudioContext||window.webkitAudioContext
 audio=new C()
 master=audio.createGain()
 master.gain.value=.10
 master.connect(audio.destination)
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{soundButton.hidden=true}
}
// Short damped resonances. Render each texture just once, then vary playback slightly.
const samples=new Map()
function tap(pitch,volume,delay=0){
 if(!samples.has(pitch)){
  const rate=audio.sampleRate
  const buffer=audio.createBuffer(1,Math.ceil(rate*.17),rate)
  const data=buffer.getChannelData(0)
  for(const [ratio,strength,decay] of [[1,.53,38],[1.68,.22,67],[2.94,.18,95],[5.16,.09,167],[8.2,.045,290]]){
   const f=2*Math.PI*ratio*pitch
   for(let i=0;i<data.length;i++){
    const t=i/rate
    data[i]+=strength*Math.sin(t*f)*Math.exp(-t*decay)*(1-Math.exp(-t*900))*(1-i/data.length)
   }
  }
  samples.set(pitch,buffer)
 }
 const player=audio.createBufferSource(),gain=audio.createGain()
 player.buffer=samples.get(pitch)
 player.playbackRate.value=.97+.06*Math.random()
 gain.gain.value=volume
 player.connect(gain).connect(master)
 player.start(audio.currentTime+delay)
 player.onended=()=>{player.disconnect();gain.disconnect()}
}
function cue(type){
 if(!enabled||!audio||document.hidden||audio.state==='closed')return
 if(type==='saved'){tap(176,.48);tap(352,.22,.085)}
 else if(type==='break'){tap(138,.48);tap(470,.15,.035);tap(390,.09,.11);tap(285,.06,.19)}
 else if(type==='shuffle'){tap(196,.36);tap(262,.21,.066)}
 else if(audio.currentTime-lastTap>.085){
  lastTap=audio.currentTime
  tap(type==='add'?295:type==='less'?210:245,type==='click'?.17:.32)
 }
}
soundButton.onclick=()=>{
 enabled=!enabled
 try{localStorage.setItem('sense.sound',enabled?'on':'off')}catch{}
 updateSound()
 if(enabled)unlock()
 if(master)master.gain.value=enabled ? .10 : 0
 if(enabled)cue('add')
}
updateSound()
document.addEventListener('keydown',e=>{if(['Enter',' ','Tab'].includes(e.key))unlock()},true)
document.addEventListener('pointerdown',unlock,{passive:true,capture:true})
document.addEventListener('click',e=>{
 const target=e.target.closest('button:enabled,[role=button],summary')
 if(!target||target.matches('#sound,[data-d],#save,#fresh')||!enabled)return
 unlock()
 cue(target.id==='shuffle'?'shuffle':'click')
},true)
