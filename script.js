/* ============================================================
   POUPAMAIS - CONTROLE FINANCEIRO PESSOAL INTELIGENTE
   Armazenamento 100% isolado por usuário, Open Finance e PWA
   ============================================================ */

// Prefixo e Chaves do LocalStorage
const STORAGE_PREFIX = "poupamais_";
const STORAGE_KEY_USUARIOS = "poupamais_usuarios_v1";
const STORAGE_KEY_USUARIO_LOGADO = "poupamais_usuario_logado_v1";

// Estado Global da Aplicação
let transacoes = [];
let metas = [];
let contasBancarias = [];
let limiteGastosMensal = 3800;
let mesSelecionado = "";
let transacaoIdParaExcluir = null;
let metaIdParaExcluir = null;
let usuarioLogado = null;
let recuperacaoAtiva = null;

// Configuração Visual dos Bancos (Open Finance)
const BANCOS_CONFIG = {
  "Nubank": { cor: "#820ad1", icone: "💜" },
  "Banco do Brasil": { cor: "#003882", icone: "💛" },
  "Itaú": { cor: "#ec7000", icone: "🧡" },
  "Bradesco": { cor: "#cc092f", icone: "❤️" },
  "Santander": { cor: "#e60000", icone: "🔴" },
  "Caixa Econômica": { cor: "#005ca9", icone: "🔵" },
  "Inter": { cor: "#ff7a00", icone: "🟠" },
  "C6 Bank": { cor: "#242424", icone: "⚫" },
  "Outro": { cor: "#059669", icone: "🏛️" }
};

// Instâncias dos Gráficos (Chart.js)
let chartCategoriasInstancia = null;
let chartComparativoInstancia = null;
let chartRelatorioPizzaInstancia = null;

// Categorias e Ícones
const CATEGORIAS_CONFIG = {
  despesa: [
    { nome: "Alimentação", icone: "🍔", cor: "#f97316" },
    { nome: "Transporte", icone: "🚗", cor: "#0284c7" },
    { nome: "Moradia", icone: "🏠", cor: "#8b5cf6" },
    { nome: "Lazer", icone: "🎉", cor: "#ec4899" },
    { nome: "Saúde", icone: "💊", cor: "#ef4444" },
    { nome: "Estudos", icone: "📚", cor: "#eab308" },
    { nome: "Outros", icone: "📦", cor: "#64748b" }
  ],
  receita: [
    { nome: "Salário", icone: "💼", cor: "#10b981" },
    { nome: "Investimentos", icone: "📈", cor: "#06b6d4" },
    { nome: "Freelance", icone: "💻", cor: "#6366f1" },
    { nome: "Outros", icone: "💰", cor: "#14b8a6" }
  ]
};

// Retorna chave única isolada por conta/usuário (evita que contas diferentes compartilhem dados)
function obterChaveStorage(chaveBase) {
  if (usuarioLogado && usuarioLogado.id) {
    return `${STORAGE_PREFIX}${chaveBase}_${usuarioLogado.id}`;
  }
  return `${STORAGE_PREFIX}${chaveBase}_visitante`;
}

/* ============================================================
   1. INICIALIZAÇÃO DA APLICAÇÃO
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  inicializarAutenticacao();
  carregarDadosStorage();
  inicializarSeletorMeses();
  configurarFormularioTransacao();
  inicializarPWA();
  inicializarSistemaNotificacoes();
  atualizarTodaAplicacao();
  processarAcoesUrl();
});

// Carrega os dados reais e isolados da conta logada (SEM DADOS FALSOS)
function carregarDadosStorage() {
  const chaveTransacoes = obterChaveStorage("transacoes");
  const chaveMetas = obterChaveStorage("metas");
  const chaveLimite = obterChaveStorage("limite");
  const chaveBancos = obterChaveStorage("bancos");

  const salvasTransacoes = localStorage.getItem(chaveTransacoes);
  const salvasMetas = localStorage.getItem(chaveMetas);
  const salvoLimite = localStorage.getItem(chaveLimite);
  const salvosBancos = localStorage.getItem(chaveBancos);

  limiteGastosMensal = salvoLimite ? parseFloat(salvoLimite) : 3800;

  try {
    transacoes = salvasTransacoes ? JSON.parse(salvasTransacoes) : [];
  } catch (e) {
    transacoes = [];
  }

  try {
    metas = salvasMetas ? JSON.parse(salvasMetas) : [];
  } catch (e) {
    metas = [];
  }

  try {
    contasBancarias = salvosBancos ? JSON.parse(salvosBancos) : [];
  } catch (e) {
    contasBancarias = [];
  }
}

function salvarTransacoesStorage() {
  localStorage.setItem(obterChaveStorage("transacoes"), JSON.stringify(transacoes));
}

function salvarMetasStorage() {
  localStorage.setItem(obterChaveStorage("metas"), JSON.stringify(metas));
}

function salvarLimiteStorage() {
  localStorage.setItem(obterChaveStorage("limite"), limiteGastosMensal.toString());
}

function salvarContasBancariasStorage() {
  localStorage.setItem(obterChaveStorage("bancos"), JSON.stringify(contasBancarias));
}

/* ============================================================
   2. CONTROLE DE MESES E NAVEGAÇÃO
   ============================================================ */
function inicializarSeletorMeses() {
  const seletor = document.getElementById("filtroMesGlobal");
  seletor.innerHTML = "";

  const hoje = new Date();
  const mesesNomes = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  for (let i = 0; i < 12; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const valorAnoMes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const textoExibicao = `${mesesNomes[d.getMonth()]} de ${d.getFullYear()}`;

    const opt = document.createElement("option");
    opt.value = valorAnoMes;
    opt.textContent = textoExibicao;
    if (i === 0) {
      opt.selected = true;
      mesSelecionado = valorAnoMes;
    }
    seletor.appendChild(opt);
  }
}

function mudarPeriodoGlobal(novoAnoMes) {
  mesSelecionado = novoAnoMes;
  atualizarTodaAplicacao();
  mostrarToast(`Exibindo dados de ${obterNomeMes(mesSelecionado)}`, "info");
}

function navegarPara(secaoId) {
  document.querySelectorAll(".nav-item").forEach((btn) => btn.classList.remove("active"));
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.remove("active"));

  const targetView = document.getElementById(`view-${secaoId}`);
  if (targetView) targetView.classList.add("active");

  const botoes = document.querySelectorAll(".nav-menu .nav-item");
  const indice = ["dashboard", "historico", "metas", "relatorios", "dicas"].indexOf(secaoId);
  if (indice !== -1 && botoes[indice]) {
    botoes[indice].classList.add("active");
  }

  if (secaoId === "relatorios") {
    renderizarRelatorios();
  } else if (secaoId === "historico") {
    filtrarTransacoes();
  } else if (secaoId === "dicas") {
    renderizarDicas();
  }
}

/* ============================================================
   3. ATUALIZAÇÃO GERAL E DASHBOARD
   ============================================================ */
function atualizarTodaAplicacao() {
  atualizarCardsMetricas();
  renderizarGraficoCategorias();
  renderizarGraficoComparativo();
  renderizarDashboardRecentes();
  renderizarDashboardMetas();
  renderizarContasBancarias();
  popularSelectContasBancariasModal();
  renderizarMetas();
  renderizarRelatorios();
  renderizarDicas();
  filtrarTransacoes();
}

function atualizarCardsMetricas() {
  const totalReceitasGeral = transacoes
    .filter((t) => t.tipo === "receita")
    .reduce((acc, t) => acc + t.valor, 0);

  const totalDespesasGeral = transacoes
    .filter((t) => t.tipo === "despesa")
    .reduce((acc, t) => acc + t.valor, 0);

  const saldoGeral = totalReceitasGeral - totalDespesasGeral;

  const transacoesMes = transacoes.filter((t) => t.data.startsWith(mesSelecionado));
  const receitasMes = transacoesMes
    .filter((t) => t.tipo === "receita")
    .reduce((acc, t) => acc + t.valor, 0);

  const despesasMes = transacoesMes
    .filter((t) => t.tipo === "despesa")
    .reduce((acc, t) => acc + t.valor, 0);

  const sobraMes = receitasMes - despesasMes;

  const elSaldo = document.getElementById("cardSaldoAtual");
  elSaldo.textContent = formatarMoeda(saldoGeral);
  elSaldo.className = `metric-value ${saldoGeral >= 0 ? "text-success" : "text-danger"}`;

  document.getElementById("cardTotalReceitas").textContent = formatarMoeda(receitasMes);
  document.getElementById("cardTotalDespesas").textContent = formatarMoeda(despesasMes);

  const elSobra = document.getElementById("cardDinheiroSobrou");
  elSobra.textContent = formatarMoeda(sobraMes);
  elSobra.className = `metric-value ${sobraMes >= 0 ? "text-success" : "text-danger"}`;

  const percPoupado = receitasMes > 0 ? Math.round((sobraMes / receitasMes) * 100) : 0;
  const elPerc = document.getElementById("cardSobraPercentual");
  if (receitasMes > 0) {
    elPerc.textContent = `${percPoupado}% das receitas poupadas neste mês`;
  } else {
    elPerc.textContent = "Sem receitas registradas neste mês";
  }

  atualizarAlertaLimiteOrcamento(despesasMes);
}

function atualizarAlertaLimiteOrcamento(despesasMes) {
  const banner = document.getElementById("bannerAlertaOrcamento");
  const titulo = document.getElementById("alertaTitulo");
  const desc = document.getElementById("alertaDescricao");
  const barra = document.getElementById("alertaBarraProgresso");

  if (!limiteGastosMensal || limiteGastosMensal <= 0) {
    banner.style.display = "none";
    return;
  }

  const percConsumido = Math.round((despesasMes / limiteGastosMensal) * 100);

  if (percConsumido >= 80) {
    banner.style.display = "flex";
    barra.style.width = `${Math.min(percConsumido, 100)}%`;

    if (percConsumido >= 100) {
      titulo.textContent = "🚨 Alerta Crítico: Teto de Gastos Ultrapassado!";
      desc.textContent = `Você já gastou ${formatarMoeda(despesasMes)}, ultrapassando o limite de ${formatarMoeda(limiteGastosMensal)} em ${percConsumido}%.`;
      barra.className = "progress-bar danger";
    } else {
      titulo.textContent = "⚠️ Atenção: Gastos próximos ao teto!";
      desc.textContent = `Você já atingiu ${percConsumido}% do limite de ${formatarMoeda(limiteGastosMensal)}. Restam ${formatarMoeda(limiteGastosMensal - despesasMes)}.`;
      barra.className = "progress-bar warning";
    }
  } else {
    banner.style.display = "none";
  }
}

/* ============================================================
   4. GRÁFICOS (CHART.JS)
   ============================================================ */
function renderizarGraficoCategorias() {
  const ctx = document.getElementById("chartCategorias");
  if (!ctx) return;

  const transacoesMes = transacoes.filter(
    (t) => t.data.startsWith(mesSelecionado) && t.tipo === "despesa"
  );

  const emptyMsg = document.getElementById("chartCategoriasLegendaVazia");

  if (transacoesMes.length === 0) {
    if (chartCategoriasInstancia) chartCategoriasInstancia.destroy();
    ctx.style.display = "none";
    if (emptyMsg) emptyMsg.style.display = "block";
    return;
  }

  ctx.style.display = "block";
  if (emptyMsg) emptyMsg.style.display = "none";

  const somaPorCategoria = {};
  transacoesMes.forEach((t) => {
    somaPorCategoria[t.categoria] = (somaPorCategoria[t.categoria] || 0) + t.valor;
  });

  const labels = Object.keys(somaPorCategoria);
  const data = Object.values(somaPorCategoria);

  const cores = labels.map((cat) => {
    const config = CATEGORIAS_CONFIG.despesa.find((c) => c.nome === cat);
    return config ? config.cor : "#64748b";
  });

  if (chartCategoriasInstancia) {
    chartCategoriasInstancia.destroy();
  }

  chartCategoriasInstancia = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: data,
          backgroundColor: cores,
          borderWidth: 2,
          borderColor: "#ffffff"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            boxWidth: 12,
            padding: 14,
            font: { size: 12 }
          }
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const valor = context.raw || 0;
              const total = data.reduce((a, b) => a + b, 0);
              const perc = Math.round((valor / total) * 100);
              return ` ${context.label}: ${formatarMoeda(valor)} (${perc}%)`;
            }
          }
        }
      },
      cutout: "68%"
    }
  });
}

function renderizarGraficoComparativo() {
  const ctx = document.getElementById("chartComparativoMensal");
  if (!ctx) return;

  const hoje = new Date();
  const mesesLabels = [];
  const dadosReceitas = [];
  const dadosDespesas = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chaveMes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const nomeCurto = d.toLocaleString("pt-BR", { month: "short" });

    mesesLabels.push(`${nomeCurto.toUpperCase()}/${String(d.getFullYear()).slice(-2)}`);

    const transMes = transacoes.filter((t) => t.data.startsWith(chaveMes));
    const rec = transMes.filter((t) => t.tipo === "receita").reduce((acc, t) => acc + t.valor, 0);
    const desp = transMes.filter((t) => t.tipo === "despesa").reduce((acc, t) => acc + t.valor, 0);

    dadosReceitas.push(rec);
    dadosDespesas.push(desp);
  }

  if (chartComparativoInstancia) {
    chartComparativoInstancia.destroy();
  }

  chartComparativoInstancia = new Chart(ctx, {
    type: "bar",
    data: {
      labels: mesesLabels,
      datasets: [
        {
          label: "Receitas",
          data: dadosReceitas,
          backgroundColor: "#10b981",
          borderRadius: 6
        },
        {
          label: "Despesas",
          data: dadosDespesas,
          backgroundColor: "#ef4444",
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          labels: { boxWidth: 12, padding: 10 }
        },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              return ` ${ctx.dataset.label}: ${formatarMoeda(ctx.raw)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (val) {
              return "R$ " + val;
            }
          },
          grid: { color: "#f1f5f9" }
        },
        x: {
          grid: { display: false }
        }
      }
    }
  });
}

function renderizarDashboardRecentes() {
  const container = document.getElementById("dashListaRecentes");
  container.innerHTML = "";

  const recentes = [...transacoes]
    .sort((a, b) => new Date(b.data) - new Date(a.data))
    .slice(0, 5);

  if (recentes.length === 0) {
    container.innerHTML = `<p class="text-muted" style="text-align: center; padding: 20px;">Nenhuma movimentação cadastrada.</p>`;
    return;
  }

  recentes.forEach((t) => {
    const isReceita = t.tipo === "receita";
    const icone = obterIconeCategoria(t.tipo, t.categoria);

    const div = document.createElement("div");
    div.className = "recent-item";
    div.innerHTML = `
      <div class="recent-info">
        <div class="cat-icon-badge">${icone}</div>
        <div class="recent-desc">
          <strong>${escapeHtml(t.descricao)}</strong>
          <span>${formatarDataBR(t.data)} • ${escapeHtml(t.categoria)}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <div class="recent-amount ${isReceita ? "text-success" : "text-danger"}">
          ${isReceita ? "+" : "-"} ${formatarMoeda(t.valor)}
        </div>
        <button class="btn-icon btn-icon-danger" title="Remover lançamento" onclick="solicitarExclusaoTransacao('${t.id}')">
          🗑️
        </button>
      </div>
    `;
    container.appendChild(div);
  });
}

function renderizarDashboardMetas() {
  const container = document.getElementById("dashListaMetas");
  container.innerHTML = "";

  if (metas.length === 0) {
    container.innerHTML = `
      <p class="text-muted" style="text-align: center; padding: 20px;">
        Nenhuma meta cadastrada. Defina objetivos para poupar!
      </p>
    `;
    return;
  }

  metas.slice(0, 3).forEach((m) => {
    const progresso = Math.min(Math.round((m.valorAtual / m.valorTotal) * 100), 100);
    const div = document.createElement("div");
    div.className = "goal-mini-item";
    div.innerHTML = `
      <div class="goal-mini-header">
        <span>🎯 ${escapeHtml(m.titulo)}</span>
        <strong>${progresso}%</strong>
      </div>
      <div class="progress-bar-container" style="margin-bottom: 4px;">
        <div class="progress-bar" style="width: ${progresso}%;"></div>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted);">
        <span>Guardado: ${formatarMoeda(m.valorAtual)}</span>
        <span>Alvo: ${formatarMoeda(m.valorTotal)}</span>
      </div>
    `;
    container.appendChild(div);
  });
}

/* ============================================================
   5. HISTÓRICO & EXTRATO COM BUSCA E FILTROS
   ============================================================ */
function filtrarTransacoes() {
  const termo = document.getElementById("filtroBuscaTexto").value.trim().toLowerCase();
  const categoria = document.getElementById("filtroCategoria").value;
  const tipo = document.getElementById("filtroTipo").value;
  const periodo = document.getElementById("filtroPeriodo").value;

  const hoje = new Date();

  const filtradas = transacoes.filter((t) => {
    const matchTermo = !termo || t.descricao.toLowerCase().includes(termo);
    const matchCat = categoria === "todas" || t.categoria === categoria;
    const matchTipo = tipo === "todos" || t.tipo === tipo;

    let matchPeriodo = true;
    if (periodo === "mes_atual") {
      matchPeriodo = t.data.startsWith(mesSelecionado);
    } else if (periodo === "ultimos_3_meses") {
      const dataTrans = new Date(t.data);
      const dataLimite3Meses = new Date(hoje.getFullYear(), hoje.getMonth() - 3, 1);
      matchPeriodo = dataTrans >= dataLimite3Meses;
    } else if (periodo === "ano_atual") {
      matchPeriodo = t.data.startsWith(String(hoje.getFullYear()));
    }

    return matchTermo && matchCat && matchTipo && matchPeriodo;
  });

  filtradas.sort((a, b) => new Date(b.data) - new Date(a.data));
  renderizarTabelaTransacoes(filtradas);
}

function renderizarTabelaTransacoes(lista) {
  const tbody = document.getElementById("corpoTabelaTransacoes");
  const emptyState = document.getElementById("extratoVazio");
  const txtTotal = document.getElementById("txtTotalFiltrados");
  const subRec = document.getElementById("subtotalReceitas");
  const subDesp = document.getElementById("subtotalDespesas");

  tbody.innerHTML = "";

  const totalRec = lista.filter((t) => t.tipo === "receita").reduce((acc, t) => acc + t.valor, 0);
  const totalDesp = lista.filter((t) => t.tipo === "despesa").reduce((acc, t) => acc + t.valor, 0);

  txtTotal.textContent = `${lista.length} movimentaç${lista.length === 1 ? "ão encontrada" : "ões encontradas"}`;
  subRec.textContent = `Receitas: ${formatarMoeda(totalRec)}`;
  subDesp.textContent = `Despesas: ${formatarMoeda(totalDesp)}`;

  if (lista.length === 0) {
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";

  lista.forEach((t) => {
    const isReceita = t.tipo === "receita";
    const icone = obterIconeCategoria(t.tipo, t.categoria);

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${formatarDataBR(t.data)}</td>
      <td><strong>${escapeHtml(t.descricao)}</strong></td>
      <td>
        <span class="badge-tag">
          ${icone} ${escapeHtml(t.categoria)}
        </span>
      </td>
      <td>
        <span class="badge-tag ${isReceita ? "badge-type-rec" : "badge-type-desp"}">
          ${isReceita ? "↑ Receita" : "↓ Despesa"}
        </span>
      </td>
      <td class="text-right ${isReceita ? "text-success" : "text-danger"}" style="font-weight: 700;">
        ${isReceita ? "+" : "-"} ${formatarMoeda(t.valor)}
      </td>
      <td class="text-center">
        <div class="table-action-btns">
          <button class="btn-icon" title="Editar movimentação" onclick="editarTransacao('${t.id}')">
            ✏️
          </button>
          <button class="btn btn-sm btn-danger" style="padding: 4px 10px; font-size: 0.8rem;" title="Remover lançamento" onclick="solicitarExclusaoTransacao('${t.id}')">
            🗑️ Remover
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function limparFiltrosHistorico() {
  document.getElementById("filtroBuscaTexto").value = "";
  document.getElementById("filtroCategoria").value = "todas";
  document.getElementById("filtroTipo").value = "todos";
  document.getElementById("filtroPeriodo").value = "mes_atual";
  filtrarTransacoes();
  mostrarToast("Filtros do extrato redefinidos", "info");
}

function solicitarLimpezaTotal() {
  if (transacoes.length === 0) {
    mostrarToast("Não há lançamentos cadastrados para zerar.", "warning");
    return;
  }

  document.getElementById("confirmTitulo").textContent = "Zerar Todas as Movimentações";
  document.getElementById("confirmMensagem").textContent = `Deseja realmente apagar TODOS os registros (${transacoes.length} lançamentos entre entradas e saídas)? Esta ação limpará todo o histórico.`;

  document.getElementById("btnConfirmarAcao").onclick = () => {
    transacoes = [];
    salvarTransacoesStorage();
    atualizarTodaAplicacao();
    mostrarToast("Todas as movimentações foram apagadas com sucesso!", "info");
    fecharConfirmacao();
  };
  document.getElementById("modalConfirmacao").classList.add("show");
}

/* ============================================================
   6. CADASTRO / EDIÇÃO DE TRANSAÇÕES
   ============================================================ */
function configurarFormularioTransacao() {
  atualizarCategoriasPorTipo();
  const hoje = new Date().toISOString().split("T")[0];
  document.getElementById("transacaoData").value = hoje;
}

function atualizarCategoriasPorTipo() {
  const tipo = document.querySelector('input[name="transacaoTipo"]:checked').value;
  const select = document.getElementById("transacaoCategoria");
  select.innerHTML = "";

  const categorias = CATEGORIAS_CONFIG[tipo] || [];
  categorias.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat.nome;
    opt.textContent = `${cat.icone} ${cat.nome}`;
    select.appendChild(opt);
  });
}

function abrirModalTransacao(tipoPadrao = "despesa") {
  document.getElementById("formTransacao").reset();
  document.getElementById("transacaoId").value = "";
  document.getElementById("modalTransacaoTitulo").textContent = "Nova Movimentação";
  document.getElementById("btnSalvarTransacao").textContent = "Salvar Lançamento";

  popularSelectContasBancariasModal();
  const selectBanco = document.getElementById("transacaoContaBancaria");
  if (selectBanco) selectBanco.value = "";

  if (tipoPadrao === "receita") {
    document.getElementById("tipoReceita").checked = true;
  } else {
    document.getElementById("tipoDespesa").checked = true;
  }

  atualizarCategoriasPorTipo();

  const hoje = new Date().toISOString().split("T")[0];
  document.getElementById("transacaoData").value = hoje;
  limparErrosModalTransacao();

  document.getElementById("modalTransacao").classList.add("show");
}

function fecharModalTransacao() {
  document.getElementById("modalTransacao").classList.remove("show");
}

function salvarTransacao(event) {
  event.preventDefault();

  const id = document.getElementById("transacaoId").value;
  const tipo = document.querySelector('input[name="transacaoTipo"]:checked').value;
  const descricao = document.getElementById("transacaoDescricao").value.trim();
  const valor = parseFloat(document.getElementById("transacaoValor").value);
  const data = document.getElementById("transacaoData").value;
  const categoria = document.getElementById("transacaoCategoria").value;
  const contaBancariaId = document.getElementById("transacaoContaBancaria") ? document.getElementById("transacaoContaBancaria").value : "";

  let valido = true;
  limparErrosModalTransacao();

  if (!descricao || descricao.length < 2) {
    document.getElementById("erroDescricao").textContent = "Informe uma descrição válida (mínimo 2 letras).";
    valido = false;
  }

  if (isNaN(valor) || valor <= 0) {
    document.getElementById("erroValor").textContent = "Informe um valor positivo maior que zero.";
    valido = false;
  }

  if (!data) {
    document.getElementById("erroData").textContent = "Selecione uma data válida.";
    valido = false;
  }

  if (!valido) return;

  if (id) {
    const index = transacoes.findIndex((t) => t.id === id);
    if (index !== -1) {
      transacoes[index] = { id, tipo, descricao, valor, data, categoria, contaBancariaId };
      mostrarToast("Movimentação atualizada com sucesso!", "success");
    }
  } else {
    const nova = {
      id: "t_" + Date.now(),
      tipo,
      descricao,
      valor,
      data,
      categoria,
      contaBancariaId
    };
    transacoes.unshift(nova);
    mostrarToast("Movimentação cadastrada com sucesso!", "success");

    // Se vinculada a uma conta bancária, atualiza o saldo do banco
    if (contaBancariaId) {
      const b = contasBancarias.find((x) => x.id === contaBancariaId);
      if (b) {
        if (tipo === "receita") {
          b.saldo += valor;
        } else {
          b.saldo -= valor;
        }
        salvarContasBancariasStorage();
      }
    }

    // Dispara Notificação Chamativa (Entrada ou Saída de Dinheiro)
    if (tipo === "receita") {
      dispararNotificacaoChamativa("deposito", {
        valor: valor,
        descricao: descricao,
        categoria: categoria
      });
    } else {
      dispararNotificacaoChamativa("saque", {
        valor: valor,
        descricao: descricao,
        categoria: categoria
      });
    }
  }

  salvarTransacoesStorage();
  fecharModalTransacao();
  atualizarTodaAplicacao();
}

function editarTransacao(id) {
  const t = transacoes.find((item) => item.id === id);
  if (!t) return;

  popularSelectContasBancariasModal();
  document.getElementById("transacaoId").value = t.id;
  document.getElementById("transacaoDescricao").value = t.descricao;
  document.getElementById("transacaoValor").value = t.valor;
  document.getElementById("transacaoData").value = t.data;
  if (document.getElementById("transacaoContaBancaria")) {
    document.getElementById("transacaoContaBancaria").value = t.contaBancariaId || "";
  }

  if (t.tipo === "receita") {
    document.getElementById("tipoReceita").checked = true;
  } else {
    document.getElementById("tipoDespesa").checked = true;
  }

  atualizarCategoriasPorTipo();
  document.getElementById("transacaoCategoria").value = t.categoria;

  document.getElementById("modalTransacaoTitulo").textContent = "Editar Movimentação";
  document.getElementById("btnSalvarTransacao").textContent = "Salvar Alterações";
  limparErrosModalTransacao();

  document.getElementById("modalTransacao").classList.add("show");
}

function limparErrosModalTransacao() {
  document.getElementById("erroDescricao").textContent = "";
  document.getElementById("erroValor").textContent = "";
  document.getElementById("erroData").textContent = "";
}

function solicitarExclusaoTransacao(id) {
  const t = transacoes.find((item) => item.id === id);
  if (!t) return;

  transacaoIdParaExcluir = id;
  metaIdParaExcluir = null;

  document.getElementById("confirmTitulo").textContent = "Excluir Movimentação";
  document.getElementById("confirmMensagem").textContent = `Deseja realmente excluir o lançamento "${t.descricao}" no valor de ${formatarMoeda(t.valor)}?`;

  document.getElementById("btnConfirmarAcao").onclick = executarExclusaoTransacao;
  document.getElementById("modalConfirmacao").classList.add("show");
}

function executarExclusaoTransacao() {
  if (transacaoIdParaExcluir) {
    transacoes = transacoes.filter((t) => t.id !== transacaoIdParaExcluir);
    salvarTransacoesStorage();
    atualizarTodaAplicacao();
    mostrarToast("Movimentação excluída com sucesso!", "info");
    transacaoIdParaExcluir = null;
  }
  fecharConfirmacao();
}

/* ============================================================
   7. METAS FINANCEIRAS
   ============================================================ */
function renderizarMetas() {
  const container = document.getElementById("containerMetas");
  const emptyState = document.getElementById("metasVazia");
  container.innerHTML = "";

  if (metas.length === 0) {
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";

  metas.forEach((m) => {
    const perc = Math.min(Math.round((m.valorAtual / m.valorTotal) * 100), 100);
    const faltam = Math.max(m.valorTotal - m.valorAtual, 0);

    const card = document.createElement("div");
    card.className = "goal-card";
    card.innerHTML = `
      <div>
        <div class="goal-card-top">
          <div class="goal-title-box">
            <h3>🎯 ${escapeHtml(m.titulo)}</h3>
            <span>${m.dataLimite ? `Prazo estimado: ${formatarDataBR(m.dataLimite)}` : "Sem prazo definido"}</span>
          </div>
          <div class="table-action-btns">
            <button class="btn-icon" title="Editar meta" onclick="editarMeta('${m.id}')">✏️</button>
            <button class="btn-icon btn-icon-danger" title="Excluir meta" onclick="solicitarExclusaoMeta('${m.id}')">🗑️</button>
          </div>
        </div>

        <div class="goal-values">
          <div class="goal-current-val">${formatarMoeda(m.valorAtual)}</div>
          <div class="goal-target-val">Alvo: ${formatarMoeda(m.valorTotal)} (${perc}%)</div>
        </div>

        <div class="progress-bar-container">
          <div class="progress-bar ${perc >= 100 ? "badge-green" : ""}" style="width: ${perc}%;"></div>
        </div>

        <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px;">
          ${perc >= 100 ? "🎉 Parabéns! Meta alcançada com sucesso!" : `Restam ${formatarMoeda(faltam)} para atingir o objetivo.`}
        </p>
      </div>

      <div class="goal-actions">
        <button class="btn btn-sm btn-success btn-block" onclick="abrirModalAporte('${m.id}')">
          💰 + Guardar Dinheiro
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function abrirModalMeta() {
  document.getElementById("formMeta").reset();
  document.getElementById("metaId").value = "";
  document.getElementById("modalMetaTitulo").textContent = "Nova Meta Financeira";
  document.getElementById("erroMetaTitulo").textContent = "";
  document.getElementById("modalMeta").classList.add("show");
}

function fecharModalMeta() {
  document.getElementById("modalMeta").classList.remove("show");
}

function salvarMeta(event) {
  event.preventDefault();

  const id = document.getElementById("metaId").value;
  const titulo = document.getElementById("metaTitulo").value.trim();
  const valorTotal = parseFloat(document.getElementById("metaValorTotal").value);
  const valorAtual = parseFloat(document.getElementById("metaValorAtual").value) || 0;
  const dataLimite = document.getElementById("metaDataLimite").value;

  if (!titulo || titulo.length < 3) {
    document.getElementById("erroMetaTitulo").textContent = "Informe um título claro para a sua meta.";
    return;
  }

  if (isNaN(valorTotal) || valorTotal <= 0) {
    mostrarToast("O valor alvo da meta deve ser maior que zero.", "danger");
    return;
  }

  if (id) {
    const idx = metas.findIndex((m) => m.id === id);
    if (idx !== -1) {
      metas[idx] = { id, titulo, valorTotal, valorAtual, dataLimite };
      mostrarToast("Meta atualizada com sucesso!", "success");
    }
  } else {
    const novaMeta = {
      id: "m_" + Date.now(),
      titulo,
      valorTotal,
      valorAtual,
      dataLimite
    };
    metas.push(novaMeta);
    mostrarToast("Nova meta criada com sucesso!", "success");
  }

  salvarMetasStorage();
  fecharModalMeta();
  atualizarTodaAplicacao();
}

function editarMeta(id) {
  const m = metas.find((item) => item.id === id);
  if (!m) return;

  document.getElementById("metaId").value = m.id;
  document.getElementById("metaTitulo").value = m.titulo;
  document.getElementById("metaValorTotal").value = m.valorTotal;
  document.getElementById("metaValorAtual").value = m.valorAtual;
  document.getElementById("metaDataLimite").value = m.dataLimite || "";

  document.getElementById("modalMetaTitulo").textContent = "Editar Meta Financeira";
  document.getElementById("erroMetaTitulo").textContent = "";
  document.getElementById("modalMeta").classList.add("show");
}

function solicitarExclusaoMeta(id) {
  const m = metas.find((item) => item.id === id);
  if (!m) return;

  metaIdParaExcluir = id;
  transacaoIdParaExcluir = null;

  document.getElementById("confirmTitulo").textContent = "Excluir Meta Financeira";
  document.getElementById("confirmMensagem").textContent = `Deseja realmente remover a meta "${m.titulo}"? O progresso não poderá ser recuperado.`;

  document.getElementById("btnConfirmarAcao").onclick = executarExclusaoMeta;
  document.getElementById("modalConfirmacao").classList.add("show");
}

function executarExclusaoMeta() {
  if (metaIdParaExcluir) {
    metas = metas.filter((m) => m.id !== metaIdParaExcluir);
    salvarMetasStorage();
    atualizarTodaAplicacao();
    mostrarToast("Meta removida com sucesso!", "info");
    metaIdParaExcluir = null;
  }
  fecharConfirmacao();
}

function abrirModalAporte(metaId) {
  const m = metas.find((item) => item.id === metaId);
  if (!m) return;

  document.getElementById("formAporte").reset();
  document.getElementById("aporteMetaId").value = m.id;
  document.getElementById("aporteMetaNome").textContent = `Meta: ${m.titulo}`;
  document.getElementById("modalAporteMeta").classList.add("show");
}

function fecharModalAporte() {
  document.getElementById("modalAporteMeta").classList.remove("show");
}

function confirmarAporteMeta(event) {
  event.preventDefault();
  const metaId = document.getElementById("aporteMetaId").value;
  const valorAporte = parseFloat(document.getElementById("aporteValor").value);

  if (isNaN(valorAporte) || valorAporte <= 0) {
    mostrarToast("Digite um valor válido para guardar.", "danger");
    return;
  }

  const m = metas.find((item) => item.id === metaId);
  if (m) {
    m.valorAtual = (m.valorAtual || 0) + valorAporte;
    salvarMetasStorage();
    fecharModalAporte();
    atualizarTodaAplicacao();
    mostrarToast(`Excelente! ${formatarMoeda(valorAporte)} adicionados à meta "${m.titulo}".`, "success");

    // Dispara Notificação Chamativa de Depósito / Dinheiro Guardado
    dispararNotificacaoChamativa("deposito", {
      valor: valorAporte,
      descricao: `Guardado para a meta "${m.titulo}"`,
      categoria: "Investimentos"
    });
  }
}

/* ============================================================
   8. RELATÓRIOS, LIMITE DE GASTOS E ORÇAMENTO
   ============================================================ */
function renderizarRelatorios() {
  const transacoesMes = transacoes.filter((t) => t.data.startsWith(mesSelecionado));
  const despesasMes = transacoesMes
    .filter((t) => t.tipo === "despesa")
    .reduce((acc, t) => acc + t.valor, 0);

  document.getElementById("repLimiteDefinido").textContent = formatarMoeda(limiteGastosMensal);
  document.getElementById("repTotalGasto").textContent = formatarMoeda(despesasMes);

  const margem = limiteGastosMensal - despesasMes;
  const elMargem = document.getElementById("repMargemRestante");
  elMargem.textContent = formatarMoeda(margem);
  elMargem.className = `stat-num ${margem >= 0 ? "text-success" : "text-danger"}`;

  const barra = document.getElementById("repBarraProgressoLimite");
  const msgLimite = document.getElementById("repMensagemLimite");
  const percConsumido = limiteGastosMensal > 0 ? Math.round((despesasMes / limiteGastosMensal) * 100) : 0;

  barra.style.width = `${Math.min(percConsumido, 100)}%`;

  if (percConsumido >= 100) {
    barra.className = "progress-bar danger";
    msgLimite.textContent = `🚨 Limite excedido em ${formatarMoeda(Math.abs(margem))} (${percConsumido}% do teto utilizado). Reduza gastos urgentes!`;
  } else if (percConsumido >= 80) {
    barra.className = "progress-bar warning";
    msgLimite.textContent = `⚠️ Atenção: Você já utilizou ${percConsumido}% do orçamento estipulado para o mês.`;
  } else {
    barra.className = "progress-bar";
    msgLimite.textContent = `✅ Tudo sob controle! Você utilizou apenas ${percConsumido}% do seu limite mensal.`;
  }

  const somaCategorias = {};
  transacoesMes
    .filter((t) => t.tipo === "despesa")
    .forEach((t) => {
      somaCategorias[t.categoria] = (somaCategorias[t.categoria] || 0) + t.valor;
    });

  const rankingOrdenado = Object.entries(somaCategorias).sort((a, b) => b[1] - a[1]);
  const containerRanking = document.getElementById("listaRankingCategorias");
  containerRanking.innerHTML = "";

  if (rankingOrdenado.length === 0) {
    containerRanking.innerHTML = `<p class="text-muted" style="text-align: center; padding: 20px;">Nenhuma despesa neste mês.</p>`;
  } else {
    rankingOrdenado.forEach(([categoria, totalGasto]) => {
      const percRelativo = despesasMes > 0 ? Math.round((totalGasto / despesasMes) * 100) : 0;
      const icone = obterIconeCategoria("despesa", categoria);

      const div = document.createElement("div");
      div.className = "ranking-item";
      div.innerHTML = `
        <div class="ranking-header">
          <span><strong>${icone} ${categoria}</strong></span>
          <span><strong>${formatarMoeda(totalGasto)}</strong> (${percRelativo}%)</span>
        </div>
        <div class="ranking-bar-bg">
          <div class="ranking-bar-fill" style="width: ${percRelativo}%;"></div>
        </div>
      `;
      containerRanking.appendChild(div);
    });
  }

  renderizarGraficoRelatorioPizza(rankingOrdenado, despesasMes);
}

function renderizarGraficoRelatorioPizza(rankingOrdenado, totalGeral) {
  const ctx = document.getElementById("chartRelatorioPizza");
  if (!ctx) return;

  if (rankingOrdenado.length === 0) {
    if (chartRelatorioPizzaInstancia) chartRelatorioPizzaInstancia.destroy();
    return;
  }

  const labels = rankingOrdenado.map((item) => item[0]);
  const dados = rankingOrdenado.map((item) => item[1]);
  const cores = labels.map((cat) => {
    const config = CATEGORIAS_CONFIG.despesa.find((c) => c.nome === cat);
    return config ? config.cor : "#64748b";
  });

  if (chartRelatorioPizzaInstancia) {
    chartRelatorioPizzaInstancia.destroy();
  }

  chartRelatorioPizzaInstancia = new Chart(ctx, {
    type: "pie",
    data: {
      labels: labels,
      datasets: [
        {
          data: dados,
          backgroundColor: cores,
          borderWidth: 2,
          borderColor: "#fff"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "right", labels: { boxWidth: 12, padding: 10 } },
        tooltip: {
          callbacks: {
            label: function (ctx) {
              const val = ctx.raw || 0;
              const perc = Math.round((val / totalGeral) * 100);
              return ` ${ctx.label}: ${formatarMoeda(val)} (${perc}%)`;
            }
          }
        }
      }
    }
  });
}

function abrirModalLimite() {
  document.getElementById("inputLimiteMensal").value = limiteGastosMensal;
  document.getElementById("modalLimite").classList.add("show");
}

function fecharModalLimite() {
  document.getElementById("modalLimite").classList.remove("show");
}

function salvarLimiteGastos(event) {
  event.preventDefault();
  const novoLimite = parseFloat(document.getElementById("inputLimiteMensal").value);

  if (isNaN(novoLimite) || novoLimite < 0) {
    mostrarToast("Digite um valor válido para o limite.", "danger");
    return;
  }

  limiteGastosMensal = novoLimite;
  salvarLimiteStorage();
  fecharModalLimite();
  atualizarTodaAplicacao();
  mostrarToast(`Novo teto de gastos estipulado em ${formatarMoeda(limiteGastosMensal)}!`, "success");
}

/* ============================================================
   9. DICAS INTELIGENTES E DIAGNÓSTICO
   ============================================================ */
function renderizarDicas() {
  const containerDiagnostico = document.getElementById("conteudoDiagnostico");
  const badgeSaude = document.getElementById("badgeSaudeFinanceira");
  const gridDicas = document.getElementById("gridDicasPraticas");

  const transacoesMes = transacoes.filter((t) => t.data.startsWith(mesSelecionado));
  const receitasMes = transacoesMes
    .filter((t) => t.tipo === "receita")
    .reduce((acc, t) => acc + t.valor, 0);

  const despesasMes = transacoesMes
    .filter((t) => t.tipo === "despesa")
    .reduce((acc, t) => acc + t.valor, 0);

  const sobra = receitasMes - despesasMes;

  const somaPorCategoria = {};
  transacoesMes
    .filter((t) => t.tipo === "despesa")
    .forEach((t) => {
      somaPorCategoria[t.categoria] = (somaPorCategoria[t.categoria] || 0) + t.valor;
    });

  const sortedCats = Object.entries(somaPorCategoria).sort((a, b) => b[1] - a[1]);
  const maiorCategoria = sortedCats.length > 0 ? sortedCats[0] : null;

  let diagnosticoTexto = "";
  let badgeTexto = "Saúde Estável";
  let badgeClasse = "badge-green";

  if (receitasMes === 0 && despesasMes === 0) {
    badgeTexto = "Sem Dados";
    badgeClasse = "badge-green";
    diagnosticoTexto = `<p>Cadastre suas receitas e despesas deste mês para que nosso algoritmo gere um raio-x financeiro detalhado.</p>`;
  } else if (despesasMes > receitasMes) {
    badgeTexto = "⚠️ Déficit Financeiro";
    badgeClasse = "text-danger";
    diagnosticoTexto = `
      <p>Neste mês de <strong>${obterNomeMes(mesSelecionado)}</strong>, suas despesas superaram suas receitas em <strong>${formatarMoeda(Math.abs(sobra))}</strong>.</p>
      <div class="diagnosis-highlight">
        <strong>Recomendação de Emergência:</strong> Evite compras no cartão de crédito nas próximas semanas e reduza despesas variáveis para reequilibrar o caixa.
      </div>
    `;
  } else {
    const percPoupado = receitasMes > 0 ? Math.round((sobra / receitasMes) * 100) : 0;
    if (percPoupado >= 30) {
      badgeTexto = "🌟 Excelente Poupador";
      badgeClasse = "badge-green";
      diagnosticoTexto = `
        <p>Sensacional! Você está economizando <strong>${percPoupado}%</strong> da sua renda neste mês (<strong>${formatarMoeda(sobra)}</strong> livres).</p>
        <div class="diagnosis-highlight">
          <strong>Oportunidade:</strong> Esse é o momento ideal para direcionar esses recursos para suas <strong>Metas Financeiras</strong> ou investimentos.
        </div>
      `;
    } else {
      badgeTexto = "⚖️ Equilibrado";
      badgeClasse = "badge-green";
      diagnosticoTexto = `
        <p>Você manteve o saldo positivo em <strong>${formatarMoeda(sobra)}</strong> (${percPoupado}% poupado). Porém, há espaço para otimizar custos fixos e aumentar sua margem.</p>
      `;
    }
  }

  if (maiorCategoria) {
    const percMaior = Math.round((maiorCategoria[1] / despesasMes) * 100);
    diagnosticoTexto += `
      <p style="margin-top: 12px;">
        📌 <strong>Maior categoria de despesa:</strong> <strong>${maiorCategoria[0]}</strong> consumiu <strong>${formatarMoeda(maiorCategoria[1])}</strong> (${percMaior}% do total gasto no mês).
      </p>
    `;
  }

  badgeSaude.textContent = badgeTexto;
  containerDiagnostico.innerHTML = diagnosticoTexto;

  gridDicas.innerHTML = "";

  const dicas = [
    {
      icone: "🎯",
      titulo: "Aplique a Regra 50-30-20",
      descricao: "Divida seu salário em: 50% para necessidades básicas (Moradia, Saúde, Alimentação), 30% para desejos pessoais (Lazer) e 20% para Metas e Investimentos."
    },
    {
      icone: "🛒",
      titulo: "Pesquisa Prévia e Lista de Compras",
      descricao: "Planejar as compras de supermercado com antecedência pode reduzir seus custos com alimentação em até 25% no mês."
    },
    {
      icone: "🔍",
      titulo: "Auditoria de Assinaturas e Serviços",
      descricao: "Cancele mensalidades de aplicativos ou serviços que você raramente usa. Pequenas economias somam mais de R$ 1.200 por ano."
    },
    {
      icone: "🛡️",
      titulo: "Construa sua Reserva de Emergência",
      descricao: "Guarde o equivalente a 3 a 6 meses do seu custo de vida para imprevistos, evitando empréstimos e juros altos."
    },
    {
      icone: "💳",
      titulo: "Cuidado com o Cartão de Crédito",
      descricao: "O parcelamento acumulado compromete meses futuros. Priorize comprar à vista ou com dinheiro previamente guardado."
    },
    {
      icone: "📈",
      titulo: "Pague-se Primeiro",
      descricao: "Ao receber seu salário, separe imediatamente o valor das suas metas antes de começar a gastar com outras coisas."
    }
  ];

  dicas.forEach((d) => {
    const div = document.createElement("div");
    div.className = "tip-card";
    div.innerHTML = `
      <div class="tip-icon">${d.icone}</div>
      <div class="tip-body">
        <h4>${d.titulo}</h4>
        <p>${d.descricao}</p>
      </div>
    `;
    gridDicas.appendChild(div);
  });
}

/* ============================================================
   10. MODAL DE CONFIRMAÇÃO & TOASTS
   ============================================================ */
function fecharConfirmacao() {
  document.getElementById("modalConfirmacao").classList.remove("show");
  transacaoIdParaExcluir = null;
  metaIdParaExcluir = null;
}

function mostrarToast(mensagem, tipo = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;

  let icone = "ℹ️";
  if (tipo === "success") icone = "✅";
  if (tipo === "danger") icone = "❌";
  if (tipo === "warning") icone = "⚠️";

  toast.innerHTML = `<span>${icone}</span> <span>${escapeHtml(mensagem)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse";
    setTimeout(() => {
      toast.remove();
    }, 280);
  }, 3500);
}

/* ============================================================
   11. FUNÇÕES UTILITÁRIAS
   ============================================================ */
function formatarMoeda(valor) {
  if (isNaN(valor)) valor = 0;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(valor);
}

function formatarDataBR(dataString) {
  if (!dataString) return "--/--/----";
  const partes = dataString.split("-");
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }
  return dataString;
}

function obterNomeMes(anoMes) {
  if (!anoMes) return "";
  const [ano, mes] = anoMes.split("-");
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];
  const idx = parseInt(mes, 10) - 1;
  return `${meses[idx]} de ${ano}`;
}

function obterIconeCategoria(tipo, categoriaNome) {
  const lista = CATEGORIAS_CONFIG[tipo] || [];
  const cat = lista.find((c) => c.nome === categoriaNome);
  if (cat) return cat.icone;
  return tipo === "receita" ? "💰" : "📦";
}

function escapeHtml(texto) {
  if (!texto) return "";
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

/* ============================================================
   12. SISTEMA DE AUTENTICAÇÃO E CADASTRO DE USUÁRIO
   ============================================================ */

function inicializarAutenticacao() {
  const salvo = localStorage.getItem(STORAGE_KEY_USUARIO_LOGADO);
  if (salvo) {
    try {
      usuarioLogado = JSON.parse(salvo);
    } catch (e) {
      usuarioLogado = null;
      localStorage.removeItem(STORAGE_KEY_USUARIO_LOGADO);
    }
  } else {
    usuarioLogado = null;
  }

  atualizarInterfaceUsuario();

  // Configura máscara de telefone no formulário de cadastro
  const inputTel = document.getElementById("cadTelefone");
  if (inputTel) {
    inputTel.addEventListener("input", aplicarMascaraTelefone);
  }

  // Fecha o modal ao clicar fora (no backdrop)
  const modalAuth = document.getElementById("modalAuth");
  if (modalAuth) {
    modalAuth.addEventListener("click", (e) => {
      if (e.target === modalAuth) {
        fecharModalAuth();
      }
    });
  }

  const modalBanco = document.getElementById("modalVincularBanco");
  if (modalBanco) {
    modalBanco.addEventListener("click", (e) => {
      if (e.target === modalBanco) {
        fecharModalVincularBanco();
      }
    });
  }
}

function atualizarInterfaceUsuario() {
  const btnAbrirAuth = document.getElementById("btnAbrirAuth");
  const userLoggedInfo = document.getElementById("userLoggedInfo");
  const userAvatar = document.getElementById("userAvatar");
  const userGreetingName = document.getElementById("userGreetingName");

  if (!btnAbrirAuth || !userLoggedInfo) return;

  if (usuarioLogado && usuarioLogado.nome) {
    btnAbrirAuth.style.display = "none";
    userLoggedInfo.style.display = "inline-flex";

    const primeiroNome = usuarioLogado.nome.trim().split(" ")[0];
    const inicial = primeiroNome.charAt(0).toUpperCase();

    if (userAvatar) userAvatar.textContent = inicial;
    if (userGreetingName) userGreetingName.textContent = primeiroNome;
  } else {
    btnAbrirAuth.style.display = "inline-flex";
    userLoggedInfo.style.display = "none";
  }
}

function abrirModalAuth(modo = "login") {
  limparErrosAuth();
  alternarAbaAuth(modo);
  const modal = document.getElementById("modalAuth");
  if (modal) {
    modal.classList.add("show");
  }
}

function fecharModalAuth() {
  const modal = document.getElementById("modalAuth");
  if (modal) {
    modal.classList.remove("show");
  }
  limparErrosAuth();
}

function alternarAbaAuth(modo) {
  limparErrosAuth();
  const titulo = document.getElementById("modalAuthTitulo");
  const tabLogin = document.getElementById("tabAuthLogin");
  const tabCadastro = document.getElementById("tabAuthCadastro");
  const tabRecuperar = document.getElementById("tabAuthRecuperar");
  const formLogin = document.getElementById("formLogin");
  const formCadastro = document.getElementById("formCadastro");
  const formRecuperar = document.getElementById("formRecuperar");

  [tabLogin, tabCadastro, tabRecuperar].forEach((tab) => tab && tab.classList.remove("active"));
  [formLogin, formCadastro, formRecuperar].forEach((form) => form && (form.style.display = "none"));

  if (modo === "login") {
    if (titulo) titulo.textContent = "Acesse sua Conta";
    if (tabLogin) tabLogin.classList.add("active");
    if (formLogin) formLogin.style.display = "block";
  } else if (modo === "cadastro") {
    if (titulo) titulo.textContent = "Criar Nova Conta";
    if (tabCadastro) tabCadastro.classList.add("active");
    if (formCadastro) formCadastro.style.display = "block";
  } else if (modo === "recuperar") {
    if (titulo) titulo.textContent = "Recuperar Acesso à Conta";
    if (tabRecuperar) tabRecuperar.classList.add("active");
    if (formRecuperar) formRecuperar.style.display = "block";
  }
}

function limparErrosAuth() {
  const ids = [
    "erroLoginEmail",
    "erroLoginSenha",
    "erroCadNome",
    "erroCadEmail",
    "erroCadTelefone",
    "erroCadDataNascimento",
    "erroCadSenha",
    "erroCadConfirmaSenha",
    "erroRecuperarEmail",
    "erroRecuperarCodigo",
    "erroRecuperarNovaSenha",
    "erroRecuperarConfirmaSenha"
  ];
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
}

function obterUsuariosCadastrados() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_USUARIOS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function salvarUsuariosCadastrados(lista) {
  localStorage.setItem(STORAGE_KEY_USUARIOS, JSON.stringify(lista));
}

function aplicarMascaraTelefone(e) {
  let v = e.target.value.replace(/\D/g, "");
  if (v.length > 11) v = v.substring(0, 11);

  if (v.length > 10) {
    v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  } else if (v.length > 6) {
    v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
  } else if (v.length > 2) {
    v = v.replace(/^(\d{2})(\d{0,5})$/, "($1) $2");
  } else if (v.length > 0) {
    v = v.replace(/^(\d*)$/, "($1");
  }
  e.target.value = v;
}

function executarCadastro(event) {
  event.preventDefault();
  limparErrosAuth();

  const nomeInput = document.getElementById("cadNome");
  const emailInput = document.getElementById("cadEmail");
  const telInput = document.getElementById("cadTelefone");
  const nascInput = document.getElementById("cadDataNascimento");
  const senhaInput = document.getElementById("cadSenha");
  const confirmaSenhaInput = document.getElementById("cadConfirmaSenha");

  const nome = (nomeInput ? nomeInput.value : "").trim();
  const email = (emailInput ? emailInput.value : "").trim().toLowerCase();
  const telefone = (telInput ? telInput.value : "").trim();
  const nascimento = nascInput ? nascInput.value : "";
  const senha = senhaInput ? senhaInput.value : "";
  const confirmaSenha = confirmaSenhaInput ? confirmaSenhaInput.value : "";

  let temErro = false;

  if (nome.length < 3) {
    const el = document.getElementById("erroCadNome");
    if (el) el.textContent = "Informe seu nome completo (pelo menos 3 letras).";
    temErro = true;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    const el = document.getElementById("erroCadEmail");
    if (el) el.textContent = "Informe um e-mail válido.";
    temErro = true;
  }

  const telDigitos = telefone.replace(/\D/g, "");
  if (telDigitos.length < 10) {
    const el = document.getElementById("erroCadTelefone");
    if (el) el.textContent = "Informe um telefone válido com DDD (mínimo 10 dígitos).";
    temErro = true;
  }

  // Verificação de Idade (Mínimo 18 anos)
  if (!nascimento) {
    const el = document.getElementById("erroCadDataNascimento");
    if (el) el.textContent = "Informe sua data de nascimento.";
    temErro = true;
  } else {
    const hoje = new Date();
    const dataNasc = new Date(nascimento);
    let idade = hoje.getFullYear() - dataNasc.getFullYear();
    const m = hoje.getMonth() - dataNasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < dataNasc.getDate())) {
      idade--;
    }
    if (idade < 18) {
      const el = document.getElementById("erroCadDataNascimento");
      if (el) el.textContent = `Você tem ${idade} anos. É necessário ter pelo menos 18 anos para criar uma conta financeira.`;
      temErro = true;
    }
  }

  if (senha.length < 6) {
    const el = document.getElementById("erroCadSenha");
    if (el) el.textContent = "A senha deve ter pelo menos 6 caracteres.";
    temErro = true;
  }

  if (senha !== confirmaSenha) {
    const el = document.getElementById("erroCadConfirmaSenha");
    if (el) el.textContent = "As senhas não coincidem.";
    temErro = true;
  }

  if (temErro) return;

  const usuarios = obterUsuariosCadastrados();
  const jaExiste = usuarios.some((u) => u.email.toLowerCase() === email);
  if (jaExiste) {
    const el = document.getElementById("erroCadEmail");
    if (el) el.textContent = "Este e-mail já está cadastrado em outra conta.";
    return;
  }

  const novoUsuario = {
    id: "usr_" + Date.now(),
    nome: nome,
    email: email,
    telefone: telefone,
    dataNascimento: nascimento,
    senha: senha,
    criadoEm: new Date().toISOString()
  };

  usuarios.push(novoUsuario);
  salvarUsuariosCadastrados(usuarios);

  // Autentica o usuário automaticamente
  usuarioLogado = {
    id: novoUsuario.id,
    nome: novoUsuario.nome,
    email: novoUsuario.email,
    telefone: novoUsuario.telefone,
    dataNascimento: novoUsuario.dataNascimento
  };
  localStorage.setItem(STORAGE_KEY_USUARIO_LOGADO, JSON.stringify(usuarioLogado));

  // Carrega o armazenamento isolado e limpo desta nova conta
  carregarDadosStorage();

  // Limpa campos do formulário
  if (nomeInput) nomeInput.value = "";
  if (emailInput) emailInput.value = "";
  if (telInput) telInput.value = "";
  if (nascInput) nascInput.value = "";
  if (senhaInput) senhaInput.value = "";
  if (confirmaSenhaInput) confirmaSenhaInput.value = "";

  fecharModalAuth();
  atualizarInterfaceUsuario();
  atualizarTodaAplicacao();
  mostrarToast(`Conta criada com sucesso! Bem-vindo(a), ${novoUsuario.nome.split(" ")[0]}!`, "success");
}

function executarLogin(event) {
  event.preventDefault();
  limparErrosAuth();

  const emailInput = document.getElementById("loginEmail");
  const senhaInput = document.getElementById("loginSenha");

  const email = (emailInput ? emailInput.value : "").trim().toLowerCase();
  const senha = senhaInput ? senhaInput.value : "";

  let temErro = false;
  if (!email) {
    const el = document.getElementById("erroLoginEmail");
    if (el) el.textContent = "Informe seu e-mail.";
    temErro = true;
  }
  if (!senha) {
    const el = document.getElementById("erroLoginSenha");
    if (el) el.textContent = "Informe sua senha.";
    temErro = true;
  }
  if (temErro) return;

  const usuarios = obterUsuariosCadastrados();
  const usuario = usuarios.find((u) => u.email.toLowerCase() === email);

  if (!usuario) {
    const el = document.getElementById("erroLoginEmail");
    if (el) el.textContent = "Conta não encontrada com este e-mail.";
    return;
  }

  if (usuario.senha !== senha) {
    const el = document.getElementById("erroLoginSenha");
    if (el) el.textContent = "Senha incorreta. Verifique e tente novamente.";
    return;
  }

  usuarioLogado = {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone,
    dataNascimento: usuario.dataNascimento
  };
  localStorage.setItem(STORAGE_KEY_USUARIO_LOGADO, JSON.stringify(usuarioLogado));

  // Carrega os dados específicos e isolados desta conta
  carregarDadosStorage();

  if (emailInput) emailInput.value = "";
  if (senhaInput) senhaInput.value = "";

  fecharModalAuth();
  atualizarInterfaceUsuario();
  atualizarTodaAplicacao();
  mostrarToast(`Bem-vindo(a) de volta, ${usuario.nome.split(" ")[0]}!`, "success");
}

function fazerLogout() {
  usuarioLogado = null;
  localStorage.removeItem(STORAGE_KEY_USUARIO_LOGADO);
  carregarDadosStorage();
  atualizarInterfaceUsuario();
  atualizarTodaAplicacao();
  mostrarToast("Você saiu da conta.", "info");
}

// Geração de Código de 6 Dígitos para Recuperação de Conta
function gerarCodigoRecuperacao() {
  const emailInput = document.getElementById("recuperarEmail");
  const email = (emailInput ? emailInput.value : "").trim().toLowerCase();
  const erroEl = document.getElementById("erroRecuperarEmail");
  if (erroEl) erroEl.textContent = "";

  if (!email) {
    if (erroEl) erroEl.textContent = "Digite seu e-mail cadastrado primeiro.";
    return;
  }

  const usuarios = obterUsuariosCadastrados();
  const usuario = usuarios.find((u) => u.email.toLowerCase() === email);

  if (!usuario) {
    if (erroEl) erroEl.textContent = "Nenhuma conta cadastrada com este e-mail.";
    return;
  }

  // Gera código aleatório de 6 dígitos
  const codigo = Math.floor(100000 + Math.random() * 900000).toString();
  recuperacaoAtiva = {
    email: email,
    codigo: codigo,
    expiraEm: Date.now() + 10 * 60 * 1000 // 10 minutos
  };

  const box = document.getElementById("boxCodigoRecuperacao");
  const txt = document.getElementById("txtCodigoGerado");
  if (box && txt) {
    txt.textContent = codigo;
    box.style.display = "block";
  }

  mostrarToast(`Código gerado: ${codigo}. Preencha abaixo para redefinir!`, "success");
  tocarSomChamativo("deposito");
}

function executarRecuperacaoConta(event) {
  event.preventDefault();
  const erroCodigo = document.getElementById("erroRecuperarCodigo");
  const erroSenha = document.getElementById("erroRecuperarNovaSenha");
  const erroConfirma = document.getElementById("erroRecuperarConfirmaSenha");
  if (erroCodigo) erroCodigo.textContent = "";
  if (erroSenha) erroSenha.textContent = "";
  if (erroConfirma) erroConfirma.textContent = "";

  const email = document.getElementById("recuperarEmail")?.value.trim().toLowerCase();
  const codigoDigitado = document.getElementById("recuperarCodigo")?.value.trim();
  const novaSenha = document.getElementById("recuperarNovaSenha")?.value;
  const confirmaSenha = document.getElementById("recuperarConfirmaSenha")?.value;

  if (!recuperacaoAtiva || recuperacaoAtiva.email !== email) {
    if (erroCodigo) erroCodigo.textContent = "Clique em 'Gerar Código' primeiro para este e-mail.";
    return;
  }

  if (Date.now() > recuperacaoAtiva.expiraEm) {
    if (erroCodigo) erroCodigo.textContent = "Este código expirou. Gere um novo código.";
    return;
  }

  if (codigoDigitado !== recuperacaoAtiva.codigo) {
    if (erroCodigo) erroCodigo.textContent = "Código incorreto. Digite o código de 6 dígitos gerado.";
    return;
  }

  if (novaSenha.length < 6) {
    if (erroSenha) erroSenha.textContent = "A nova senha deve ter pelo menos 6 caracteres.";
    return;
  }

  if (novaSenha !== confirmaSenha) {
    if (erroConfirma) erroConfirma.textContent = "As senhas não coincidem.";
    return;
  }

  // Atualiza senha do usuário
  const usuarios = obterUsuariosCadastrados();
  const usuario = usuarios.find((u) => u.email.toLowerCase() === email);
  if (usuario) {
    usuario.senha = novaSenha;
    salvarUsuariosCadastrados(usuarios);
  }

  recuperacaoAtiva = null;
  document.getElementById("formRecuperar")?.reset();
  const box = document.getElementById("boxCodigoRecuperacao");
  if (box) box.style.display = "none";

  mostrarToast("Senha redefinida com sucesso! Faça login com a nova senha.", "success");
  alternarAbaAuth("login");
  const loginEmail = document.getElementById("loginEmail");
  if (loginEmail) loginEmail.value = email;
}

/* ============================================================
   15. CONTAS BANCÁRIAS (OPEN FINANCE)
   ============================================================ */

function renderizarContasBancarias() {
  const container = document.getElementById("gridContasBancarias");
  if (!container) return;
  container.innerHTML = "";

  if (contasBancarias.length === 0) {
    container.innerHTML = `
      <div class="bank-empty-state" style="grid-column: 1 / -1;">
        <p style="font-size: 1.05rem; font-weight: 700; margin-bottom: 6px;">Nenhuma conta bancária vinculada.</p>
        <p style="font-size: 0.88rem; margin-bottom: 16px;">Conecte seus bancos (Nubank, Itaú, Bradesco, etc.) para sincronizar saldos e movimentações.</p>
        <button class="btn btn-primary btn-sm" onclick="abrirModalVincularBanco()">
          <span class="icon">+</span> Conectar Meu Primeiro Banco
        </button>
      </div>
    `;
    return;
  }

  contasBancarias.forEach((b) => {
    const config = BANCOS_CONFIG[b.instituicao] || BANCOS_CONFIG["Outro"];
    const card = document.createElement("div");
    card.className = "bank-card";
    card.style.background = `linear-gradient(135deg, ${config.cor}, #0f172a)`;

    card.innerHTML = `
      <div class="bank-card-header">
        <div class="bank-card-name">
          <span>${config.icone}</span>
          <span>${escapeHtml(b.instituicao)}</span>
        </div>
        <span class="bank-card-badge">🟢 Open Finance</span>
      </div>
      <div class="bank-card-middle">
        <div class="bank-card-type">${escapeHtml(b.tipoConta)}</div>
        <div class="bank-card-balance">${formatarMoeda(b.saldo)}</div>
      </div>
      <div class="bank-card-footer">
        <span>Ag: ${escapeHtml(b.agencia || "0001")} • Conta/Pix: ${escapeHtml(b.conta)}</span>
        <button class="bank-card-btn-delete" onclick="solicitarExclusaoBanco('${b.id}')" title="Desconectar banco">✕ Desconectar</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function popularSelectContasBancariasModal() {
  const select = document.getElementById("transacaoContaBancaria");
  if (!select) return;
  select.innerHTML = '<option value="">Nenhuma (Dinheiro em Espécie / Carteira)</option>';
  contasBancarias.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = `${b.instituicao} (${b.tipoConta}) - Saldo: ${formatarMoeda(b.saldo)}`;
    select.appendChild(opt);
  });
}

function abrirModalVincularBanco(bancoId = null) {
  const modal = document.getElementById("modalVincularBanco");
  const form = document.getElementById("formVincularBanco");
  if (form) form.reset();

  const erroInst = document.getElementById("erroBancoInstituicao");
  const erroSaldo = document.getElementById("erroBancoSaldo");
  const erroConta = document.getElementById("erroBancoConta");
  if (erroInst) erroInst.textContent = "";
  if (erroSaldo) erroSaldo.textContent = "";
  if (erroConta) erroConta.textContent = "";

  document.getElementById("bancoId").value = bancoId || "";

  if (modal) modal.classList.add("show");
}

function fecharModalVincularBanco() {
  const modal = document.getElementById("modalVincularBanco");
  if (modal) modal.classList.remove("show");
}

function salvarContaBancaria(event) {
  event.preventDefault();

  const id = document.getElementById("bancoId").value;
  const instituicao = document.getElementById("bancoInstituicao").value;
  const tipoConta = document.getElementById("bancoTipoConta").value;
  const saldoInicial = parseFloat(document.getElementById("bancoSaldoInicial").value);
  const agencia = document.getElementById("bancoAgencia").value.trim();
  const conta = document.getElementById("bancoConta").value.trim();

  let valido = true;
  if (!instituicao) {
    document.getElementById("erroBancoInstituicao").textContent = "Selecione a instituição financeira.";
    valido = false;
  }
  if (isNaN(saldoInicial)) {
    document.getElementById("erroBancoSaldo").textContent = "Informe um saldo válido.";
    valido = false;
  }
  if (!conta || conta.length < 2) {
    document.getElementById("erroBancoConta").textContent = "Informe o número da conta ou chave Pix.";
    valido = false;
  }

  if (!valido) return;

  if (id) {
    const idx = contasBancarias.findIndex((b) => b.id === id);
    if (idx !== -1) {
      contasBancarias[idx].instituicao = instituicao;
      contasBancarias[idx].tipoConta = tipoConta;
      contasBancarias[idx].saldo = saldoInicial;
      contasBancarias[idx].agencia = agencia;
      contasBancarias[idx].conta = conta;
      mostrarToast("Conta bancária atualizada!", "success");
    }
  } else {
    const nova = {
      id: "bnk_" + Date.now(),
      instituicao,
      tipoConta,
      saldo: saldoInicial,
      agencia: agencia || "0001",
      conta,
      conectadoEm: new Date().toISOString()
    };
    contasBancarias.push(nova);
    mostrarToast(`Conta do ${instituicao} vinculada com sucesso!`, "success");

    if (saldoInicial > 0) {
      dispararNotificacaoChamativa("deposito", {
        valor: saldoInicial,
        descricao: `Conexão Open Finance: ${instituicao}`
      });
    }
  }

  salvarContasBancariasStorage();
  fecharModalVincularBanco();
  atualizarTodaAplicacao();
}

function solicitarExclusaoBanco(id) {
  const b = contasBancarias.find((x) => x.id === id);
  if (!b) return;

  document.getElementById("confirmTitulo").textContent = "Desconectar Conta Bancária";
  document.getElementById("confirmMensagem").textContent = `Deseja realmente desconectar a conta do ${b.instituicao} (${b.conta})?`;

  document.getElementById("btnConfirmarAcao").onclick = () => {
    contasBancarias = contasBancarias.filter((x) => x.id !== id);
    salvarContasBancariasStorage();
    atualizarTodaAplicacao();
    fecharConfirmacao();
    mostrarToast("Conta bancária desconectada.", "info");
  };

  document.getElementById("modalConfirmacao").classList.add("show");
}

/* ============================================================
   13. SUPORTE A PWA (PROGRESSIVE WEB APP) & SERVICE WORKER
   ============================================================ */

let deferredInstallPrompt = null;

function inicializarPWA() {
  // Registro do Service Worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => {
          console.log("[PWA] Service Worker registrado com sucesso. Escopo:", reg.scope);
        })
        .catch((err) => {
          console.warn("[PWA] Falha ao registrar Service Worker:", err);
        });
    });
  }

  // Intercepta o evento nativo de instalação do navegador
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;

    const btnInstalar = document.getElementById("btnInstalarPwa");
    if (btnInstalar) {
      btnInstalar.style.display = "inline-flex";
    }
  });

  // Evento disparado quando o app é instalado com sucesso
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    const btnInstalar = document.getElementById("btnInstalarPwa");
    if (btnInstalar) {
      btnInstalar.style.display = "none";
    }
    mostrarToast("PoupaMais instalado com sucesso no seu dispositivo!", "success");
  });
}

function acionarInstalacaoPwa() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === "accepted") {
        mostrarToast("Iniciando instalação do aplicativo...", "info");
      }
      deferredInstallPrompt = null;
      const btnInstalar = document.getElementById("btnInstalarPwa");
      if (btnInstalar) {
        btnInstalar.style.display = "none";
      }
    });
  } else {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if (isIOS) {
      mostrarToast("Para instalar no iPhone/iPad: toque em Compartilhar e selecione 'Adicionar à Tela de Início'.", "info");
    } else {
      mostrarToast("Para instalar: abra o menu do seu navegador (⋮) e clique em 'Instalar aplicativo'.", "info");
    }
  }
}

// Processa atalhos de ações vindos de shortcuts da PWA
function processarAcoesUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  const acao = urlParams.get("action");
  if (acao === "nova-despesa") {
    setTimeout(() => abrirModalTransacao("despesa"), 400);
  } else if (acao === "nova-receita") {
    setTimeout(() => abrirModalTransacao("receita"), 400);
  }
}

/* ============================================================
   14. SISTEMA DE NOTIFICAÇÕES CHAMATIVAS (PUSH & ALERTAS VISUAIS/SONOROS)
   ============================================================ */

let audioCtx = null;

function inicializarAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Síntese de som chamativo sem arquivos externos (Web Audio API)
function tocarSomChamativo(tipo) {
  try {
    inicializarAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;

    if (tipo === "deposito") {
      // Som alegre de moedas / cash register (3 notas rápidas ascendentes)
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = "sine";
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.setValueAtTime(880, now + 0.1); // A5

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(1174.66, now + 0.18); // D6

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc1.stop(now + 0.18);
      osc2.start(now + 0.18);
      osc2.stop(now + 0.6);

    } else if (tipo === "saque") {
      // Som de aviso de saída / débito
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.3);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 0.35);

    } else if (tipo === "divida") {
      // Som chamativo de alerta urgente (duplo bipe de atenção)
      for (let i = 0; i < 2; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + (i * 0.18);

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(750, start);
        osc.frequency.linearRampToValueAtTime(950, start + 0.12);

        gain.gain.setValueAtTime(0.22, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(start);
        osc.stop(start + 0.14);
      }
    }
  } catch (err) {
    console.warn("Áudio não reproduzido:", err);
  }
}

// Inicializa o botão e estados de notificação
function inicializarSistemaNotificacoes() {
  atualizarBotaoNotificacoes();

  // Verifica dívidas automaticamente após 2.5 segundos do carregamento da página
  setTimeout(() => {
    acionarLembreteDividas(false);
  }, 2500);
}

function atualizarBotaoNotificacoes() {
  const btn = document.getElementById("btnNotificacoes");
  const txt = document.getElementById("txtBtnNotificacoes");
  if (!btn || !txt) return;

  if ("Notification" in window) {
    if (Notification.permission === "granted") {
      btn.classList.add("ativa");
      txt.textContent = "Notificações Ativas";
      btn.title = "Notificações ativadas com sucesso!";
    } else if (Notification.permission === "denied") {
      btn.classList.remove("ativa");
      txt.textContent = "Notificações Bloqueadas";
      btn.title = "Você bloqueou as notificações nas opções do navegador.";
    } else {
      btn.classList.remove("ativa");
      txt.textContent = "Ativar Notificações";
      btn.title = "Clique para ativar os lembretes de dívidas e movimentações!";
    }
  } else {
    btn.style.display = "none";
  }
}

// Solicita permissão de notificação nativa ao usuário
async function alternarPermissaoNotificacoes() {
  inicializarAudioContext();

  if (!("Notification" in window)) {
    mostrarToast("Seu navegador não suporta notificações nativas.", "warning");
    return;
  }

  if (Notification.permission === "granted") {
    mostrarToast("As notificações já estão ativadas! Enviando demonstração chamativa...", "info");
    dispararNotificacaoChamativa("divida", {
      tituloPersonalizado: "🚨 NOTIFICAÇÕES ATIVADAS!",
      descricaoPersonalizada: "Você será avisado sempre que colocar dinheiro, retirar ou tiver dívidas e contas a vencer."
    });
    return;
  }

  try {
    const permissao = await Notification.requestPermission();
    atualizarBotaoNotificacoes();

    if (permissao === "granted") {
      mostrarToast("Perfeito! Alertas e lembretes de dívidas ativados!", "success");
      dispararNotificacaoChamativa("deposito", {
        tituloPersonalizado: "🔔 NOTIFICAÇÕES ATIVADAS COM SUCESSO!",
        descricaoPersonalizada: "O PoupaMais agora vai te alertar sobre contas a pagar, depósitos e retiradas!"
      });
    } else {
      mostrarToast("Permissão negada. Você ainda verá os alertas visuais chamativos na tela.", "info");
    }
  } catch (err) {
    console.error("Erro ao solicitar permissão de notificação:", err);
  }
}

// Função principal de disparo de notificação chamativa
function dispararNotificacaoChamativa(tipo, dados = {}) {
  // 1. Toca som sintetizado
  tocarSomChamativo(tipo);

  // 2. Prepara título e corpo com emojis
  let titulo = "";
  let valorFormatado = dados.valor ? formatarMoeda(dados.valor) : "";
  let textoDescricao = "";
  let badgeTexto = "";

  if (tipo === "deposito") {
    badgeTexto = "💰 DINHEIRO NA CONTA";
    titulo = dados.tituloPersonalizado || "🎉 ENTRADA DE DINHEIRO!";
    textoDescricao = dados.descricaoPersonalizada || `+${valorFormatado} adicionado em "${dados.descricao || 'Receita'}". Seu saldo aumentou!`;
  } else if (tipo === "saque") {
    badgeTexto = "💸 SAÍDA DE DINHEIRO";
    titulo = dados.tituloPersonalizado || "⚠️ RETIRADA / DESPESA REGISTRADA";
    textoDescricao = dados.descricaoPersonalizada || `-${valorFormatado} debitado em "${dados.descricao || 'Despesa'}". Atenção ao seu teto mensal!`;
  } else if (tipo === "divida") {
    badgeTexto = "🚨 ALERTA: DÍVIDAS & CONTAS";
    titulo = dados.tituloPersonalizado || "⚠️ LEMBRETE URGENTE DE DÍVIDAS!";
    textoDescricao = dados.descricaoPersonalizada || (dados.detalhes || "Você possui contas pendentes a vencer neste mês. Evite multas e juros!");
  }

  // 3. Dispara Push Nativo do Sistema (se permitido)
  enviarNotificacaoPushNativa(titulo, {
    body: `${valorFormatado ? valorFormatado + ' - ' : ''}${textoDescricao}`,
    tipo: tipo
  });

  // 4. Exibe Card Flutuante Neon Chamativo na Tela (In-App)
  exibirCardNeonChamativo({
    tipo,
    badgeTexto,
    titulo,
    valorFormatado,
    textoDescricao
  });
}

// Envia Notificação Push Nativa (Desktop / Mobile PWA)
function enviarNotificacaoPushNativa(titulo, options = {}) {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const pushOptions = {
    body: options.body || "Alerta do PoupaMais",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    vibrate: [300, 100, 300, 100, 300],
    requireInteraction: true,
    tag: "poupamais-" + (options.tipo || "alert"),
    renotify: true
  };

  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then((reg) => {
      reg.showNotification(titulo, pushOptions);
    }).catch(() => {
      new Notification(titulo, pushOptions);
    });
  } else {
    try {
      new Notification(titulo, pushOptions);
    } catch (e) {
      console.warn("Falha ao abrir notificação nativa direta:", e);
    }
  }
}

// Renderiza o Card Neon Chamativo na Tela
function exibirCardNeonChamativo(dados) {
  const overlay = document.getElementById("pushNeonOverlay");
  if (!overlay) return;

  const card = document.createElement("div");
  card.className = `push-neon-card tipo-${dados.tipo}`;

  card.innerHTML = `
    <div class="push-neon-header">
      <span class="push-neon-badge">${escapeHtml(dados.badgeTexto)}</span>
      <button class="push-neon-close" onclick="this.closest('.push-neon-card').remove()" title="Fechar">&times;</button>
    </div>
    <div class="push-neon-body">
      <h4 class="push-neon-title">${escapeHtml(dados.titulo)}</h4>
      ${dados.valorFormatado ? `<div class="push-neon-value">${escapeHtml(dados.valorFormatado)}</div>` : ""}
      <p class="push-neon-desc">${escapeHtml(dados.textoDescricao)}</p>
    </div>
    <div class="push-neon-actions">
      <button class="push-neon-btn-action" onclick="navegarParaHistorico(); this.closest('.push-neon-card').remove();">
        👀 Ver no Extrato
      </button>
      <button class="push-neon-btn-dismiss" onclick="this.closest('.push-neon-card').remove();">
        Dispensar
      </button>
    </div>
    <div class="push-neon-progress"></div>
  `;

  overlay.appendChild(card);

  // Remove automaticamente após 7 segundos
  setTimeout(() => {
    if (card && card.parentElement) {
      card.style.opacity = "0";
      card.style.transform = "translateY(-20px) scale(0.95)";
      setTimeout(() => card.remove(), 250);
    }
  }, 7000);
}

function navegarParaHistorico() {
  navegarPara("historico");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Analisador de Dívidas e Contas a Pagar
function acionarLembreteDividas(manual = false) {
  const hoje = new Date();
  const anoMesAtual = mesSelecionado || `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;

  // Busca despesas do mês atual
  const despesasDoMes = transacoes.filter((t) => t.tipo === "despesa" && t.data.startsWith(anoMesAtual));
  const totalDespesas = despesasDoMes.reduce((acc, t) => acc + t.valor, 0);

  // Identifica contas essenciais/moradia ou dívidas
  const contasFixas = despesasDoMes.filter((t) => {
    const desc = (t.descricao || "").toLowerCase();
    const cat = t.categoria || "";
    return (
      cat === "Moradia" ||
      cat === "Saúde" ||
      desc.includes("aluguel") ||
      desc.includes("condomínio") ||
      desc.includes("fatura") ||
      desc.includes("cartão") ||
      desc.includes("luz") ||
      desc.includes("água") ||
      desc.includes("plano") ||
      desc.includes("empréstimo") ||
      desc.includes("dívida")
    );
  });

  const totalContasFixas = contasFixas.reduce((acc, t) => acc + t.valor, 0);

  if (totalDespesas > 0 || totalContasFixas > 0) {
    let msg = "";
    if (totalContasFixas > 0) {
      msg = `Você tem ${contasFixas.length} contas essenciais somando ${formatarMoeda(totalContasFixas)} este mês.`;
    } else {
      msg = `Seus gastos este mês somam ${formatarMoeda(totalDespesas)}.`;
    }

    if (totalDespesas >= limiteGastosMensal) {
      msg += ` 🚨 ATENÇÃO: Você atingiu 100% do seu teto mensal (${formatarMoeda(limiteGastosMensal)})! Evite contrair mais dívidas.`;
    } else if (totalDespesas >= limiteGastosMensal * 0.8) {
      msg += ` ⚠️ Alerta: Você já utilizou mais de 80% do seu limite mensal!`;
    } else {
      msg += ` Fique atento aos vencimentos para não pagar multas ou juros atrasados!`;
    }

    dispararNotificacaoChamativa("divida", {
      valor: totalContasFixas > 0 ? totalContasFixas : totalDespesas,
      detalhes: msg
    });
  } else if (manual) {
    mostrarToast("Ótima notícia! Nenhuma despesa ou dívida pendente registrada para este mês.", "success");
    dispararNotificacaoChamativa("deposito", {
      tituloPersonalizado: "✅ PARABÉNS! SEM DÍVIDAS REGISTRADAS",
      descricaoPersonalizada: "Seu controle financeiro está 100% em dia para este período! Continue poupando."
    });
  }
}
