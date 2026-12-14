# Discovery · CORE-1

## Problema

O time core sofre com a arquitetura atual do `loginproject`, que é baseada em MVC. O problema principal é o "muito acoplamento e pouca divisão de responsabilidades", o que dificulta a manutenção e a evolução do sistema. Isso importa porque impede a adequação às normas de arquitetura atuais e limita a capacidade de teste, resultando em um custo elevado para a equipe em termos de tempo e esforço para implementar mudanças.

## Contexto

O sistema `loginproject` está atualmente em uma arquitetura MVC e precisa ser adaptado para uma arquitetura hexagonal. Não há dados pessoais envolvidos. A única restrição técnica mencionada é a migração para a arquitetura hexagonal, com um prazo de conclusão definido para amanhã. Não existem dependências externas ou riscos técnicos conhecidos que possam impedir a conclusão da migração.

## Stakeholders

- Time core: Impactado diretamente pela migração, pois é o único time afetado neste momento.
- Usuários finais: (suposição) Não foram identificados, mas podem ser impactados pela migração, mesmo sem mudanças visíveis no produto.
- Outros times: (suposição) Não foram mencionados, mas podem ter dependências do `loginproject` que precisam ser validadas.

## História de usuário

Como membro do time core, quero migrar o `loginproject` para uma arquitetura hexagonal, para melhorar a capacidade de teste e reduzir o acoplamento.

## Critérios de aceite

- Dado que a aplicação está em arquitetura MVC, quando a migração para arquitetura hexagonal for concluída, então a aplicação deve ter uma estrutura que permita maior capacidade de teste e menor acoplamento.
- O prazo para a conclusão da migração é até amanhã.

## Regras de negócio

- RN-1: A migração deve seguir o padrão de arquitetura hexagonal.
- RN-2: Nenhuma nova funcionalidade deve ser implementada durante a migração.

## Fora de escopo

- Implementação de novas funcionalidades.
- Ajustes relacionados à infraestrutura.

## Riscos e perguntas em aberto

- Q-1: Existem usuários finais ou outros stakeholders que devem ser considerados impactados pela migração? (PO)
- Q-2: Quais normas ou padrões de arquitetura, além da separação em hexagonal, devem ser seguidos? (PO)
