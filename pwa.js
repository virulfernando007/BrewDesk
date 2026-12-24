(() => {
 if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
 let installPrompt=null,refreshRequested=false,registration=null;
 const bar=document.createElement('div');bar.id='pwaBar';bar.hidden=true;
 bar.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;z-index:20;background:#153f39;color:white;border-radius:14px;padding:12px;box-shadow:0 4px 18px #0003;display:none;align-items:center;justify-content:space-between;gap:10px;font:600 14px system-ui';
 document.body.appendChild(bar);
 function show(label,action){bar.replaceChildren();const t=document.createElement('span');t.textContent=label;const b=document.createElement('button');b.textContent=action==='install'?'Install app':'Update now';b.style.cssText='background:#d4e8d6;color:#153f39;border-radius:9px;padding:10px 14px;font-weight:700';b.onclick=async()=>{if(action==='install'&&installPrompt){await installPrompt.prompt();installPrompt=null;hide()}else if(action==='update'&&registration?.waiting){refreshRequested=true;registration.waiting.postMessage('SKIP_WAITING')}};bar.append(t,b);bar.style.display='flex'}
 function hide(){bar.style.display='none'}
 function applyWhenSafe(){if(!registration?.waiting)return;
  if(typeof view!=='undefined'&&view!=='editor'&&view!=='settings'){refreshRequested=true;registration.waiting.postMessage('SKIP_WAITING')}
  else show('An update is ready. Save your work first.','update');
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;show('Install BrewDesk for offline use.','install')});
 window.addEventListener('appinstalled',()=>{installPrompt=null;hide()});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshRequested)location.reload()});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
  registration=r;
  if(r.waiting)applyWhenSafe();
  r.addEventListener('updatefound',()=>{const w=r.installing;if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)applyWhenSafe()})});
  const check=()=>{if(navigator.onLine)r.update().catch(()=>{})};
  window.addEventListener('online',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();applyWhenSafe()}});setInterval(check,60*60*1000);
 }).catch(()=>{});
})();
