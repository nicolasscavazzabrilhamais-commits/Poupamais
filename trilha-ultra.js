/* ============================================================
   POUPAMAIS ULTRA PRO - TRILHA "COMO ECONOMIZAR MAIS"
   3 Fases Completas com EXATAMENTE 20 Questões em Cada Fase (60 total)
   ============================================================ */

const TRILHA_ULTRA_FASES = [
  {
    id: 1,
    titulo: "Fase 1: Dominando Gastos & Cortando Desperdícios",
    subtitulo: "Aprenda a enxergar para onde vai seu dinheiro e economize já no primeiro mês.",
    icone: "📘",
    licao:
      "Para economizar de verdade, o primeiro passo não é ganhar mais — é estancar os vazamentos do seu orçamento. " +
      "Aplique a Regra 50-30-20 (50% necessidades essenciais, 30% estilo de vida e 20% para você e suas metas), " +
      "faça uma auditoria mensal de assinaturas esquecidas, nunca vá ao supermercado sem lista e adote a regra das 48 horas antes de compras por impulso.",
    questoes: [
      {
        pergunta: "Qual é a divisão recomendada pela famosa Regra 50-30-20 no orçamento mensal?",
        opcoes: [
          "50% necessidades essenciais, 30% desejos pessoais e 20% economia/metas",
          "50% lazer, 30% moradia e 20% impostos",
          "50% cartão de crédito, 30% alimentação e 20% aluguel",
          "50% investimentos, 30% dívidas e 20% supermercado"
        ],
        correta: 0,
        explicacao: "A Regra 50-30-20 reserva 50% para o essencial (moradia, comida, saúde), 30% para desejos e lazer e 20% para metas e investimentos."
      },
      {
        pergunta: "O que significa 'Pagar-se Primeiro' ao receber o salário?",
        opcoes: [
          "Comprar um presente caro no dia do pagamento",
          "Separar o dinheiro das metas e economia antes de pagar outras contas e lazer",
          "Gastar tudo no débito antes que a fatura vença",
          "Sacar todo o salário em dinheiro vivo"
        ],
        correta: 1,
        explicacao: "Separar sua meta de economia logo quando o dinheiro cai garante que você não dependa apenas do que sobrar no fim do mês."
      },
      {
        pergunta: "Qual atitude reduz em até 25% os gastos no supermercado?",
        opcoes: [
          "Ir ao mercado com fome e sem planejamento",
          "Fazer lista prévia, pesquisar preços e evitar compras por impulso",
          "Comprar apenas produtos da linha mais cara",
          "Parcelar as compras da semana em 6 vezes"
        ],
        correta: 1,
        explicacao: "Planejar refeições, levar lista fechada e comparar preço por quilo/litro evita itens supérfluos e desperdício."
      },
      {
        pergunta: "O que são os chamados 'gastos invisíveis' (ou gastos formiguinha)?",
        opcoes: [
          "Compra de imóveis ou automóveis",
          "Pequenos gastos diários repetidos (cafés, taxas, entregas, assinaturas não usadas)",
          "Pagamento anual do IPVA",
          "Transferências para sua reserva de emergência"
        ],
        correta: 1,
        explicacao: "Pequenos valores diários parecem inofensivos isoladamente, mas somados no mês podem representar centenas ou milhares de reais."
      },
      {
        pergunta: "Para evitar compras por impulso na internet, qual técnica funciona melhor?",
        opcoes: [
          "Salvar o cartão de crédito para compra com 1 clique",
          "Regra das 48 horas: esperar 2 dias antes de finalizar a compra",
          "Comprar imediatamente sempre que aparecer 'últimas unidades'",
          "Abrir o aplicativo de compras toda noite antes de dormir"
        ],
        correta: 1,
        explicacao: "Esperar 48 horas reduz a emoção do momento e faz você perceber se o item é realmente necessário."
      },
      {
        pergunta: "Ao revisar suas assinaturas de streaming, aplicativos e clubes, o ideal é:",
        opcoes: [
          "Manter todas assinadas caso um dia queira usar",
          "Cancelar as que você não usou nos últimos 30 dias",
          "Assinar mais planos anuais sem conferir o uso",
          "Compartilhar sua senha do banco com desconhecidos"
        ],
        correta: 1,
        explicacao: "Auditar assinaturas a cada 2 ou 3 meses elimina cobranças automáticas que drenam dinheiro sem gerar valor."
      },
      {
        pergunta: "Qual é a principal vantagem de anotar todas as despesas em um app como o PoupaMais?",
        opcoes: [
          "Deixar o celular mais lento",
          "Ganhar clareza real sobre onde o dinheiro está indo para cortar excessos",
          "Aumentar o limite do cartão automaticamente",
          "Substituir o comprovante fiscal da loja"
        ],
        correta: 1,
        explicacao: "O que não é medido não pode ser gerenciado. Registrar despesas revela padrões e gargalos invisíveis."
      },
      {
        pergunta: "Se uma pessoa ganha R$ 3.000 líquidos por mês e segue a regra 50-30-20, quanto deve destinar para metas e economia?",
        opcoes: [
          "R$ 150,00",
          "R$ 300,00",
          "R$ 600,00",
          "R$ 1.500,00"
        ],
        correta: 2,
        explicacao: "20% de R$ 3.000,00 equivale a R$ 600,00 por mês destinados a metas financeiras e reserva."
      },
      {
        pergunta: "Na conta de energia elétrica, qual aparelho costuma ser um dos maiores vilões em residências?",
        opcoes: [
          "Carregador de celular desconectado",
          "Chuveiro elétrico usado por longos períodos na posição inverno",
          "Lâmpada de LED da cozinha",
          "Roteador Wi-Fi"
        ],
        correta: 1,
        explicacao: "Reduzir alguns minutos do banho quente e usar a chave no modo verão quando possível gera grande economia na conta de luz."
      },
      {
        pergunta: "Ao comparar produtos no supermercado, qual é a forma correta de saber qual compensa mais?",
        opcoes: [
          "Olhar apenas o tamanho da caixa colorida",
          "Comparar o preço por quilo (R$/kg) ou por litro (R$/L)",
          "Escolher sempre a embalagem menor",
          "Levar sempre a marca mais anunciada na TV"
        ],
        correta: 1,
        explicacao: "Embalagens semelhantes têm pesos diferentes; o preço por unidade de medida (kg/L) mostra a real economia."
      },
      {
        pergunta: "Qual erro comum faz muitas pessoas perderem dinheiro com delivery de comida?",
        opcoes: [
          "Cozinhar em casa nos dias de semana",
          "Pedir por comodidade quase todos os dias somando taxas de entrega e serviço",
          "Levar marmita para o trabalho",
          "Fazer compras planejadas na feira"
        ],
        correta: 1,
        explicacao: "Taxas de entrega, embalagens e preços maiores em apps encarecem muito a alimentação mensal quando viram hábito diário."
      },
      {
        pergunta: "Quando você recebe um aumento salarial, qual é a armadilha financeira que deve evitar?",
        opcoes: [
          "Aumentar o valor guardado por mês",
          "Inflação do estilo de vida (aumentar os gastos na mesma proporção do aumento)",
          "Quitar dívidas antigas",
          "Reforçar sua reserva de emergência"
        ],
        correta: 1,
        explicacao: "Se os gastos sobem junto com o salário, você continua sem poupar. Direcione ao menos metade de todo aumento para suas metas."
      },
      {
        pergunta: "Definir um 'Teto de Gastos Mensal' nos relatórios serve principalmente para:",
        opcoes: [
          "Impedir você de trabalhar",
          "Receber um alerta antes de ultrapassar o limite que cabe no seu bolso",
          "Cancelar sua conta bancária",
          "Aumentar o valor dos impostos"
        ],
        correta: 1,
        explicacao: "O teto mensal funciona como um sinal amarelo/vermelho que protege seu orçamento antes do déficit acontecer."
      },
      {
        pergunta: "Ao comprar à vista com desconto de 10% em vez de parcelar sem desconto, você está:",
        opcoes: [
          "Perdendo dinheiro",
          "Economizando 10% na hora e evitando comprometer os próximos meses",
          "Pagando mais juros",
          "Reduzindo seu patrimônio"
        ],
        correta: 1,
        explicacao: "Negociar desconto à vista sempre que você tem o dinheiro em conta traz retorno imediato e livre de impostos."
      },
      {
        pergunta: "O que fazer com um dinheiro extra inesperado (como 13º salário, bônus ou venda de item parado)?",
        opcoes: [
          "Gastar 100% no fim de semana",
          "Usar a maior parte para quitar dívidas caras ou acelerar suas metas financeiras",
          "Deixar vencer o prazo da fatura",
          "Emprestar sem garantia"
        ],
        correta: 1,
        explicacao: "Rendas extras aceleram em meses o seu plano financeiro quando direcionadas para dívidas ou reserva."
      },
      {
        pergunta: "Por que comprar roupas ou eletrônicos fora de época ou com planejamento costuma ser mais barato?",
        opcoes: [
          "Porque a qualidade cai pela metade",
          "Porque você foge da alta demanda (como datas comemorativas) e aproveita liquidações reais",
          "Porque os impostos dobram no fim de ano",
          "Porque o vendedor proíbe pagamento em Pix"
        ],
        correta: 1,
        explicacao: "Planejar compras grandes fora de picos sazonais permite pesquisar histórico de preços e evitar 'falsas promoções'."
      },
      {
        pergunta: "Qual hábito ajuda a evitar desperdício de alimentos em casa?",
        opcoes: [
          "Comprar perecíveis em excesso sem conferir a geladeira",
          "Verificar o que já existe na despensa antes de ir às compras e congelar porções",
          "Deixar frutas estragarem na fruteira",
          "Ir ao mercado todos os dias sem objetivo"
        ],
        correta: 1,
        explicacao: "Jogar comida fora é literalmente jogar dinheiro no lixo. Planejar o cardápio semanal economiza muito."
      },
      {
        pergunta: "Se um gasto fixo (como plano de celular ou internet) subiu muito, qual é a melhor atitude?",
        opcoes: [
          "Aceitar o aumento para sempre sem ligar",
          "Ligar para a operadora, comparar planos concorrentes e negociar redução ou portabilidade",
          "Contratar o plano mais caro existente",
          "Atrasar a conta de propósito"
        ],
        correta: 1,
        explicacao: "Operadoras e serviços recorrentes costumam oferecer pacotes promocionais de retenção quando o cliente pede revisão."
      },
      {
        pergunta: "Qual é a diferença entre 'Preço' e 'Custo Total' ao comprar um produto (como um carro ou aparelho)?",
        opcoes: [
          "Não existe diferença",
          "Preço é o valor da compra; Custo Total inclui manutenção, energia, seguro e taxas ao longo do tempo",
          "Preço é sempre maior que o custo total",
          "Custo Total é apenas o frete"
        ],
        correta: 1,
        explicacao: "Algo barato na compra pode sair caro se exigir muita manutenção ou consumo alto todo mês."
      },
      {
        pergunta: "Qual deve ser o objetivo principal ao finalizar a Fase 1 do controle financeiro?",
        opcoes: [
          "Ter saldo negativo todo mês",
          "Fazer as despesas caberem dentro das receitas gerando sobra mensal consistente",
          "Ter 10 cartões de crédito diferentes",
          "Nunca mais anotar nenhuma despesa"
        ],
        correta: 1,
        explicacao: "A base de toda prosperidade financeira é gastar menos do que se ganha de forma consistente todo mês."
      }
    ]
  },
  {
    id: 2,
    titulo: "Fase 2: Blindagem contra Dívidas & Reserva de Emergência",
    subtitulo: "Aprenda a eliminar juros abusivos, negociar dívidas e construir seu colchão de segurança.",
    icone: "🛡️",
    licao:
      "Nenhuma aplicação financeira rende mais do que os juros de uma dívida cara como o rotativo do cartão ou cheque especial. " +
      "Por isso, antes de pensar em riscos, use o Método Avalanche (atacar a dívida de maior juro) ou Bola de Neve (quitar a menor para ganhar fôlego), " +
      "jamais pague apenas o mínimo da fatura e construa sua Reserva de Emergência equivalente a 6 meses do seu custo de vida.",
    questoes: [
      {
        pergunta: "Qual é uma das dívidas mais caras e perigosas do Brasil se não for paga integralmente?",
        opcoes: [
          "Conta de água em dia",
          "Crédito rotativo do cartão de crédito e cheque especial",
          "Financiamento estudantil subsidiado",
          "Compra à vista no Pix"
        ],
        correta: 1,
        explicacao: "O rotativo do cartão e o cheque especial possuem taxas altíssimas que multiplicam a dívida rapidamente."
      },
      {
        pergunta: "O que acontece quando você paga apenas o 'valor mínimo' da fatura do cartão?",
        opcoes: [
          "A dívida restante é perdoada pelo banco",
          "O restante entra no rotativo/parcelamento com juros elevados para o mês seguinte",
          "Seu limite dobra sem custo",
          "Você ganha cashback sobre o atraso"
        ],
        correta: 1,
        explicacao: "Pagar o mínimo evita apenas a negativação imediata, mas cobra juros pesadíssimos sobre o saldo devedor."
      },
      {
        pergunta: "Como funciona o 'Método Avalanche' para quitar várias dívidas?",
        opcoes: [
          "Ignorar todas as dívidas",
          "Pagar o mínimo das demais e focar todo dinheiro extra na dívida com MAIOR taxa de juros",
          "Pagar sempre a que tem menor taxa de juros",
          "Pegar outro cartão para pagar o primeiro"
        ],
        correta: 1,
        explicacao: "Atacar primeiro a dívida com maior juro economiza mais dinheiro no total e acelera a saída do vermelho."
      },
      {
        pergunta: "Como funciona o 'Método Bola de Neve' para quitar dívidas?",
        opcoes: [
          "Focar na menor dívida primeiro para eliminá-la rápido e ganhar motivação financeira",
          "Acumular mais compras no inverno",
          "Deixar os juros crescerem por 5 anos",
          "Pagar apenas dívidas de lazer"
        ],
        correta: 0,
        explicacao: "O Método Bola de Neve dá vitórias psicológicas rápidas ao eliminar boletos menores e liberar fluxo de caixa."
      },
      {
        pergunta: "Quanto deve ter uma Reserva de Emergência recomendada para quem tem renda variável ou autônomo?",
        opcoes: [
          "1 semana de gastos",
          "De 6 a 12 meses do seu custo de vida mensal",
          "Apenas R$ 50,00",
          "Exatamente o valor de 1 celular"
        ],
        correta: 1,
        explicacao: "Para autônomos e renda variável, recomenda-se uma reserva maior (6 a 12 meses de despesas essenciais) para cobrir meses fracos."
      },
      {
        pergunta: "Para quem tem emprego estável (CLT/concurso), qual o tamanho padrão recomendado da Reserva de Emergência?",
        opcoes: [
          "3 a 6 meses das despesas mensais essenciais",
          "1 dia de salário",
          "50 anos de salário",
          "Zero reais"
        ],
        correta: 0,
        explicacao: "De 3 a 6 meses das despesas essenciais já oferece ótima proteção contra demissões ou imprevistos médicos."
      },
      {
        pergunta: "Qual característica é OBRIGATÓRIA para o lugar onde você guarda a Reserva de Emergência?",
        opcoes: [
          "Ter alto risco de cair 50% num dia",
          "Liquidez diária e alta segurança (poder sacar a qualquer momento sem perder dinheiro)",
          "Ficar travado por 5 anos sem poder resgatar",
          "Ficar escondido embaixo do colchão"
        ],
        correta: 1,
        explicacao: "Emergências não avisam data. O dinheiro precisa estar disponível no mesmo dia ou em 1 dia útil, sem risco de queda."
      },
      {
        pergunta: "Por que trocar uma dívida de cartão (juros de 14% ao mês) por um empréstimo mais barato (2% ao mês) pode ser inteligente?",
        opcoes: [
          "Porque reduz drasticamente o custo dos juros mensais enquanto você quita (desde que não use o cartão de novo)",
          "Porque dobra a dívida automaticamente",
          "Porque nunca mais precisa pagar nada",
          "Porque transforma dívida em salário"
        ],
        correta: 0,
        explicacao: "Trocar dívida cara por dívida barata reduz o estrago dos juros, mas exige disciplina para não voltar a gastar no cartão."
      },
      {
        pergunta: "Ao negociar uma dívida atrasada com o banco ou em feirões de negociação, o que você deve verificar primeiro?",
        opcoes: [
          "Se cabe confortavelmente no seu orçamento mensal (para não quebrar o acordo)",
          "Se a parcela é maior que seu salário",
          "Apenas a cor do boleto",
          "Se inclui novos seguros sem você pedir"
        ],
        correta: 0,
        explicacao: "Aceitar parcelas acima da sua capacidade leva a um novo atraso e perda dos descontos negociados."
      },
      {
        pergunta: "Qual erro torna o parcelamento no cartão perigoso para os meses seguintes?",
        opcoes: [
          "Pagar tudo em dia",
          "Somar várias parcelas pequenas ('só R$ 80 por mês') até comprometer toda a renda futura",
          "Usar apenas para emergências reais",
          "Acompanhar o limite no PoupaMais"
        ],
        correta: 1,
        explicacao: "Várias parcelas pequenas acumuladas viram uma bola de neve que consome seu salário antes mesmo de ele cair."
      },
      {
        pergunta: "O que significa 'CET' em um contrato de empréstimo ou financiamento?",
        opcoes: [
          "Custo Efetivo Total — a soma real de juros, tarifas, seguros e impostos que você pagará",
          "Cartão Especial Temporário",
          "Conta Econômica Total",
          "Crédito Extra Tributário"
        ],
        correta: 0,
        explicacao: "Nunca olhe só a taxa de juros anunciada; compare sempre o CET, pois ele mostra o custo completo da operação."
      },
      {
        pergunta: "Se você tem R$ 1.000 e uma dívida com juros de 10% ao mês, o que costuma valer mais a pena?",
        opcoes: [
          "Investir em algo que rende 0,8% ao mês e deixar a dívida crescer a 10% ao mês",
          "Usar parte/todo o dinheiro (mantendo mínima segurança) para abater a dívida cara de 10%/mês",
          "Gastar em apostas online",
          "Deixar parado na conta corrente"
        ],
        correta: 1,
        explicacao: "Quitar uma dívida de 10% ao mês equivale a 'ganhar' 10% ao mês garantidos — algo impossível em investimentos seguros."
      },
      {
        pergunta: "Qual deve ser o uso correto do Limite do Cheque Especial?",
        opcoes: [
          "Considerar como parte do salário mensal",
          "Não usar no dia a dia; tratar apenas como último recurso de emergência curtíssima",
          "Usar todo mês para pagar lazer",
          "Usar para investir na bolsa"
        ],
        correta: 1,
        explicacao: "O cheque especial cobra juros altíssimos por dia usado. Jamais deve compor sua renda mensal."
      },
      {
        pergunta: "O uso de notificações e lembretes de vencimento de contas evita qual prejuízo direto?",
        opcoes: [
          "Multas por atraso, juros diários e bloqueio de serviços essenciais",
          "Economia na conta de luz",
          "Aumento de salário",
          "Descontos em farmácia"
        ],
        correta: 0,
        explicacao: "Muitas pessoas pagam caro não por falta de dinheiro, mas por esquecer a data de vencimento dos boletos."
      },
      {
        pergunta: "Quando você precisa usar parte da sua Reserva de Emergência em um imprevisto real, o que fazer depois?",
        opcoes: [
          "Esquecer a reserva para sempre",
          "Priorizar a reposição do valor usado nos meses seguintes até completar o alvo de novo",
          "Usar o restante em férias de luxo",
          "Cancelar todas as metas"
        ],
        correta: 1,
        explicacao: "A reserva serviu ao propósito de proteger você. Assim que passar o aperto, reconstrua-a."
      },
      {
        pergunta: "Qual prática ajuda a evitar que parentes ou amigos te coloquem em dívidas?",
        opcoes: [
          "Emprestar seu nome e cartão de crédito livremente",
          "Nunca emprestar seu nome ou cartão; se quiser ajudar, ajude apenas com valor que não comprometa suas contas",
          "Assinar como fiador sem ler o contrato",
          "Pegar empréstimo para terceiros"
        ],
        correta: 1,
        explicacao: "Grande parte da inadimplência acontece por empréstimo de nome/cartão para terceiros que depois não pagam."
      },
      {
        pergunta: "Se suas despesas mensais são R$ 2.500, quanto precisa ter uma reserva completa de 6 meses?",
        opcoes: [
          "R$ 2.500,00",
          "R$ 5.000,00",
          "R$ 15.000,00",
          "R$ 25.000,00"
        ],
        correta: 2,
        explicacao: "6 meses × R$ 2.500,00 = R$ 15.000,00, valor suficiente para cobrir meio ano de custos essenciais."
      },
      {
        pergunta: "Ao comparar um financiamento de 24 meses contra 48 meses para o mesmo item, qual regra geralmente se aplica?",
        opcoes: [
          "Quanto mais parcelas com juros, maior o valor total pago no final",
          "48 meses sempre sai mais barato que à vista",
          "O prazo não altera os juros pagos",
          "Parcelas longas eliminam o imposto"
        ],
        correta: 0,
        explicacao: "Esticar prazos reduz a parcela mensal, mas faz os juros incidirem por muito mais tempo, encarecendo bastante o bem."
      },
      {
        pergunta: "Antes de fazer qualquer compra parcelada, qual pergunta você deve responder?",
        opcoes: [
          "Essa cor combina com meu tênis?",
          "Se todas as minhas parcelas futuras forem somadas, ainda sobrará dinheiro para minha meta mensal?",
          "O vendedor vai ficar triste se eu não levar?",
          "Quantos pontos o cartão dá?"
        ],
        correta: 1,
        explicacao: "Avaliar o impacto da parcela junto às outras já existentes impede sufoco nos próximos meses."
      },
      {
        pergunta: "Qual benefício imediato a Reserva de Emergência traz para sua vida além da segurança financeira?",
        opcoes: [
          "Paz mental para tomar decisões melhores sem desespero (como trocar de emprego ou negociar melhor)",
          "Obrigação de gastar tudo em 30 dias",
          "Perda do poder de compra no ato",
          "Aumento de tarifas bancárias"
        ],
        correta: 0,
        explicacao: "Quem tem reserva não aceita qualquer condição ruim por desespero e consegue negociar melhor na vida e nos negócios."
      }
    ]
  },
  {
    id: 3,
    titulo: "Fase 3: Multiplicando Dinheiro & Investimentos",
    subtitulo: "Domine juros compostos, renda fixa, inflação e faça o dinheiro trabalhar por você.",
    icone: "🚀",
    licao:
      "Depois de controlar seus gastos e blindar sua reserva, é hora de fazer seu dinheiro render acima da inflação! " +
      "Entenda o poder dos Juros Compostos (juros sobre juros ao longo do tempo), a diferença entre Poupança e CDBs 100% do CDI / Tesouro Selic, " +
      "e como o tempo + constância nos aportes mensais constroem patrimônio sólido.",
    questoes: [
      {
        pergunta: "O que são os famosos 'Juros Compostos' nos investimentos?",
        opcoes: [
          "Uma taxa cobrada pelo banco todo mês",
          "Juros que rendem não só sobre o valor inicial, mas também sobre os juros acumulados anteriormente",
          "Um imposto exclusivo da poupança",
          "Um desconto em compras à vista"
        ],
        correta: 1,
        explicacao: "Nos juros compostos, o rendimento de cada mês se soma ao total e gera ainda mais rendimento nos meses seguintes ('efeito bola de neve positivo')."
      },
      {
        pergunta: "Por que um CDB com liquidez diária a 100% do CDI costuma ser melhor que a Poupança tradicional?",
        opcoes: [
          "Porque não tem nenhuma segurança",
          "Porque tende a render bem mais que a poupança e também tem proteção do FGC e resgate rápido",
          "Porque só existe fora do Brasil",
          "Porque proíbe saques por 10 anos"
        ],
        correta: 1,
        explicacao: "Mesmo pagando Imposto de Renda sobre o lucro, um CDB a 100% do CDI (ou Tesouro Selic) costuma superar com folga a poupança."
      },
      {
        pergunta: "O que é a 'Inflação' (medida pelo IPCA no Brasil)?",
        opcoes: [
          "O aumento generalizado dos preços, que faz o seu dinheiro perder poder de compra ao longo do tempo",
          "A queda do preço de todos os produtos",
          "Um prêmio pago pelo governo",
          "O nome de um banco digital"
        ],
        correta: 0,
        explicacao: "Se a inflação foi de 5% no ano e seu dinheiro ficou parado sem render, ele passou a comprar 5% menos coisas."
      },
      {
        pergunta: "Se um investimento rendeu 10% no ano e a inflação do ano foi de 4%, qual foi seu ganho REAL aproximado?",
        opcoes: [
          "14%",
          "Cerca de 5,7% a 6% acima da inflação",
          "0%",
          "-4%"
        ],
        correta: 1,
        explicacao: "O rendimento real é o que sobra acima da inflação — é ele que realmente aumenta seu poder de compra."
      },
      {
        pergunta: "O que é o FGC (Fundo Garantidor de Créditos) em investimentos como CDB, LCI e LCA?",
        opcoes: [
          "Um imposto federal",
          "Uma proteção que garante até R$ 250 mil por CPF e por instituição caso o banco emissor quebre",
          "Uma taxa de corretagem obrigatória",
          "Um aplicativo de bolsa de valores"
        ],
        correta: 1,
        explicacao: "O FGC oferece grande tranquilidade para investimentos conservadores em bancos dentro do limite de cobertura."
      },
      {
        pergunta: "O que é o 'Tesouro Selic' no programa Tesouro Direto?",
        opcoes: [
          "Um título público federal muito seguro que acompanha a taxa básica de juros (Selic)",
          "Uma ação de empresa de tecnologia",
          "Um consórcio imobiliário",
          "Uma criptomoeda de alto risco"
        ],
        correta: 0,
        explicacao: "Por ser garantido pelo Tesouro Nacional e ter liquidez diária, o Tesouro Selic é um dos investimentos mais seguros do país."
      },
      {
        pergunta: "Qual é a principal vantagem das LCIs e LCAs para a pessoa física?",
        opcoes: [
          "Isenção de Imposto de Renda sobre os rendimentos para pessoa física",
          "Cobrança dobrada de impostos",
          "Não possuem data de vencimento",
          "Só aceitam depósitos de R$ 1 milhão"
        ],
        correta: 0,
        explicacao: "Por serem isentas de Imposto de Renda para pessoa física, uma LCI/LCA a 90% do CDI pode render líquido o mesmo ou mais que um CDB maior."
      },
      {
        pergunta: "No Imposto de Renda da Renda Fixa (como CDB e Tesouro), como funciona a alíquota regressiva?",
        opcoes: [
          "Quanto mais tempo o dinheiro fica investido, MENOR é o imposto pago sobre o lucro (de 22,5% até 15%)",
          "Quanto mais tempo fica, maior o imposto",
          "O imposto incide sobre todo o seu patrimônio todo mês",
          "A alíquota é sempre 50%"
        ],
        correta: 0,
        explicacao: "Acima de 720 dias (2 anos), o IR cai para a alíquota mínima de 15% apenas sobre o rendimento."
      },
      {
        pergunta: "O que significa 'Diversificar Investimentos'?",
        opcoes: [
          "Colocar 100% do dinheiro em uma única aposta arriscada",
          "Distribuir o patrimônio entre diferentes ativos e prazos para equilibrar segurança e retorno",
          "Abrir conta em 20 bancos sem guardar nada",
          "Trocar de investimento todo dia"
        ],
        correta: 1,
        explicacao: "Não colocar todos os ovos na mesma cesta protege seu patrimônio caso um setor ou ativo passe por momentos ruins."
      },
      {
        pergunta: "Por que começar a investir cedo, mesmo com pouco dinheiro por mês, faz tanta diferença?",
        opcoes: [
          "Porque os bancos dão presentes para jovens",
          "Porque o tempo é o maior multiplicador dos juros compostos",
          "Porque a inflação não existe para quem começa cedo",
          "Porque não precisa fazer mais nada depois de 1 mês"
        ],
        correta: 1,
        explicacao: "Nos juros compostos, o fator tempo entra como expoente: quanto mais anos investindo, mais íngreme fica a curva de crescimento."
      },
      {
        pergunta: "O que você deve desconfiar imediatamente ao ouvir uma proposta de investimento?",
        opcoes: [
          "Rentabilidade próxima ao CDI",
          "Promessa de 'ganho garantido de 5% a 10% ao mês sem nenhum risco'",
          "Título público do Tesouro Nacional",
          "CDB de banco tradicional"
        ],
        correta: 1,
        explicacao: "Retorno altíssimo garantido e sem risco é o sinal clássico de pirâmide financeira ou golpe."
      },
      {
        pergunta: "Qual é a ordem mais saudável antes de investir em ações ou ativos de renda variável?",
        opcoes: [
          "Investir em ações com dinheiro do cheque especial",
          "Quitar dívidas caras + ter Reserva de Emergência completa + entender seu perfil",
          "Vender todos os móveis da casa",
          "Investir sem saber o que a empresa faz"
        ],
        correta: 1,
        explicacao: "Sem reserva, qualquer imprevisto obrigaria você a vender ações na baixa e realizar prejuízo."
      },
      {
        pergunta: "O que significa investir com foco em 'Metas de Curto Prazo' (como viajar daqui a 1 ano)?",
        opcoes: [
          "Colocar o dinheiro em ativos voláteis que podem cair 30% no mês da viagem",
          "Priorizar renda fixa conservadora com vencimento ou liquidez compatível com a data da meta",
          "Deixar tudo em dólar em espécie",
          "Apostar na loteria"
        ],
        correta: 1,
        explicacao: "Dinheiro com data marcada para uso não deve correr risco de oscilação brusca."
      },
      {
        pergunta: "Qual é o papel dos 'aportes mensais constantes' na construção de riqueza?",
        opcoes: [
          "São irrelevantes perto da sorte",
          "Somar novos recursos todo mês acelera drasticamente o efeito dos juros compostos",
          "Diminuem o saldo final",
          "Só funcionam para milionários"
        ],
        correta: 1,
        explicacao: "A combinação de aporte constante + rendimento + tempo é a fórmula real para construir liberdade financeira."
      },
      {
        pergunta: "Se o rendimento da sua aplicação é 0,85% ao mês e você não saca os lucros, o que acontece?",
        opcoes: [
          "Os lucros desaparecem no fim do ano",
          "Os lucros se somam ao saldo principal e passam a gerar novos rendimentos no mês seguinte",
          "O banco zera sua conta",
          "Você passa a pagar juros"
        ],
        correta: 1,
        explicacao: "Reinvestir automaticamente os rendimentos mantém o motor dos juros compostos ligado em velocidade máxima."
      },
      {
        pergunta: "Qual documento ou indicador mostra quanto dinheiro entrou menos quanto saiu no seu mês?",
        opcoes: [
          "Balanço / Economia Líquida Mensal",
          "Número do CEP",
          "Código de barras do boleto",
          "Limite máximo do cartão"
        ],
        correta: 0,
        explicacao: "Sua capacidade de aporte mensal vem diretamente da diferença positiva entre receitas e despesas."
      },
      {
        pergunta: "Qual é a principal diferença entre 'Poupar' e 'Investir'?",
        opcoes: [
          "São exatamente a mesma coisa",
          "Poupar é guardar o dinheiro que sobra; Investir é colocar esse dinheiro para render e crescer acima da inflação",
          "Investir é gastar com roupas",
          "Poupar é pegar empréstimo"
        ],
        correta: 1,
        explicacao: "Poupar acumula o recurso; investir multiplica esse recurso com inteligência ao longo do tempo."
      },
      {
        pergunta: "Quando faz sentido usar o Simulador de Riqueza do PoupaMais?",
        opcoes: [
          "Para visualizar quanto seus aportes mensais podem virar em 6 meses, 1, 2 ou 5 anos e manter a disciplina",
          "Para adivinhar números da mega-sena",
          "Para aumentar suas despesas mensais",
          "Para apagar o histórico bancário"
        ],
        correta: 0,
        explicacao: "Enxergar o resultado futuro (como R$ 300/mês virando mais de R$ 23 mil em 5 anos) motiva você a manter o foco hoje."
      },
      {
        pergunta: "Qual hábito transforma um iniciante em um investidor consistente?",
        opcoes: [
          "Conferir cotações a cada 5 minutos com ansiedade",
          "Estudar educação financeira, automatizar aportes mensais e pensar no longo prazo",
          "Seguir dicas aleatórias de desconhecidos",
          "Mudar de estratégia toda semana"
        ],
        correta: 1,
        explicacao: "Consistência, paciência e aprendizado contínuo superam qualquer tentativa de atalho arriscado."
      },
      {
        pergunta: "Ao concluir esta Trilha Ultra PRO, qual deve ser seu próximo passo prático hoje no PoupaMais?",
        opcoes: [
          "Fechar o app e nunca mais controlar gastos",
          "Definir suas metas financeiras, ajustar seu teto de gastos e registrar seus aportes todo mês",
          "Gastar toda a reserva",
          "Cancelar suas metas"
        ],
        correta: 1,
        explicacao: "Conhecimento só gera resultado quando vira prática diária no seu controle financeiro!"
      }
    ]
  }
];
