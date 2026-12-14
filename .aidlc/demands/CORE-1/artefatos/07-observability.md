# Observability · CORE-1

## SLIs e SLOs

- **SLI**: Taxa de sucesso das requisições
  - **Meta**: 99.9%
  - **Janela de medição**: 30 dias
- **SLI**: Latência média das requisições
  - **Meta**: < 200 ms
  - **Janela de medição**: 30 dias
- **SLI**: Erros de aplicação
  - **Meta**: < 1%
  - **Janela de medição**: 30 dias

## Alertas

- **Condição**: Taxa de sucesso das requisições < 99.9%
  - **Severidade**: Alta
  - **Quem é acionado**: Equipe de desenvolvimento e SRE
- **Condição**: Latência média das requisições > 200 ms
  - **Severidade**: Média
  - **Quem é acionado**: Equipe de desenvolvimento
- **Condição**: Erros de aplicação > 1%
  - **Severidade**: Alta
  - **Quem é acionado**: Equipe de desenvolvimento e SRE

## Painéis

- **Painel de Monitoramento de SLIs**: Visualização em tempo real das taxas de sucesso, latência e erros.
- **Painel de Logs**: Monitoramento de logs de acesso e atividades suspeitas.

## Riscos operacionais

- **Risco**: Falhas de segurança não detectadas
  - **Plano de resposta**: Realizar auditorias de segurança regulares e implementar testes automatizados de segurança.
- **Risco**: Aumento inesperado de carga
  - **Plano de resposta**: Escalonar recursos automaticamente e monitorar a performance da aplicação em tempo real.
