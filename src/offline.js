export async function initializeOffline({status,installButton}) {
  let installPrompt;
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();installPrompt=event;
    if(installButton)installButton.hidden=false;
  });
  if(installButton)installButton.onclick=async()=>{
    if(!installPrompt)return;
    await installPrompt.prompt();await installPrompt.userChoice;
    installPrompt=null;installButton.hidden=true;
  };
  if(!('serviceWorker' in navigator)) {status.textContent='Offline installation is unavailable in this browser.';return;}
  try {
    const registration=await navigator.serviceWorker.register(new URL('service-worker.js',document.baseURI),{scope:new URL('./',document.baseURI).pathname});
    function updateStatus() {
      status.textContent=registration.waiting ? 'Update ready. Close all app tabs and reopen to use it.' : navigator.onLine ? 'Offline app assets are ready on this device.' : 'Offline: translation and exports stay on this device.';
    }
    await navigator.serviceWorker.ready;
    updateStatus();
    registration.addEventListener('updatefound',()=>{
      registration.installing?.addEventListener('statechange',()=>{if(registration.waiting)updateStatus();});
    });
    window.addEventListener('online',updateStatus);window.addEventListener('offline',updateStatus);
  } catch {status.textContent='Offline setup did not finish. Reopen the app while online to retry.';}
}
