# Pé-de-Meia no Enem: quem chegou à prova no Nordeste em 2024?

Visualização interativa que compara as inscrições de concluintes do ensino médio no Enem 2023 e 2024 nos nove estados do Nordeste, para entender se o perfil dos inscritos mudou após o Pé-de-Meia. Análise exploratória, sem causalidade.

**Site:** https://rafaelportocarvalho.github.io/Pe-de-meia-no-enem-nordeste/

**Autores:** Luiza Esther Martins Pessoa e Rafael Porto Carvalho

**Disciplina:** CK0266 – Visualização de Dados, UFC, 2026.2

## Apresentação
Slides da entrega final: [Apresentacao_Pe-de-Meia_final.pdf](entrega/Apresentacao_Pe-de-Meia_final.pdf)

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
