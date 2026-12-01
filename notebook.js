const _1 = (md) => {
return (
md`# Pé-de-Meia no Enem: quem chegou à prova no Nordeste em 2024?

*Luiza Esther Martins Pessoa e Rafael Porto Carvalho · CK0266 – Visualização de Dados · UFC · 2026.2*

Em 2024 entrou em vigor o **Pé-de-Meia** (Lei nº 14.818/2024), incentivo financeiro a estudantes de baixa renda do ensino médio público que inclui um pagamento adicional pela participação no Enem. Os números divulgados sobre o programa contam beneficiários, mas não mostram se mudou o perfil de quem se inscreve na prova.

Neste notebook comparamos as inscrições no Enem 2023 e 2024 nos nove estados do Nordeste, guiados por três perguntas:

1. **Quem passou a se inscrever?** (H1)
2. **O perfil dos inscritos mudou?** (H2)
3. **A mudança foi uniforme entre os estados?** (H3)

Não avaliamos desempenho nem estabelecemos causalidade: mostramos associações que ajudem as secretarias de educação a acompanhar o programa.`
)
};

const _2 = (md) => {
return (
md`## Dados

Processamos os microdados do Enem (INEP) em Python, no Google Colab, e trouxemos para cá apenas **tabelas agregadas**, leves o bastante para o navegador. Usamos também as matrículas na 3ª série do ensino médio (Sinopse Estatística do Censo Escolar) como denominador da taxa de inscrição, e a malha dos estados do Nordeste do IBGE.

| Arquivo | Conteúdo |
|---|---|
| \`contagens_taxa.csv\` | inscritos, perfil elegível, matrículas e taxa de inscrição por UF, rede e ano |
| \`crescimento.csv\` | crescimento 2023 → 2024 por UF e rede |
| \`composicao.csv\` | composição dos inscritos por renda e por escolaridade dos pais |
| \`resumo_uf_nordeste.csv\` | uma linha por estado, com os seis indicadores das coordenadas paralelas |
| \`nordeste.json\` | malha dos estados do Nordeste (TopoJSON, IBGE) |

Os arquivos têm linhas para cada UF, para as regiões e para o Brasil. A coluna \`unidade\` identifica qual é.`
)
};

const _3 = function contagens(FileAttachment){return(
FileAttachment("contagens_taxa.csv").csv({typed: true})
)};

const _4 = function crescimento(FileAttachment){return(
FileAttachment("crescimento.csv").csv({typed: true})
)};

const _6 = function composicao(FileAttachment){return(
FileAttachment("composicao.csv").csv({typed: true})
)};

const _7 = function resumo(FileAttachment){return(
FileAttachment("resumo_uf_nordeste.csv").csv({typed: true})
)};

const _8 = function nordeste(FileAttachment){return(
FileAttachment("nordeste.json").json()
)};

const _9 = (md) => {
return (
md`## Constantes e funções auxiliares

Definimos aqui o que todos os gráficos compartilham: a lista dos estados, os nomes completos, as cores de cada rede e uma função para formatar números no padrão brasileiro. A função \`espalhar\` afasta rótulos que ficariam sobrepostos.`
)
};

const _10 = function ufsNE(){return(
["MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"]
)};

const _11 = function nomesUF(){return(
new Map([
  ["MA", "Maranhão"], ["PI", "Piauí"], ["CE", "Ceará"],
  ["RN", "Rio Grande do Norte"], ["PB", "Paraíba"], ["PE", "Pernambuco"],
  ["AL", "Alagoas"], ["SE", "Sergipe"], ["BA", "Bahia"]
])
)};

const _12 = function corRede(d3){return(
d3.scaleOrdinal(["Pública", "Privada"], ["#0072B2", "#E69F00"])
)};

const _16 = function corTexto(d3){return(
d3.scaleOrdinal(["Pública", "Privada"], ["#0072B2", "#966800"])
)};

const _13 = function fmt(){return(
(valor, casas = 1) =>
  valor == null || Number.isNaN(valor)
    ? "–"
    : valor.toLocaleString("pt-BR", {minimumFractionDigits: casas, maximumFractionDigits: casas})
)};

const _14 = function espalhar(){return(
(itens, distancia = 14) => {
  const ordenados = [...itens].sort((a, b) => a.y - b.y);
  ordenados.forEach((d, i) => {
    d.ylab = i === 0 ? d.y : Math.max(d.y, ordenados[i - 1].ylab + distancia);
  });
  return ordenados;
}
)};

const _37 = function crescimentoPorRenda(crescimento,criterioRenda){return(
crescimento.map(d => ({
  ...d,
  cresc_eleg_pct: d[`cresc_eleg_${criterioRenda}_pct`],
  perfil_eleg_2023: d[`perfil_eleg_${criterioRenda}_2023`],
  perfil_eleg_2024: d[`perfil_eleg_${criterioRenda}_2024`]
}))
)};

const _38 = function resumoPorRenda(resumo,criterioRenda){return(
resumo.map(d => ({
  ...d,
  cresc_eleg_pub_pct: d[`cresc_eleg_pub_${criterioRenda}_pct`],
  cresc_eleg_priv_pct: d[`cresc_eleg_priv_${criterioRenda}_pct`]
}))
)};

const _15 = (md) => {
return (
md`## Controles

Quatro controles atualizam os gráficos:

- **Rede**: alterna entre a rede pública e a privada no slopegraph, nas barras 100% e no mapa.
- **Perfil**: alterna as barras 100% entre renda familiar e escolaridade dos pais.
- **Critério de estimativa de renda**: permite escolher entre ponto médio e teto da faixa de renda para estimar o perfil socioeconômico potencial. A seleção atualiza as barras agrupadas e as coordenadas paralelas.
- **Destacar estado**: destaca um estado em todos os gráficos. Também dá para **clicar em um estado** no mapa, nas barras ou nas linhas; clicar de novo desfaz o destaque.

Como as células do Observable são reativas, cada gráfico se redesenha sozinho quando um controle muda.`
)
};

const _17 = function viewof$rede(Inputs){return(
Inputs.radio(["Pública", "Privada"], {label: "Rede", value: "Pública"})
)};

const _18 = function viewof$perfil(Inputs){return(
Inputs.radio(
  new Map([["Renda familiar", "renda"], ["Escolaridade dos pais", "escolaridade_pais"]]),
  {label: "Perfil", value: "renda"}
)
)};

const _35 = function viewof$criterioRenda(Inputs){return(
Inputs.radio(
  new Map([
    ["Ponto médio", "pm"],
    ["Teto (mais conservador)", "teto"]
  ]),
  {
    label: "Critério de estimativa da renda",
    value: "pm"
  }
)
)};

const _19 = function viewof$estado(Inputs,ufsNE,nomesUF){return(
Inputs.select([null, ...ufsNE], {
  label: "Destacar estado",
  format: uf => uf == null ? "Nenhum" : nomesUF.get(uf),
  value: null
})
)};

const _20 = function opacidade(estado){return(
uf => estado == null || uf === estado ? 1 : 0.15
)};

const _21 = function selecionar(viewof$estado,Event){return(
uf => {
  const controle = viewof$estado;
  controle.value = controle.value === uf ? null : uf;
  controle.dispatchEvent(new Event("input", {bubbles: true}));
}
)};

const _22 = (md) => {
return (
md`## H1 · A taxa de inscrição cresceu mais na rede pública?

**Slopegraph.** Cada linha liga a taxa de inscrição de 2023 à de 2024. As **linhas grossas** são o total do Nordeste nas redes pública e privada; as **linhas finas** são os estados da rede escolhida no controle. A inclinação mostra direção e tamanho da mudança melhor que barras lado a lado.

A taxa é o número de inscritos concluintes dividido pelas matrículas na 3ª série. Em alguns casos ela passa de 100%, porque entre os concluintes do Enem há alunos de EJA, de 4ª série e de turmas não seriadas, e a UF considerada é a do local de prova. Por isso a lemos como um **indicador de cobertura** e olhamos sobretudo para a variação.`
)
};

const _23 = function slopegraph(contagens,rede,ufsNE,d3,width,corRede,corTexto,espalhar,opacidade,selecionar,estado,fmt,nomesUF)
{
  const height = 480;
  const margin = {top: 40, right: 200, bottom: 36, left: 56};
  const anos = [2023, 2024];

  const estados = contagens.filter(d => d.rede === rede && ufsNE.includes(d.unidade));
  const nordesteLinhas = contagens.filter(d => d.unidade === "Nordeste");
  const todos = [...estados, ...nordesteLinhas];

  const x = d3.scalePoint(anos, [margin.left, width - margin.right]).padding(0.15);
  const y = d3.scaleLinear(d3.extent(todos, d => d.taxa_inscricao * 100), [height - margin.bottom, margin.top]).nice();
  const linha = d3.line().x(d => x(d.ano)).y(d => y(d.taxa_inscricao * 100));

  const svg = d3.create("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("width", width)
      .style("font", "12px sans-serif");

  svg.append("text").attr("x", margin.left).attr("y", 16).attr("font-weight", "bold")
      .text("Inscritos concluintes ÷ matrículas na 3ª série (%)");

  svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickFormat(d => d + "%"))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll(".tick line").clone()
          .attr("x2", width - margin.left - margin.right)
          .attr("stroke-opacity", 0.1));

  svg.append("g").selectAll("text").data(anos).join("text")
      .attr("x", d => x(d)).attr("y", height - 10)
      .attr("text-anchor", "middle").attr("font-weight", "bold")
      .text(d => d);

  // Uma série por estado (finas) e duas do Nordeste (grossas)
  const series = [
    ...d3.groups(estados, d => d.unidade).map(([uf, v]) =>
      ({id: uf, rotulo: uf, v, grossa: false, cor: corRede(rede), corTxt: corTexto(rede)})),
    ...d3.groups(nordesteLinhas, d => d.rede).map(([r, v]) =>
      ({id: "NE-" + r, rotulo: "Nordeste – " + r, v, grossa: true, cor: corRede(r), corTxt: corTexto(r)}))
  ];
  series.forEach(s => {
    s.v = d3.sort(s.v, d => d.ano);
    s.y = y(s.v[1].taxa_inscricao * 100);
  });
  espalhar(series);

  const g = svg.append("g").selectAll("g").data(series).join("g")
      .attr("opacity", s => s.grossa ? 1 : opacidade(s.id))
      .style("cursor", s => s.grossa ? null : "pointer")
      .on("click", (event, s) => { if (!s.grossa) selecionar(s.id); });

  g.append("path")
      .attr("d", s => linha(s.v))
      .attr("fill", "none")
      .attr("stroke", s => s.cor)
      .attr("stroke-width", s => s.grossa ? 5 : (s.id === estado ? 3 : 1.5));

  g.append("circle").attr("cx", x(2023)).attr("cy", s => y(s.v[0].taxa_inscricao * 100))
      .attr("r", s => s.grossa ? 5 : 3).attr("fill", s => s.cor);
  g.append("circle").attr("cx", x(2024)).attr("cy", s => s.y)
      .attr("r", s => s.grossa ? 5 : 3).attr("fill", s => s.cor);

  g.append("text")
      .attr("x", x(2024) + 10).attr("y", s => s.ylab).attr("dy", "0.35em")
      .attr("font-weight", s => s.grossa || s.id === estado ? "bold" : null)
      .attr("fill", s => s.corTxt)
      .text(s => `${s.rotulo} ${fmt(s.v[1].taxa_inscricao * 100)}%`);

  g.append("title").text(s =>
      `${s.grossa ? s.rotulo : nomesUF.get(s.id)}\n2023: ${fmt(s.v[0].taxa_inscricao * 100)}%\n2024: ${fmt(s.v[1].taxa_inscricao * 100)}%`);

  return svg.node();
}
;

const _24 = (md) => {
return (
md`## H1 e H3 · O crescimento se concentrou no perfil elegível?

**Barras agrupadas.** Para cada estado, comparamos o crescimento das inscrições do **perfil elegível na rede pública** (concluintes de até 24 anos com renda familiar per capita estimada de até ½ salário mínimo) com o do **mesmo perfil na rede privada**, que não tem direito ao benefício e serve de comparação. As linhas tracejadas marcam o crescimento do Nordeste em cada rede.

Usamos o crescimento **percentual**, e não o absoluto, porque estados e redes têm tamanhos muito diferentes. Os estados estão ordenados pelo crescimento na rede pública.`
)
};

const _25 = function barrasAgrupadas(crescimentoPorRenda,ufsNE,d3,width,corRede,estado,opacidade,selecionar,nomesUF,fmt,corTexto)
{
  const height = 440;
  const margin = {top: 56, right: 20, bottom: 40, left: 50};
  const redes = ["Pública", "Privada"];

  const dados = crescimentoPorRenda.filter(d => ufsNE.includes(d.unidade));
  const ordem = d3.sort(dados.filter(d => d.rede === "Pública"), d => -d.cresc_eleg_pct).map(d => d.unidade);
  const ne = crescimentoPorRenda.filter(d => d.unidade === "Nordeste");

  const x0 = d3.scaleBand(ordem, [margin.left, width - margin.right]).paddingInner(0.25);
  const x1 = d3.scaleBand(redes, [0, x0.bandwidth()]).padding(0.05);
  const y = d3.scaleLinear(
      [Math.min(0, d3.min(dados, d => d.cresc_eleg_pct)), d3.max(dados, d => d.cresc_eleg_pct)],
      [height - margin.bottom, margin.top]).nice();

  const svg = d3.create("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("width", width)
      .style("font", "12px sans-serif");

  svg.append("text").attr("x", margin.left).attr("y", 16).attr("font-weight", "bold")
      .text("Crescimento das inscrições do perfil de baixa renda, 2023 → 2024 (%)");

  const legenda = svg.append("g").selectAll("g")
      .data([["Pública", "Pública – perfil elegível"], ["Privada", "Privada – mesmo perfil (comparação)"]])
      .join("g").attr("transform", (d, i) => `translate(${margin.left + i * 210},32)`);
  legenda.append("rect").attr("width", 12).attr("height", 12).attr("fill", ([r]) => corRede(r));
  legenda.append("text").attr("x", 17).attr("y", 10).text(([, t]) => t);

  svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickFormat(d => d + "%"))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll(".tick line").clone()
          .attr("x2", width - margin.left - margin.right)
          .attr("stroke-opacity", 0.1));

  svg.append("g").selectAll("rect").data(dados).join("rect")
      .attr("x", d => x0(d.unidade) + x1(d.rede))
      .attr("y", d => y(Math.max(0, d.cresc_eleg_pct)))
      .attr("width", x1.bandwidth())
      .attr("height", d => Math.abs(y(d.cresc_eleg_pct) - y(0)))
      .attr("fill", d => corRede(d.rede))
      .attr("stroke", d => d.unidade === estado ? "black" : null).attr("stroke-width", 1.5)
      .attr("opacity", d => opacidade(d.unidade))
      .style("cursor", "pointer")
      .on("click", (event, d) => selecionar(d.unidade))
    .append("title").text(d =>
      `${nomesUF.get(d.unidade)} – ${d.rede}\nCrescimento: ${fmt(d.cresc_eleg_pct)}%\n` +
      `Inscritos no perfil: ${d.perfil_eleg_2023.toLocaleString("pt-BR")} → ${d.perfil_eleg_2024.toLocaleString("pt-BR")}`);

  svg.append("line")
      .attr("x1", margin.left).attr("x2", width - margin.right)
      .attr("y1", y(0)).attr("y2", y(0)).attr("stroke", "currentColor");

  const referencia = svg.append("g").selectAll("g").data(ne).join("g");
  referencia.append("line")
      .attr("x1", margin.left).attr("x2", width - margin.right)
      .attr("y1", d => y(d.cresc_eleg_pct)).attr("y2", d => y(d.cresc_eleg_pct))
      .attr("stroke", d => corTexto(d.rede)).attr("stroke-width", 1.5)
      .attr("stroke-dasharray", d => d.rede === "Pública" ? "8,4" : "2,3");
  for (const contorno of [true, false]) {
    referencia.append("text")
        .attr("x", width - margin.right).attr("y", d => y(d.cresc_eleg_pct) - 5)
        .attr("text-anchor", "end").attr("font-size", 11).attr("font-weight", "bold")
        .attr("fill", d => contorno ? "white" : corTexto(d.rede))
        .attr("stroke", contorno ? "white" : null).attr("stroke-width", contorno ? 4 : null)
        .text(d => `Nordeste – ${d.rede}: ${fmt(d.cresc_eleg_pct)}%`);
  }

  svg.append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x0).tickSizeOuter(0))
      .call(g => g.selectAll("text").attr("font-weight", "bold"));

  return svg.node();
}
;

const _26 = (md) => {
return (
md`## H2 · O perfil dos inscritos mudou?

**Barras 100%.** Cada barra divide os inscritos de um ano entre as faixas de renda familiar ou de escolaridade dos pais (escolha no controle **Perfil**). Como as categorias são ordenadas, usamos uma escala de cor sequencial; "Não sabe" fica em cinza. Duas pizzas lado a lado dificultariam comparar as fatias entre os anos; aqui elas ficam alinhadas.

O gráfico mostra o **Nordeste** por padrão. Ao destacar um estado, ele passa a mostrar esse estado.

Na renda, a faixa "Até 1 SM" junta "nenhuma renda" e "até 1 salário mínimo". Em 2024 a pergunta sobre renda familiar mudou de número no questionário (Q006 → Q007) e passou a vir logo depois da pergunta "Você possui renda?". Juntar as duas faixas protege a comparação de uma possível confusão entre renda própria e familiar.`
)
};

const _27 = function barras100(estado,nomesUF,composicao,rede,perfil,d3,width,fmt)
{
  const unidade = estado ?? "Nordeste";
  const nome = estado ? nomesUF.get(estado) : "Nordeste";
  const dados = composicao.filter(d => d.unidade === unidade && d.rede === rede && d.dimensao === perfil);

  const categorias = [...new Set(dados.map(d => d.categoria))].sort();
  const ordenadas = categorias.filter(c => !c.includes("Não"));
  const cores = d3.quantize(t => d3.interpolateYlGnBu(0.2 + 0.75 * t), Math.max(ordenadas.length, 2));
  const cor = d3.scaleOrdinal(categorias, categorias.map(c => c.includes("Não") ? "#bdbdbd" : cores[ordenadas.indexOf(c)]));
  const rotulo = c => c.replace(/^\d\.\s*/, "");

  const height = 240;
  const margin = {top: 70, right: 20, bottom: 30, left: 50};
  const x = d3.scaleLinear([0, 1], [margin.left, width - margin.right]);
  const y = d3.scaleBand([2023, 2024], [margin.top, height - margin.bottom]).padding(0.25);

  const fatias = d3.groups(dados, d => d.ano).flatMap(([ano, v]) => {
    let acumulado = 0;
    return d3.sort(v, d => d.categoria).map(d => ({...d, x0: acumulado, x1: (acumulado += d.pct)}));
  });

  const svg = d3.create("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("width", width)
      .style("font", "12px sans-serif");

  svg.append("text").attr("x", margin.left).attr("y", 16).attr("font-weight", "bold")
      .text(`Inscritos por ${perfil === "renda" ? "renda familiar" : "escolaridade dos pais"} – ${nome}, rede ${rede}`);

  let posicao = margin.left;
  for (const c of categorias) {
    const item = svg.append("g").attr("transform", `translate(${posicao},36)`);
    item.append("rect").attr("width", 12).attr("height", 12).attr("fill", cor(c));
    item.append("text").attr("x", 17).attr("y", 10).text(rotulo(c));
    posicao += 17 + rotulo(c).length * 6.5 + 16;
  }

  const fatia = svg.append("g").selectAll("g").data(fatias).join("g");
  fatia.append("rect")
      .attr("x", d => x(d.x0)).attr("y", d => y(d.ano))
      .attr("width", d => x(d.x1) - x(d.x0)).attr("height", y.bandwidth())
      .attr("fill", d => cor(d.categoria)).attr("stroke", "white")
    .append("title").text(d =>
      `${d.ano} – ${rotulo(d.categoria)}: ${fmt(d.pct * 100)}% (${d.n.toLocaleString("pt-BR")} inscritos)`);
  fatia.filter(d => d.pct >= 0.05).append("text")
      .attr("x", d => (x(d.x0) + x(d.x1)) / 2).attr("y", d => y(d.ano) + y.bandwidth() / 2)
      .attr("dy", "0.35em").attr("text-anchor", "middle").attr("pointer-events", "none")
      .attr("fill", d => d3.lab(cor(d.categoria)).l < 60 ? "white" : "black")
      .text(d => fmt(d.pct * 100, 0) + "%");

  svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0))
      .call(g => g.select(".domain").remove())
      .call(g => g.selectAll("text").attr("font-weight", "bold"));
  svg.append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(5, "%"));

  return svg.node();
}
;

const _29 = (md) => {
return (
md`## H3 · Quais estados ficaram acima ou abaixo da região?

**Mapa coroplético.** A cor mostra a variação da taxa de inscrição entre 2023 e 2024, em pontos percentuais, na rede escolhida. A escala é **divergente e centrada na variação do Nordeste**: verde indica um estado acima da região, roxo um estado abaixo, e tons claros, perto da média. A escala roxo–verde (ColorBrewer PRGn) é segura para daltônicos, e o valor de cada estado aparece escrito sobre ele, para que a leitura não dependa só da cor. Preferimos cor em regiões contíguas a um mapa de bolhas, que exigiria comparar áreas.

Projetamos as coordenadas diretamente no plano (\`geoIdentity\`), o que é adequado para uma região pequena perto do Equador e evita problemas com a orientação dos polígonos da malha.`
)
};

const _30 = function mapa(width,nordeste,topojson,crescimento,rede,ufsNE,d3,fmt,estado,opacidade,selecionar,nomesUF)
{
  const largura = 480;
  const height = 520;
  const objeto = nordeste.objects[Object.keys(nordeste.objects)[0]];
  const estadosGeo = topojson.feature(nordeste, objeto);
  const codigo = f => +(f.properties.codarea ?? f.properties.CD_UF);

  const porCodigo = new Map(crescimento
      .filter(d => d.rede === rede && ufsNE.includes(d.unidade))
      .map(d => [d.co_uf, d]));
  const centro = crescimento.find(d => d.unidade === "Nordeste" && d.rede === rede).var_taxa_pp;
  const amplitude = d3.max(porCodigo.values(), d => Math.abs(d.var_taxa_pp - centro));
  const cor = d3.scaleDiverging([centro - amplitude, centro, centro + amplitude], d3.interpolatePRGn);

  const projecao = d3.geoIdentity().reflectY(true)
      .fitExtent([[12, 12], [largura - 12, height - 12]], estadosGeo);
  const caminho = d3.geoPath(projecao);

  const svg = d3.create("svg")
      .attr("viewBox", [0, 0, largura, height])
      .attr("width", largura)
      .style("font", "14px sans-serif");

  const layout = d3.create("div")
    .attr("class", "map-layout");

  const legenda = layout.append("div", ".map-legend")
      .attr("class", "map-legend");

  legenda.append("p")
      .attr("class", "map-legend-title")
      .text(`Rede ${rede.toLowerCase()} · 2023–2024`);

  legenda.append("p")
      .attr("class", "map-legend-ref")
      .text("Variação (p.p.)");

  const cores = d3.range(21).map(i => {
      const t = i / 20;
      return `${cor(centro - amplitude + t * 2 * amplitude)} ${t * 100}%`;
  });

  const escala = legenda.append("div")
      .attr("class", "map-legend-scale");

  escala.append("div")
      .attr("class", "map-legend-bar")
      .attr("aria-hidden", "true")
      .style("background", `linear-gradient(to top, ${cores.join(", ")})`);

  const marcas = escala.append("div")
      .attr("class", "map-legend-ticks")
      .selectAll("div")
      .data([
          {pos: 0, valor: centro + amplitude, texto: "Acima do NE"},
          {pos: 50, valor: centro, texto: "Referência NE"},
          {pos: 100, valor: centro - amplitude, texto: "Abaixo do NE"}
      ])
      .join("div")
      .attr("class", d => `map-legend-tick${d.pos === 50 ? " is-reference" : ""}`)
      .style("top", d => `${d.pos}%`);

  marcas.append("strong").text(d => fmt(d.valor));
  marcas.append("span").text(d => d.texto);

  const feicoes = d3.sort(estadosGeo.features, f => porCodigo.get(codigo(f))?.unidade === estado ? 1 : 0);
  const uf = f => porCodigo.get(codigo(f))?.unidade;

  svg.append("g").selectAll("path").data(feicoes).join("path")
      .attr("d", caminho)
      .attr("fill", f => porCodigo.has(codigo(f)) ? cor(porCodigo.get(codigo(f)).var_taxa_pp) : "#eee")
      .attr("stroke", f => uf(f) === estado ? "black" : "white")
      .attr("stroke-width", f => uf(f) === estado ? 2.5 : 1)
      .attr("opacity", f => opacidade(uf(f)))
      .style("cursor", "pointer")
      .on("click", (event, f) => selecionar(uf(f)))
    .append("title").text(f => {
      const d = porCodigo.get(codigo(f));
      return d ? `${nomesUF.get(d.unidade)} – rede ${rede}\n` +
        `Taxa 2023: ${fmt(d.taxa_inscricao_2023 * 100)}%\nTaxa 2024: ${fmt(d.taxa_inscricao_2024 * 100)}%\n` +
        `Variação: ${fmt(d.var_taxa_pp)} p.p.` : "";
    });

  const rotulo = svg.append("g").attr("pointer-events", "none").selectAll("text").data(feicoes).join("text")
      .attr("transform", f => `translate(${caminho.centroid(f)})`)
      .attr("text-anchor", "middle").attr("font-size", 14)
      .attr("fill", f => {
        const d = porCodigo.get(codigo(f));
        return d && d3.lab(cor(d.var_taxa_pp)).l < 55 ? "white" : "black";
      })
      .attr("opacity", f => opacidade(uf(f)));
  rotulo.append("tspan").attr("x", 0).attr("dy", "-0.2em").attr("font-weight", "bold").text(f => uf(f) ?? "");
  rotulo.append("tspan").attr("x", 0).attr("dy", "1.2em").text(f => {
    const d = porCodigo.get(codigo(f));
    return d ? `${d.var_taxa_pp > 0 ? "+" : ""}${fmt(d.var_taxa_pp)}` : "";
  });

  svg.attr("class", "map-svg");

  layout.append("div")
      .attr("class", "map-geometry")
      .node()
      .appendChild(svg.node());

  return layout.node();
}
;

const _31 = (md) => {
return (
md`## H3 · Os estados formam grupos?

**Coordenadas paralelas.** Cada linha é um estado, e cada eixo vertical é um indicador da rede pública. Estados com linhas parecidas formam grupos; assim vemos cinco atributos de uma vez, o que uma matriz de gráficos de dispersão faria em dez painéis.

**Como ler:**
- A **cor e o traço** separam os estados em dois grupos, com a mesma lógica do mapa: linha **verde contínua** para variação da taxa acima da do Nordeste, linha **roxa tracejada** para abaixo.
- **Linhas que se cruzam em X** entre dois eixos vizinhos indicam relação inversa; linhas paralelas indicam relação direta. Entre os dois primeiros eixos, por exemplo, quem partiu de uma taxa baixa em 2023 tende a ter crescido mais.
- As siglas aparecem nas duas pontas, e passar o mouse sobre uma linha a destaca.

Usamos cinco eixos, e não seis como na proposta: a taxa de 2024 é a taxa de 2023 somada à variação, então um sexto eixo repetiria informação e só criaria cruzamentos sem significado.

Clique em uma linha para destacar o estado em todos os gráficos. Na versão final, o pincel nos eixos vai filtrar os estados.`
)
};

const _32 = function paralelas(crescimento,d3,width,resumoPorRenda,fmt,estado,opacidade,selecionar,nomesUF,espalhar)
{
  // 5 eixos sem redundância (a taxa de 2024 = taxa de 2023 + variação),
  const eixos = [
    ["taxa_pub_2023",       ["Taxa de inscrição", "em 2023 (%)"]],
    ["var_taxa_pub_pp",     ["Variação da taxa", "2023→2024 (p.p.)"]],
    ["cresc_eleg_pub_pct",  ["Cresc. perfil", "elegível – pública (%)"]],
    ["cresc_eleg_priv_pct", ["Cresc. mesmo perfil", "– privada (%)"]],
    ["pct_pais_sem_medio",  ["Pais sem ensino", "médio (%)"]]
  ];
  const height = 480;
  const margin = {top: 110, right: 44, bottom: 20, left: 70};

  // Grupos: estados acima ou abaixo da variação do Nordeste (mesma lógica do mapa)
  const centro = crescimento.find(d => d.unidade === "Nordeste" && d.rede === "Pública").var_taxa_pp;
  const grupo = d => d.var_taxa_pub_pp >= centro ? "acima" : "abaixo";
  const corGrupo = {acima: d3.interpolatePRGn(0.88), abaixo: d3.interpolatePRGn(0.12)};
  const tracoGrupo = {acima: null, abaixo: "6,3"};

  const x = d3.scalePoint(eixos.map(([k]) => k), [margin.left, width - margin.right]);
  const y = new Map(eixos.map(([k]) => [k,
      d3.scaleLinear(d3.extent(resumoPorRenda, d => d[k]), [height - margin.bottom, margin.top]).nice()]));
  const linha = d3.line().x(([k]) => x(k)).y(([k, v]) => y.get(k)(v));
  const primeiro = eixos[0][0], ultimo = eixos[eixos.length - 1][0];

  const svg = d3.create("svg")
      .attr("viewBox", [0, 0, width, height])
      .attr("width", width)
      .style("font", "12px sans-serif");

  svg.append("text").attr("x", 10).attr("y", 16).attr("font-weight", "bold")
      .text("Os nove estados em cinco indicadores da rede pública");

  const legenda = svg.append("g").selectAll("g")
      .data([["acima", `Variação da taxa acima do Nordeste (≥ ${fmt(centro)} p.p.)`],
             ["abaixo", "Variação da taxa abaixo do Nordeste"]])
      .join("g").attr("transform", (d, i) => `translate(${10 + i * 330},36)`);
  legenda.append("line").attr("x2", 28).attr("y1", 6).attr("y2", 6)
      .attr("stroke", ([g]) => corGrupo[g]).attr("stroke-width", 3)
      .attr("stroke-dasharray", ([g]) => tracoGrupo[g]);
  legenda.append("text").attr("x", 34).attr("y", 10).text(([, t]) => t);

  const ordenados = d3.sort(resumoPorRenda, d => d.sg_uf === estado ? 1 : 0);
  const espessura = d => d.sg_uf === estado ? 4.5 : 2.2;
  const g = svg.append("g").selectAll("g").data(ordenados).join("g")
      .attr("opacity", d => opacidade(d.sg_uf))
      .style("cursor", "pointer")
      .on("click", (event, d) => selecionar(d.sg_uf))
      .on("mouseenter", function() { d3.select(this).raise().select("path").attr("stroke-width", 5); })
      .on("mouseleave", function(event, d) { d3.select(this).select("path").attr("stroke-width", espessura(d)); });

  g.append("path")
      .attr("d", d => linha(eixos.map(([k]) => [k, d[k]])))
      .attr("fill", "none")
      .attr("stroke", d => d.sg_uf === estado ? "black" : corGrupo[grupo(d)])
      .attr("stroke-dasharray", d => d.sg_uf === estado ? null : tracoGrupo[grupo(d)])
      .attr("stroke-width", espessura);
  g.append("title").text(d =>
      [nomesUF.get(d.sg_uf), ...eixos.map(([k, r]) => `${r.join(" ")}: ${fmt(d[k])}`)].join("\n"));

  // Siglas nas duas pontas, para seguir cada linha de qualquer lado
  for (const [k, dx, ancora] of [[primeiro, -10, "end"], [ultimo, 10, "start"]]) {
    const rotulos = espalhar(ordenados.map(d => ({d, y: y.get(k)(d[k])})), 13);
    svg.append("g").selectAll("text").data(rotulos).join("text")
        .attr("x", x(k) + dx).attr("y", r => r.ylab).attr("dy", "0.35em")
        .attr("text-anchor", ancora)
        .attr("font-weight", r => r.d.sg_uf === estado ? "bold" : null)
        .attr("fill", r => r.d.sg_uf === estado ? "black" : corGrupo[grupo(r.d)])
        .attr("opacity", r => opacidade(r.d.sg_uf))
        .text(r => r.d.sg_uf);
  }

  const eixo = svg.append("g").selectAll("g").data(eixos).join("g")
      .attr("transform", ([k]) => `translate(${x(k)},0)`)
      .each(function([k]) {
        d3.select(this).call(k === primeiro ? d3.axisRight(y.get(k)).ticks(5) : d3.axisLeft(y.get(k)).ticks(5));
      })
      .call(g => g.selectAll(".tick text").clone(true).lower()
          .attr("stroke", "white").attr("stroke-width", 3));
  eixo.append("text")
      .attr("y", margin.top - 36).attr("text-anchor", "middle")
      .attr("fill", "currentColor").attr("font-weight", "bold")
    .selectAll("tspan").data(([, r]) => r).join("tspan")
      .attr("x", 0).attr("dy", (d, i) => i ? "1.2em" : 0)
      .text(d => d);

  return svg.node();
}
;

const _33 = (md) => {
return (
md`## Notas metodológicas

- **Concluintes:** inscritos que concluem o ensino médio no ano da prova, sem treineiros.
- **Rede escolar:** em 2023 vem da ficha de inscrição; em 2024, da pergunta Q023 do questionário. Em 2024 consideramos públicos apenas os que estudaram **somente** em escola pública e deixamos de fora os que passaram pelas duas redes ("mista"). Essa definição é mais restrita que a de 2023, então o crescimento da rede pública está, se tanto, **subestimado**. Contando os "mista" como públicos, o crescimento no Nordeste passaria de 16,1% para cerca de 21,8%.
- **Perfil elegível:** de 14 a 24 anos, com renda familiar per capita estimada até ½ salário mínimo (ponto médio da faixa de renda dividido pelo número de moradores), seguindo o Decreto nº 11.901/2024. É uma aproximação do público potencial, não a contagem de beneficiários: os microdados não identificam quem recebe o Pé-de-Meia.
- **Taxa de inscrição:** inscritos concluintes ÷ matrículas na 3ª série (Sinopse Estatística da Educação Básica, tabela 1.25). Pode passar de 100% pelos motivos explicados no slopegraph.
- **UF:** é a do local de prova, que pode diferir de onde o aluno estudou.

## Próximos passos

Visões coordenadas com pincel nas coordenadas paralelas, narrativa guiada por rolagem (Scrollama) e publicação no GitHub Pages.

Link do GitHub Pages....`
)
};

const _39 = function(criterioRenda,crescimentoPorRenda,resumoPorRenda){return(
{
  criterio: criterioRenda,
  crescimentoNordeste: crescimentoPorRenda.find(
    d => d.unidade === "Nordeste" && d.rede === "Pública"
  ).cresc_eleg_pct,
  crescimentoBahia: resumoPorRenda.find(
    d => d.sg_uf === "BA"
  ).cresc_eleg_pub_pct
}
)};

export default function define(runtime) {
  const main = runtime.module();
  const files = [
    {name: "composicao.csv", href: "./data/composicao.csv", mimeType: "text/csv", lastModified: 1794928102000, size: 83706},
    {name: "nordeste.json", href: "./data/nordeste.json", mimeType: "application/json", lastModified: 1794944901859, size: 101719},
    {name: "contagens_taxa.csv", href: "./data/contagens_taxa.csv", mimeType: "text/csv", lastModified: 1795904243567, size: 7565},
    {name: "crescimento.csv", href: "./data/crescimento.csv", mimeType: "text/csv", lastModified: 1795904241251, size: 11696},
    {name: "resumo_uf_nordeste.csv", href: "./data/resumo_uf_nordeste.csv", mimeType: "text/csv", lastModified: 1795904239077, size: 1900}
  ];
  const arquivosPorNome = new Map(files.map(f => [f.name, new URL(f.href, import.meta.url)]));
  main.builtin("FileAttachment", runtime.fileAttachments(nome => arquivosPorNome.get(nome)));
  main.define("cell 1", ["md"], _1);
  main.define("cell 2", ["md"], _2);
  main.define("contagens", ["FileAttachment"], _3);
  main.define("crescimento", ["FileAttachment"], _4);
  main.define("composicao", ["FileAttachment"], _6);
  main.define("resumo", ["FileAttachment"], _7);
  main.define("nordeste", ["FileAttachment"], _8);
  main.define("cell 9", ["md"], _9);
  main.define("ufsNE", [], _10);
  main.define("nomesUF", [], _11);
  main.define("corRede", ["d3"], _12);
  main.define("corTexto", ["d3"], _16);
  main.define("fmt", [], _13);
  main.define("espalhar", [], _14);
  main.define("crescimentoPorRenda", ["crescimento","criterioRenda"], _37);
  main.define("resumoPorRenda", ["resumo","criterioRenda"], _38);
  main.define("cell 15", ["md"], _15);
  main.define("viewof$rede", ["Inputs"], _17);
  main.define("rede", ["Generators", "viewof$rede"], (G, _) => G.input(_));
  main.define("viewof$perfil", ["Inputs"], _18);
  main.define("perfil", ["Generators", "viewof$perfil"], (G, _) => G.input(_));
  main.define("viewof$criterioRenda", ["Inputs"], _35);
  main.define("criterioRenda", ["Generators", "viewof$criterioRenda"], (G, _) => G.input(_));
  main.define("viewof$estado", ["Inputs","ufsNE","nomesUF"], _19);
  main.define("estado", ["Generators", "viewof$estado"], (G, _) => G.input(_));
  main.define("opacidade", ["estado"], _20);
  main.define("selecionar", ["viewof$estado","Event"], _21);
  main.define("cell 22", ["md"], _22);
  main.define("slopegraph", ["contagens","rede","ufsNE","d3","width","corRede","corTexto","espalhar","opacidade","selecionar","estado","fmt","nomesUF"], _23);
  main.define("cell 24", ["md"], _24);
  main.define("barrasAgrupadas", ["crescimentoPorRenda","ufsNE","d3","width","corRede","estado","opacidade","selecionar","nomesUF","fmt","corTexto"], _25);
  main.define("cell 26", ["md"], _26);
  main.define("barras100", ["estado","nomesUF","composicao","rede","perfil","d3","width","fmt"], _27);
  main.define("cell 29", ["md"], _29);
  main.define("mapa", ["width","nordeste","topojson","crescimento","rede","ufsNE","d3","fmt","estado","opacidade","selecionar","nomesUF"], _30);
  main.define("cell 31", ["md"], _31);
  main.define("paralelas", ["crescimento","d3","width","resumoPorRenda","fmt","estado","opacidade","selecionar","nomesUF","espalhar"], _32);
  main.define("cell 33", ["md"], _33);
  main.define("cell 39", ["criterioRenda","crescimentoPorRenda","resumoPorRenda"], _39);
  return main;
}
