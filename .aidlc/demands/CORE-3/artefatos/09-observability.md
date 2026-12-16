# Observability · CORE-3

## Métricas e consultas

A correção T-14 altera apenas a igualdade e o hash de `UserRole`; não altera endpoints nem define uma métrica de negócio própria. Os sinais HTTP abaixo são agregados no serviço, não por rota. Não há SLO numérico aprovado (RNF-04). RNF-01 é um requisito arquitetural, não verificável por estes tiles.

| tile | métrica ou consulta (seletor de métrica/DQL) | filtro de serviço | SLO/RNF que acompanha |
|---|---|---|---|
| Tráfego | `builtin:service.requestCount.server:filter(eq("dt.entity.service","SERVICE-EXAMPLE"))` | ID de exemplo; substituir pelo ID do serviço `loginproject` | RNF-04; volume de requisições como referência, sem meta aprovada |
| Erros | `builtin:service.errors.server:filter(eq("dt.entity.service","SERVICE-EXAMPLE"))` | ID de exemplo; substituir pelo ID do serviço `loginproject` | RNF-04; acompanhar regressões, sem limiar aprovado |
| Latência p50 | `builtin:service.response.time:filter(eq("dt.entity.service","SERVICE-EXAMPLE")):percentile(50)` | ID de exemplo; substituir pelo ID do serviço `loginproject` | RNF-04; referência, sem meta aprovada |
| Latência p95 | `builtin:service.response.time:filter(eq("dt.entity.service","SERVICE-EXAMPLE")):percentile(95)` | ID de exemplo; substituir pelo ID do serviço `loginproject` | RNF-04; referência, sem meta aprovada |
| Latência p99 | `builtin:service.response.time:filter(eq("dt.entity.service","SERVICE-EXAMPLE")):percentile(99)` | ID de exemplo; substituir pelo ID do serviço `loginproject` | RNF-04; referência, sem meta aprovada |
| Operações instrumentadas | `loginproject.operations:filter(eq("dt.entity.service","SERVICE-EXAMPLE")):splitBy("operation","outcome")` **(suposição)**: a exportação OpenTelemetry preserva o nome da métrica, essas dimensões e a associação ao serviço | ID de exemplo; confirmar no ambiente | Contexto de operações instrumentadas; não mede especificamente T-14 |
| Saturação | Sem métrica ou consulta confirmada nas entradas. O tile informativo do JSON registra essa lacuna; não representa saturação saudável. | Não há filtro configurável sem identificar a métrica e o vínculo com o serviço | RNF-04; sinal pendente de identificação no ambiente |

## JSON do dashboard

```json
{
  "dashboardMetadata": {
    "configurationVersions": {
      "dynatrace": "1"
    },
    "name": "CORE-3 · Teste · loginproject",
    "owner": "(preencher)",
    "shared": false,
    "dashboardFilter": {
      "timeframe": "-2h"
    }
  },
  "id": "CORE-3-TESTE-OBSERVABILITY",
  "tiles": [
    {
      "name": "Tráfego",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 0,
        "left": 0,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Tráfego · requisições server",
      "queries": [
        {
          "id": "A",
          "metric": "builtin:service.requestCount.server:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\"))",
          "spaceAggregation": "SUM",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Erros",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 0,
        "left": 456,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Erros · requisições server",
      "queries": [
        {
          "id": "A",
          "metric": "builtin:service.errors.server:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\"))",
          "spaceAggregation": "SUM",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Latência p50",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 304,
        "left": 0,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Latência p50 · serviço",
      "queries": [
        {
          "id": "A",
          "metric": "builtin:service.response.time:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\")):percentile(50)",
          "spaceAggregation": "AVG",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Latência p95",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 304,
        "left": 456,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Latência p95 · serviço",
      "queries": [
        {
          "id": "A",
          "metric": "builtin:service.response.time:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\")):percentile(95)",
          "spaceAggregation": "AVG",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Latência p99",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 608,
        "left": 0,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Latência p99 · serviço",
      "queries": [
        {
          "id": "A",
          "metric": "builtin:service.response.time:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\")):percentile(99)",
          "spaceAggregation": "AVG",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Operações instrumentadas",
      "tileType": "DATA_EXPLORER",
      "configured": true,
      "bounds": {
        "top": 608,
        "left": 456,
        "width": 456,
        "height": 304
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "customName": "Operações instrumentadas · validar exportação OTel",
      "queries": [
        {
          "id": "A",
          "metric": "loginproject.operations:filter(eq(\"dt.entity.service\",\"SERVICE-EXAMPLE\")):splitBy(\"operation\",\"outcome\")",
          "spaceAggregation": "SUM",
          "timeAggregation": "DEFAULT",
          "splitBy": [],
          "filterBy": []
        }
      ],
      "visualConfig": {
        "type": "GRAPH_CHART"
      }
    },
    {
      "name": "Saturação · métrica pendente",
      "tileType": "MARKDOWN",
      "configured": true,
      "bounds": {
        "top": 912,
        "left": 0,
        "width": 456,
        "height": 152
      },
      "tileFilter": {
        "timeframe": "-2h"
      },
      "markdown": "Saturação: métrica e vínculo ao serviço não identificados nas entradas. Configure este sinal após confirmar a métrica no ambiente. A ausência de dados não indica saúde."
    }
  ]
}
```

## Como importar

1. No Dynatrace, abra **Dashboards** e selecione **Import dashboard**. Alternativamente, use a API de configuração com um token gerado pela squad.
2. Antes de importar, substitua `SERVICE-EXAMPLE` pelo ID real da entidade do serviço `loginproject`. Confirme também o nome do serviço detectado no ambiente.
3. Defina o `owner` como `(preencher)` com o proprietário apropriado antes da importação. Se a implantação usar uma management zone, aplique-a no filtro do dashboard ou nas consultas após confirmar o nome/ID correto; não há uma zona identificada nas entradas.
4. Abra o dashboard e confira se os tiles builtin retornam dados para o período selecionado. Se não retornarem, valide o ID do serviço e a disponibilidade das métricas.
5. Confira se `loginproject.operations` é exportada com `operation`, `outcome` e associação à entidade do serviço **(suposição)**. Se não houver dados, valide a configuração OpenTelemetry do ambiente.
6. O tile de saturação é apenas informativo: identifique a métrica e o vínculo corretos no ambiente antes de criar uma consulta. Não interprete a ausência de dados como condição saudável.
