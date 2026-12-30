import {useEffect,useRef} from 'react';

// Keep a single same-document history entry for the Android/browser Back action.
// Route/draft state stays in React, not in history or persistent storage.
export function useBackNavigation(onBack:()=>boolean){
 const handler=useRef(onBack);handler.current=onBack;
 useEffect(()=>{
  const key='__kodamaBack';
  const arm=()=>{
   if(history.state?.[key]==='guard')return;
   history.replaceState({...history.state,[key]:'base'},'',location.href);
   history.pushState({[key]:'guard'},'',location.href);
  };
  const onPop=(event:PopStateEvent)=>{
   if(event.state?.[key]!=='base')return;
   if(handler.current()){arm();return;}
   if(window.confirm('¿Quieres salir de Kodama?')){
    // At the root, leave the guard removed and let the browser/OS handle exit.
    // In a fresh standalone window there may be no preceding history entry.
    history.back();
   }else arm();
  };
  // Arm on genuine interaction, rather than filling the browser history on launch.
  const interact=()=>{arm();};
  window.addEventListener('pointerdown',interact,true);
  window.addEventListener('keydown',interact,true);
  window.addEventListener('click',interact,true);
  window.addEventListener('popstate',onPop);
  return()=>{window.removeEventListener('pointerdown',interact,true);window.removeEventListener('keydown',interact,true);window.removeEventListener('click',interact,true);window.removeEventListener('popstate',onPop);};
 },[]);
}

export function backWithinScreen(){
 // Native dialogs may have their own step-back action. Reuse it instead of bypassing
 // their existing dirty checks, async save guards or focus restoration.
 const open=Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]'));
 const dialog=open.at(-1);
 if(dialog){
  const step=dialog.querySelector<HTMLButtonElement>('[data-kodama-back]');
  if(step){if(!step.disabled)step.click();return true;}
  dialog.dispatchEvent(new Event('cancel',{cancelable:true,bubbles:true}));
  return true;
 }
 const inner=document.querySelector<HTMLButtonElement>('[data-kodama-back]');
 if(inner){if(!inner.disabled)inner.click();return true;}
 return false;
}
