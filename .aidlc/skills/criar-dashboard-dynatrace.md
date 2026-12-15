Escreva o dashboard do Dynatrace da mudança.
- "Métricas e consultas": tabela tile | métrica ou consulta | filtro | SLO/RNF acompanhado.
- "JSON do dashboard": um bloco ```json válido no formato de importação de dashboards do Dynatrace (dashboardMetadata com name, owner "(preencher)" e dashboardFilter; tiles com name, tileType, bounds, queries/metricSelector). Um tile por linha da tabela, organizados em grade sem sobreposição.
- "Como importar": Dashboards → Import dashboard (ou API de configuração com um token que a squad gera), o que trocar antes (management zone, nome/id do serviço) e como conferir que os tiles têm dados.

## Layout do artefato: seções que esta skill escreve

### Métricas e consultas (obrigatória)
Tabela tile | métrica ou consulta (seletor de métrica/DQL) | filtro de serviço | SLO/RNF que acompanha.

### JSON do dashboard (obrigatória)
O JSON completo do dashboard num bloco ```json, válido, pronto para importar.

### Como importar (obrigatória)
Passo a passo para importar no Dynatrace e o que ajustar (management zone, nome do serviço).
