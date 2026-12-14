# Solution Design · CORE-1

## Visão geral

A solução proposta visa migrar a aplicação `loginproject` para uma arquitetura hexagonal, garantindo a conformidade com as normas estabelecidas e reduzindo o acoplamento. A migração será realizada sem a implementação de novas funcionalidades e sem ajustes de infraestrutura, focando na manutenção da funcionalidade existente.

## Arquitetura

```mermaid
graph TD;
    A[Interface do Usuário] -->|Chamadas| B[Adaptador de Entrada]
    B -->|Processa| C[Aplicação]
    C -->|Interage com| D[Portas]
    D -->|Comunica com| E[Adaptador de Saída]
    E -->|Acesso a| F[Banco de Dados]
    C -->|Retorna| B
    B -->|Atualiza| A
```

### Componentes e Responsabilidades
- **Interface do Usuário**: Responsável pela interação com o usuário final.
- **Adaptador de Entrada**: Recebe as solicitações da interface do usuário e as encaminha para a camada de aplicação.
- **Aplicação**: Contém a lógica de negócios e orquestra as interações entre as portas e adaptadores.
- **Portas**: Definem as interfaces que os adaptadores devem implementar.
- **Adaptador de Saída**: Implementa as portas e interage com sistemas externos, como bancos de dados.
- **Banco de Dados**: Armazena os dados da aplicação.

## Integrações

- **Origem**: Interface do Usuário
- **Destino**: Adaptador de Entrada
- **Protocolo**: HTTP/REST
- **Dados**: JSON

## Decisões (ADR)

- **Contexto**: A migração da aplicação para arquitetura hexagonal é necessária para atender aos padrões atuais e reduzir o acoplamento.
- **Decisão**: Migrar a aplicação `loginproject` para uma arquitetura hexagonal, mantendo a funcionalidade existente.
- **Alternativas**: 
  - Manter a arquitetura atual (não recomendado devido ao acoplamento).
  - Implementar novas funcionalidades durante a migração (não permitido pelas regras de negócio).
- **Consequências**: A aplicação será mais modular e fácil de manter, mas não haverá novas funcionalidades até que a migração esteja completa.

- **Contexto**: A conformidade com as normas da arquitetura hexagonal é essencial para o sucesso da migração.
- **Decisão**: Garantir que todas as partes da aplicação estejam de acordo com as normas da arquitetura hexagonal após a migração.
- **Alternativas**: 
  - Ignorar algumas normas para acelerar a migração (não recomendado).
  - Realizar a migração em etapas (pode aumentar a complexidade).
- **Consequências**: A aplicação terá menor acoplamento e será mais fácil de manter, mas exigirá um esforço adicional para garantir a conformidade.

- **Contexto**: Aumentar a cobertura de testes é importante após a migração para garantir a qualidade do código.
- **Decisão**: Realizar testes abrangentes na aplicação após a migração.
- **Alternativas**: 
  - Não realizar testes (não recomendado, pois comprometeria a qualidade).
  - Realizar testes apenas em partes críticas (pode deixar áreas não testadas).
- **Consequências**: A cobertura de testes aumentará, garantindo maior confiança na funcionalidade da aplicação, mas exigirá tempo e recursos adicionais.

## Requisitos não funcionais

- **Segurança**: Garantir que a migração não introduza vulnerabilidades; manter práticas de segurança existentes.
- **Desempenho**: A aplicação deve manter o desempenho atual, sem degradação após a migração.
- **Observabilidade**: Implementar logs e monitoramento para garantir a visibilidade do funcionamento da aplicação.
- **Dados pessoais**: Proteger dados pessoais conforme as regulamentações aplicáveis, sem mudanças na forma como são tratados.

## Riscos

- **Risco**: A migração pode introduzir bugs na aplicação.
  - **Impacto**: Alto, pois pode afetar a funcionalidade existente.
  - **Probabilidade**: Média, dado que a migração é complexa.
  - **Mitigação**: Realizar testes abrangentes após a migração e antes do lançamento.

- **Risco**: A equipe pode não seguir as normas da arquitetura hexagonal.
  - **Impacto**: Alto, pois pode resultar em acoplamento elevado.
  - **Probabilidade**: Média, dependendo da experiência da equipe.
  - **Mitigação**: Revisões de código e treinamentos sobre arquitetura hexagonal.

- **Risco**: A migração pode impactar usuários finais (suposição).
  - **Impacto**: Médio, se houver mudanças inesperadas na experiência do usuário.
  - **Probabilidade**: Baixa, pois não há mudanças visíveis planejadas.
  - **Mitigação**: Comunicação clara com stakeholders e testes de aceitação.
