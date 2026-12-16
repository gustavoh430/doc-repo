# Delivery · CORE-3

## Dados da CHG

| Campo | Valor |
|---|---|
| `short_description` | CORE-3 — Corrige igualdade por valor de `UserRole` e atualiza Spring Framework |
| Link dos PRs | [PR #7 — Implementação](https://github.com/gustavoh430/loginproject/pull/7) e [PR #8 — Testes automatizados](https://github.com/gustavoh430/loginproject/pull/8); ambos abertos |
| Tipo | Normal (confirmar a opção disponível na instância ServiceNow) |
| Categoria | (preencher; sugestão: Software/Aplicação) |
| Item de configuração (CI) | (preencher; sugestão: aplicação `loginproject` no ambiente de destino) |
| Serviço | (preencher; sugestão: serviço de login/autenticação do `loginproject`) |
| Grupo responsável | (preencher; sugestão: grupo responsável pela aplicação Java/Spring Boot) |
| Janela | (preencher; informar início e fim com fuso horário e confirmar aprovação da janela) |
| Risco | **Moderado (suposição)** — há atualização do Spring Framework para 6.1.20; versão efetiva e exposição à CVE-2025-22235 não foram confirmadas por scanner. Não há migração de dados nem mudança intencional de contrato HTTP. O procedimento operacional de rollback precisa ser confirmado. |
| Impacto | **Baixo (suposição)** — a mudança é interna a `UserRole` e à dependência; não há alteração intencional dos endpoints ou do esquema persistido. O serviço trata contas de usuário, mas dados pessoais no escopo desta mudança não foram confirmados (Q-3). |

## Justificativa e impacto

A mudança corrige as cinco falhas de comparação de `UserRole` registradas em `JpaUserPersistenceAdapterTests`: `equals(Object)` e `hashCode()` passam a considerar conjuntamente `id` e `name` (T-14, RN-1/HU-03). Também atualiza a propriedade `spring-framework.version` do `pom.xml` para 6.1.20; a versão efetiva e a exposição à CVE-2025-22235 ainda precisam ser verificadas pelo scanner corporativo.

Não há mudança intencional nos contratos ou caminhos de `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities` (HU-03, RN-1). Se a mudança não for feita, as falhas de comparação de papéis que motivaram T-14 poderão persistir e a atualização da dependência não será entregue. A equivalência integral com uma baseline anterior permanece pendente de Q-2; os critérios de conformidade de HU-01 e HU-02 permanecem pendentes de Q-1.

## Plano de implantação

1. **Confirmar o merge e o escopo integrado.** Responsável: mantenedor autorizado do repositório (preencher). Verificação: confirmar os merges dos PRs #7 e #8 em `main`, identificar o commit resultante e verificar que ele contém as alterações finais de `UserRole.java`, `UserRoleTests.java` e `pom.xml`. A relação entre os PRs abertos na mesma branch deve ser confirmada para evitar merge duplicado ou incompleto.
2. **Completar os dados operacionais.** Responsável: grupo responsável pela aplicação (preencher). Verificação: registrar CI, serviço, grupo, ambiente de destino e janela aprovada na CHG.
3. **Validar a dependência antes da implantação.** Responsável: segurança de dependências (preencher). Verificação: consultar o scanner corporativo para confirmar a versão efetiva do Spring Framework, a exposição à CVE-2025-22235 e a compatibilidade da versão 6.1.20. Não prosseguir com a liberação sem essa validação.
4. **Executar testes e build do commit aprovado.** Responsável: equipe de build/release (preencher). Verificação: executar `./mvnw -q -B test` e `./mvnw -q -B -DskipTests package`; confirmar sucesso e correspondência do artefato ao commit aprovado.
5. **Publicar e implantar.** Responsável: equipe de release/operação (preencher). Verificação: seguir o procedimento de deploy do ambiente, ainda não fornecido nas entradas; confirmar inicialização e revisar os logs.
6. **Executar smoke test controlado.** Responsável: grupo responsável pela aplicação (preencher). Verificação: com conta de teste autorizada (suposição), validar os fluxos de autenticação sem criar ou alterar dados reais e registrar os resultados. Não há health check confirmado nas entradas.

## Plano de rollback

**Gatilhos:** falha de inicialização ou do smoke test; regressão observável nos fluxos de autenticação; erros associados à atualização do Spring Framework; ou resultado do scanner que impeça a liberação.

1. **Registrar a ocorrência.** Responsável: grupo responsável pela aplicação (preencher). Registrar horário, commit e artefato implantados, erros observados e logs disponíveis.
2. **Restaurar a versão anterior.** Responsável: equipe de release/operação (preencher). Usar o mecanismo de deploy do ambiente para restaurar o último artefato conhecido como funcional. Se o processo exigir reconstrução, reverter o commit aprovado e publicar a versão anterior conforme o procedimento vigente. O mecanismo de deploy e a identificação do artefato anterior não foram fornecidos; confirmar ambos antes da janela.
3. **Validar a volta.** Responsável: grupo responsável pela aplicação (preencher). Confirmar que a versão anterior está ativa, que a aplicação inicializa sem erros e que o smoke test controlado de autenticação passa; revisar e registrar os logs na CHG.
4. **Tempo estimado:** 30–60 minutos (suposição), condicionado à disponibilidade do artefato anterior e do procedimento operacional. Confirmar a estimativa com a equipe de release antes da janela.

## Testes e evidências

- **PR de implementação:** [#7 — Corrige a comparação por valor de `UserRole`](https://github.com/gustavoh430/loginproject/pull/7), branch `aidlc/core-3-teste-v2` → `main`, aberto.
- **PR de testes automatizados:** [#8](https://github.com/gustavoh430/loginproject/pull/8), branch `aidlc/core-3-teste-v2` → `main`, aberto.
- **Testes — Implementation, 05-implementation.md v18:** `./mvnw -q -B test` passou; 33 testes executados, 0 falhas, 0 erros e 0 ignorados. Os 6 testes de `JpaUserPersistenceAdapterTests` passaram, incluindo T-14.
- **Testes — Automatized tests, 06-automatized-tests.md v5:** `./mvnw -q -B test` passou, código de saída 0; a quantidade de testes não foi informada. A fase relata cobertura de igualdade, hash e valores nulos. A causa original da falha de resolução de tipo não foi determinada.
- **Build:** `./mvnw -q -B -DskipTests package` passou, código de saída 0; artefato informado: `target/loginproject-0.0.1-SNAPSHOT.jar`. Esse comando não executa testes.
- **Aprovações fornecidas:** Solution Design, 03-solution-design.md v3; Implementation, 05-implementation.md v18; Automatized tests, 06-automatized-tests.md v5 — indicados como aprovados nas entradas.
- **Pendências:** PRs ainda abertos; scanner de vulnerabilidades não executado; confirmar versão efetiva e exposição antes da liberação. Não há evidência de implantação ou smoke test. Q-1 e Q-2 permanecem pendentes.

## Payload para o ServiceNow

```json
{
  "short_description": "CORE-3 — Corrige igualdade por valor de UserRole e atualiza Spring Framework",
  "description": "CHG pré-preenchida para CORE-3. PR #7 (https://github.com/gustavoh430/loginproject/pull/7) e PR #8 (https://github.com/gustavoh430/loginproject/pull/8) estão abertos na branch aidlc/core-3-teste-v2 para main. Confirmar o escopo integrado e o commit resultante dos merges. A mudança implementa equals(Object) e hashCode() de UserRole com base em id e name (T-14, RN-1/HU-03) e atualiza spring-framework.version para 6.1.20 no pom.xml. Confirmar no scanner corporativo a versão efetiva e a exposição à CVE-2025-22235 antes da liberação.",
  "type": "normal",
  "category": "(preencher; sugestão: Software/Aplicação)",
  "cmdb_ci": "(preencher; sugestão: aplicação loginproject no ambiente de destino)",
  "business_service": "(preencher; sugestão: serviço de login/autenticação do loginproject)",
  "assignment_group": "(preencher; sugestão: grupo responsável pela aplicação Java/Spring Boot)",
  "start_date": "(preencher: data e horário de início, com fuso)",
  "end_date": "(preencher: data e horário de fim, com fuso)",
  "risk": "2",
  "impact": "3",
  "justification": "Corrige as falhas de comparação de UserRole em T-14, com equals(Object) e hashCode() baseados em id e name (RN-1/HU-03), e atualiza o Spring Framework para 6.1.20. Não há alteração intencional nos contratos HTTP ou no esquema persistido. A versão efetiva e a exposição à CVE-2025-22235 não foram confirmadas por scanner. Dados pessoais no escopo não foram confirmados (Q-3); a baseline de compatibilidade permanece pendente (Q-2).",
  "implementation_plan": "1. Confirmar os merges dos PRs #7 e #8 em main, o commit resultante e o conjunto integrado de alterações; ambos estão abertos e a relação entre eles deve ser confirmada. 2. Completar CI, serviço, grupo responsável, ambiente e janela aprovada. 3. Consultar o scanner corporativo para confirmar a versão efetiva do Spring Framework, a exposição à CVE-2025-22235 e a compatibilidade da versão 6.1.20; não prosseguir sem essa validação. 4. Executar ./mvnw -q -B test e ./mvnw -q -B -DskipTests package no commit aprovado e confirmar o artefato correspondente. 5. Publicar e implantar conforme o procedimento do ambiente, ainda não informado; confirmar inicialização e revisar logs. 6. Executar smoke test controlado de autenticação com conta de teste autorizada (suposição) e registrar evidências.",
  "backout_plan": "Gatilhos: falha de inicialização ou smoke test, regressão observável nos fluxos de autenticação, erros associados à atualização do Spring Framework ou resultado do scanner que impeça a liberação. Registrar horário, commit, artefato, erros e logs. Restaurar pelo mecanismo de deploy do ambiente o último artefato conhecido como funcional; se necessário, reverter o commit e reconstruir conforme procedimento vigente. Validar versão anterior ativa, inicialização sem erros e smoke test controlado de autenticação; registrar o resultado. O mecanismo e o artefato anterior precisam ser confirmados antes da janela. Tempo estimado: 30–60 minutos (suposição; confirmar com a equipe de release).",
  "test_plan": "Implementation, 05-implementation.md v18: ./mvnw -q -B test passou; 33 testes, 0 falhas, 0 erros e 0 ignorados; os 6 testes de JpaUserPersistenceAdapterTests passaram. Automatized tests, 06-automatized-tests.md v5: ./mvnw -q -B test passou, código de saída 0; quantidade não informada. Build: ./mvnw -q -B -DskipTests package passou, código de saída 0; artefato target/loginproject-0.0.1-SNAPSHOT.jar. Após implantação, executar smoke test controlado; não há health check confirmado nas entradas.",
  "change_plan": "Após os merges aprovados, confirmar o commit, validar a dependência no scanner corporativo, executar testes e build, publicar e implantar conforme o procedimento do ambiente, revisar logs e executar smoke test controlado. Esta CHG é um rascunho e não abre nem executa a mudança automaticamente.",
  "backout_duration": "30–60 minutos (suposição; confirmar com a equipe de release)",
  "evidence": "PR #7: https://github.com/gustavoh430/loginproject/pull/7 (aberto). PR #8: https://github.com/gustavoh430/loginproject/pull/8 (aberto). Solution Design, 03-solution-design.md v3, aprovado; Implementation, 05-implementation.md v18, aprovado; Automatized tests, 06-automatized-tests.md v5, aprovado. Scanner de vulnerabilidades não executado."
}
```
