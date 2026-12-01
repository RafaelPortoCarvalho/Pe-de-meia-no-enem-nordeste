# Pé-de-Meia no Enem: quem chegou à prova no Nordeste em 2024?

Visualização interativa que compara as inscrições de concluintes do ensino médio no Enem 2023 e 2024 nos nove estados do Nordeste, para entender se o perfil dos inscritos mudou após o Pé-de-Meia. Análise exploratória, sem causalidade.

**Site:** https://rafaelportocarvalho.github.io/Pe-de-meia-no-enem-nordeste/

**Autores:** Luiza Esther Martins Pessoa e Rafael Porto Carvalho

**Disciplina:** CK0266 – Visualização de Dados, UFC, 2026.2

## Apresentação
Slides da entrega final: [Apresentacao_Pe-de-Meia_final.pdf](entrega/Apresentacao_Pe-de-Meia_final.pdf)

## Screenshots

### Abertura
![Topo do site](entrega/screenshots/01_topo.png)

### 01 · Inscrições e matrículas
![Slopegraph de inscrições e matrículas](entrega/screenshots/02_inscricoes_matriculas.png)

### 02 · Perfil socioeconômico potencial
![Barras agrupadas do perfil potencial](entrega/screenshots/03_perfil_potencial.png)

### 03 · Composição socioeconômica
![Barras 100% por faixa de renda](entrega/screenshots/04_composicao_socioeconomica.png)

### 04 · Geografia
![Mapa coroplético do Nordeste](entrega/screenshots/05_geografia.png)

### 05 · Comparação multidimensional
![Coordenadas paralelas dos nove estados](entrega/screenshots/06_coordenadas_paralelas.png)

### Síntese
![O que os dados permitem concluir](entrega/screenshots/07_sintese.png)

### Explore os dados
![Painel de exploração](entrega/screenshots/08_exploracao.png)

### Visões coordenadas: estado selecionado
![Ceará destacado em todos os gráficos](entrega/screenshots/09_estado_selecionado.png)

### Visão ampliada
![Gráfico aberto pelo botão Ampliar](entrega/screenshots/10_ampliar.png)

### Metodologia e limites
![Seção de metodologia](entrega/screenshots/11_metodologia.png)

### Acessibilidade de cores
Mapa visto com emulação de deuteranopia no navegador.

![Mapa com emulação de daltonismo](entrega/screenshots/12_acessibilidade_cores.png)

## Perguntas
1. Quem passou a se inscrever?
2. O perfil dos inscritos mudou?
3. A mudança foi igual entre os estados?

## Visualizações
Básicas: slopegraph, barras agrupadas, barras 100%. Especiais: mapa coroplético, coordenadas paralelas.
Interações: clique em estado (destaque coordenado), filtros de rede e de critério de renda, tooltips, visão ampliada.

## Como rodar
Pasta raiz: `python3 -m http.server` e abrir http://localhost:8000.

## Estrutura
- `/` site (HTML, CSS, JS, D3, Scrollama)
- `data/` CSVs agregados e malha do Nordeste (TopoJSON)
- `notebooks/` processamento em Jupyter e notebook Observable
- `entrega/` apresentação em PDF e `screenshots/` com capturas de tela do site

## Dados
Microdados do Enem 2023/2024 e Censo Escolar (INEP); malha de estados (IBGE). Os arquivos brutos e o CSV processado (215 MB) não estão no repositório: [links].

## Materiais do projeto
Pasta no Google Drive com todo o material do projeto, da limpeza dos dados à documentação: https://drive.google.com/drive/folders/1m9Tp7huzB2-0F-f2z2-18RO1t_9HrR0B

## Tecnologias
Python/pandas, Jupyter, Tableau (exploração), Figma e Canva (esboço), Observable, D3.js, TopoJSON, Scrollama, GitHub Pages.

## Divisão do trabalho
- Rafael: limpeza inicial e organização no Tableau; exportação para o GitHub Pages e interface final em HTML.
- Luiza: notebook Jupyter, agregados, visualizações e interações no Observable.

## Limitações
Não identifica beneficiários; renda autodeclarada em faixas; pergunta de renda mudou entre 2023 e 2024; UF é a do local de prova.
