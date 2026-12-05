/* ============================================================
   POUPAMAIS - CONTROLE FINANCEIRO PESSOAL INTELIGENTE
   Armazenamento 100% isolado por usuário e PWA
   ============================================================ */

// Prefixo e Chaves do LocalStorage
const STORAGE_PREFIX = "poupamais_";
const STORAGE_KEY_USUARIOS = "poupamais_usuarios_v1";
const STORAGE_KEY_USUARIO_LOGADO = "poupamais_usuario_logado_v1";
const STORAGE_KEY_CODIGOS_PRO = "poupamais_codigos_pro_v1";
const LIMITE_METAS_GRATIS = 2;
const PRECO_PRO_MENSAL = 9.99;
const PRECO_ULTRA_MENSAL = 19.99;
const DESCONTO_PIX_PERCENTUAL = 0.05;
const PRECO_PRO_PIX = Number((PRECO_PRO_MENSAL * (1 - DESCONTO_PIX_PERCENTUAL)).toFixed(2)); // R$ 9,49 (5% OFF)
const PRECO_ULTRA_PIX = Number((PRECO_ULTRA_MENSAL * (1 - DESCONTO_PIX_PERCENTUAL)).toFixed(2)); // R$ 18,99 (5% OFF)
const CHAVE_PIX_PRO = "11965491502";
const CHAVE_PIX_EMV = "+5511965491502";

// Estado Global da Aplicação
let transacoes = [];
let metas = [];
let ultimasTransacoesFiltradas = [];
let limiteGastosMensal = 3800;
let mesSelecionado = "";
let transacaoIdParaExcluir = null;
let metaIdParaExcluir = null;
let usuarioLogado = null;
let assinaturaPro = null;
let temaEscuroVip = false;
let layoutMenu = "topo";
let recuperacaoAtiva = null;
let codigoProGeradoAtual = "";
let planoCheckoutSelecionado = "pro";
let trilhaProgresso = {};
let trilhaFaseAtivaId = null;
let trilhaQuestaoAtualIdx = 0;
let trilhaAcertosSessao = 0;
let trilhaRespostaAtual = null;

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
  inicializarModoPago();
  atualizarTodaAplicacao();
  processarAcoesUrl();

  // Exibe anúncio inicial ao abrir o site quando o usuário está no Modo Grátis
  if (!usuarioEhPro()) {
    setTimeout(() => {
      if (!usuarioEhPro() && !document.querySelector(".modal-backdrop.show")) {
        abrirModalAnuncioGratis();
      }
    }, 450);
  }
});

// Carrega os dados reais e isolados da conta logada (SEM DADOS FALSOS)
function carregarDadosStorage() {
  const chaveTransacoes = obterChaveStorage("transacoes");
  const chaveMetas = obterChaveStorage("metas");
  const chaveLimite = obterChaveStorage("limite");
  const chaveAssinatura = obterChaveStorage("assinatura");

  const salvasTransacoes = localStorage.getItem(chaveTransacoes);
  const salvasMetas = localStorage.getItem(chaveMetas);
  const salvoLimite = localStorage.getItem(chaveLimite);
  const salvaAssinatura = localStorage.getItem(chaveAssinatura);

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
    assinaturaPro = salvaAssinatura ? JSON.parse(salvaAssinatura) : null;
    if (assinaturaPro && assinaturaPro.ativo && assinaturaPro.renovaEm && Date.now() > new Date(assinaturaPro.renovaEm).getTime()) {
      assinaturaPro.ativo = false;
      salvarAssinaturaStorage();
    }
  } catch (e) {
    assinaturaPro = null;
  }

  const salvoTema = localStorage.getItem(obterChaveStorage("tema_vip"));
  temaEscuroVip = usuarioEhPro() && salvoTema === "1";

  const salvoLayout = localStorage.getItem(obterChaveStorage("layout_menu"));
  layoutMenu = salvoLayout === "lateral" ? "lateral" : "topo";

  try {
    const salvoTrilha = localStorage.getItem(obterChaveStorage("trilha_ultra"));
    trilhaProgresso = salvoTrilha ? JSON.parse(salvoTrilha) : {};
  } catch (e) {
    trilhaProgresso = {};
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

function salvarAssinaturaStorage() {
  localStorage.setItem(obterChaveStorage("assinatura"), JSON.stringify(assinaturaPro));
}

function salvarTrilhaProgressoStorage() {
  localStorage.setItem(obterChaveStorage("trilha_ultra"), JSON.stringify(trilhaProgresso));
}

function usuarioEhPro() {
  return Boolean(assinaturaPro && assinaturaPro.ativo);
}

function usuarioEhUltraPro() {
  return Boolean(assinaturaPro && assinaturaPro.ativo && assinaturaPro.nivel === "ultra");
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
  const indice = ["dashboard", "historico", "metas", "relatorios", "dicas", "pro", "trilha"].indexOf(secaoId);
  if (indice !== -1 && botoes[indice]) {
    botoes[indice].classList.add("active");
  }

  if (secaoId === "relatorios") {
    renderizarRelatorios();
  } else if (secaoId === "historico") {
    filtrarTransacoes();
  } else if (secaoId === "dicas") {
    renderizarDicas();
  } else if (secaoId === "pro") {
    renderizarSecaoPro();
  } else if (secaoId === "trilha") {
    renderizarTrilhaUltra();
  }
}

/* ============================================================
   3. ATUALIZAÇÃO GERAL E DASHBOARD
   ============================================================ */
function atualizarTodaAplicacao() {
  atualizarInterfacePro();
  atualizarCardsMetricas();
  renderizarGraficoCategorias();
  renderizarGraficoComparativo();
  renderizarDashboardRecentes();
  renderizarDashboardMetas();
  renderizarMetas();
  renderizarRelatorios();
  renderizarDicas();
  renderizarSecaoPro();
  renderizarTrilhaUltra();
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
  ultimasTransacoesFiltradas = filtradas;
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
      transacoes[index] = { id, tipo, descricao, valor, data, categoria };
      mostrarToast("Movimentação atualizada com sucesso!", "success");
    }
  } else {
    const nova = {
      id: "t_" + Date.now(),
      tipo,
      descricao,
      valor,
      data,
      categoria
    };
    transacoes.unshift(nova);
    mostrarToast("Movimentação cadastrada com sucesso!", "success");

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

  // No Modo Grátis, exibe intervalo de anúncio rápido após cadastrar movimentação
  if (!id && !usuarioEhPro()) {
    setTimeout(() => {
      abrirModalAnuncioGratis();
    }, 1100);
  }
}

function editarTransacao(id) {
  const t = transacoes.find((item) => item.id === id);
  if (!t) return;

  document.getElementById("transacaoId").value = t.id;
  document.getElementById("transacaoDescricao").value = t.descricao;
  document.getElementById("transacaoValor").value = t.valor;
  document.getElementById("transacaoData").value = t.data;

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
  const txtLimite = document.getElementById("txtLimiteMetasPlano");
  const btnCriar = document.getElementById("btnCriarNovaMeta");
  const isPro = usuarioEhPro();
  const atingiuLimiteGratis = !isPro && metas.length >= LIMITE_METAS_GRATIS;

  if (txtLimite) {
    txtLimite.textContent = isPro
      ? "Plano PRO: Metas Ilimitadas 👑"
      : `Modo Grátis: ${metas.length}/${LIMITE_METAS_GRATIS} metas permitidas`;
  }

  if (btnCriar) {
    if (atingiuLimiteGratis) {
      btnCriar.innerHTML = `🔒 Limite Atingido (${metas.length}/${LIMITE_METAS_GRATIS}) • Virar PRO`;
      btnCriar.className = "btn btn-pro-gold";
    } else {
      btnCriar.innerHTML = `<span class="icon">+</span> Criar Nova Meta`;
      btnCriar.className = "btn btn-primary";
    }
  }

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

  if (atingiuLimiteGratis) {
    const lockedCard = document.createElement("div");
    lockedCard.className = "goal-card goal-card-locked";
    lockedCard.innerHTML = `
      <div style="font-size: 2rem; margin-bottom: 8px;">🔒</div>
      <h3>Limite de ${LIMITE_METAS_GRATIS} Metas do Modo Grátis Atingido</h3>
      <p>No Modo Grátis você pode criar no máximo ${LIMITE_METAS_GRATIS} metas financeiras. Desbloqueie metas ilimitadas no Modo Pago!</p>
      <button class="btn btn-pro-gold btn-sm" onclick="abrirModalPagamentoPro()">
        👑 Liberar Metas Ilimitadas (R$ 9,49 Pix)
      </button>
    `;
    container.appendChild(lockedCard);
  }
}

function abrirModalMeta() {
  if (!usuarioEhPro() && metas.length >= LIMITE_METAS_GRATIS) {
    mostrarToast(`Plano Gratuito permite até ${LIMITE_METAS_GRATIS} metas. Assine o PoupaMais PRO (R$ 9,99/mês ou R$ 9,49 no Pix) para metas ilimitadas!`, "warning");
    abrirModalPagamentoPro();
    return;
  }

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
  const receitasMes = transacoesMes
    .filter((t) => t.tipo === "receita")
    .reduce((acc, t) => acc + t.valor, 0);
  renderizarProjecaoPro(receitasMes, despesasMes);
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

  if (usuarioEhPro()) {
    const reservaIdeal = despesasMes > 0 ? despesasMes * 6 : 6000;
    const corteMaior = maiorCategoria ? maiorCategoria[1] * 0.2 : 0;
    const rendimentoCorte1Ano = corteMaior > 0 ? corteMaior * ((Math.pow(1.0085, 12) - 1) / 0.0085) * 1.0085 : 0;

    const dicasVip = [
      {
        icone: "🛡️",
        titulo: "Reserva Ideal Calculada para Você",
        descricao: despesasMes > 0
          ? `Com base nos seus gastos de ${formatarMoeda(despesasMes)}/mês, sua Reserva de Emergência ideal (6 meses) é de ${formatarMoeda(reservaIdeal)}.`
          : `Recomendamos iniciar uma Reserva de Emergência de ${formatarMoeda(reservaIdeal)} para cobrir 6 meses de imprevistos.`,
        acaoHtml: `<button class="btn btn-pro-gold btn-sm" style="margin-top: 10px;" onclick="criarMetaReservaRapida(${reservaIdeal.toFixed(2)})">🎯 Criar Meta de ${formatarMoeda(reservaIdeal)}</button>`
      },
      {
        icone: "✂️",
        titulo: maiorCategoria ? `Raio-X VIP: Corte 20% em ${maiorCategoria[0]}` : "Raio-X VIP de Gastos",
        descricao: maiorCategoria
          ? `Reduzindo apenas 20% dos gastos em ${maiorCategoria[0]} (${formatarMoeda(corteMaior)}/mês) e aplicando a 100% do CDI, você acumula ${formatarMoeda(rendimentoCorte1Ano)} extras em 1 ano!`
          : `Registre despesas neste mês para nosso algoritmo VIP identificar automaticamente onde você pode economizar mais.`,
        acaoHtml: ""
      },
      {
        icone: "👑",
        titulo: "Método Avalanche contra Dívidas",
        descricao: "Liste todas as dívidas pela taxa de juros e ataque primeiro a que cobra juros mais altos (como cartão rotativo ou cheque especial), mantendo o mínimo nas outras.",
        acaoHtml: ""
      },
      {
        icone: "💎",
        titulo: "Blindagem em Renda Fixa 100% CDI",
        descricao: "Nunca deixe sua reserva parada em conta corrente sem rendimento. Um CDB com liquidez diária a 100% do CDI rende muito mais que a poupança com segurança.",
        acaoHtml: ""
      }
    ];
    dicasVip.forEach((d) => {
      const div = document.createElement("div");
      div.className = "tip-card tip-card-vip";
      div.innerHTML = `
        <div class="tip-icon">${d.icone}</div>
        <div class="tip-body">
          <h4>${d.titulo} <span class="pro-tag-inline">VIP</span></h4>
          <p>${d.descricao}</p>
          ${d.acaoHtml || ""}
        </div>
      `;
      gridDicas.appendChild(div);
    });
  } else {
    const cta = document.createElement("div");
    cta.className = "tip-card tip-card-vip";
    cta.style.gridColumn = "1 / -1";
    cta.innerHTML = `
      <div class="tip-icon">🔒</div>
      <div class="tip-body">
        <h4>Desbloqueie Dicas VIP & Estratégias de Investimento <span class="pro-tag-inline">PRO</span></h4>
        <p style="margin-bottom: 10px;">Assine o PoupaMais PRO por apenas R$ 9,99/mês (ou R$ 9,49 no Pix com 5% OFF) para liberar dicas exclusivas, metas ilimitadas, exportação CSV/PDF e projeção futura.</p>
        <button class="btn btn-pro-gold btn-sm" onclick="abrirModalPagamentoPro()">👑 Assinar por R$ 9,99/mês (R$ 9,49 Pix)</button>
      </div>
    `;
    gridDicas.appendChild(cta);
  }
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

    const badgePro = document.getElementById("badgeUsuarioPro");
    const badgeGratis = document.getElementById("badgeUsuarioGratis");
    if (badgePro) {
      badgePro.style.display = usuarioEhPro() ? "inline-block" : "none";
    }
    if (badgeGratis) {
      badgeGratis.style.display = usuarioEhPro() ? "none" : "inline-block";
    }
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

/* ============================================================
   15. MODO PAGO — PLANO POUPAMAIS PRO (R$ 9,99/MÊS | R$ 9,49 PIX 5% OFF)
   ============================================================ */

function inicializarModoPago() {
  const modalPro = document.getElementById("modalPagamentoPro");
  if (modalPro) {
    modalPro.addEventListener("click", (e) => {
      if (e.target === modalPro) {
        fecharModalPagamentoPro();
      }
    });
  }

  // Bloqueia atalho Ctrl+P / Cmd+P para salvar PDF no Modo Grátis
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "p" && !usuarioEhPro()) {
      e.preventDefault();
      mostrarToast("🚫 No Modo Grátis não é possível salvar em PDF! Assine o PoupaMais PRO.", "warning");
      abrirModalPagamentoPro("pix");
    }
  });

  // Máscara automática para número do cartão
  const cardNumero = document.getElementById("cardNumero");
  if (cardNumero) {
    cardNumero.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "").substring(0, 16);
      v = v.replace(/(\d{4})(?=\d)/g, "$1 ");
      e.target.value = v;
    });
  }

  // Máscara automática para validade MM/AA
  const cardValidade = document.getElementById("cardValidade");
  if (cardValidade) {
    cardValidade.addEventListener("input", (e) => {
      let v = e.target.value.replace(/\D/g, "").substring(0, 4);
      if (v.length > 2) {
        v = v.replace(/^(\d{2})(\d{0,2})$/, "$1/$2");
      }
      e.target.value = v;
    });
  }
}

function atualizarInterfacePro() {
  const isPro = usuarioEhPro();
  const isUltra = usuarioEhUltraPro();
  document.body.classList.toggle("modo-pro-ativo", isPro);
  document.body.classList.toggle("modo-ultra-ativo", isUltra);
  atualizarInterfaceLayout();

  const btnModoGratis = document.getElementById("btnModoGratisBadge");
  if (btnModoGratis) {
    btnModoGratis.style.display = isPro ? "none" : "inline-flex";
  }

  const btnPro = document.getElementById("btnAssinarPro");
  const txtPro = document.getElementById("txtBtnAssinarPro");
  if (btnPro && txtPro) {
    btnPro.classList.remove("pro-ativo", "ultra-ativo");
    if (isUltra) {
      btnPro.classList.add("pro-ativo", "ultra-ativo");
      txtPro.textContent = "⚡ Ultra PRO Ativo";
      btnPro.title = "Acessar Trilha Ultra e gerenciar assinatura Ultra PRO";
      btnPro.onclick = () => navegarPara("trilha");
    } else if (isPro) {
      btnPro.classList.add("pro-ativo");
      txtPro.textContent = "Membro PRO Ativo";
      btnPro.title = "Gerenciar sua assinatura PoupaMais PRO";
      btnPro.onclick = () => navegarPara("pro");
    } else {
      txtPro.textContent = "Seja PRO (R$ 9,99/mês)";
      btnPro.title = "Assinar PoupaMais PRO (R$ 9,99) ou Ultra PRO (R$ 19,99)";
      btnPro.onclick = () => abrirModalPagamentoPro();
    }
  }

  const badgeUser = document.getElementById("badgeUsuarioPro");
  const badgeGratis = document.getElementById("badgeUsuarioGratis");
  const userAvatar = document.getElementById("userAvatar");
  if (badgeUser) {
    badgeUser.style.display = isPro && usuarioLogado ? "inline-block" : "none";
  }
  if (badgeGratis) {
    badgeGratis.style.display = !isPro && usuarioLogado ? "inline-block" : "none";
  }
  if (userAvatar) {
    userAvatar.classList.toggle("pro-avatar", isPro && Boolean(usuarioLogado));
  }

  // Anúncios visíveis apenas no Modo Grátis (zero anúncios no Modo Pago)
  ["bannerOfertaDashboard", "bannerAnuncioHistorico", "bannerAnuncioMetas", "anuncioLateralGratis"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = isPro ? "none" : "flex";
  });

  // Botões de PDF (bloqueados no Modo Grátis, liberados no PRO)
  const btnPdfHist = document.getElementById("btnPdfHistorico");
  const btnPdfRel = document.getElementById("btnPdfRelatorios");
  if (btnPdfHist) {
    btnPdfHist.innerHTML = isPro
      ? `🖨️ Salvar PDF <span class="pro-tag-inline">PRO</span>`
      : `🔒 PDF (Só PRO)`;
    btnPdfHist.title = isPro ? "Salvar extrato em PDF" : "Não é possível salvar em PDF no Modo Grátis";
  }
  if (btnPdfRel) {
    btnPdfRel.innerHTML = isPro
      ? `🖨️ Relatório PDF <span class="pro-tag-inline">PRO</span>`
      : `🔒 PDF (Só PRO)`;
    btnPdfRel.title = isPro ? "Salvar relatório em PDF" : "Não é possível salvar em PDF no Modo Grátis";
  }

  // Oculta completamente o Simulador de Riqueza no Modo Grátis
  const cardSimulador = document.getElementById("cardProjecaoPro");
  if (cardSimulador) {
    cardSimulador.style.display = isPro ? "block" : "none";
  }

  // Tema Escuro VIP (exclusivo Modo Pago)
  const usarDark = isPro && temaEscuroVip;
  document.body.classList.toggle("tema-vip-escuro", usarDark);
  const txtTema = document.getElementById("txtBtnTemaVip");
  const btnTema = document.getElementById("btnTemaDarkPro");
  if (txtTema && btnTema) {
    if (!isPro) {
      txtTema.textContent = "Tema VIP 🔒";
      btnTema.title = "Tema Escuro VIP (Exclusivo Modo Pago R$ 9,99/mês)";
    } else if (usarDark) {
      txtTema.textContent = "Tema Claro";
      btnTema.title = "Alternar para Tema Claro";
    } else {
      txtTema.textContent = "Tema Escuro VIP";
      btnTema.title = "Ativar Tema Escuro VIP";
    }
  }
}

function renderizarSecaoPro() {
  const banner = document.getElementById("bannerStatusAssinatura");
  const btnPlanoAcao = document.getElementById("btnPlanoProAcao");
  const btnPlanoUltra = document.getElementById("btnPlanoUltraAcao");
  const btnPlanoGratis = document.getElementById("btnPlanoGratisStatus");
  const cardGratis = document.getElementById("cardPlanoGratis");
  if (!banner) return;

  const isPro = usuarioEhPro();
  const isUltra = usuarioEhUltraPro();

  if (cardGratis) {
    cardGratis.style.borderColor = isPro ? "var(--border)" : "var(--primary)";
  }

  if (isPro) {
    const inicio = assinaturaPro.inicioEm ? formatarDataBR(assinaturaPro.inicioEm.split("T")[0]) : "--/--/----";
    const renova = assinaturaPro.renovaEm ? formatarDataBR(assinaturaPro.renovaEm.split("T")[0]) : "--/--/----";
    const metodo = assinaturaPro.metodoPagamento || "Pix";

    const valorPago = assinaturaPro.valorMensal === 0
      ? "Acesso VIP por Código"
      : `${assinaturaPro.valorMensal ? formatarMoeda(assinaturaPro.valorMensal) : (isUltra ? "R$ 19,99" : "R$ 9,99")}/mês`;
    banner.classList.add("ativo");
    banner.innerHTML = `
      <div>
        <h2 style="margin-bottom: 4px;">${isUltra ? "⚡ Assinatura PoupaMais Ultra PRO Ativa!" : "👑 Assinatura PoupaMais PRO Ativa!"}</h2>
        <p>${isUltra
          ? `Você possui acesso completo ao PRO + Trilha "Como Economizar Mais" com 60 questões (${valorPago}).`
          : `Você possui acesso total a todos os benefícios VIP (${valorPago}). Evolua para o Ultra PRO para liberar a Trilha com 60 questões.`}</p>
        <span style="font-size: 0.82rem; display: inline-block; margin-top: 6px;">
          Ativado em: <strong>${inicio}</strong> • Próxima renovação: <strong>${renova}</strong> • Pagamento via: <strong>${escapeHtml(metodo)}</strong>
        </span>
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        ${isUltra
          ? `<button type="button" class="btn btn-ultra-vip btn-sm" onclick="navegarPara('trilha')">🎓 Abrir Trilha Ultra</button>`
          : `<button type="button" class="btn btn-ultra-vip btn-sm" onclick="abrirModalPagamentoPro('pix', 'ultra')">⚡ Ir para Ultra PRO (R$ 18,99 Pix)</button>`}
        <a class="btn btn-spotify-green btn-sm" href="https://wa.me/5511965491502?text=Ol%C3%A1!%20Sou%20membro%20PoupaMais%20PRO%20e%20gostaria%20de%20atendimento%20priorit%C3%A1rio." target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
          ⚡ Suporte Prioritário VIP
        </a>
        <button class="btn btn-outline-danger btn-sm" onclick="solicitarCancelamentoPro()">
          Voltar para o Modo Grátis
        </button>
      </div>
    `;

    if (btnPlanoAcao) {
      btnPlanoAcao.textContent = isUltra ? "✅ Incluso no Ultra PRO" : "✅ Plano PRO Ativo na sua Conta";
      btnPlanoAcao.disabled = true;
    }
    if (btnPlanoUltra) {
      if (isUltra) {
        btnPlanoUltra.textContent = "✅ Plano Ultra PRO Ativo • Abrir Trilha";
        btnPlanoUltra.disabled = false;
        btnPlanoUltra.onclick = () => navegarPara("trilha");
      } else {
        btnPlanoUltra.textContent = "⚡ Fazer Upgrade para Ultra PRO (R$ 18,99 Pix)";
        btnPlanoUltra.disabled = false;
        btnPlanoUltra.onclick = () => abrirModalPagamentoPro("pix", "ultra");
      }
    }
    if (btnPlanoGratis) {
      btnPlanoGratis.textContent = "🆓 Voltar para o Modo Grátis (R$ 0,00)";
      btnPlanoGratis.className = "btn btn-outline-dark btn-block";
      btnPlanoGratis.disabled = false;
      btnPlanoGratis.onclick = () => solicitarCancelamentoPro();
    }
  } else {
    banner.classList.remove("ativo");
    banner.innerHTML = `
      <div>
        <h2 style="margin-bottom: 4px;">🆓 Você está no Modo Grátis do PoupaMais</h2>
        <p>Use gratuitamente os recursos essenciais ou evolua para o <strong>PRO (R$ 9,99/mês)</strong> ou <strong>Ultra PRO + Trilha (R$ 19,99/mês)</strong>.</p>
      </div>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <button class="btn btn-pro-gold" onclick="abrirModalPagamentoPro('pix', 'pro')">
          👑 PRO — R$ 9,49 Pix
        </button>
        <button class="btn btn-ultra-vip" onclick="abrirModalPagamentoPro('pix', 'ultra')">
          ⚡ Ultra PRO + Trilha — R$ 18,99 Pix
        </button>
      </div>
    `;

    if (btnPlanoAcao) {
      btnPlanoAcao.textContent = "👑 Assinar PoupaMais PRO — R$ 9,99/mês (R$ 9,49 Pix)";
      btnPlanoAcao.disabled = false;
      btnPlanoAcao.onclick = () => abrirModalPagamentoPro("pix", "pro");
    }
    if (btnPlanoUltra) {
      btnPlanoUltra.textContent = "⚡ Assinar Ultra PRO (R$ 18,99 Pix)";
      btnPlanoUltra.disabled = false;
      btnPlanoUltra.onclick = () => abrirModalPagamentoPro("pix", "ultra");
    }
    if (btnPlanoGratis) {
      btnPlanoGratis.textContent = "✅ Modo Grátis Ativo — Ir para o Dashboard";
      btnPlanoGratis.className = "btn btn-success btn-block";
      btnPlanoGratis.disabled = false;
      btnPlanoGratis.onclick = () => usarModoGratis();
    }
  }
}

function usarModoGratis() {
  if (usuarioEhPro()) {
    solicitarCancelamentoPro();
    return;
  }
  navegarPara("dashboard");
  mostrarToast("Você está usando o Modo Grátis (R$ 0,00/mês) do PoupaMais!", "success");
}

function continuarNoModoGratis() {
  fecharModalPagamentoPro();
  mostrarToast("Continuando no Modo Grátis (R$ 0,00/mês)!", "info");
}

function renderizarProjecaoPro(receitasMes, despesasMes) {
  const cardSimulador = document.getElementById("cardProjecaoPro");
  const container = document.getElementById("conteudoProjecaoPro");
  if (!container) return;

  // No Modo Grátis o Simulador de Riqueza não aparece
  if (!usuarioEhPro()) {
    if (cardSimulador) cardSimulador.style.display = "none";
    container.innerHTML = "";
    return;
  }

  if (cardSimulador) cardSimulador.style.display = "block";

  const economiaReal = Math.max(receitasMes - despesasMes, 0);
  const aporteInicial = economiaReal > 0 ? economiaReal : 300;

  container.innerHTML = `
    <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 12px;">
      ${economiaReal > 0
        ? `Sua economia real neste mês foi de <strong class="text-success">${formatarMoeda(economiaReal)}</strong>. Ajuste abaixo para simular quanto você pode acumular:`
        : `Simule abaixo quanto seu dinheiro pode render guardando um valor mensal:`}
    </p>
    <div class="simulador-controles">
      <div class="simulador-campo">
        <label for="simuladorAporteInput">Quanto guardar por mês (R$):</label>
        <input type="number" id="simuladorAporteInput" min="10" step="50" value="${aporteInicial.toFixed(2)}" oninput="recalcularSimuladorPro()">
      </div>
      <div class="simulador-campo">
        <label for="selectSimuladorTaxa">Onde investir (Rendimento):</label>
        <select id="selectSimuladorTaxa" onchange="recalcularSimuladorPro()">
          <option value="0.0085" selected>CDB / Tesouro Selic 100% CDI (~0,85%/mês)</option>
          <option value="0.0094">CDB Turbinado 110% CDI (~0,94%/mês)</option>
          <option value="0.0050">Poupança Tradicional (~0,50%/mês)</option>
        </select>
      </div>
    </div>
    <div id="gridResultadoSimuladorPro" class="projection-grid"></div>
  `;

  recalcularSimuladorPro();
}

function recalcularSimuladorPro() {
  const grid = document.getElementById("gridResultadoSimuladorPro");
  const inputAporte = document.getElementById("simuladorAporteInput");
  const selectTaxa = document.getElementById("selectSimuladorTaxa");
  if (!grid || !inputAporte || !selectTaxa) return;

  const aporteMensal = Math.max(parseFloat(inputAporte.value) || 0, 0);
  const taxaMensal = parseFloat(selectTaxa.value) || 0.0085;

  function calcularMontanteFuturo(aporte, meses) {
    if (aporte <= 0) return 0;
    let total = 0;
    for (let i = 0; i < meses; i++) {
      total = (total + aporte) * (1 + taxaMensal);
    }
    return total;
  }

  const periodos = [
    { label: "Em 6 Meses", meses: 6 },
    { label: "Em 1 Ano (12 meses)", meses: 12 },
    { label: "Em 2 Anos (24 meses)", meses: 24 },
    { label: "Em 5 Anos (60 meses)", meses: 60 }
  ];

  grid.innerHTML = periodos
    .map((p) => {
      const total = calcularMontanteFuturo(aporteMensal, p.meses);
      const rendimento = Math.max(total - aporteMensal * p.meses, 0);
      return `
        <div class="projection-item">
          <span>${p.label}</span>
          <strong>${formatarMoeda(total)}</strong>
          <small>Juros ganhos: +${formatarMoeda(rendimento)}</small>
        </div>
      `;
    })
    .join("");
}

function criarMetaReservaRapida(valorAlvo) {
  if (!usuarioEhPro()) {
    abrirModalPagamentoPro("pix");
    return;
  }

  const jaExiste = metas.some((m) => m.titulo.toLowerCase().includes("reserva"));
  if (jaExiste) {
    navegarPara("metas");
    mostrarToast("Você já possui uma meta de Reserva! Confira na aba Metas Financeiras.", "info");
    return;
  }

  metas.push({
    id: "m_" + Date.now(),
    titulo: "Reserva de Emergência (6 meses)",
    valorTotal: Number(valorAlvo) || 6000,
    valorAtual: 0,
    dataLimite: ""
  });
  salvarMetasStorage();
  atualizarTodaAplicacao();
  navegarPara("metas");
  mostrarToast(`Meta de Reserva de Emergência (${formatarMoeda(valorAlvo)}) criada com sucesso!`, "success");
}

function exportarExtratoCSV() {
  if (!usuarioEhPro()) {
    mostrarToast("Exportação para Excel/CSV é exclusiva do PoupaMais PRO (R$ 9,99/mês ou R$ 9,49 no Pix)!", "warning");
    abrirModalPagamentoPro();
    return;
  }

  const lista = ultimasTransacoesFiltradas.length > 0 ? ultimasTransacoesFiltradas : transacoes;
  if (lista.length === 0) {
    mostrarToast("Não há movimentações para exportar.", "warning");
    return;
  }

  const linhas = [
    ["Data", "Descrição", "Categoria", "Tipo", "Valor (R$)"].join(";")
  ];

  lista.forEach((t) => {
    const descLimpa = `"${String(t.descricao || "").replace(/"/g, '""')}"`;
    const valorFormatado = t.valor.toFixed(2).replace(".", ",");
    linhas.push([
      formatarDataBR(t.data),
      descLimpa,
      t.categoria,
      t.tipo === "receita" ? "Receita" : "Despesa",
      valorFormatado
    ].join(";"));
  });

  // BOM UTF-8 para abrir corretamente com acentos no Excel
  const conteudoCsv = "\uFEFF" + linhas.join("\r\n");
  const blob = new Blob([conteudoCsv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  const dataHoje = new Date().toISOString().split("T")[0];
  link.href = url;
  link.download = `poupamais_extrato_${dataHoje}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  mostrarToast(`Extrato com ${lista.length} lançamento(s) exportado em CSV com sucesso!`, "success");
}

function calcularCRC16Pix(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function formatarCampoPix(id, valor) {
  const len = String(valor.length).padStart(2, "0");
  return `${id}${len}${valor}`;
}

function gerarPayloadPixEMV(chaveEmv, valorReais, txid = "PMPRO949") {
  const merchantAccount =
    formatarCampoPix("00", "BR.GOV.BCB.PIX") +
    formatarCampoPix("01", chaveEmv);

  const additionalData = formatarCampoPix("05", txid);

  const semCrc =
    formatarCampoPix("00", "01") +
    formatarCampoPix("26", merchantAccount) +
    formatarCampoPix("52", "0000") +
    formatarCampoPix("53", "986") +
    formatarCampoPix("54", Number(valorReais).toFixed(2)) +
    formatarCampoPix("58", "BR") +
    formatarCampoPix("59", "POUPAMAIS") +
    formatarCampoPix("60", "SAO PAULO") +
    formatarCampoPix("62", additionalData) +
    "6304";

  return semCrc + calcularCRC16Pix(semCrc);
}

function renderizarQrCodePix() {
  const container = document.getElementById("pixQrCodeContainer");
  const inputPix = document.getElementById("inputCodigoPix");
  const ehUltra = planoCheckoutSelecionado === "ultra";
  const valorPix = ehUltra ? PRECO_ULTRA_PIX : PRECO_PRO_PIX;
  const valorPixFmt = formatarMoeda(valorPix);
  const txid = (ehUltra ? "PMULTRA" : "PMPRO") + String(Date.now()).slice(-6);
  const payloadPix = gerarPayloadPixEMV(CHAVE_PIX_EMV, valorPix, txid);

  if (inputPix) {
    inputPix.value = payloadPix;
  }

  if (container) {
    if (typeof qrcode === "function") {
      try {
        const qr = qrcode(0, "M");
        qr.addData(payloadPix);
        qr.make();
        container.innerHTML = qr.createSvgTag({ scalable: true, margin: 2 });
      } catch (e) {
        container.innerHTML = `<div class="pix-qr-inner">PIX<br>${CHAVE_PIX_PRO}<br>${valorPixFmt}</div>`;
      }
    } else {
      container.innerHTML = `<div class="pix-qr-inner">PIX<br>${CHAVE_PIX_PRO}<br>${valorPixFmt}</div>`;
    }
  }
}

function revelarQrCodePix() {
  renderizarQrCodePix();

  const boxBtn = document.getElementById("boxBotaoGerarPix");
  const boxDetalhes = document.getElementById("boxPixDetalhes");
  const acoesPix = document.getElementById("acoesPixAntesConfirmar");

  if (boxBtn) boxBtn.style.display = "none";
  if (boxDetalhes) boxDetalhes.style.display = "block";
  if (acoesPix) acoesPix.style.display = "flex";
}

function abrirModalPagamentoPro(abaInicial = "pix", planoAlvo = "pro") {
  if (usuarioEhUltraPro()) {
    navegarPara("trilha");
    mostrarToast("Sua assinatura PoupaMais Ultra PRO já está ativa!", "info");
    return;
  }
  if (usuarioEhPro() && planoAlvo !== "ultra") {
    navegarPara("pro");
    mostrarToast("Você já é PRO! Se desejar a Trilha de 60 questões, escolha Ultra PRO.", "info");
    return;
  }

  planoCheckoutSelecionado = planoAlvo === "ultra" ? "ultra" : "pro";

  const avisoLogin = document.getElementById("avisoLoginCheckoutPro");
  if (avisoLogin) {
    avisoLogin.style.display = usuarioLogado ? "none" : "block";
  }

  // Reseta estado do código e oculta QR Code até clicar em "Pagar com Pix"
  codigoProGeradoAtual = "";
  const boxBtn = document.getElementById("boxBotaoGerarPix");
  const boxDetalhes = document.getElementById("boxPixDetalhes");
  const boxGerado = document.getElementById("boxCodigoAcessoGerado");
  const acoesPix = document.getElementById("acoesPixAntesConfirmar");
  const btnGerar = document.getElementById("btnConfirmarPixGerarCodigo");
  if (boxBtn) boxBtn.style.display = "block";
  if (boxDetalhes) boxDetalhes.style.display = "none";
  if (boxGerado) boxGerado.style.display = "none";
  if (acoesPix) acoesPix.style.display = "none";
  if (btnGerar) {
    btnGerar.disabled = false;
  }

  const erroCod = document.getElementById("erroCodigoAcessoPro");
  if (erroCod) erroCod.textContent = "";

  atualizarTextosModalCheckout();
  alternarFormaPagamento(abaInicial);
  limparErrosCartaoPro();

  const modal = document.getElementById("modalPagamentoPro");
  if (modal) modal.classList.add("show");
}

function fecharModalPagamentoPro() {
  const modal = document.getElementById("modalPagamentoPro");
  if (modal) modal.classList.remove("show");
}

function alternarFormaPagamento(tipo) {
  const tabPix = document.getElementById("tabPagPix");
  const tabCodigo = document.getElementById("tabPagCodigo");
  const tabCartao = document.getElementById("tabPagCartao");
  const painelPix = document.getElementById("painelPagPix");
  const painelCodigo = document.getElementById("painelPagCodigo");
  const painelCartao = document.getElementById("painelPagCartao");

  const priceEl = document.getElementById("proCheckoutPrice");
  const subEl = document.getElementById("txtCheckoutSubtitulo");

  [tabPix, tabCodigo, tabCartao].forEach((t) => t && t.classList.remove("active"));
  [painelPix, painelCodigo, painelCartao].forEach((p) => p && (p.style.display = "none"));

  if (tipo === "pix") {
    if (tabPix) tabPix.classList.add("active");
    const ehUltra = planoCheckoutSelecionado === "ultra";
    const precoMensal = ehUltra ? PRECO_ULTRA_MENSAL : PRECO_PRO_MENSAL;
    const precoPix = ehUltra ? PRECO_ULTRA_PIX : PRECO_PRO_PIX;
    const precoMensalFmt = formatarMoeda(precoMensal);
    const precoPixFmt = formatarMoeda(precoPix);

    if (painelPix) painelPix.style.display = "block";
    if (priceEl) priceEl.innerHTML = `<del style="font-size: 0.85rem; color: #94a3b8; margin-right: 4px;">${precoMensalFmt}</del> ${precoPixFmt}<span> (5% OFF)</span>`;
    if (subEl) subEl.textContent = ehUltra
      ? "Ultra PRO + Trilha • 5% OFF no Pix • Acesso imediato"
      : "5% de desconto pagando via Pix • Acesso imediato";
  } else if (tipo === "codigo") {
    const ehUltra = planoCheckoutSelecionado === "ultra";
    const precoPixFmt = formatarMoeda(ehUltra ? PRECO_ULTRA_PIX : PRECO_PRO_PIX);
    if (tabCodigo) tabCodigo.classList.add("active");
    if (painelCodigo) painelCodigo.style.display = "block";
    if (priceEl) priceEl.innerHTML = `${precoPixFmt}<span> (Pix 5% OFF)</span>`;
    if (subEl) subEl.textContent = "Insira o código gerado após o pagamento via Pix (PRO ou Ultra PRO)";
  } else {
    const ehUltra = planoCheckoutSelecionado === "ultra";
    const precoMensalFmt = formatarMoeda(ehUltra ? PRECO_ULTRA_MENSAL : PRECO_PRO_MENSAL);
    if (tabCartao) tabCartao.classList.add("active");
    if (painelCartao) painelCartao.style.display = "block";
    if (priceEl) priceEl.innerHTML = `${precoMensalFmt}<span>/mês</span>`;
    if (subEl) subEl.textContent = ehUltra
      ? "Ultra PRO + Trilha • Cancele quando quiser"
      : "Cancele quando quiser • Acesso imediato aos benefícios";
  }
}

function copiarTextoSeguro(texto, mensagemSucesso) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(() => {
      mostrarToast(mensagemSucesso, "success");
    }).catch(() => {
      mostrarToast(mensagemSucesso, "success");
    });
  } else {
    const temp = document.createElement("textarea");
    temp.value = texto;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    mostrarToast(mensagemSucesso, "success");
  }
}

function copiarChavePix() {
  copiarTextoSeguro(CHAVE_PIX_PRO, `Chave Pix (${CHAVE_PIX_PRO}) copiada!`);
}

function copiarCodigoPix() {
  const input = document.getElementById("inputCodigoPix");
  if (!input) return;
  input.select();
  input.setSelectionRange(0, 99999);
  const valorPixFmt = formatarMoeda(planoCheckoutSelecionado === "ultra" ? PRECO_ULTRA_PIX : PRECO_PRO_PIX);
  copiarTextoSeguro(input.value, `Pix Copia e Cola de ${valorPixFmt} (5% OFF) copiado!`);
}

function obterCodigosProSalvos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CODIGOS_PRO);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function salvarCodigosProSalvos(lista) {
  localStorage.setItem(STORAGE_KEY_CODIGOS_PRO, JSON.stringify(lista));
}

function confirmarPixEGerarCodigo() {
  const btnGerar = document.getElementById("btnConfirmarPixGerarCodigo");
  if (btnGerar) {
    btnGerar.disabled = true;
    btnGerar.textContent = "⏳ Verificando pagamento Pix...";
  }

  setTimeout(() => {
    const ehUltra = planoCheckoutSelecionado === "ultra";
    const bloco1 = Math.floor(1000 + Math.random() * 9000);
    const bloco2 = Math.floor(1000 + Math.random() * 9000);
    const prefixo = ehUltra ? "PMULTRA" : "PMPRO";
    const valorPix = ehUltra ? PRECO_ULTRA_PIX : PRECO_PRO_PIX;
    const codigo = `${prefixo}-${bloco1}-${bloco2}`;

    const codigos = obterCodigosProSalvos();
    codigos.push({
      codigo: codigo,
      plano: ehUltra ? "ultra" : "pro",
      valor: valorPix,
      chavePix: CHAVE_PIX_PRO,
      criadoEm: new Date().toISOString(),
      usado: false
    });
    salvarCodigosProSalvos(codigos);

    codigoProGeradoAtual = codigo;

    const boxGerado = document.getElementById("boxCodigoAcessoGerado");
    const txtGerado = document.getElementById("txtCodigoProGerado");
    const txtTituloCodigo = document.getElementById("txtTituloCodigoGerado");
    const acoesPix = document.getElementById("acoesPixAntesConfirmar");
    const inputCodigo = document.getElementById("inputCodigoAcessoPro");

    if (txtTituloCodigo) {
      txtTituloCodigo.textContent = ehUltra
        ? "⚡ Pix Recebido! Código Ultra PRO Gerado:"
        : "🔓 Pix Recebido! Código de Acesso PRO Gerado:";
    }
    if (txtGerado) txtGerado.textContent = codigo;
    if (boxGerado) boxGerado.style.display = "block";
    if (acoesPix) acoesPix.style.display = "none";
    if (inputCodigo) inputCodigo.value = codigo;

    tocarSomChamativo("deposito");
    mostrarToast(`Pix confirmado! Seu código ${ehUltra ? "Ultra PRO" : "PRO"} é ${codigo}`, "success");
  }, 700);
}

function copiarCodigoAcessoPro() {
  if (!codigoProGeradoAtual) return;
  copiarTextoSeguro(codigoProGeradoAtual, `Código ${codigoProGeradoAtual} copiado!`);
}

function ativarProComCodigoGerado() {
  if (!codigoProGeradoAtual) return;
  resgatarCodigoPro(codigoProGeradoAtual);
}

function validarEAtivarCodigoPro(event) {
  event.preventDefault();
  const erroEl = document.getElementById("erroCodigoAcessoPro");
  if (erroEl) erroEl.textContent = "";

  const input = document.getElementById("inputCodigoAcessoPro");
  const codigo = (input ? input.value : "").trim().toUpperCase();

  if (!codigo) {
    if (erroEl) erroEl.textContent = "Digite o código de acesso gerado após o Pix.";
    return;
  }

  const ok = resgatarCodigoPro(codigo);
  if (!ok && erroEl) {
    erroEl.textContent = "Código inválido ou já utilizado. Pague o Pix e gere um novo código.";
  }
}

const CODIGOS_PRO_VIP = ["PMPRO-VIP-2026", "PMPRO-BRILHA-2026"];
const CODIGOS_ULTRA_VIP = ["PMULTRA-VIP-2026", "PMULTRA-TRILHA-2026"];

function resgatarCodigoPro(codigoDigitado) {
  const codigoLimpo = codigoDigitado.trim().toUpperCase();

  // Códigos VIP especiais
  if (CODIGOS_ULTRA_VIP.includes(codigoLimpo)) {
    document.getElementById("painelPagCodigo")?.reset();
    confirmarPagamentoPro(`Código Ultra VIP (${codigoLimpo})`, 0, "ultra");
    return true;
  }

  if (CODIGOS_PRO_VIP.includes(codigoLimpo)) {
    document.getElementById("painelPagCodigo")?.reset();
    confirmarPagamentoPro(`Código VIP (${codigoLimpo})`, 0, "pro");
    return true;
  }

  const codigos = obterCodigosProSalvos();
  const registro = codigos.find((c) => c.codigo.toUpperCase() === codigoLimpo);

  if (!registro || registro.usado) {
    return false;
  }

  const nivelRegistro = registro.plano === "ultra" || registro.codigo.toUpperCase().startsWith("PMULTRA-")
    ? "ultra"
    : "pro";

  registro.usado = true;
  registro.usadoEm = new Date().toISOString();
  registro.usuarioId = usuarioLogado ? usuarioLogado.id : "visitante";
  salvarCodigosProSalvos(codigos);

  document.getElementById("painelPagCodigo")?.reset();
  confirmarPagamentoPro(
    `Pix 5% OFF (${CHAVE_PIX_PRO}) • Código ${registro.codigo}`,
    registro.valor || (nivelRegistro === "ultra" ? PRECO_ULTRA_PIX : PRECO_PRO_PIX),
    nivelRegistro
  );
  return true;
}

function limparErrosCartaoPro() {
  ["erroCardNome", "erroCardNumero", "erroCardValidade", "erroCardCvv"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
}

function confirmarPagamentoCartao(event) {
  event.preventDefault();
  limparErrosCartaoPro();

  const nome = document.getElementById("cardNome")?.value.trim() || "";
  const numero = (document.getElementById("cardNumero")?.value || "").replace(/\D/g, "");
  const validade = document.getElementById("cardValidade")?.value.trim() || "";
  const cvv = (document.getElementById("cardCvv")?.value || "").replace(/\D/g, "");

  let erro = false;
  if (nome.length < 3) {
    const el = document.getElementById("erroCardNome");
    if (el) el.textContent = "Informe o nome impresso no cartão.";
    erro = true;
  }
  if (numero.length < 13) {
    const el = document.getElementById("erroCardNumero");
    if (el) el.textContent = "Número do cartão inválido.";
    erro = true;
  }
  if (!/^\d{2}\/\d{2}$/.test(validade)) {
    const el = document.getElementById("erroCardValidade");
    if (el) el.textContent = "Use o formato MM/AA.";
    erro = true;
  }
  if (cvv.length < 3) {
    const el = document.getElementById("erroCardCvv");
    if (el) el.textContent = "CVV inválido.";
    erro = true;
  }

  if (erro) return;

  const ultimos4 = numero.slice(-4);
  const nivelCartao = planoCheckoutSelecionado === "ultra" ? "ultra" : "pro";
  const valorCartao = nivelCartao === "ultra" ? PRECO_ULTRA_MENSAL : PRECO_PRO_MENSAL;
  document.getElementById("painelPagCartao")?.reset();
  confirmarPagamentoPro(`Cartão final ${ultimos4}`, valorCartao, nivelCartao);
}

function confirmarPagamentoPro(metodoPagamento, valorCobrado = PRECO_PRO_MENSAL, nivel = null) {
  const agora = new Date();
  const renova = new Date(agora.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nivelFinal = nivel === "ultra" || (!nivel && planoCheckoutSelecionado === "ultra") ? "ultra" : "pro";
  const nomePlano = nivelFinal === "ultra" ? "PoupaMais Ultra PRO" : "PoupaMais PRO";

  assinaturaPro = {
    ativo: true,
    plano: nomePlano,
    nivel: nivelFinal,
    valorMensal: valorCobrado,
    metodoPagamento: metodoPagamento,
    inicioEm: agora.toISOString(),
    renovaEm: renova.toISOString()
  };

  salvarAssinaturaStorage();
  fecharModalPagamentoPro();
  atualizarTodaAplicacao();

  const msgToast = valorCobrado === 0
    ? `🎉 Código VIP ativado! Você agora é ${nomePlano}!`
    : `🎉 Pagamento de ${formatarMoeda(valorCobrado)} confirmado! Você agora é ${nomePlano}!`;
  mostrarToast(msgToast, "success");
  dispararNotificacaoChamativa("deposito", {
    tituloPersonalizado: nivelFinal === "ultra" ? "⚡ BEM-VINDO AO POUPAMAIS ULTRA PRO!" : "👑 BEM-VINDO AO POUPAMAIS PRO!",
    valor: valorCobrado > 0 ? valorCobrado : undefined,
    descricaoPersonalizada: nivelFinal === "ultra"
      ? "Ultra PRO ativado! Tudo do PRO + Trilha 'Como Economizar Mais' com 3 fases de 20 questões desbloqueada."
      : "Modo PRO ativado! Metas ilimitadas, Tema Escuro VIP, Exportação CSV/PDF, Simulador de Riqueza e Dicas VIP desbloqueados."
  });

  if (nivelFinal === "ultra") {
    navegarPara("trilha");
  }
}

function solicitarCancelamentoPro() {
  const isUltra = usuarioEhUltraPro();
  document.getElementById("confirmTitulo").textContent = `Cancelar Assinatura ${isUltra ? "PoupaMais Ultra PRO" : "PoupaMais PRO"}`;
  document.getElementById("confirmMensagem").textContent = `Tem certeza que deseja cancelar sua assinatura de ${isUltra ? "R$ 19,99/mês" : "R$ 9,99/mês"}? Você voltará ao Modo Grátis e perderá o acesso à exportação CSV/PDF, Tema Escuro VIP, projeção futura, metas ilimitadas${isUltra ? " e à Trilha Ultra" : ""}.`;

  document.getElementById("btnConfirmarAcao").onclick = () => {
    assinaturaPro = null;
    temaEscuroVip = false;
    trilhaFaseAtivaId = null;
    localStorage.removeItem(obterChaveStorage("assinatura"));
    localStorage.removeItem(obterChaveStorage("tema_vip"));
    atualizarTodaAplicacao();
    fecharConfirmacao();
    mostrarToast("Assinatura cancelada. Você voltou ao Modo Grátis.", "info");
  };

  document.getElementById("modalConfirmacao").classList.add("show");
}

// Tema Escuro VIP (Exclusivo Modo Pago)
function alternarTemaVip() {
  if (!usuarioEhPro()) {
    mostrarToast("🌙 Tema Escuro VIP é exclusivo do Modo Pago (R$ 9,99/mês • R$ 9,49 no Pix)!", "warning");
    abrirModalPagamentoPro("pix");
    return;
  }

  temaEscuroVip = !temaEscuroVip;
  localStorage.setItem(obterChaveStorage("tema_vip"), temaEscuroVip ? "1" : "0");
  atualizarInterfacePro();
  mostrarToast(
    temaEscuroVip ? "🌙 Tema Escuro VIP ativado!" : "☀️ Tema Claro ativado!",
    "success"
  );
}

// Relatório PDF / Impressão Limpa (Exclusivo Modo Pago — bloqueado no Modo Grátis)
function imprimirRelatorioPDF(secao = "historico") {
  if (!usuarioEhPro()) {
    mostrarToast("🚫 Não é possível salvar em PDF no Modo Grátis! Assine o PoupaMais PRO.", "warning");
    abrirModalPagamentoPro("pix");
    return;
  }

  navegarPara(secao);
  setTimeout(() => {
    window.print();
  }, 250);
}

// Intervalo de Anúncio do Modo Grátis
let timerAnuncioGratis = null;

function abrirModalAnuncioGratis() {
  if (usuarioEhPro()) return;
  const modal = document.getElementById("modalAnuncioGratis");
  const btnPular = document.getElementById("btnPularAnuncio");
  const txtTimer = document.getElementById("adCountdownText");
  if (!modal || !btnPular || !txtTimer) return;

  if (timerAnuncioGratis) {
    clearInterval(timerAnuncioGratis);
    timerAnuncioGratis = null;
  }

  let segundos = 3;
  btnPular.disabled = true;
  btnPular.textContent = `Aguarde ${segundos}s para pular anúncio...`;
  txtTimer.textContent = `${segundos}s`;
  modal.classList.add("show");

  timerAnuncioGratis = setInterval(() => {
    segundos--;
    if (segundos > 0) {
      btnPular.textContent = `Aguarde ${segundos}s para pular anúncio...`;
      txtTimer.textContent = `${segundos}s`;
    } else {
      clearInterval(timerAnuncioGratis);
      timerAnuncioGratis = null;
      btnPular.disabled = false;
      btnPular.textContent = "⏭️ Pular Anúncio • Continuar no Grátis";
      txtTimer.textContent = "Liberado";
    }
  }, 1000);
}

function fecharModalAnuncioGratis() {
  if (timerAnuncioGratis) {
    clearInterval(timerAnuncioGratis);
    timerAnuncioGratis = null;
  }
  const modal = document.getElementById("modalAnuncioGratis");
  if (modal) modal.classList.remove("show");
}

function fecharAnuncioEAssinar(planoAlvo = "pro") {
  fecharModalAnuncioGratis();
  abrirModalPagamentoPro("pix", planoAlvo);
}

function fecharAnuncioEUsarCodigo() {
  fecharModalAnuncioGratis();
  abrirModalPagamentoPro("codigo", "pro");
}

/* ============================================================
   16. ALTERNÂNCIA DE LAYOUT DO MENU (TOPO VS LATERAL)
   ============================================================ */

function atualizarInterfaceLayout() {
  const isLateral = layoutMenu === "lateral";
  document.body.classList.toggle("layout-lateral", isLateral);

  const btn = document.getElementById("btnAlternarLayoutMenu");
  const txt = document.getElementById("txtBtnLayoutMenu");
  if (btn && txt) {
    if (isLateral) {
      txt.textContent = "Ir para Topo";
      btn.title = "Colocar menu e botões de volta no topo";
    } else {
      txt.textContent = "Modo Lateral";
      btn.title = "Colocar menu e botões na lateral esquerda";
    }
  }
}

function alternarLayoutMenu() {
  layoutMenu = layoutMenu === "lateral" ? "topo" : "lateral";
  localStorage.setItem(obterChaveStorage("layout_menu"), layoutMenu);
  atualizarInterfaceLayout();

  // Redimensiona gráficos do Chart.js para se ajustarem ao novo tamanho da área principal
  setTimeout(() => {
    window.dispatchEvent(new Event("resize"));
  }, 120);

  mostrarToast(
    layoutMenu === "lateral"
      ? "◧ Modo Lateral ativado! Menu e controles movidos para o lado."
      : "▬ Modo Topo ativado! Menu e controles movidos para cima.",
    "info"
  );
}

/* ============================================================
   17. CHECKOUT ULTRA PRO & TRILHA "COMO ECONOMIZAR MAIS" (3 FASES x 20 QUESTÕES)
   ============================================================ */
function atualizarTextosModalCheckout() {
  const ehUltra = planoCheckoutSelecionado === "ultra";
  const precoMensal = ehUltra ? PRECO_ULTRA_MENSAL : PRECO_PRO_MENSAL;
  const precoPix = ehUltra ? PRECO_ULTRA_PIX : PRECO_PRO_PIX;
  const precoMensalFmt = formatarMoeda(precoMensal);
  const precoPixFmt = formatarMoeda(precoPix);

  const btnPro = document.getElementById("btnPlanoModalPro");
  const btnUltra = document.getElementById("btnPlanoModalUltra");
  if (btnPro) btnPro.classList.toggle("active", !ehUltra);
  if (btnUltra) btnUltra.classList.toggle("active", ehUltra);

  const titulo = document.getElementById("modalCheckoutTitulo");
  if (titulo) {
    titulo.textContent = ehUltra
      ? "⚡ Assinar PoupaMais Ultra PRO"
      : "👑 Assinar PoupaMais PRO";
  }

  const nomePlano = document.getElementById("txtCheckoutPlanoNome");
  if (nomePlano) {
    nomePlano.textContent = ehUltra
      ? "Plano Mensal Ultra PRO + Trilha (60 Questões)"
      : "Plano Mensal PoupaMais PRO";
  }

  const descBotao = document.getElementById("txtDescPixBotao");
  if (descBotao) {
    descBotao.innerHTML = ehUltra
      ? `Pague <strong>${precoPixFmt}</strong> (5% OFF sobre ${precoMensalFmt}) e libere PRO + Trilha Ultra com 3 fases de 20 questões.`
      : `Pague <strong>${precoPixFmt}</strong> (5% de desconto sobre ${precoMensalFmt}) e receba seu código de acesso PRO na hora.`;
  }

  const instPix = document.getElementById("txtInstrucaoPixModal");
  if (instPix) {
    instPix.innerHTML = `Escaneie o QR Code ou copie o Pix Copia e Cola — <strong>${precoPixFmt} (5% OFF sobre ${precoMensalFmt})</strong>:`;
  }

  const btnConfirmarPix = document.getElementById("btnConfirmarPixGerarCodigo");
  if (btnConfirmarPix) {
    btnConfirmarPix.textContent = `💠 Já paguei o Pix (${precoPixFmt}) — Gerar Código`;
  }

  const instCodigo = document.getElementById("txtInstrucaoCodigoModal");
  if (instCodigo) {
    instCodigo.innerHTML = `Após o pagamento do Pix de <strong>${precoPixFmt}</strong> (5% OFF) para a chave <strong>${CHAVE_PIX_PRO}</strong> cair, digite o código gerado (ex: <strong>${ehUltra ? "PMULTRA-..." : "PMPRO-..."}</strong>) para liberar:`;
  }

  const btnCartao = document.getElementById("btnAssinarCartaoSubmit");
  if (btnCartao) {
    btnCartao.textContent = `💳 Assinar ${ehUltra ? "Ultra PRO" : "PRO"} por ${precoMensalFmt}/mês`;
  }
}

function selecionarPlanoCheckout(plano) {
  planoCheckoutSelecionado = plano === "ultra" ? "ultra" : "pro";
  atualizarTextosModalCheckout();

  const tabCodigo = document.getElementById("tabPagCodigo");
  const tabCartao = document.getElementById("tabPagCartao");
  const abaAtual = tabCodigo && tabCodigo.classList.contains("active")
    ? "codigo"
    : (tabCartao && tabCartao.classList.contains("active") ? "cartao" : "pix");

  alternarFormaPagamento(abaAtual);

  // Se o QR Code já estava revelado na aba Pix, atualiza para o novo valor (R$ 9,49 ou R$ 18,99)
  const boxDetalhes = document.getElementById("boxPixDetalhes");
  if (boxDetalhes && boxDetalhes.style.display === "block") {
    renderizarQrCodePix();
  }
}

function obterEstadoFaseTrilha(faseId) {
  const chave = `fase_${faseId}`;
  return trilhaProgresso[chave] || {
    concluida: false,
    melhorAcertos: 0,
    ultimoAcertos: 0,
    total: 20
  };
}

function renderizarTrilhaUltra() {
  const container = document.getElementById("conteudoTrilhaUltra");
  if (!container) return;

  const fases = typeof TRILHA_ULTRA_FASES !== "undefined" ? TRILHA_ULTRA_FASES : [];

  if (!usuarioEhUltraPro()) {
    container.innerHTML = `
      <div class="card trilha-hero">
        <span class="pricing-badge ultra" style="background: rgba(255,255,255,0.2); color: #fff;">⚡ EXCLUSIVO POUPAMAIS ULTRA PRO</span>
        <h2 style="margin-top: 8px; font-size: 1.7rem;">🎓 Trilha "Como Economizar Mais"</h2>
        <p>Aprenda na prática a cortar desperdícios, montar orçamento inteligente e multiplicar suas economias com 3 fases completas — <strong>20 questões comentadas em cada fase</strong> (60 questões ao todo).</p>
        <div class="trilha-stats-row">
          <span class="trilha-stat-pill">📚 3 Fases Guiadas</span>
          <span class="trilha-stat-pill">❓ 20 Questões por Fase</span>
          <span class="trilha-stat-pill">👑 Inclui todos os benefícios PRO</span>
          <span class="trilha-stat-pill">💠 R$ 19,99/mês • R$ 18,99 no Pix (5% OFF)</span>
        </div>
      </div>

      <div class="card trilha-lock-card">
        <div style="font-size: 3rem; margin-bottom: 10px;">🔒</div>
        <h3>Desbloqueie o PoupaMais Ultra PRO</h3>
        <p style="max-width: 560px; margin: 10px auto 20px; color: var(--text-muted);">
          ${usuarioEhPro()
            ? "Você já é membro PRO! Faça o upgrade para o <strong>Ultra PRO (R$ 19,99/mês ou R$ 18,99 no Pix)</strong> para liberar todas as 3 fases com 20 questões cada."
            : "Assine o plano <strong>PoupaMais Ultra PRO por R$ 19,99/mês (ou R$ 18,99 com 5% OFF no Pix)</strong> e tenha acesso completo à trilha interativa + tudo do plano PRO sem anúncios."}
        </p>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-ultra-vip" onclick="abrirModalPagamentoPro('pix', 'ultra')">
            ⚡ Assinar Ultra PRO (R$ 18,99 Pix)
          </button>
          <button type="button" class="btn btn-secondary" onclick="abrirModalPagamentoPro('codigo', 'ultra')">
            🔑 Tenho código Ultra PRO
          </button>
        </div>
      </div>
    `;
    return;
  }

  // Se uma fase específica estiver aberta no quiz interativo
  if (trilhaFaseAtivaId !== null) {
    const fase = fases.find((f) => f.id === trilhaFaseAtivaId);
    if (fase) {
      renderizarQuizFaseTrilha(container, fase);
      return;
    }
    trilhaFaseAtivaId = null;
  }

  // Visão geral das 3 fases
  let totalConcluidas = 0;
  let totalMelhoresAcertos = 0;
  let totalQuestoesGeral = 0;

  fases.forEach((f) => {
    const st = obterEstadoFaseTrilha(f.id);
    if (st.concluida) totalConcluidas++;
    totalMelhoresAcertos += st.melhorAcertos || 0;
    totalQuestoesGeral += f.questoes.length;
  });

  const cardsFasesHtml = fases.map((fase) => {
    const st = obterEstadoFaseTrilha(fase.id);
    const totalQ = fase.questoes.length;
    const pct = Math.round(((st.melhorAcertos || 0) / totalQ) * 100);
    return `
      <div class="card trilha-fase-card ${st.concluida ? "concluida" : ""}">
        <div>
          <div class="trilha-fase-top">
            <span class="trilha-fase-num">${fase.icone} Fase ${fase.id} • ${totalQ} questões</span>
            <span class="trilha-fase-status ${st.concluida ? "ok" : ""}">
              ${st.concluida ? `✅ Concluída (${st.melhorAcertos}/${totalQ})` : "Disponível"}
            </span>
          </div>
          <h3 style="margin-top: 10px;">${escapeHtml(fase.titulo)}</h3>
          <p style="font-size: 0.9rem; color: var(--text-muted); margin-top: 6px;">${escapeHtml(fase.subtitulo)}</p>
        </div>

        <div>
          <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">
            <span>Melhor pontuação</span>
            <strong>${st.melhorAcertos || 0} / ${totalQ} (${pct}%)</strong>
          </div>
          <div class="trilha-progresso-barra">
            <div class="trilha-progresso-fill" style="width: ${pct}%"></div>
          </div>
          <button type="button" class="btn ${st.concluida ? "btn-secondary" : "btn-ultra-vip"} btn-block" style="margin-top: 14px;" onclick="abrirFaseTrilha(${fase.id})">
            ${st.concluida ? "🔄 Refazer 20 Questões" : "▶️ Iniciar Fase (20 Questões)"}
          </button>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="card trilha-hero">
      <span class="pricing-badge ultra" style="background: rgba(255,255,255,0.2); color: #fff;">⚡ ULTRA PRO ATIVO • R$ 19,99/MÊS</span>
      <h2 style="margin-top: 8px; font-size: 1.7rem;">🎓 Trilha "Como Economizar Mais"</h2>
      <p>Estude o resumo prático de cada módulo e responda às <strong>20 questões comentadas</strong> por fase para dominar sua vida financeira.</p>
      <div class="trilha-stats-row">
        <span class="trilha-stat-pill">🏆 Fases concluídas: ${totalConcluidas} / ${fases.length}</span>
        <span class="trilha-stat-pill">🎯 Acertos totais: ${totalMelhoresAcertos} / ${totalQuestoesGeral}</span>
      </div>
    </div>

    <div class="trilha-fases-grid">
      ${cardsFasesHtml}
    </div>
  `;
}

function renderizarQuizFaseTrilha(container, fase) {
  const totalQ = fase.questoes.length;

  // Tela de resultado final da fase
  if (trilhaQuestaoAtualIdx >= totalQ) {
    const pct = Math.round((trilhaAcertosSessao / totalQ) * 100);
    const medalha = pct >= 80 ? "🏆 Excelente domínio!" : pct >= 60 ? "👏 Bom resultado!" : "📚 Vale revisar e tentar de novo!";
    container.innerHTML = `
      <div class="card" style="text-align: center; padding: 34px 24px;">
        <div style="font-size: 3rem; margin-bottom: 10px;">${fase.icone}</div>
        <span class="trilha-fase-num">Fase ${fase.id} Finalizada</span>
        <h2 style="margin-top: 10px;">${escapeHtml(fase.titulo)}</h2>
        <p style="font-size: 1.15rem; font-weight: 700; margin: 14px 0;">
          Você acertou <span style="color: #10b981;">${trilhaAcertosSessao} de ${totalQ}</span> questões (${pct}%) — ${medalha}
        </p>
        <div class="trilha-progresso-barra" style="max-width: 420px; margin: 0 auto 22px;">
          <div class="trilha-progresso-fill" style="width: ${pct}%"></div>
        </div>
        <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary" onclick="voltarParaFasesTrilha()">← Voltar às Fases</button>
          <button type="button" class="btn btn-ultra-vip" onclick="abrirFaseTrilha(${fase.id})">🔄 Refazer Fase ${fase.id}</button>
        </div>
      </div>
    `;
    return;
  }

  const q = fase.questoes[trilhaQuestaoAtualIdx];
  const progressoPct = Math.round(((trilhaQuestaoAtualIdx + (trilhaRespostaAtual !== null ? 1 : 0)) / totalQ) * 100);
  const letras = ["A", "B", "C", "D"];

  const opcoesHtml = q.opcoes.map((op, idx) => {
    let cls = "quiz-opcao";
    const jaRespondeu = trilhaRespostaAtual !== null;
    if (jaRespondeu) {
      if (idx === q.correta) cls += " correta";
      else if (idx === trilhaRespostaAtual) cls += " errada";
    }
    return `
      <button type="button" class="${cls}" ${jaRespondeu ? "disabled" : ""} onclick="responderQuestaoTrilha(${idx})">
        <strong>${letras[idx]})</strong>
        <span>${escapeHtml(op)}</span>
      </button>
    `;
  }).join("");

  let feedbackHtml = "";
  if (trilhaRespostaAtual !== null) {
    const acertou = trilhaRespostaAtual === q.correta;
    feedbackHtml = `
      <div class="quiz-feedback ${acertou ? "acerto" : "erro"}">
        <strong>${acertou ? "✅ Resposta correta!" : `❌ Resposta incorreta! A correta era a ${letras[q.correta]}).`}</strong>
        <p style="margin-top: 6px;">${escapeHtml(q.explicacao)}</p>
      </div>
      <div style="display: flex; justify-content: flex-end; margin-top: 16px;">
        <button type="button" class="btn btn-ultra-vip" onclick="proximaQuestaoTrilha()">
          ${trilhaQuestaoAtualIdx + 1 < totalQ ? "Próxima Questão →" : "🏁 Ver Resultado da Fase"}
        </button>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="trilha-quiz-shell">
      <div class="card">
        <div class="trilha-quiz-header">
          <div>
            <span class="trilha-fase-num">${fase.icone} Fase ${fase.id} • ${escapeHtml(fase.titulo)}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <strong>Questão ${trilhaQuestaoAtualIdx + 1} de ${totalQ}</strong>
            <button type="button" class="btn btn-secondary btn-sm" onclick="voltarParaFasesTrilha()">← Fases</button>
          </div>
        </div>

        <div class="trilha-progresso-barra" style="margin-top: 12px;">
          <div class="trilha-progresso-fill" style="width: ${progressoPct}%"></div>
        </div>

        <div class="trilha-licao-box" style="margin-top: 16px;">
          <h4>💡 Resumo da Fase para Economizar Mais</h4>
          <p style="font-size: 0.92rem; line-height: 1.5;">${escapeHtml(fase.licao)}</p>
        </div>

        <p class="trilha-questao-titulo">${trilhaQuestaoAtualIdx + 1}. ${escapeHtml(q.pergunta)}</p>

        <div class="quiz-opcoes">
          ${opcoesHtml}
        </div>

        ${feedbackHtml}
      </div>
    </div>
  `;
}

function abrirFaseTrilha(faseId) {
  if (!usuarioEhUltraPro()) {
    abrirModalPagamentoPro("pix", "ultra");
    return;
  }
  trilhaFaseAtivaId = faseId;
  trilhaQuestaoAtualIdx = 0;
  trilhaAcertosSessao = 0;
  trilhaRespostaAtual = null;
  renderizarTrilhaUltra();
}

function responderQuestaoTrilha(idxOpcao) {
  if (trilhaRespostaAtual !== null || trilhaFaseAtivaId === null) return;
  const fases = typeof TRILHA_ULTRA_FASES !== "undefined" ? TRILHA_ULTRA_FASES : [];
  const fase = fases.find((f) => f.id === trilhaFaseAtivaId);
  if (!fase) return;

  const q = fase.questoes[trilhaQuestaoAtualIdx];
  trilhaRespostaAtual = idxOpcao;
  if (idxOpcao === q.correta) {
    trilhaAcertosSessao++;
  }
  renderizarTrilhaUltra();
}

function proximaQuestaoTrilha() {
  if (trilhaFaseAtivaId === null) return;
  const fases = typeof TRILHA_ULTRA_FASES !== "undefined" ? TRILHA_ULTRA_FASES : [];
  const fase = fases.find((f) => f.id === trilhaFaseAtivaId);
  if (!fase) return;

  trilhaQuestaoAtualIdx++;
  trilhaRespostaAtual = null;

  if (trilhaQuestaoAtualIdx >= fase.questoes.length) {
    const chave = `fase_${fase.id}`;
    const anterior = obterEstadoFaseTrilha(fase.id);
    trilhaProgresso[chave] = {
      concluida: true,
      ultimoAcertos: trilhaAcertosSessao,
      melhorAcertos: Math.max(anterior.melhorAcertos || 0, trilhaAcertosSessao),
      total: fase.questoes.length
    };
    salvarTrilhaProgressoStorage();
    tocarSomChamativo("deposito");
    mostrarToast(`🎉 Fase ${fase.id} concluída! ${trilhaAcertosSessao}/${fase.questoes.length} acertos.`, "success");
  }

  renderizarTrilhaUltra();
}

function voltarParaFasesTrilha() {
  trilhaFaseAtivaId = null;
  trilhaQuestaoAtualIdx = 0;
  trilhaRespostaAtual = null;
  renderizarTrilhaUltra();
}
