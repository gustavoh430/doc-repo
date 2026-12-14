# Inception · CORE-1

## Histórias de usuário

- **HU-01**: Como membro do time core, quero migrar o `loginproject` para uma arquitetura hexagonal, para melhorar a capacidade de teste e reduzir o acoplamento. Origem: (RN-1)

- **HU-02**: Como membro do time core, quero garantir que nenhuma nova funcionalidade seja implementada durante a migração, para evitar complicações e manter o foco na adaptação. Origem: (RN-2)

- **HU-03**: Como membro do time core, quero ser notificado caso a migração não seja concluída até o prazo definido, para que possamos tomar ações corretivas. Origem: (RN-2)

## Critérios de aceite

- **CA-01.1**: Dado que a aplicação está em arquitetura MVC, quando a migração para arquitetura hexagonal for concluída, então a aplicação deve ter uma estrutura que permita maior capacidade de teste e menor acoplamento. (RN-1)

- **CA-01.2**: Dado que o prazo para a conclusão da migração é até amanhã, quando a migração não for concluída até o prazo, então a equipe deve ser notificada sobre o atraso. (RN-2)

- **CA-02.1**: Dado que a migração está em andamento, quando uma nova funcionalidade for proposta, então a proposta deve ser rejeitada para manter o foco na adaptação. (RN-2)

- **CA-03.1**: Dado que a migração não foi concluída até o prazo, quando a equipe for notificada, então a equipe deve ter um plano de ação para resolver o atraso. (RN-2)

## Regras de negócio

- **RN-1**: A migração deve seguir o padrão de arquitetura hexagonal.
- **RN-2**: Nenhuma nova funcionalidade deve ser implementada durante a migração.

## Priorização

- **HU-01**: Valor: Alto, Risco: Médio. Justificativa: A migração para a arquitetura hexagonal é essencial para melhorar a capacidade de teste e reduzir o acoplamento, impactando diretamente a manutenção do sistema.

- **HU-02**: Valor: Alto, Risco: Baixo. Justificativa: Garantir que nenhuma nova funcionalidade seja implementada durante a migração é crucial para manter o foco e evitar complicações.

- **HU-03**: Valor: Médio, Risco: Baixo. Justificativa: Notificações sobre o atraso na migração são importantes para que a equipe possa tomar ações corretivas, mas não são críticas para a conclusão da migração em si.

## Perguntas em aberto

- **Q-1**: Existem usuários finais ou outros stakeholders que devem ser considerados impactados pela migração? (PO)
- **Q-2**: Quais normas ou padrões de arquitetura, além da separação em hexagonal, devem ser seguidos? (PO)
