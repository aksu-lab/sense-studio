function studioMenu(select,menuId){
 if(!('showPopover' in HTMLElement.prototype)){select.style.display='block';return}
 const label=select.getAttribute('aria-label')
 const trigger=document.createElement('button'),menu=document.createElement('div')
 trigger.id=select.id+'Button'
 trigger.setAttribute('aria-haspopup','menu')
 trigger.setAttribute('aria-expanded','false')
 menu.id=menuId
 menu.setAttribute('role','menu')
 menu.setAttribute('aria-label',label)
 menu.popover='auto'
 trigger.setAttribute('aria-controls',menu.id)
 select.hidden=true
 select.after(trigger,menu)
 function sync(){
  trigger.textContent=select.selectedOptions[0].text
  trigger.setAttribute('aria-label',label+' · '+trigger.textContent)
  trigger.classList.toggle('filtered',select.selectedIndex>0)
 }
 sync()
 if(select.id==='family')new MutationObserver(sync).observe(document.querySelector('#list'),{childList:true})
 function position(event){
  if(event?.target===menu)return
  const rect=trigger.getBoundingClientRect()
  if(rect.bottom<0||rect.top>innerHeight){menu.hidePopover();return}
  const below=innerHeight-rect.bottom
  const up=below<300&&rect.top>below
  Object.assign(menu.style,{left:Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,rect.right-menu.offsetWidth))+'px',
   top:up?'auto':rect.bottom+8+'px',bottom:up?innerHeight-rect.top+8+'px':'auto',
   maxHeight:Math.min(368,(up?rect.top:below)-18)+'px'})
 }
 function open(){
  menu.replaceChildren(...Array.from(select.options,(o,i)=>{
   const b=document.createElement('button')
   b.textContent=o.text
   b.tabIndex=-1
   b.setAttribute('role','menuitemradio')
   b.setAttribute('aria-checked',String(o.selected))
   b.onclick=()=>{
    select.selectedIndex=i
    sync();menu.hidePopover()
    select.dispatchEvent(new Event('change'))
    document.getElementById(trigger.id)?.focus({preventScroll:true})
   }
   return b
  }))
  menu.showPopover();position()
  window.addEventListener('resize',position)
  window.addEventListener('scroll',position,true)
  trigger.setAttribute('aria-expanded','true')
  const selected=menu.children[select.selectedIndex]
  selected.focus({preventScroll:true})
  menu.scrollTop=selected.offsetTop-menu.clientHeight/2+20
 }
 trigger.popoverTargetElement=menu
 trigger.onclick=e=>{e.preventDefault();menu.matches(':popover-open')?menu.hidePopover():open()}
 trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}}
 menu.ontoggle=e=>{
  if(e.newState==='closed'){
   trigger.setAttribute('aria-expanded','false')
   window.removeEventListener('resize',position)
   window.removeEventListener('scroll',position,true)
  }
 }
 menu.onkeydown=e=>{
  if(e.key==='Tab'){menu.hidePopover();trigger.focus();return}
  const items=[...menu.children],i=items.indexOf(e.target)
  const next=({ArrowUp:i-1,ArrowDown:(i+1)%items.length,Home:0,End:-1})[e.key]
  if(next!==undefined){e.preventDefault();items.at(next).focus()}
  else if(e.key.length===1&&e.key!==' ')items.slice(i+1).concat(items).find(b=>b.textContent.toLowerCase().startsWith(e.key.toLowerCase()))?.focus()
 }
}
studioMenu(document.querySelector('#family'),'families')
