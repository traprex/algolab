/**
 * AlgoLab — pure deterministic algorithms. Each snapshot owns its array and
 * counters, so the UI can replay, rewind or seek without affecting execution.
 */
export const LIMIT = 24;
export const MAX_ABS = 999;
export const algorithms = {
  insertion: { label: 'Insertion Sort', group: 'Ordenação', principle: 'Insere cada elemento na posição correta do prefixo já ordenado.', complexity: ['O(n)', 'O(n²)', 'O(n²)'], space: 'O(1)', stable: 'Estável', action: 'Comparações entre valores; escritas no vetor (inclui a reinserção da chave).', idea: 'Imagine organizar cartas na mão: a parte da esquerda já está ordenada.' },
  bubble: { label: 'Bubble Sort', group: 'Ordenação', principle: 'Compara vizinhos e leva os maiores valores para o fim em cada passagem.', complexity: ['O(n)', 'O(n²)', 'O(n²)'], space: 'O(1)', stable: 'Estável', action: 'Comparações entre vizinhos; cada troca faz duas escritas.', idea: 'Uma passagem sem trocas permite encerrar o algoritmo antes do previsto.' },
  selection: { label: 'Selection Sort', group: 'Ordenação', principle: 'Encontra o mínimo da região restante e o coloca na próxima posição.', complexity: ['O(n²)', 'O(n²)', 'O(n²)'], space: 'O(1)', stable: 'Não estável', action: 'Comparações entre valores; duas escritas por troca real.', idea: 'O número de comparações é o mesmo para vetores ordenados ou aleatórios.' },
  linear: { label: 'Busca Linear', group: 'Busca', principle: 'Percorre os itens da esquerda à direita até encontrar o valor procurado.', complexity: ['O(1)', 'O(n)', 'O(n)'], space: 'O(1)', stable: 'Primeira ocorrência', action: 'Uma comparação com o alvo por índice examinado.', idea: 'Funciona mesmo se os dados não estiverem ordenados.' },
  binary: { label: 'Busca Binária', group: 'Busca', principle: 'Descarta metade do intervalo a cada comparação com o centro.', complexity: ['O(1)', 'O(log n)', 'O(log n)'], space: 'O(1)', stable: 'Uma ocorrência', action: 'Uma sondagem (comparação lógica) do alvo por iteração.', idea: 'Exige dados em ordem crescente. Com duplicatas, pode retornar qualquer ocorrência.' },
  stack: {label: 'Pilha · LIFO', group: 'Estruturas', principle: 'O último item inserido é o primeiro a ser retirado.', complexity: ['O(1)*', 'O(1)*', 'O(1)*'], space: 'O(n)', stable: 'Último a entrar', action: 'Operações medem chamadas à estrutura; cada push/pop válido altera o tamanho.', idea: 'Pilha de livros: use o topo para inserir, remover ou consultar.'},
  queue: {label: 'Fila · FIFO', group: 'Estruturas', principle: 'O primeiro item inserido é o primeiro a ser retirado.', complexity: ['O(1)*', 'O(1)*', 'O(1)*'], space: 'O(n)', stable: 'Primeiro a entrar', action: 'Operações medem chamadas à estrutura; cada enqueue/dequeue válido altera o tamanho.', idea: 'Fila de atendimento: chega-se ao fim e atende-se pela frente.'}
};

function assertArray(values, allowEmpty = false) {
  if (!Array.isArray(values) || (!allowEmpty && values.length === 0) || values.length > LIMIT) throw new Error(`Informe ${allowEmpty ? 'até' : 'de 1 a'} ${LIMIT} números.`);
  if (values.some(n => !Number.isSafeInteger(n) || Math.abs(n) > MAX_ABS)) throw new Error('Use inteiros de −999 a 999.');
}

export function parseValues(source, allowEmpty = false) {
  if (typeof source !== 'string') throw new Error('Entrada inválida.');
  const trimmed = source.trim();
  if (!trimmed && allowEmpty) return [];
  if (!trimmed || !/^[+-]?\d+(?:\s*[,;]\s*[+-]?\d+|\s+[+-]?\d+)*$/.test(trimmed)) throw new Error('Separe os inteiros por vírgulas, ponto e vírgula ou espaços.');
  const result = trimmed.split(/[\s,;]+/).map(Number);
  assertArray(result, allowEmpty);
  return result;
}

export function parseTarget(source) {
  if (typeof source !== 'string' || !/^[+-]?\d+$/.test(source.trim())) throw new Error('Informe um inteiro para o alvo/valor.');
  const target = Number(source);
  assertArray([target]);
  return target;
}

const emptyStats = () => ({ comparisons: 0, writes: 0, operations: 0 });
function createTrace(values, message = 'Vetor inicial. Pressione reproduzir ou avance um passo.') {
  const list = values.slice();
  const stats = emptyStats();
  const frames = [];
  function add(description, active = [], settled = [], extra = {}) {
    frames.push({ values: [...list], stats: {...stats}, description, active: [...active], settled: [...settled], ...extra });
  }
  add(message);
  return { list, stats, frames, add };
}
const range = (a,b) => Array.from({length: Math.max(0,b-a+1)}, (_,i) => i+a);

function insertion(base) {
  const {list, stats, frames, add} = createTrace(base);
  for (let i = 1; i < list.length; i++) {
    const key = list[i];
    let j = i - 1;
    const settled = range(0,i-1);
    add(`Selecionar a chave ${key} no índice ${i}.`, [i], settled, { key });
    while (j >= 0) {
      stats.comparisons++;
      add(`Comparar ${list[j]} com a chave ${key}.`, [j], settled, { key });
      if (list[j] <= key) break;
      list[j+1] = list[j]; stats.writes++;
      add(`Deslocar ${list[j]} uma posição à direita.`, [j,j+1], [], {key});
      j--;
    }
    list[j+1] = key; stats.writes++;
    add(`Inserir ${key} na posição ${j+1}.`, [j+1], range(0,i));
  }
  add('Ordenação concluída. Todos os valores estão em ordem crescente.', [], range(0,list.length-1), {done:true});
  return {frames, result:[...list]};
}
function bubble(base) {
  const {list, stats, frames, add} = createTrace(base);
  const n = list.length;
  for (let end=n-1; end>0; end--) {
    let changed=false;
    for(let j=0;j<end;j++){
      stats.comparisons++;
      add(`Comparar vizinhos ${list[j]} e ${list[j+1]}.`,[j,j+1],range(end+1,n-1));
      if(list[j]>list[j+1]){
        [list[j],list[j+1]]=[list[j+1],list[j]];
        stats.writes+=2; changed=true;
        add('Trocar os vizinhos: o menor fica à esquerda.',[j,j+1],range(end+1,n-1));
      }
    }
    add(`O índice ${end} contém o maior valor da passagem.`,[],range(end,n-1));
    if(!changed){add('Nenhuma troca nesta passagem. O vetor já está ordenado.',[],range(0,n-1));break;}
  }
  add('Ordenação concluída.',[],range(0,n-1),{done:true});
  return {frames,result:[...list]};
}
function selection(base){
  const {list,stats,frames,add}=createTrace(base);
  const n=list.length;
  for(let i=0;i<n-1;i++){
    let min=i;
    add(`Buscar o menor elemento entre os índices ${i} e ${n-1}.`,[min],range(0,i-1));
    for(let j=i+1;j<n;j++){
      stats.comparisons++;
      add(`Comparar ${list[j]} com o menor candidato ${list[min]}.`,[j,min],range(0,i-1));
      if(list[j]<list[min]){min=j;add(`Novo menor candidato: ${list[min]}.`,[min],range(0,i-1));}
    }
    if(min!==i){
      [list[i],list[min]]=[list[min],list[i]];stats.writes+=2;
      add(`Colocar o mínimo ${list[i]} na posição ${i}.`,[i,min],range(0,i));
    }else add('O menor valor já está na posição correta.',[i],range(0,i));
  }
  add('Ordenação concluída.',[],range(0,n-1),{done:true});
  return {frames,result:[...list]};
}
function search(base,target,binary){
  const { list,stats,frames,add }=createTrace(base,`Procurar o valor ${target} no vetor.`);
  let found=-1;
  if(binary){
    if(list.some((n,i)=>i>0 && n<list[i-1])) throw new Error('A busca binária exige um vetor em ordem crescente. Clique em Ordenar entrada para prepará-lo.');
    let low=0,high=list.length-1;
    while(low<=high){
      const mid=Math.floor((low+high)/2);
      stats.comparisons++;
      add(`Centro do intervalo [${low}, ${high}]: índice ${mid}, valor ${list[mid]}.`,[mid],[],{window:[low,high]});
      if(list[mid]===target){found=mid;break;}
      if(list[mid]<target){low=mid+1;add('Centro menor que o alvo: descartar a metade esquerda.',[],[],{window:[low,high]});}
      else {high=mid-1;add('Centro maior que o alvo: descartar a metade direita.',[],[],{window:[low,high]});}
    }
  }else {
    for(let i=0;i<list.length;i++){
      stats.comparisons++;
      add(`Examinar índice ${i}: ${list[i]} ${list[i]===target?'=':'≠'} ${target}.`,[i],range(0,i-1));
      if(list[i]===target){found=i;break;}
    }
  }
  add(found<0?`Valor ${target} não encontrado.`:`Valor ${target} encontrado no índice ${found} (posição ${found+1}).`,[],found<0?[]:[found],{done:true,found});
  return {frames,result:found};
}

export function runAlgorithm(name,values,target){
  assertArray(values);
  switch(name){
    case 'insertion': return insertion(values);
    case 'bubble': return bubble(values);
    case 'selection': return selection(values);
    case 'linear':
    case 'binary': assertArray([target]);return search(values,target,name==='binary');
    default: throw new Error('Algoritmo desconhecido.');
  }
}

/**
 * The model stores elements in logical order. JS arrays copy snapshots for
 * display; operation complexity refers to an abstract array-backed stack and
 * circular-buffer/linked queue, rather than to this educational trace.
 */
export function runStructure(mode,initial,operations){
  if(!['stack','queue'].includes(mode)) throw new Error('Estrutura desconhecida.');
  assertArray(initial,true);
  if(!Array.isArray(operations)||operations.length>120)throw new Error('Máximo de 120 operações por sessão.');
  const { list,stats,frames,add }=createTrace(initial,'Estado inicial. Insira, retire ou consulte um elemento.');
  const outputs=[];
  for(const op of operations){
    stats.operations++;
    if(op.type==='add'){
      assertArray([op.value]);
      if(list.length>=LIMIT)throw new Error(`Capacidade de ${LIMIT} valores atingida.`);
      list.push(op.value);stats.writes++;
      add(`${op.value} foi inserido ${mode==='stack'?'no topo da pilha':'no fim da fila'}.`,[list.length-1],[],{op:'add'});
      outputs.push(null);
    } else if(op.type==='remove' || op.type==='peek'){
      if(!list.length){
        add(`${mode==='stack'?'Pilha':'Fila'} vazia: operação sem elemento.`,[],[],{op:op.type,underflow:true});
        outputs.push(null);continue;
      }
      const at=mode==='stack'?list.length-1:0;
      const val=list[at];
      add(`${op.type==='remove'?'Retirar':'Consultar'} ${val} ${mode==='stack'?'do topo':'da frente'}.`,[at],[],{op:op.type,returned:val});
      outputs.push(val);
      if(op.type==='remove'){
        list.splice(at,1); stats.writes++;
        add(`Valor ${val} removido. Novo tamanho: ${list.length}.`,[],[],{op:'remove',returned:val});
      }
    }else throw new Error('Operação inválida.');
  }
  return {frames,result:[...list],outputs};
}
