# Observability · PIX-200

## SLOs (Indicadores e Metas de Serviço)

### 1. Disponibilidade do Serviço
- **Meta**: 99.9% de uptime durante o horário de operação.
- **Indicador**: Monitoramento de disponibilidade em tempo real.

### 2. Tempo de Resposta
- **Meta**: Tempo de resposta médio inferior a 200ms para requisições ao serviço de limite noturno.
- **Indicador**: Monitoramento de latência em requisições.

### 3. Taxa de Erros
- **Meta**: Taxa de erros inferior a 1% em todas as requisições.
- **Indicador**: Monitoramento de erros HTTP (status 4xx e 5xx).

### 4. Alertas
- **Meta**: Alertas configurados para qualquer violação dos SLOs acima.
- **Indicador**: Sistema de notificação em tempo real para a equipe de SRE.

## Relatório de Observabilidade

### Painéis Sugeridos
1. **Painel de Disponibilidade**
   - Gráfico de uptime do serviço.
   - Indicador de status (verde, amarelo, vermelho).

2. **Painel de Desempenho**
   - Gráfico de tempo de resposta médio.
   - Distribuição de latência das requisições.

3. **Painel de Erros**
   - Gráfico de taxa de erros por hora.
   - Detalhamento de erros mais comuns.

### Alertas Sugeridos
1. **Alerta de Disponibilidade**
   - Notificação se a disponibilidade cair abaixo de 99.9%.

2. **Alerta de Tempo de Resposta**
   - Notificação se o tempo de resposta médio exceder 200ms.

3. **Alerta de Taxa de Erros**
   - Notificação se a taxa de erros exceder 1%.

### Monitoramento e Validação
- Monitorar logs e métricas de desempenho após o deploy.
- Validar se os SLOs estão sendo atendidos e ajustar conforme necessário.