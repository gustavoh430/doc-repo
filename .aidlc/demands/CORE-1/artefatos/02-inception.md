# Inception · CORE-1

## Histórias de Usuário

### História 1
Como **desenvolvedor do time core**, quero **migrar a aplicação `loginproject` para uma arquitetura hexagonal**, para **adequar ao padrão atual de arquitetura e melhorar a capacidade de teste**.

### História 2
Como **membro do time core**, quero **realizar testes na aplicação após a migração**, para **garantir que a cobertura de testes seja maior que a atual**.

## Critérios de Aceite

### Critério 1
- **Dado** que a aplicação está em arquitetura MVC,  
  **Quando** a migração para arquitetura hexagonal for concluída,  
  **Então** a aplicação deve seguir as normas definidas e apresentar menor acoplamento.

### Critério 2
- **Dado** que a migração foi realizada,  
  **Quando** o time core realizar testes,  
  **Então** a cobertura de testes deve ser maior que a atual.

## Prioridade do Backlog
1. História 1: Migração para arquitetura hexagonal (alto valor, baixo risco).
2. História 2: Testes pós-migração (médio valor, baixo risco).

## Regras de Negócio
- A migração deve seguir estritamente o padrão de arquitetura hexagonal.
- Nenhuma nova funcionalidade deve ser implementada durante a migração.
- Não serão realizados ajustes de infraestrutura.

## Fora de Escopo
- Implementação de novas funcionalidades.
- Troca de tecnologias.
- Ajustes de infraestrutura.

## Riscos
- Nenhum risco técnico conhecido que possa impedir a conclusão da migração até amanhã.

## Perguntas em Aberto
- Existem usuários finais ou outros stakeholders que devem ser considerados impactados pela migração, mesmo sem mudanças visíveis no produto?