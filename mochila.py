"""
Planejador de Mochila de Trilha
================================

Aplicação de linha de comando que resolve o Problema da Mochila 0/1
(Knapsack) usando Programação Dinâmica.

Cada item tem um PESO (kg) e um VALOR (importância para a trilha).
A mochila aguenta no máximo uma CAPACIDADE de peso. Queremos escolher
os itens que maximizam o valor total sem ultrapassar a capacidade.
Cada item pode ser levado uma única vez (por isso "0/1").

Equação de recorrência (OPT(i, w) = melhor valor usando os i primeiros
itens com capacidade w):

    OPT(0, w) = 0
    OPT(i, w) = OPT(i-1, w)                                  se peso_i > w
    OPT(i, w) = max( OPT(i-1, w),                            (não leva i)
                     valor_i + OPT(i-1, w - peso_i) )        (leva i)

O programa implementa duas versões da mesma equação:
  1. Top-down com Memoization (recursiva, guarda resultados num dicionário)
  2. Bottom-up (iterativa, preenche uma tabela M[i][w])
e uma força bruta para comparar e conferir os resultados.

Complexidade da PD: O(n * W) de tempo e espaço,
onde n = número de itens e W = capacidade.
A força bruta testa todos os 2^n subconjuntos.

Uso:  python mochila.py
"""

import itertools
import sys
import time
from dataclasses import dataclass

sys.setrecursionlimit(10_000)


@dataclass
class Item:
    nome: str
    peso: int
    valor: int


# ---------------------------------------------------------------------------
# 1) Programação Dinâmica TOP-DOWN com Memoization
# ---------------------------------------------------------------------------
def mochila_memoization(itens, capacidade):
    """Resolve recursivamente, guardando cada OPT(i, w) já calculado.

    Retorna (melhor_valor, itens_escolhidos, subproblemas_resolvidos).
    """
    memo = {}

    def opt(i, w):
        # Caso base: nenhum item para considerar ou mochila sem espaço
        if i == 0 or w == 0:
            return 0
        # Se já resolvemos esse subproblema, reaproveita (Memoization)
        if (i, w) in memo:
            return memo[(i, w)]

        item = itens[i - 1]
        nao_leva = opt(i - 1, w)
        if item.peso > w:
            resultado = nao_leva  # o item não cabe
        else:
            leva = item.valor + opt(i - 1, w - item.peso)
            resultado = max(nao_leva, leva)

        memo[(i, w)] = resultado
        return resultado

    melhor = opt(len(itens), capacidade)

    # Reconstrução da solução: se OPT(i, w) != OPT(i-1, w), o item i foi levado
    escolhidos = []
    w = capacidade
    for i in range(len(itens), 0, -1):
        if opt(i, w) != opt(i - 1, w):
            escolhidos.append(itens[i - 1])
            w -= itens[i - 1].peso
    escolhidos.reverse()

    return melhor, escolhidos, len(memo)


# ---------------------------------------------------------------------------
# 2) Programação Dinâmica BOTTOM-UP (tabela)
# ---------------------------------------------------------------------------
def mochila_tabela(itens, capacidade):
    """Preenche a tabela M[i][w] linha por linha.

    Retorna (melhor_valor, itens_escolhidos, tabela).
    """
    n = len(itens)
    M = [[0] * (capacidade + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        peso, valor = itens[i - 1].peso, itens[i - 1].valor
        for w in range(capacidade + 1):
            M[i][w] = M[i - 1][w]                      # não leva o item i
            if peso <= w and valor + M[i - 1][w - peso] > M[i][w]:
                M[i][w] = valor + M[i - 1][w - peso]   # leva o item i

    # Reconstrução: caminha da última célula de volta até a linha 0
    escolhidos = []
    w = capacidade
    for i in range(n, 0, -1):
        if M[i][w] != M[i - 1][w]:
            escolhidos.append(itens[i - 1])
            w -= itens[i - 1].peso
    escolhidos.reverse()

    return M[n][capacidade], escolhidos, M


# ---------------------------------------------------------------------------
# 3) Força bruta (só para comparação)
# ---------------------------------------------------------------------------
def mochila_forca_bruta(itens, capacidade):
    """Testa todos os 2^n subconjuntos. Retorna (melhor_valor, escolhidos, testados)."""
    melhor_valor, melhor_conj, testados = 0, [], 0
    for r in range(len(itens) + 1):
        for conj in itertools.combinations(itens, r):
            testados += 1
            peso = sum(it.peso for it in conj)
            if peso <= capacidade:
                valor = sum(it.valor for it in conj)
                if valor > melhor_valor:
                    melhor_valor, melhor_conj = valor, list(conj)
    return melhor_valor, melhor_conj, testados


# ---------------------------------------------------------------------------
# Interface de texto
# ---------------------------------------------------------------------------
EXEMPLO = [
    Item("Barraca", 5, 10),
    Item("Saco de dormir", 3, 8),
    Item("Garrafa de água", 2, 9),
    Item("Comida", 3, 7),
    Item("Lanterna", 1, 4),
    Item("Kit primeiros socorros", 1, 6),
    Item("Câmera", 2, 3),
    Item("Livro", 1, 1),
]
CAPACIDADE_EXEMPLO = 10
LIMITE_FORCA_BRUTA = 22


def ler(msg):
    try:
        return input(msg)
    except EOFError:
        print()
        sys.exit(0)


def ler_inteiro(msg, minimo=0):
    while True:
        texto = ler(msg).strip()
        try:
            numero = int(texto)
            if numero >= minimo:
                return numero
        except ValueError:
            pass
        print(f"  Digite um número inteiro maior ou igual a {minimo}.")


def listar_itens(itens, capacidade):
    print(f"\n  Capacidade da mochila: {capacidade} kg")
    if not itens:
        print("  (nenhum item cadastrado)")
        return
    print(f"  {'#':>3}  {'Item':<24}{'Peso':>6}{'Valor':>7}")
    print("  " + "-" * 40)
    for i, it in enumerate(itens, 1):
        print(f"  {i:>3}  {it.nome:<24}{it.peso:>6}{it.valor:>7}")


def mostrar_resultado(titulo, valor, escolhidos, capacidade):
    peso_total = sum(it.peso for it in escolhidos)
    print(f"\n  === {titulo} ===")
    for it in escolhidos:
        print(f"   [x] {it.nome:<24} peso {it.peso:>3}  valor {it.valor:>3}")
    print(f"  Peso usado: {peso_total}/{capacidade} kg   Valor total: {valor}")


def mostrar_tabela(itens, capacidade):
    if capacidade > 30:
        print("\n  Tabela muito larga para exibir (capacidade > 30).")
        return
    _, _, M = mochila_tabela(itens, capacidade)

    # Marca as células do caminho de reconstrução com '*'
    caminho = set()
    w = capacidade
    for i in range(len(itens), 0, -1):
        caminho.add((i, w))
        if M[i][w] != M[i - 1][w]:
            w -= itens[i - 1].peso

    largura = max(3, len(str(M[-1][-1])) + 1)
    rotulo = 24
    print("\n  Tabela M[i][w]  (linhas = itens considerados, colunas = capacidade w)")
    print("  '*' marca o caminho usado para reconstruir a solução\n")
    cabecalho = " " * rotulo + "".join(f"{w:>{largura}} " for w in range(capacidade + 1))
    print("  " + cabecalho)
    for i in range(len(itens) + 1):
        nome = "0: (nenhum)" if i == 0 else f"{i}: {itens[i - 1].nome}"
        linha = f"{nome[:rotulo - 1]:<{rotulo}}"
        for w in range(capacidade + 1):
            marca = "*" if (i, w) in caminho else " "
            linha += f"{M[i][w]:>{largura}}{marca}"
        print("  " + linha)


def resolver(itens, capacidade):
    if not itens:
        print("\n  Cadastre itens primeiro.")
        return
    inicio = time.perf_counter()
    valor, escolhidos, subproblemas = mochila_memoization(itens, capacidade)
    tempo = (time.perf_counter() - inicio) * 1000
    mostrar_resultado("Solução ótima (PD com Memoization)", valor, escolhidos, capacidade)
    print(f"  Subproblemas resolvidos: {subproblemas}   Tempo: {tempo:.3f} ms")


def comparar(itens, capacidade):
    if not itens:
        print("\n  Cadastre itens primeiro.")
        return
    n = len(itens)

    t0 = time.perf_counter()
    v_memo, _, sub = mochila_memoization(itens, capacidade)
    t_memo = (time.perf_counter() - t0) * 1000

    t0 = time.perf_counter()
    v_tab, _, _ = mochila_tabela(itens, capacidade)
    t_tab = (time.perf_counter() - t0) * 1000

    print(f"\n  {'Método':<28}{'Valor':>7}{'Trabalho':>22}{'Tempo (ms)':>12}")
    print("  " + "-" * 69)
    print(f"  {'PD top-down (memoization)':<28}{v_memo:>7}{f'{sub} subproblemas':>22}{t_memo:>12.3f}")
    print(f"  {'PD bottom-up (tabela)':<28}{v_tab:>7}{f'{(n + 1) * (capacidade + 1)} células':>22}{t_tab:>12.3f}")

    if n <= LIMITE_FORCA_BRUTA:
        t0 = time.perf_counter()
        v_fb, _, testados = mochila_forca_bruta(itens, capacidade)
        t_fb = (time.perf_counter() - t0) * 1000
        print(f"  {'Força bruta':<28}{v_fb:>7}{f'{testados} subconjuntos':>22}{t_fb:>12.3f}")
        ok = v_memo == v_tab == v_fb
    else:
        print(f"  Força bruta pulada: {n} itens = 2^{n} subconjuntos.")
        ok = v_memo == v_tab
    print("\n  Resultados conferem!" if ok else "\n  ATENÇÃO: resultados diferentes!")


def gerar_aleatorio():
    import random
    n = ler_inteiro("  Quantos itens? ", 1)
    capacidade = ler_inteiro("  Capacidade da mochila: ", 0)
    itens = [Item(f"Item {i}", random.randint(1, 15), random.randint(1, 30)) for i in range(1, n + 1)]
    print(f"  {n} itens aleatórios gerados.")
    return itens, capacidade


def menu():
    itens = list(EXEMPLO)
    capacidade = CAPACIDADE_EXEMPLO
    print("=" * 50)
    print("   PLANEJADOR DE MOCHILA DE TRILHA")
    print("   Problema da Mochila 0/1 - Programação Dinâmica")
    print("=" * 50)
    print("  (exemplo já carregado: 8 itens, capacidade 10 kg)")

    opcoes = """
  1) Listar itens          5) Resolver (melhor mochila)
  2) Adicionar item        6) Mostrar tabela da PD
  3) Remover item          7) Comparar PD x força bruta
  4) Mudar capacidade      8) Gerar itens aleatórios
  9) Recarregar exemplo    0) Sair"""

    while True:
        print(opcoes)
        escolha = ler("\n> Opção: ").strip()

        if escolha == "1":
            listar_itens(itens, capacidade)
        elif escolha == "2":
            nome = ler("  Nome do item: ").strip() or f"Item {len(itens) + 1}"
            peso = ler_inteiro("  Peso (kg, inteiro): ", 1)
            valor = ler_inteiro("  Valor (importância): ", 0)
            itens.append(Item(nome, peso, valor))
            print(f"  '{nome}' adicionado.")
        elif escolha == "3":
            listar_itens(itens, capacidade)
            if itens:
                k = ler_inteiro("  Número do item a remover: ", 1)
                if k <= len(itens):
                    print(f"  '{itens.pop(k - 1).nome}' removido.")
                else:
                    print("  Número inválido.")
        elif escolha == "4":
            capacidade = ler_inteiro("  Nova capacidade (kg): ", 0)
        elif escolha == "5":
            resolver(itens, capacidade)
        elif escolha == "6":
            mostrar_tabela(itens, capacidade)
        elif escolha == "7":
            comparar(itens, capacidade)
        elif escolha == "8":
            itens, capacidade = gerar_aleatorio()
        elif escolha == "9":
            itens, capacidade = list(EXEMPLO), CAPACIDADE_EXEMPLO
            print("  Exemplo recarregado.")
        elif escolha == "0":
            print("  Boa trilha!")
            break
        else:
            print("  Opção inválida.")


if __name__ == "__main__":
    menu()
