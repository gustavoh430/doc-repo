# Solution Design · CORE-1

## Visão geral

A solução proposta visa migrar a aplicação `loginproject` para uma arquitetura hexagonal, atendendo à HU-01. Essa mudança permitirá uma maior capacidade de teste e redução do acoplamento, conforme solicitado. A migração será realizada sem a implementação de novas funcionalidades (HU-02) e com notificações sobre o progresso (HU-03).

## Arquitetura

A arquitetura hexagonal será implementada com os seguintes componentes:

- **Módulo de Domínio**: Contém as regras de negócio e entidades, como `Usuario` e `Credencial`.
- **Módulo de Aplicação**: Responsável pela lógica de aplicação e orquestração de casos de uso, incluindo `ServicoAutenticacao`.
- **Módulo de Interface**: Inclui controladores e endpoints da API, como `ControladorLogin`.
- **Módulo de Infraestrutura**: Gerencia a persistência de dados e integrações externas, incluindo `RepositorioUsuarios`.

Fluxo principal da migração:

```mermaid
flowchart TD
    A[Usuário] -->|Solicita Login| B[Controlador de Login]
    B -->|Chama Caso de Uso| C[Serviço de Autenticação]
    C -->|Valida Credenciais| D[Repositório de Usuários]
    D -->|Retorna Usuário| C
    C -->|Retorna Resultado| B
    B -->|Retorna Resposta| A
```

## Integrações

(suposição)

## Decisões (ADR)

### ADR-01: Decisão sobre a arquitetura hexagonal
- **Contexto**: A aplicação atual utiliza arquitetura MVC, que apresenta alto acoplamento e baixa capacidade de teste.
- **Decisão**: Migrar para uma arquitetura hexagonal para melhorar a testabilidade e reduzir o acoplamento.
- **Alternativas**: Manter a arquitetura atual ou adotar outra arquitetura (ex: microserviços).
- **Consequências**: A migração permitirá uma estrutura mais modular e testável, mas requer um esforço significativo de reestruturação. Relaciona-se com HU-01, CA-01.1 e RN-1.

## Requisitos não funcionais

### RNF-01: Latência
- **Meta**: A latência das requisições não deve exceder 200ms após a migração.

### RNF-02: Disponibilidade
- **Meta**: A aplicação deve ter uma disponibilidade de 99,9% após a migração.

### RNF-03: Segurança
- **Meta**: A aplicação deve estar em conformidade com a LGPD, garantindo a proteção de dados pessoais.

## Riscos

### R-01: Risco de atraso na migração
- **Impacto**: Alto, pois pode comprometer a entrega do projeto.
- **Probabilidade**: Médio, devido à complexidade da migração.
- **Mitigação**: Estabelecer um cronograma rigoroso e realizar reuniões diárias de acompanhamento.
- **Papel responsável**: Líder de projeto.

### R-02: Risco de acoplamento residual
- **Impacto**: Médio, pois pode afetar a testabilidade da aplicação.
- **Probabilidade**: Médio, se partes da arquitetura atual não forem adequadamente isoladas.
- **Mitigação**: Revisar e refatorar o código existente para garantir que as dependências sejam minimizadas.
- **Papel responsável**: Desenvolvedor responsável pela migração.

### R-03: Risco de não conformidade com a LGPD
- **Impacto**: Alto, pois pode resultar em penalidades legais.
- **Probabilidade**: Baixo, se as práticas de segurança forem seguidas.
- **Mitigação**: Realizar uma auditoria de conformidade com a LGPD antes e após a migração.
- **Papel responsável**: Especialista em segurança da informação.
