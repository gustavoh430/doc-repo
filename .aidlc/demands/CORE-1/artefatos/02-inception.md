# Inception · CORE-1

## Histórias de usuário

- HU-01: Como membro do time core, quero migrar a estrutura do `loginproject` para uma arquitetura hexagonal, para reduzir o acoplamento e melhorar a capacidade de teste. Origem: RN-1 e conversa.

- HU-02: Como membro do time core, quero manter os comportamentos existentes da aplicação durante a migração, para evitar mudanças não previstas no produto. Origem: RN-2.

- HU-03: Como membro do time core, quero concluir a adaptação arquitetural até amanhã, para entregar a migração dentro do prazo acordado. Origem: conversa.

## Critérios de aceite

- **CA-01.1:** Dado o estado final do `loginproject`, quando a estrutura da aplicação for avaliada, então o núcleo do domínio deve estar separado das dependências MVC, dos mecanismos de entrega e dos mecanismos de persistência, conforme RN-1.

- **CA-01.2:** Dado um núcleo de aplicação que não possui dependências MVC, quando uma avaliação identificar 1 dependência MVC no núcleo, então a entrega deve ser rejeitada até que essa dependência seja removida, pois o limite permitido é 0 dependências MVC, conforme RN-1.

- **CA-01.3:** Dado um núcleo com 0 dependências MVC, quando o limite arquitetural for reavaliado, então o núcleo deve permanecer válido até que 1 dependência MVC seja identificada, pois esse é o primeiro valor fora do limite permitido, conforme RN-1.

- **CA-01.4:** Dado um ajuste relacionado à infraestrutura solicitado durante a migração, quando o escopo da entrega for validado, então esse ajuste não deve ser incluído na migração arquitetural, conforme RN-3.

- **CA-02.1:** Dado o conjunto de comportamentos existentes do `loginproject`, quando a migração for concluída, então todos os comportamentos existentes devem continuar disponíveis e nenhuma nova funcionalidade deve ter sido adicionada, conforme RN-2.

- **CA-02.2:** Dado que 1 nova funcionalidade foi implementada durante a migração, quando o conjunto de alterações entregue ao prazo final for validado, então essa funcionalidade deve ser removida ou entregue separadamente, pois o limite permitido é 0 novas funcionalidades, conforme RN-2.

- **CA-02.3:** Dado que nenhuma nova funcionalidade foi adicionada, quando uma funcionalidade existente for removida ou alterada sem relação com a adaptação arquitetural, então o comportamento original deve ser restaurado antes da conclusão da migração, conforme RN-2.

- **CA-03.1:** Dada a conclusão e validação da migração dentro do prazo acordado, quando o registro de conclusão ocorrer até às 23:59:59 do dia definido como amanhã, então a entrega deve ser considerada concluída no prazo, conforme RN-1 e RN-2.

- **CA-03.2:** Dada a conclusão da migração às 00:00:00 do dia seguinte ao dia definido como amanhã, quando o prazo final for avaliado, então a entrega deve ser considerada atrasada, pois esse é o primeiro instante fora do limite de 23:59:59, conforme RN-1 e RN-2.

- **CA-03.3:** Dada a migração que não tenha sido concluída até às 23:59:59 do dia definido como amanhã, quando o prazo final for atingido, então a entrega não deve ser considerada concluída até que a estrutura hexagonal e a preservação dos comportamentos existentes sejam validadas, conforme RN-1 e RN-2.

## Regras de negócio

- RN-1: A migração deve seguir o padrão de arquitetura hexagonal.
- RN-2: Nenhuma nova funcionalidade deve ser implementada durante a migração.
- RN-3: Ajustes relacionados à infraestrutura estão fora do escopo da migração.

## Priorização

1. **HU-01** — Valor: **alto**; risco: **alto**. Justificativa: remove o acoplamento indicado como problema principal e estabelece a base da arquitetura hexagonal. **Incluída no mínimo da primeira entrega.**
2. **HU-02** — Valor: **alto**; risco: **médio**. Justificativa: protege os comportamentos existentes e impede a implementação de novas funcionalidades durante a migração. **Incluída no mínimo da primeira entrega.**
3. **HU-03** — Valor: **alto**; risco: **alto**. Justificativa: garante a conclusão da adaptação arquitetural dentro do prazo acordado de amanhã. **Incluída no mínimo da primeira entrega.**

**Mínimo da primeira entrega:** HU-01, HU-02 e HU-03.

## Perguntas em aberto

- Q-1: Existem usuários finais ou outros stakeholders que devem ser considerados impactados pela migração? (PO)
- Q-2: Quais normas ou padrões de arquitetura, além da separação em hexagonal, devem ser seguidos? (PO)
