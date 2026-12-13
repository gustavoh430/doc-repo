# Discovery · CORE-1

## Contexto
A aplicação `loginproject`, atualmente estruturada em uma arquitetura MVC, precisa ser adaptada para uma arquitetura hexagonal, seguindo padrões de mercado. O time core é o principal afetado por essa migração, que visa reduzir o acoplamento e melhorar a divisão de responsabilidades.

## História de Usuário
Como **desenvolvedor do time core**, quero **migrar a aplicação `loginproject` para uma arquitetura hexagonal**, para **adequar ao padrão atual de arquitetura e melhorar a capacidade de teste**.

## Critérios de Aceite
- **Dado** que a aplicação está em arquitetura MVC,  
  **Quando** a migração para arquitetura hexagonal for concluída,  
  **Então** a aplicação deve seguir as normas definidas e apresentar menor acoplamento.

- **Dado** que a migração foi realizada,  
  **Quando** o time core realizar testes,  
  **Então** a cobertura de testes deve ser maior que a atual.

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