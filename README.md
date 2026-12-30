# AlgoLab — Laboratório interativo de algoritmos

[![Demonstração](https://img.shields.io/badge/Abrir%20demonstra%C3%A7%C3%A3o-69F2C2?style=for-the-badge&logo=github&logoColor=0A111E)](https://traprex.github.io/algolab/)

Ambiente educacional em português brasileiro que transforma operações de algoritmos em quadros navegáveis. O foco é visualizar o raciocínio da implementação, comparar operações e testar casos de entrada distintos.

## Algoritmos e estruturas

| Funcionalidade | Complexidade de tempo (melhor / média / pior) |
| --- | --- |
| Insertion Sort | O(n) / O(n²) / O(n²) |
| Bubble Sort (saída antecipada) | O(n) / O(n²) / O(n²) |
| Selection Sort | O(n²) / O(n²) / O(n²) |
| Busca linear | O(1) / O(n) / O(n) |
| Busca binária iterativa | O(1) / O(log n) / O(log n) |
| Pilha (LIFO) | O(1) por operação no modelo abstrato |
| Fila (FIFO) | O(1) por operação no modelo abstrato |

### Recursos

- Entrada personalizável de até 24 inteiros de −999 a 999; geração de exemplos aleatórios.
- Reprodução, pausa, velocidade, avanço/retrocesso, reinício e navegação direta pelos quadros.
- Exibição de comparações, escritas, operações, chave de inserção, intervalos da busca binária e resultados.
- Pilha e fila permitem inserir, retirar, consultar, visualizar estados anteriores e observar a estrutura vazia.
- Interface responsiva, teclado, rótulos acessíveis e suporte a preferência por redução de movimento.

A busca binária **exige entrada crescente**. Uma ação explícita permite ordenar os dados antes da busca. A altura das barras representa a ordem relativa dos valores, não uma escala absoluta, permitindo representar números negativos e zero com legibilidade.

## Arquitetura

- `algorithms.js`: módulo de domínio puro, com validação, implementações e geração determinística de quadros.
- `app.js`: controlador da interface e reprodução; cada quadro tem uma cópia dos dados e dos contadores.
- `index.html` e `style.css`: interface estática sem bibliotecas externas.
- `algorithms.test.js`: testes automatizados com `node:test`.

Os contadores de ordenação medem comparações entre valores e escritas no vetor; uma troca corresponde a duas escritas. Na busca binária, uma comparação representa uma sondagem do elemento central. Em estruturas, inserções/retiradas válidas são alterações e consultas são operações. As complexidades são dos algoritmos ou estruturas abstratas: o histórico de animação mantém cópias do vetor, portanto consome mais espaço do que a execução sem rastreamento. A fila do demonstrador usa arrays JavaScript e não é uma implementação de fila circular de alto desempenho.

## Como executar

Requisitos: Node.js 20+ para os testes e Python 3 para servir a aplicação localmente.

```bash
npm test
python3 -m http.server 8000
```

Abra [localhost:8000](http://localhost:8000). Não é necessário instalar dependências. Para publicar em GitHub Pages, selecione a raiz do repositório como origem.

## Testes

26 testes automatizados cobrem ordenação com duplicatas e negativos, não mutação, vetores unitários, contadores, validação de entradas, busca com/alvo ausente, pilha LIFO, fila FIFO, estrutura vazia, capacidade e independência dos quadros.

## Escopo

Este é um laboratório demonstrativo, com limites intencionais para manter a visualização rápida e legível. Não há servidor, banco de dados, cadastros ou envio de dados externos. Os valores permanecem na sessão atual da página.

Referência conceitual: [Algorithm Visualizer](https://github.com/algorithm-visualizer/algorithm-visualizer). A implementação é própria e não incorpora o código daquele projeto.
