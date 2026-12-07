# G26_PD_PA-26.2

# Alunos: 

Arthur Henrique Vieira - 231034064 </br>
Maria Clara Sena de Lima - 231012281

# Link para a gravação do Vídeo:
https://youtu.be/H_s7aU6GSj4

# Planejador de Mochila de Trilha — Knapsack com Programação Dinâmica

Aplicação em Python (sem bibliotecas externas) que resolve o **Problema da Mochila 0/1**
(*Knapsack*) usando **Programação Dinâmica** com **Memoization**.

## O problema

Você vai fazer uma trilha e sua mochila aguenta no máximo **W kg**. Existem **n** itens,
cada um com um **peso** e um **valor** (o quanto ele é importante). Cada item pode ser levado
no máximo uma vez. **Quais itens levar para ter o maior valor total sem passar do peso?**

Uma solução gulosa (pegar sempre o item com melhor valor/peso) **não** garante o ótimo, e
testar todas as combinações custa **2ⁿ**: com 20 itens já são mais de 1 milhão de subconjuntos.

## A ideia da Programação Dinâmica

Seja `OPT(i, w)` o melhor valor possível usando apenas os `i` primeiros itens com uma
mochila de capacidade `w`. Para o item `i` só existem duas opções:

- **não levar** o item → o resultado é `OPT(i-1, w)`;
- **levar** o item (se couber) → ganha `valor_i` e sobra `w - peso_i` para os itens anteriores.

```
OPT(0, w) = 0
OPT(i, w) = OPT(i-1, w)                                se peso_i > w
OPT(i, w) = max( OPT(i-1, w),  valor_i + OPT(i-1, w - peso_i) )   caso contrário
```

Os subproblemas se repetem (o mesmo `OPT(i, w)` aparece por caminhos diferentes),
então guardamos cada resultado e nunca o calculamos de novo — isso é a **Memoization**.

### Reconstrução da solução

Depois de calcular o valor ótimo, voltamos de `OPT(n, W)`: se `OPT(i, w) ≠ OPT(i-1, w)`,
o item `i` foi levado e passamos para `w - peso_i`; senão ele não foi levado.

## Complexidade

| Método                        | Tempo     | Espaço    |
|-------------------------------|-----------|-----------|
| Força bruta                   | O(2ⁿ · n) | O(n)      |
| PD top-down (memoization)     | O(n · W)  | O(n · W)  |
| PD bottom-up (tabela)         | O(n · W)  | O(n · W)  |

O(n·W) é chamado de **pseudo-polinomial**, pois depende do valor numérico de W
(e não apenas do tamanho da entrada).

## Estrutura do projeto

```
mochila-programacao-dinamica/
├── README.md        ← este arquivo
├── mochila.py       ← versão em Python (terminal)
└── web/             ← versão com interface gráfica (navegador)
    ├── index.html
    ├── style.css
    └── script.js    ← algoritmos em JavaScript
```

## Interface web

Abra o arquivo `web/index.html` no navegador (dois cliques). Não precisa instalar nada.

- Edite itens, pesos, valores e a capacidade: a solução é recalculada na hora.
- **Melhor mochila:** valor total, barra de peso usado e quais itens vão e quais ficam.
- **Tabela da PD:** mostra toda a matriz `M[i][w]`. Passe o mouse sobre uma célula para ver
  a conta da recorrência e as células usadas nela. O caminho da reconstrução fica destacado.
- **Animar preenchimento:** preenche a tabela célula por célula, explicando cada passo.
- **PD × Força bruta:** mede o tempo dos três métodos e confere se o resultado é o mesmo.

## Versão em Python (terminal)

O arquivo [mochila.py](mochila.py) contém:

- `mochila_memoization` — versão recursiva **top-down** com dicionário de memo;
- `mochila_tabela` — versão iterativa **bottom-up** que preenche a matriz `M[i][w]`;
- `mochila_forca_bruta` — testa todos os subconjuntos, usada para conferir os resultados;
- um menu para cadastrar/remover itens, mudar a capacidade, ver a solução, **exibir a tabela da PD**
  (com o caminho da reconstrução marcado por `*`) e **comparar o desempenho** dos três métodos.

## Como executar a versão em Python

Precisa apenas de Python 3.8 ou superior:

```
python mochila.py
```

O programa já começa com um exemplo de 8 itens e mochila de 10 kg.

## Exemplo de resultado

```
  === Solução ótima (PD com Memoization) ===
   [x] Saco de dormir           peso   3  valor   8
   [x] Garrafa de água          peso   2  valor   9
   [x] Comida                   peso   3  valor   7
   [x] Lanterna                 peso   1  valor   4
   [x] Kit primeiros socorros   peso   1  valor   6
  Peso usado: 10/10 kg   Valor total: 34
```

Comparação com 20 itens aleatórios e capacidade 50 (opção 8 e depois 7):

```
  Método                        Valor              Trabalho  Tempo (ms)
  PD top-down (memoization)       201      695 subproblemas       0.393
  PD bottom-up (tabela)           201          1071 células       0.130
  Força bruta                     201  1048576 subconjuntos     536.695
```

A PD encontra o mesmo valor ótimo que a força bruta, mas milhares de vezes mais rápido.
