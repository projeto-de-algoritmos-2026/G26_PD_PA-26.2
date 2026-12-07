/*
 * Planejador de Mochila de Trilha — Problema da Mochila 0/1 com Programação Dinâmica
 *
 * OPT(0, w) = 0
 * OPT(i, w) = OPT(i-1, w)                                       se peso_i > w
 * OPT(i, w) = max( OPT(i-1, w), valor_i + OPT(i-1, w - peso_i) ) caso contrário
 */

// ===========================================================================
// ALGORITMOS
// ===========================================================================

/** PD top-down com Memoization (recursiva). */
function mochilaMemoization(itens, capacidade) {
  const memo = new Map();

  function opt(i, w) {
    if (i === 0 || w === 0) return 0;               // caso base
    const chave = i + "," + w;
    if (memo.has(chave)) return memo.get(chave);    // reaproveita resultado guardado

    const item = itens[i - 1];
    const naoLeva = opt(i - 1, w);
    let resultado = naoLeva;
    if (item.peso <= w) {
      const leva = item.valor + opt(i - 1, w - item.peso);
      resultado = Math.max(naoLeva, leva);
    }
    memo.set(chave, resultado);
    return resultado;
  }

  const valor = opt(itens.length, capacidade);

  // Reconstrução: se OPT(i, w) != OPT(i-1, w), o item i foi levado
  const escolhidos = [];
  let w = capacidade;
  for (let i = itens.length; i > 0; i--) {
    if (opt(i, w) !== opt(i - 1, w)) {
      escolhidos.unshift(i - 1);
      w -= itens[i - 1].peso;
    }
  }
  return { valor, escolhidos, subproblemas: memo.size };
}

/** PD bottom-up: preenche a tabela M[i][w]. */
function mochilaTabela(itens, capacidade) {
  const n = itens.length;
  const M = Array.from({ length: n + 1 }, () => new Array(capacidade + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { peso, valor } = itens[i - 1];
    for (let w = 0; w <= capacidade; w++) {
      M[i][w] = M[i - 1][w];                                  // não leva
      if (peso <= w && valor + M[i - 1][w - peso] > M[i][w]) {
        M[i][w] = valor + M[i - 1][w - peso];                 // leva
      }
    }
  }

  // Reconstrução guardando as células do caminho
  const escolhidos = [];
  const caminho = new Set();
  let w = capacidade;
  for (let i = n; i > 0; i--) {
    caminho.add(i + "," + w);
    if (M[i][w] !== M[i - 1][w]) {
      escolhidos.unshift(i - 1);
      w -= itens[i - 1].peso;
    }
  }
  caminho.add("0," + w);
  return { valor: M[n][capacidade], escolhidos, M, caminho };
}

/** Força bruta: testa todos os 2^n subconjuntos (só para comparação). */
function mochilaForcaBruta(itens, capacidade) {
  const n = itens.length;
  const total = 2 ** n;
  let melhor = 0;
  for (let mascara = 0; mascara < total; mascara++) {
    let peso = 0, valor = 0;
    for (let i = 0; i < n; i++) {
      if (mascara & (1 << i)) { peso += itens[i].peso; valor += itens[i].valor; }
    }
    if (peso <= capacidade && valor > melhor) melhor = valor;
  }
  return { valor: melhor, testados: total };
}

// ===========================================================================
// ESTADO
// ===========================================================================

const EXEMPLO = [
  { nome: "Barraca", peso: 5, valor: 10 },
  { nome: "Saco de dormir", peso: 3, valor: 8 },
  { nome: "Garrafa de água", peso: 2, valor: 9 },
  { nome: "Comida", peso: 3, valor: 7 },
  { nome: "Lanterna", peso: 1, valor: 4 },
  { nome: "Kit primeiros socorros", peso: 1, valor: 6 },
  { nome: "Câmera", peso: 2, valor: 3 },
  { nome: "Livro", peso: 1, valor: 1 },
];
const NOMES = ["Barraca", "Saco de dormir", "Isolante", "Fogareiro", "Panela", "Garrafa de água",
  "Comida", "Lanterna", "Kit primeiros socorros", "Câmera", "Livro", "Casaco", "Capa de chuva",
  "Mapa", "Bússola", "Protetor solar", "Repelente", "Canivete", "Corda", "Binóculo",
  "Power bank", "Chinelo", "Toalha", "Rede"];

const MAX_COLUNAS = 40;
const MAX_LINHAS = 40;
const LIMITE_FORCA_BRUTA = 22;

let itens = EXEMPLO.map(it => ({ ...it }));
let capacidade = 10;
let animacao = null; // id do timer quando animando
let solucao = null;  // resultado da tabela atual

const $ = id => document.getElementById(id);

// ===========================================================================
// RENDERIZAÇÃO
// ===========================================================================

function renderItens() {
  const corpo = $("lista-itens");
  corpo.innerHTML = "";
  $("vazio").style.display = itens.length ? "none" : "block";

  itens.forEach((item, idx) => {
    const tr = document.createElement("tr");
    tr.dataset.idx = idx;

    const tdNum = document.createElement("td");
    tdNum.textContent = idx + 1;
    tr.appendChild(tdNum);

    tr.appendChild(celulaInput("text", item.nome, v => { item.nome = v || `Item ${idx + 1}`; }));
    tr.appendChild(celulaInput("number", item.peso, v => { item.peso = limitar(v, 1, 100); }, "num"));
    tr.appendChild(celulaInput("number", item.valor, v => { item.valor = limitar(v, 0, 1000); }, "num"));

    const tdRem = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "remover";
    btn.title = "Remover item";
    btn.textContent = "×";
    btn.onclick = () => { itens.splice(idx, 1); renderItens(); atualizar(); };
    tdRem.appendChild(btn);
    tr.appendChild(tdRem);

    corpo.appendChild(tr);
  });
}

function celulaInput(tipo, valor, aoMudar, classe) {
  const td = document.createElement("td");
  if (classe) td.className = classe;
  const input = document.createElement("input");
  input.type = tipo;
  input.value = valor;
  if (tipo === "number") input.min = 0;
  input.addEventListener("input", () => { aoMudar(input.value.trim()); atualizar(); });
  td.appendChild(input);
  return td;
}

function limitar(texto, min, max) {
  const n = parseInt(texto, 10);
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/** Recalcula tudo e redesenha resultado + tabela. */
function atualizar() {
  pararAnimacao();
  solucao = mochilaTabela(itens, capacidade);
  renderResultado();
  renderTabela();
  $("comparacao").innerHTML = '<p class="vazio">Clique em “Comparar” para medir.</p>';
}

function renderResultado() {
  const levados = new Set(solucao.escolhidos);
  const pesoUsado = solucao.escolhidos.reduce((s, i) => s + itens[i].peso, 0);

  $("m-valor").textContent = solucao.valor;
  $("m-peso").textContent = `${pesoUsado}/${capacidade}`;
  $("m-itens").textContent = `${levados.size}/${itens.length}`;

  const pct = capacidade ? (pesoUsado / capacidade) * 100 : 0;
  $("barra").style.width = pct + "%";
  $("barra-texto").textContent = capacidade
    ? `${pct.toFixed(0)}% da capacidade usada · sobram ${capacidade - pesoUsado} kg`
    : "Mochila sem capacidade.";

  preencherChips($("escolhidos"), itens.filter((_, i) => levados.has(i)), "Nada cabe na mochila.");
  preencherChips($("deixados"), itens.filter((_, i) => !levados.has(i)), "Tudo coube!");

  document.querySelectorAll("#lista-itens tr").forEach(tr => {
    tr.classList.toggle("levado", levados.has(Number(tr.dataset.idx)));
  });
}

function preencherChips(ul, lista, textoVazio) {
  ul.innerHTML = "";
  if (!lista.length) {
    const li = document.createElement("li");
    li.className = "nada";
    li.textContent = textoVazio;
    ul.appendChild(li);
    return;
  }
  for (const it of lista) {
    const li = document.createElement("li");
    li.textContent = it.nome;
    const small = document.createElement("small");
    small.textContent = `${it.peso} kg · ${it.valor}`;
    li.appendChild(small);
    ul.appendChild(li);
  }
}

function renderTabela() {
  const tabela = $("tabela-pd");
  tabela.innerHTML = "";
  $("btn-animar").disabled = false;

  if (capacidade + 1 > MAX_COLUNAS + 1 || itens.length > MAX_LINHAS) {
    tabela.innerHTML = `<tr><td><p class="aviso">Tabela grande demais para exibir
      (limite: capacidade ${MAX_COLUNAS} e ${MAX_LINHAS} itens). O cálculo continua funcionando.</p></td></tr>`;
    $("btn-animar").disabled = true;
    return;
  }

  const { M, caminho } = solucao;

  const thead = document.createElement("thead");
  const trH = document.createElement("tr");
  trH.appendChild(criar("th", "i \\ w", "lin"));
  for (let w = 0; w <= capacidade; w++) trH.appendChild(criar("th", w));
  thead.appendChild(trH);
  tabela.appendChild(thead);

  const tbody = document.createElement("tbody");
  for (let i = 0; i <= itens.length; i++) {
    const tr = document.createElement("tr");
    const th = criar("th", i === 0 ? "0 · nenhum" : `${i} · ${itens[i - 1].nome}`, "lin");
    if (i > 0) {
      const small = document.createElement("small");
      small.textContent = `(${itens[i - 1].peso} kg, ${itens[i - 1].valor})`;
      th.appendChild(small);
    }
    tr.appendChild(th);

    for (let w = 0; w <= capacidade; w++) {
      const td = criar("td", M[i][w]);
      td.id = `c-${i}-${w}`;
      if (i > 0 && M[i][w] !== M[i - 1][w]) td.classList.add("leva");
      if (caminho.has(i + "," + w)) td.classList.add("caminho");
      td.addEventListener("mouseenter", () => { if (!animacao) destacar(i, w); });
      td.addEventListener("mouseleave", () => { if (!animacao) limparDestaque(); });
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  tabela.appendChild(tbody);
  $("explica").innerHTML = "Passe o mouse sobre uma célula da tabela.";
}

function criar(tag, texto, classe) {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

function escapar(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Destaca as células usadas para calcular M[i][w] e explica a conta. */
function destacar(i, w) {
  limparDestaque();
  const M = solucao.M;
  if (i === 0) {
    $("explica").innerHTML = `<b>M[0][${w}] = 0</b> · nenhum item considerado ainda.`;
    return;
  }
  const item = itens[i - 1];
  const nome = escapar(item.nome);
  marcar(i - 1, w);

  if (item.peso > w) {
    $("explica").innerHTML =
      `<b>M[${i}][${w}] = ${M[i][w]}</b> · ${nome} pesa ${item.peso} kg e não cabe em ${w} kg, ` +
      `então copia a célula de cima: M[${i - 1}][${w}] = ${M[i - 1][w]}.`;
    return;
  }
  marcar(i - 1, w - item.peso);
  const naoLeva = M[i - 1][w];
  const leva = item.valor + M[i - 1][w - item.peso];
  const decisao = leva > naoLeva ? `<b>leva ${nome}</b>` : `não leva ${nome}`;
  $("explica").innerHTML =
    `<b>M[${i}][${w}] = ${M[i][w]}</b> = max( não levar: M[${i - 1}][${w}] = ${naoLeva} , ` +
    `levar: ${item.valor} + M[${i - 1}][${w - item.peso}] = ${item.valor} + ${M[i - 1][w - item.peso]} = ${leva} ) → ${decisao}`;
}

function marcar(i, w) {
  const c = $(`c-${i}-${w}`);
  if (c) c.classList.add("dep");
}

function limparDestaque() {
  document.querySelectorAll("#tabela-pd td.dep").forEach(c => c.classList.remove("dep"));
}

// ===========================================================================
// ANIMAÇÃO DO PREENCHIMENTO
// ===========================================================================

function animar() {
  if (animacao) { pararAnimacao(); renderTabela(); return; }

  renderTabela();
  const n = itens.length;
  // esconde valores e cores, exceto a linha 0 (caso base)
  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacidade; w++) {
      const c = $(`c-${i}-${w}`);
      c.classList.add("vazia");
      c.classList.remove("leva", "caminho");
    }
  }
  for (let w = 0; w <= capacidade; w++) $(`c-0-${w}`).classList.remove("caminho");

  const passos = [];
  for (let i = 1; i <= n; i++) for (let w = 0; w <= capacidade; w++) passos.push([i, w]);
  const atraso = Math.max(12, Math.min(140, 7000 / Math.max(1, passos.length)));

  let k = 0;
  let anterior = null;
  $("btn-animar").textContent = "■ Parar";

  const passo = () => {
    if (anterior) anterior.classList.remove("atual");
    if (k >= passos.length) { pararAnimacao(); renderTabela(); return; }

    const [i, w] = passos[k++];
    destacar(i, w);
    const c = $(`c-${i}-${w}`);
    c.classList.remove("vazia");
    c.classList.add("atual");
    if (solucao.M[i][w] !== solucao.M[i - 1][w]) c.classList.add("leva");
    anterior = c;
    animacao = setTimeout(passo, atraso);
  };
  animacao = setTimeout(passo, 0);
}

function pararAnimacao() {
  if (animacao) clearTimeout(animacao);
  animacao = null;
  $("btn-animar").textContent = "▶ Animar preenchimento";
}

// ===========================================================================
// COMPARAÇÃO
// ===========================================================================

/** Mede o tempo médio repetindo a função por ~20 ms. */
function medir(fn) {
  let reps = 0, resultado;
  const t0 = performance.now();
  do { resultado = fn(); reps++; } while (performance.now() - t0 < 20);
  return { resultado, ms: (performance.now() - t0) / reps };
}

function comparar() {
  const caixa = $("comparacao");
  if (!itens.length) { caixa.innerHTML = '<p class="vazio">Cadastre itens primeiro.</p>'; return; }
  caixa.innerHTML = '<p class="vazio">Calculando…</p>';

  setTimeout(() => {
    const n = itens.length;
    const memo = medir(() => mochilaMemoization(itens, capacidade));
    const tab = medir(() => mochilaTabela(itens, capacidade));

    let linhas = `
      <tr><td>PD top-down (memoization)</td><td class="n">${memo.resultado.valor}</td>
          <td class="n">${memo.resultado.subproblemas.toLocaleString("pt-BR")} subproblemas</td><td class="n">${memo.ms.toFixed(3)} ms</td></tr>
      <tr><td>PD bottom-up (tabela)</td><td class="n">${tab.resultado.valor}</td>
          <td class="n">${((n + 1) * (capacidade + 1)).toLocaleString("pt-BR")} células</td><td class="n">${tab.ms.toFixed(3)} ms</td></tr>`;

    let veredito;
    if (n <= LIMITE_FORCA_BRUTA) {
      const medicao = medir(() => mochilaForcaBruta(itens, capacidade));
      const fb = medicao.resultado, msFb = medicao.ms;
      linhas += `
      <tr><td>Força bruta</td><td class="n">${fb.valor}</td>
          <td class="n">${fb.testados.toLocaleString("pt-BR")} subconjuntos</td><td class="n">${msFb.toFixed(3)} ms</td></tr>`;
      const ok = fb.valor === memo.resultado.valor && fb.valor === tab.resultado.valor;
      const vezes = msFb / Math.max(tab.ms, 0.0001);
      const velocidade = vezes >= 1.5
        ? ` A PD foi cerca de <b>${vezes >= 10 ? Math.round(vezes).toLocaleString("pt-BR") : vezes.toFixed(1)}×</b> mais rápida.`
        : " Com poucos itens a diferença ainda é pequena: use “Aleatório” ou adicione itens para ver a força bruta explodir.";
      veredito = ok ? `✔ Os três métodos encontraram o mesmo valor ótimo.${velocidade}` : "⚠ Os resultados não conferem!";
    } else {
      veredito = `Força bruta pulada: com ${n} itens seriam ${(2 ** n).toLocaleString("pt-BR")} subconjuntos.`;
    }

    caixa.innerHTML = `
      <table>
        <thead><tr><th>Método</th><th class="n">Valor</th><th class="n">Trabalho</th><th class="n">Tempo</th></tr></thead>
        <tbody>${linhas}</tbody>
      </table>
      <p class="veredito">${veredito}</p>`;
  }, 30);
}

// ===========================================================================
// EVENTOS
// ===========================================================================

$("capacidade").value = capacidade;
$("capacidade").addEventListener("input", e => {
  capacidade = limitar(e.target.value, 0, 200);
  atualizar();
});

$("form-novo").addEventListener("submit", e => {
  e.preventDefault();
  const nome = $("novo-nome").value.trim() || `Item ${itens.length + 1}`;
  itens.push({
    nome,
    peso: limitar($("novo-peso").value, 1, 100),
    valor: limitar($("novo-valor").value, 0, 1000),
  });
  e.target.reset();
  $("novo-nome").focus();
  renderItens();
  atualizar();
});

$("btn-exemplo").onclick = () => {
  itens = EXEMPLO.map(it => ({ ...it }));
  capacidade = 10;
  $("capacidade").value = capacidade;
  renderItens();
  atualizar();
};

$("btn-aleatorio").onclick = () => {
  const qtd = 12 + Math.floor(Math.random() * 7);
  const nomes = [...NOMES].sort(() => Math.random() - 0.5).slice(0, qtd);
  itens = nomes.map(nome => ({
    nome,
    peso: 1 + Math.floor(Math.random() * 6),
    valor: 1 + Math.floor(Math.random() * 15),
  }));
  capacidade = 15 + Math.floor(Math.random() * 11);
  $("capacidade").value = capacidade;
  renderItens();
  atualizar();
};

$("btn-limpar").onclick = () => { itens = []; renderItens(); atualizar(); };
$("btn-animar").onclick = animar;
$("btn-comparar").onclick = comparar;

renderItens();
atualizar();
