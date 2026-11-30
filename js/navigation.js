// Navegação narrativa, Scrollama e atalhos de teclado.
(() => {
  const steps = [...document.querySelectorAll('#story .step')];
  const dots = [...document.querySelectorAll('.dot-button')];
  const nav = document.getElementById('story-nav');
  const dashboard = document.getElementById('dashboard');
  const first = document.getElementById('nav-first'), prev = document.getElementById('nav-prev'), next = document.getElementById('nav-next'), last = document.getElementById('nav-last');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  function setActive(index) {
    if (index < 0 || index >= steps.length) return;
    active = index;
    steps.forEach((s,i) => s.classList.toggle('is-active', i === active));
    dots.forEach((dot,i) => i === active ? dot.setAttribute('aria-current','step') : dot.removeAttribute('aria-current'));
    document.getElementById('nav-count').textContent = String(active+1).padStart(2,'0') + '/' + String(steps.length).padStart(2,'0');
    first.disabled = prev.disabled = active === 0;
    next.title = next.getAttribute('aria-label') === 'Exploração livre' ? 'Exploração livre' : 'Próximo capítulo';
    next.setAttribute('aria-label', active === steps.length-1 ? 'Exploração livre' : 'Próximo capítulo');
    next.title = next.getAttribute('aria-label');
  }
  function go(index) { const target = index >= steps.length ? dashboard : steps[Math.max(0,index)]; target.scrollIntoView({behavior:reduced.matches?'auto':'smooth',block:'start'}); }
  first.addEventListener('click',()=>go(0)); prev.addEventListener('click',()=>go(active-1)); next.addEventListener('click',()=>go(active+1)); last.addEventListener('click',()=>go(steps.length));
  dots.forEach(dot=>dot.addEventListener('click',()=>go(Number(dot.dataset.index))));
  // Usa Scrollama para detectar a seção narrativa cruzando o centro da janela.
  let hasScrollama = false;
  try { if (typeof window.scrollama === 'function') { window.scrollama().setup({step:'#story .step',offset:0.52}).onStepEnter(({index})=>setActive(index)); hasScrollama=true; document.body.classList.add('js-motion'); } } catch (err) { console.warn('Scrollama indisponível; usando detecção por posição.',err); }
  // Mantém a navegação coerente em saltos longos, links diretos e caso o CDN falhe.
  let scheduled=false;
  function updatePosition() {
    scheduled=false;
    const line=window.innerHeight*.52;
    const hidden=dashboard.getBoundingClientRect().top<=line;
    nav.classList.toggle('is-hidden',hidden); nav.inert=hidden;
    if (!hidden) { const i=steps.findIndex(s=>{const r=s.getBoundingClientRect();return r.top<=line && r.bottom>line;}); if(i>=0 && (i!==active || !hasScrollama)) setActive(i); }
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(updatePosition);}}
  window.addEventListener('scroll',schedule,{passive:true}); window.addEventListener('resize',schedule); window.addEventListener('load',schedule); setActive(0); schedule();
  document.addEventListener('keydown',event=>{
    if(nav.inert || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || document.getElementById('chart-dialog').open) return;
    if(event.target instanceof Element && event.target.closest('input,select,textarea,button,a,summary,[contenteditable],.chart')) return;
    if(event.key==='ArrowDown'){event.preventDefault();go(active+1);} else if(event.key==='ArrowUp' && active>0){event.preventDefault();go(active-1);}
  });
})();
