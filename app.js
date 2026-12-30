import { algorithms, parseValues, parseTarget, runAlgorithm, runStructure, LIMIT } from './algorithms.js';

const $=id=>document.getElementById(id);
const nav=[...document.querySelectorAll('.algo')];
const defaultValues=[42,17,65,28,9,51,34,12];
const sortedValues=[9,12,17,28,34,42,51,65];
let algorithm='insertion', initial=defaultValues.slice(), target=28, operations=[], trace, cursor=0, timer=null;
const isStructure=()=>['stack','queue'].includes(algorithm);
const isSearch=()=>['linear','binary'].includes(algorithm);
const tips={
  insertion:'Experimente um vetor invertido (8, 7, 6, 5) e compare as escritas com um já ordenado.',
  bubble:'Compare o número de comparações entre uma entrada crescente e outra decrescente.',
  selection:'Os menores valores são fixados em sequência. Observe que os vizinhos nem sempre são trocados.',
  linear:'Teste um alvo no início, no fim e ausente para observar o número de valores examinados.',
  binary:'Procure 51 no vetor padrão. Conte quantos elementos foram examinados até chegar ao alvo.',
  stack:'Insira 10, depois 20, e retire duas vezes. A saída será 20 e depois 10.',
  queue:'Insira 10, depois 20, e retire duas vezes. A saída será 10 e depois 20.'
};

function stop(){if(timer!==null){clearInterval(timer);timer=null;} $('play').textContent='▶ Reproduzir';}
function error(message=''){$('error').textContent=message;$('error').hidden=!message;}
function build(){
  stop(); error();
  try{
    const nextInitial=parseValues($('data').value,isStructure());
    const nextTarget=isSearch()?parseTarget($('target').value):target;
    const nextTrace=isStructure()?runStructure(algorithm,nextInitial,[]):runAlgorithm(algorithm,nextInitial,nextTarget);
    initial=nextInitial;target=nextTarget;operations=[];trace=nextTrace;cursor=0;render();
  }catch(e){error(e.message);}
}
function setAlgo(name){
  stop(); algorithm=name; operations=[];
  nav.forEach(button=>{const active=button.dataset.algo===name;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
  $('search-fields').hidden=!isSearch();$('sort-entry').hidden=name!=='binary';$('structure-actions').hidden=!isStructure();
  $('prepare').textContent=isStructure()?'Preparar estrutura':'Preparar vetor';
  $('push').textContent=name==='stack'?'Push · inserir':'Enqueue · inserir';
  $('pop').textContent=name==='stack'?'Pop · retirar':'Dequeue · retirar';
  $('peek').textContent=name==='stack'?'Peek · topo':'Peek · frente';
  $('data').value=(name==='binary'?sortedValues:isStructure()?[]:defaultValues).join(', ');
  const a=algorithms[name];
  $('algo-group').textContent=a.group.toUpperCase();$('algo-name').textContent=a.label;$('principle').textContent=a.principle;
  $('property').textContent=a.stable;$('complexity-avg').textContent=a.complexity[1];
  $('c-best').textContent=a.complexity[0];$('c-avg').textContent=a.complexity[1];$('c-worst').textContent=a.complexity[2];$('c-space').textContent=a.space;
  // Space for structures refers to storage rather than auxiliary space, which is O(1) abstract supporting operations.
  $('c-space').previousElementSibling.textContent=isStructure()?'Espaço da estrutura':'Espaço auxiliar';
  $('complexity-note').textContent=isStructure()?'* O(1) por operação no modelo abstrato (pilha com vetor de capacidade fixa; fila circular). O uso de arrays e cópias na animação pode custar O(n).':'Complexidade do algoritmo, não da visualização. Cada quadro mantém uma cópia do vetor.';
  $('idea').textContent=a.idea;$('action').textContent=a.action;$('tip').textContent=tips[name];
  $('mode-chip').textContent=isStructure()?(name==='stack'?'LIFO':'FIFO'):'VETOR';
  $('writes-caption').textContent=isStructure()?'ALTERAÇÕES':'ESCRITAS';$('writes-detail').textContent=isStructure()?'Inserções e retiradas válidas':'Alterações no vetor';
  $('operations-caption').textContent=isStructure()?'OPERAÇÕES':'PASSO ATUAL';$('operations-detail').textContent=isStructure()?'Chamadas à estrutura':'Quadros da visualização';
  build();
}
function render(){
  const frame=trace.frames[cursor];
  $('description').textContent=frame.description;
  $('comparisons').textContent=frame.stats.comparisons;$('writes').textContent=frame.stats.writes;
  $('operations').textContent=isStructure()?frame.stats.operations:cursor;
  $('array-length').textContent=`${frame.values.length} ${frame.values.length===1?'item':'itens'}`;
  const seek=$('seek');seek.max=trace.frames.length-1;seek.value=cursor;seek.disabled=trace.frames.length===1;
  $('frame-label').textContent=`Passo ${cursor+1} / ${trace.frames.length}`;
  $('progress-percent').textContent=`${trace.frames.length===1?0:Math.round(cursor/(trace.frames.length-1)*100)}%`;
  $('prev').disabled=cursor===0;$('reset').disabled=cursor===0;$('next').disabled=cursor===trace.frames.length-1;$('end').disabled=cursor===trace.frames.length-1;
  $('play').disabled=trace.frames.length===1;
  const chart=$('chart');chart.replaceChildren();chart.className='chart'+(isStructure()?' structure '+algorithm:'');
  if(isStructure()){
    if(!frame.values.length){
      const empty=document.createElement('div');empty.className='empty-structure';empty.textContent='Estrutura vazia · insira um valor para começar';chart.append(empty);
    }else{
      frame.values.forEach((value,i)=>{
        const item=document.createElement('div');item.className='structure-item'+(frame.active.includes(i)?' current':'');item.textContent=value;
        const tag=algorithm==='stack'?(i===frame.values.length-1?'TOPO':i===0?'BASE':''):(i===0?'FRENTE':i===frame.values.length-1?'FIM':'');
        if(tag){const label=document.createElement('small');label.textContent=tag;item.prepend(label);}
        item.setAttribute('aria-label',`${tag?tag+': ':''} ${value}`);chart.append(item);
      });
    }
  } else {
    // Scale preserves numeric rank, including negatives; it is not a magnitude axis.
    // Heights range from 20% to 100% to keep labels readable.
    const min=Math.min(...initial),max=Math.max(...initial),range=Math.max(1,max-min);
    frame.values.forEach((value,i)=>{
      const slot=document.createElement('div');slot.className='chart-slot';
      const bar=document.createElement('div');
      let kind='bar';
      if(frame.active.includes(i))kind+=' active';else if(frame.settled.includes(i))kind+=' done';
      if(frame.window&&(i<frame.window[0]||i>frame.window[1]))kind+=' outside';
      bar.className=kind;bar.style.height=`${max===min?65:20+(value-min)/range*80}%`;
      const val=document.createElement('strong');val.textContent=value;bar.append(val);
      const index=document.createElement('span');index.className='bar-index';index.textContent=i;
      slot.setAttribute('aria-label',`Índice ${i}: ${value}${frame.active.includes(i)?', em análise':''}`);slot.append(bar,index);chart.append(slot);
    });
  }
  $('key-info').hidden=frame.key===undefined&&frame.returned===undefined;
  $('key-info').textContent=frame.key!==undefined?`Chave temporária (fora do vetor): ${frame.key}`:frame.returned!==undefined?`Valor retornado: ${frame.returned}`:'';
  $('op-guide').textContent=isStructure()?`${trace.result.length}/${LIMIT} itens no estado final`:'';
  if(cursor===trace.frames.length-1)stop();
}
function seekTo(n){stop();cursor=Math.max(0,Math.min(trace.frames.length-1,n));render();}
function play(){
  if(timer!==null){stop();return;}
  if(cursor===trace.frames.length-1)cursor=0;
  $('play').textContent='Ⅱ Pausar';
  timer=setInterval(()=>{
    if(cursor< trace.frames.length-1){cursor++;render();}else stop();
  },Number($('speed').value));
}
function structureOp(type){
  stop();error();
  try{
    const op=type==='add'?{type,value:parseTarget($('op-value').value)}:{type};
    const newOps=[...operations,op],newTrace=runStructure(algorithm,initial,newOps);
    const oldLength=trace.frames.length;
    operations=newOps;trace=newTrace;cursor=trace.frames.length-1;render();
    if(trace.frames.length>oldLength+1){cursor=oldLength;render();}
  }catch(e){error(e.message);}
}

nav.forEach(button=>button.addEventListener('click',()=>setAlgo(button.dataset.algo)));
$('data-form').addEventListener('submit',ev=>{ev.preventDefault();build()});
$('randomize').addEventListener('click',()=>{
  const values=Array.from({length:8},()=>Math.floor(Math.random()*90)+5);
  if(algorithm==='binary')values.sort((a,b)=>a-b);
  $('data').value=values.join(', ');build();
});
$('sort-entry').addEventListener('click',()=>{
  try{$('data').value=parseValues($('data').value).sort((a,b)=>a-b).join(', ');build();}catch(e){error(e.message);}
});
$('push').addEventListener('click',()=>structureOp('add'));$('pop').addEventListener('click',()=>structureOp('remove'));$('peek').addEventListener('click',()=>structureOp('peek'));
$('play').addEventListener('click',play);$('prev').addEventListener('click',()=>seekTo(cursor-1));$('next').addEventListener('click',()=>seekTo(cursor+1));$('reset').addEventListener('click',()=>seekTo(0));$('end').addEventListener('click',()=>seekTo(trace.frames.length-1));
$('seek').addEventListener('input',()=>seekTo(Number($('seek').value)));
$('speed').addEventListener('change',()=>{if(timer!==null){stop();play();}});
setAlgo('insertion');
