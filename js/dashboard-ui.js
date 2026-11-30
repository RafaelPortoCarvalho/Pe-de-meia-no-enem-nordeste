// Ampliação dos cards sem clonar os gráficos.
(() => {
  // Amplia o mesmo nó do Observable, sem cloná-lo nem perder os eventos D3.
  const dialog=document.getElementById('chart-dialog'), body=document.getElementById('dialog-body'); let moved=null, anchor=null, trigger=null;
  document.querySelectorAll('[data-expand]').forEach(btn=>btn.addEventListener('click',()=>{
    if(dialog.open || typeof dialog.showModal!=='function') return;
    moved=document.getElementById(btn.dataset.expand); if(!moved) return;
    anchor=document.createComment('posição original da visualização'); moved.before(anchor); body.append(moved); trigger=btn;
    document.getElementById('dialog-title').textContent=btn.dataset.title; dialog.showModal();
  }));
  document.getElementById('close-dialog').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{if(moved&&anchor){anchor.replaceWith(moved);moved=null;anchor=null;}if(trigger){trigger.focus({preventScroll:true});trigger=null;}});
})();
