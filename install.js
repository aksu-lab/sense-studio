;(()=>{
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const previewPackage=document.querySelector('meta[name="project-package"]')?.content
 let promptEvent=null
 const label=()=>$('installHelp').querySelector('span').textContent=standalone()?'App & Offline-Modus':'App installieren'
 label()
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  promptEvent=event
  if($('installNow'))$('installNow').hidden=false
 })
 window.addEventListener('appinstalled',()=>{
  promptEvent=null
  label()
  if($('installNow'))$('modal').close()
  notify('Sense Studio wurde installiert')
 })
 function status(message){
  $('offlineInfo').textContent=message
  if($('installStatus'))$('installStatus').textContent=message
 }
 function deviceHelp(){
  const apple='<details '+(ios?'open':'')+'><summary>iPhone und iPad · Safari</summary><p>Öffne die Seite in Safari. Tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Aktiviere „Als Web-App öffnen“, falls angezeigt, und tippe auf „Hinzufügen“.</p></details>'
  const android='<details '+(!ios?'open':'')+'><summary>Android · Chrome</summary><p>Öffne die Seite in Chrome und tippe oben rechts auf ⋮. Wähle „Zum Startbildschirm hinzufügen“ und dann „Installieren“. Je nach Version heißt der Menüpunkt „App installieren“.</p></details>'
  return (ios?apple+android:android+apple)
 }
 $('installHelp').onclick=()=>{
  const deployed=standalone()
  show(deployed?'Deine App':'Sense Studio installieren',`
   <div class="appCard">
    <img alt="" src="app-192.png" width="56" height="56">
    <div><strong>Sense Studio</strong><small id="installStatus"></small></div>
   </div>
   ${previewPackage?'<p>Du bist in der persönlichen Vorschau. Installiere Sense Studio über deine eigene GitHub-Pages-Adresse, damit die App unabhängig von der Vorschau läuft.</p><button id="toPackage">Zum GitHub-Paket</button>':''}
   ${deployed?'':`<button class="solid" id="installNow" ${promptEvent&&!previewPackage?'':'hidden'}>Jetzt installieren</button>${deviceHelp()}`}
   <p>Sobald „Offline bereit“ erscheint, kannst du das Labor, die Galerie und die Sammlung auch ohne Internet nutzen. Externe Duftseiten brauchen eine Verbindung.</p>
   <small>Deine Daten bleiben auf diesem Gerät. Sichere Galerie und Sammlung getrennt, wenn du den Browser oder die Adresse wechselst.</small>`)
  $('installStatus').textContent=$('offlineInfo').textContent
  if($('toPackage'))$('toPackage').onclick=showPackage
  if($('installNow'))$('installNow').onclick=async()=>{
   const request=promptEvent
   if(!request)return
   promptEvent=null
   $('installNow').hidden=true
   try{await request.prompt()}catch{notify('Bitte über das Browsermenü installieren.')}
  }
 }
 function showPackage(){
  show('Dein GitHub-Paket',`
   <div class="appCard"><img alt="" src="app-192.png" width="56" height="56">
    <div><strong>Sense Studio</strong><small>Web-App · Version 16 · ca. 8 MB</small></div>
   </div>
   <a class="packageDownload" id="getPackage" download="Sense-Studio-GitHub.zip">ZIP herunterladen ↓</a>
   <p>Enthalten sind die App, beide Duftkataloge und <strong>START-HIER.txt</strong>. Deine persönlichen Kreationen und Funde bleiben im Browser.</p>
   <ol class="packageSteps">
    <li>Entpacke die ZIP-Datei auf deinem Computer.</li>
    <li>Erstelle auf GitHub ein Repository. Lade alle entpackten Dateien gemeinsam hoch. <strong>index.html</strong> muss direkt im Hauptverzeichnis liegen.</li>
    <li>Wähle unter <strong>Settings → Pages</strong> die Option <strong>Deploy from a branch</strong>, dann <strong>main</strong> und <strong>/(root)</strong>. Klicke auf <strong>Save</strong>.</li>
    <li>Öffne die veröffentlichte Website auf dem Handy und tippe unten auf <strong>App installieren</strong>.</li>
   </ol>
   <small>Bei einem öffentlichen Repository sind Code und Katalog öffentlich. Der enthaltene Duftkatalog ist für nichtkommerzielle Nutzung lizenziert.</small>
   <div class="packageLinks"><a href="START-HIER.txt" target="_blank" rel="noopener">Anleitung lesen</a><a href="https://github.com/new" target="_blank" rel="noopener">GitHub öffnen ↗</a></div>`)
  $('getPackage').href=previewPackage
 }
 if(previewPackage){
  const button=document.createElement('button')
  button.id='projectPackage'
  button.textContent='GitHub-Paket'
  button.onclick=showPackage
  $('installHelp').after(button)
  if(new URLSearchParams(location.search).get('paket')==='github'){
   showPackage()
   history.replaceState(null,'',location.pathname)
  }
 }
 if(!('serviceWorker' in navigator)||!window.isSecureContext){
  status('Offline-Modus benötigt HTTPS und einen aktuellen Browser.')
  return
 }
 const unavailable=()=>status('Offline-Modus nicht verfügbar. Bitte später online neu laden.')
 status('Offline-Daten werden vorbereitet …')
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(registration=>{
  const installing=registration.installing
  if(installing)installing.addEventListener('statechange',()=>{
   if(installing.state==='redundant'&&!registration.active)unavailable()
  })
  if(!registration.active&&!installing&&!registration.waiting)unavailable()
  return navigator.serviceWorker.ready
 }).then(registration=>{
  const ready=()=>status(navigator.onLine?'Offline bereit':'Offline bereit · Ohne Internet')
  if(registration.active?.state==='activated')ready()
  else registration.active?.addEventListener('statechange',()=>{
   if(registration.active?.state==='activated')ready()
  })
  window.addEventListener('online',ready)
  window.addEventListener('offline',ready)
 }).catch(unavailable)
})()
