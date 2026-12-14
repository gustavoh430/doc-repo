# Inception · CORE-1

## Histórias de usuário

Como **desenvolvedor do time core**, quero **migrar a aplicação `loginproject` para uma arquitetura hexagonal**, para **adequar ao padrão atual de arquitetura**.

Como **desenvolvedor do time core**, quero **garantir que a aplicação siga as normas definidas após a migração**, para **reduzir o acoplamento**.

Como **desenvolvedor do time core**, quero **realizar testes na aplicação após a migração**, para **aumentar a cobertura de testes em relação à versão atual**.

## Critérios de aceite

- **Dado** que a aplicação está em arquitetura MVC,  
  **Quando** a migração para arquitetura hexagonal for concluída,  
  **Então** a aplicação deve seguir as normas definidas e apresentar menor acoplamento.

- **Dado** que a migração foi realizada,  
  **Quando** o time core realizar testes,  
  **Então** a cobertura de testes deve ser maior que a atual.

- **Dado** que a migração foi concluída,  
  **Quando** um desenvolvedor revisar a aplicação,  
  **Então** todas as partes da aplicação devem estar de acordo com as normas da arquitetura hexagonal.

- **Dado** que a migração foi realizada,  
  **Quando** um usuário final acessar a aplicação,  
  **Então** não deve haver mudanças visíveis na funcionalidade do produto.

## Regras de negócio

- RN-1: A migração deve seguir estritamente o padrão de arquitetura hexagonal.
- RN-2: Nenhuma nova funcionalidade deve ser implementada durante a migração.
- RN-3: Não serão realizados ajustes de infraestrutura.

## Priorização

1. **Como desenvolvedor do time core, quero migrar a aplicação `loginproject` para uma arquitetura hexagonal, para adequar ao padrão atual de arquitetura.**  
   Justificativa: Esta história é a mais crítica, pois a migração é o objetivo principal do projeto e impacta diretamente a estrutura da aplicação.

2. **Como desenvolvedor do time core, quero garantir que a aplicação siga as normas definidas após a migração, para reduzir o acoplamento.**  
   Justificativa: Garantir a conformidade com as normas é essencial para o sucesso da migração e para a manutenção da qualidade do código.

3. **Como desenvolvedor do time core, quero realizar testes na aplicação após a migração, para aumentar a cobertura de testes em relação à versão atual.**  
   Justificativa: Aumentar a cobertura de testes é importante, mas depende da conclusão da migração e da conformidade com as normas.

## Perguntas em aberto

- Existem usuários finais ou outros stakeholders que devem ser considerados impactados pela migração, mesmo sem mudanças visíveis no produto? (suposição)
