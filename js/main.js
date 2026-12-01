const cells = {
  'controle-rede':'viewof$rede', 'controle-perfil':'viewof$perfil', 'controle-renda':'viewof$criterioRenda', 'controle-estado':'viewof$estado',
  'grafico-slope':'slopegraph', 'grafico-barras':'barrasAgrupadas', 'grafico-composicao':'barras100', 'grafico-mapa':'mapa', 'grafico-paralelas':'paralelas'
};
const errorText = 'Não foi possível carregar esta visualização. Confira o notebook.js, os arquivos de dados e a conexão com a internet.';
function showError(target,error) { target.replaceChildren(Object.assign(document.createElement('p'),{className:'load-error',textContent:errorText})); console.error('Erro em '+target.id,error); }
try {
  const [{Runtime,Inspector,Library},{default:define}] = await Promise.all([
    import('https://cdn.jsdelivr.net/npm/@observablehq/runtime@5/dist/runtime.js'),import('../notebook.js')
  ]);
  function mount(prefix,width) {
    // Um runtime para cada experiência, preservando as quatro entradas compartilhadas em cada uma.
    const runtime = new Runtime(Object.assign(new Library(),{width}));
    const notebook = runtime.module(define);
    for(const [id,dependency] of Object.entries(cells)) {
      const target=document.getElementById(prefix+id);
      if(!target) throw new Error('Elemento ausente: '+prefix+id);
      const inspector=new Inspector(target);
      notebook.variable({pending(){inspector.pending();},fulfilled(value){target.querySelector('.chart-loading')?.remove();inspector.fulfilled(value);},rejected(error){showError(target,error);}}).define('exibir_'+prefix+id,[dependency],value=>value);
    }
    return {runtime,notebook};
  }
  const story=mount('story-',960);
  const dashboard=mount('',960);
  const inputs = {'viewof$rede':'Pública','viewof$perfil':'renda','viewof$criterioRenda':'pm','viewof$estado':null};
  const reset=document.getElementById('reset-filters');
  reset.addEventListener('click',async()=>{
    reset.disabled=true;
    try { for(const [cell,value] of Object.entries(inputs)){const input=await dashboard.notebook.value(cell);input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));} }
    catch(error){console.error('Não foi possível restaurar os filtros.',error);} finally {reset.disabled=false;}
  });
  Promise.all(Object.keys(inputs).map(cell=>dashboard.notebook.value(cell))).then(()=>reset.disabled=false).catch(console.error);
  dashboard.notebook.variable({fulfilled(value){document.getElementById('selection-status').textContent=value?'Estado destacado: '+value+'.':'Nenhum estado destacado.';},rejected:console.error}).define('status_selecao',['estado'],value=>value);
  // Mantém as instâncias vivas durante toda a sessão.
  window.addEventListener('pagehide',event=>{if(!event.persisted){story.runtime.dispose();dashboard.runtime.dispose();}},{once:false});
} catch(error) {
  document.querySelectorAll('.chart,.control').forEach(target=>showError(target,error));
}
