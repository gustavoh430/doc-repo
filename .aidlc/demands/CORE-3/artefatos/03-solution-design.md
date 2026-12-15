# Solution Design · CORE-3

## Visão geral

Para atender HU-01 e HU-02, a solução consolida a estrutura hexagonal já iniciada: mantém `UsersResource` como adaptador HTTP, `UsersUseCase` como caso de uso e introduz adaptadores explícitos para persistência e codificação de senha. O fluxo e os contratos existentes devem ser preservados conforme RN-1 e HU-03; a referência verificável para essa preservação segue a proposta para Q-2.

## architecture.md

O `architecture.md` descreve o `loginproject` como uma aplicação Spring Boot com Java 17, organizada atualmente em recursos, serviços e repositórios, com persistência MySQL via Spring Data JPA e autenticação por Spring Security/JWT. Propõe separar aplicação e domínio das bordas HTTP, persistência e segurança por portas e adaptadores, preservando a lógica, as regras e as funcionalidades (HU-01, HU-02, HU-03, RN-1).

O desenho segue essa direção, mas o código consultado revela divergências que o documento deve refletir: `UsersOperations`, `UsersUseCase`, `UserPersistencePort` e `UserDetailsLookupPort` já existem. Porém, os contratos ainda expõem `Users`, `Role` e `SetAuthoritiesDTO`; `UsersUseCase` depende de Spring Security e implementa codificação BCrypt; e `UsersService` também implementa `UsersOperations`, delegando para esse port. `UsersResource` usa `UsersOperations` e mantém as rotas HTTP descritas no documento. Além disso, o `pom.xml` confirma Spring Boot 3.0.9, enquanto `architecture.md` informa 3.0.2.

A atualização do documento deve distinguir os componentes existentes dos limites ainda propostos, registrar esses acoplamentos e divergências de versão, e descrever a direção de refatoração sem afirmar conformidade já alcançada. A proposta deve preservar os contratos e o comportamento observados (HU-03, RN-1); a referência de comparação segue a resposta proposta para Q-2. Os critérios arquiteturais usados como base seguem a proposta para Q-1.

## Arquitetura

A proposta para HU-01 e HU-02 completa os limites hexagonais já iniciados, mantendo os endpoints e a persistência observados. O código confirma `UsersOperations`, `UsersUseCase`, `UsersResource` e `ImpUserDetailsService`. Há, porém, uma divergência importante: `UsersUseCase` e `ImpUserDetailsService` importam `UserPersistencePort` e `UserDetailsLookupPort`, mas esses tipos não aparecem no repositório listado nem foram encontrados no código. Portanto, são tratados abaixo como componentes novos. A mudança deve preservar o comportamento existente conforme HU-03 e RN-1.

- **Adaptador HTTP — `UsersResource`** (`src/main/java/com/project/loginproject/resources/UsersResource.java`): mantém `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Encaminha operações para `UsersOperations`; o fluxo de `signin` continua usando `AuthenticationManager` e `JWTGenerator`.
- **Porta de entrada — `UsersOperations`** (`src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`): contrato atual das operações de usuário. Deve deixar de expor `Users`, `Role` e `SetAuthoritiesDTO`; suas assinaturas passam a usar modelos e comandos da aplicação (suposição).
- **Caso de uso — `UsersUseCase`** (`src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`): coordena os casos de uso. Deve depender apenas de portas da aplicação, sem imports de Spring Security ou entidades JPA. A codificação BCrypt deve ser delegada à porta de senha.
- **Modelos propostos:** `UserAccount` (`com.project.loginproject.domain.model`; `src/main/java/com/project/loginproject/domain/model/UserAccount.java`) e `UserRole` (`com.project.loginproject.domain.model`; `src/main/java/com/project/loginproject/domain/model/UserRole.java`) representam usuário e papel sem dependências de framework.
- **Portas de saída propostas:** `UserPersistencePort` (`com.project.loginproject.application.port.out`; `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`) encapsula operações de persistência; `UserDetailsLookupPort` (`com.project.loginproject.application.port.out`; `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java`) atende à busca usada na autenticação; `PasswordHashPort` (`com.project.loginproject.application.port.out`; `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java`) encapsula a codificação de senha.
- **Adaptadores propostos:** `JpaUserPersistenceAdapter` (`com.project.loginproject.adapters.out.persistence`; `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java`) implementa as portas de persistência e busca, usando `UsersRepository` e `RolesRepository` e convertendo entre modelos e entidades; `SpringPasswordHashAdapter` (`com.project.loginproject.adapters.out.security`; `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java`) implementa `PasswordHashPort` com o codificador Spring Security.
- **Persistência atual:** `UsersRepository` e `RolesRepository` permanecem como interfaces Spring Data JPA; `Users` e `Role` permanecem entidades da borda de persistência. `Users` mapeia `tb_user` e a associação `usuarios_roles`; `Role` mapeia `tb_role`.
- **Segurança:** `ImpUserDetailsService` continua implementando `UserDetailsService`, consultando `UserDetailsLookupPort` e convertendo o resultado para tipos Spring Security. `WebSecurityConfig`, `JWTAuthenticationFilter` e `JWTGenerator` permanecem na borda. A configuração de inicialização `config` também deverá chamar a porta de entrada para persistir os papéis, sem acesso direto a repositórios.
- **`UsersService`:** atualmente implementa `UsersOperations` e delega as chamadas a outra implementação desse contrato. A proposta remove-o do fluxo e mantém `UsersUseCase` como implementação única, evitando dois beans candidatos para a mesma porta (suposição).

```mermaid
flowchart LR
    Client["Cliente HTTP"]
    Resource["UsersResource<br/>POST /login/signup<br/>POST /login/signin<br/>GET /login/{email}<br/>POST /login/authorities"]
    InPort["UsersOperations"]
    UseCase["UsersUseCase"]
    Domain["UserAccount / UserRole"]
    PersistencePort["UserPersistencePort"]
    LookupPort["UserDetailsLookupPort"]
    HashPort["PasswordHashPort"]
    JpaAdapter["JpaUserPersistenceAdapter"]
    HashAdapter["SpringPasswordHashAdapter"]
    Repositories["UsersRepository<br/>RolesRepository"]
    Entities["Users / Role"]
    DB["MySQL"]
    Auth["AuthenticationManager<br/>ImpUserDetailsService<br/>WebSecurityConfig"]
    JWT["JWTGenerator<br/>JWTAuthenticationFilter"]

    Client --> Resource
    Resource --> InPort --> UseCase
    UseCase --> Domain
    UseCase --> PersistencePort --> JpaAdapter
    UseCase --> HashPort --> HashAdapter
    JpaAdapter --> Repositories --> Entities --> DB
    Resource --> Auth
    Auth --> LookupPort --> JpaAdapter
    Auth --> JWT
    Resource --> JWT
```

## Integrações

| Origem | Destino | Protocolo | Dados | Autenticação |
|---|---|---|---|---|
| Cliente HTTP | `UsersResource` | HTTP/JSON | Cadastro, credenciais, consulta por e-mail e solicitação de alteração de autoridade; quatro rotas listadas na seção Arquitetura | `signin` autentica via `AuthenticationManager` e retorna token JWT; acesso às demais rotas segue a configuração de `WebSecurityConfig` |
| `JpaUserPersistenceAdapter` | `UsersRepository` e `RolesRepository` | Chamada interna Spring Data JPA | Usuários e papéis mapeados para entidades JPA e persistidos no MySQL | Não se aplica à chamada interna |
| `ImpUserDetailsService` | `UserDetailsLookupPort` | Chamada interna | Usuário e autoridades para autenticação | Integração interna com Spring Security |
| `UsersUseCase` | `PasswordHashPort` | Chamada interna | Senha a codificar no fluxo de cadastro | Implementação proposta com codificador Spring Security |

## Aplicações impactadas

| Repositório | O que muda |
|---|---|
| `loginproject` (repositório aberto; URL de clone não informada) | Refatoração interna dos ports, caso de uso e adaptadores HTTP, persistência e segurança. Os contratos HTTP, o fluxo JWT e o esquema persistido são mantidos como limites de compatibilidade (suposição; HU-03, RN-1). |

Não há outra aplicação identificada nas entradas. Não há contrato entre repositórios nem ordem de deploy entre aplicações.

## Decisões (ADR)

### ADR-01 — Completar os limites hexagonais

- **Contexto:** HU-01 solicita separação hexagonal. `UsersOperations` existe, mas expõe `Users`, `Role` e `SetAuthoritiesDTO`; `UsersUseCase` depende de tipos Spring Security e de entidades da aplicação. A implementação de `UserPersistencePort` é referenciada por `UsersUseCase`, mas não consta na lista de arquivos fornecida.
- **Decisão:** Manter `UsersResource` e `UsersOperations` como adaptador e porta de entrada, respectivamente, e completar a separação com modelos próprios da aplicação/domínio e portas de saída para persistência e codificação de senha. As dependências de JPA e Spring Security ficam nos adaptadores de saída (suposição).
- **Alternativas consideradas:** Manter o acoplamento atual; ou substituir amplamente as tecnologias e os contratos.
- **Consequências:** Os limites ficam explícitos, com custo adicional de conversão entre modelos e entidades. A refatoração não altera intencionalmente lógica, regras ou funcionalidades, conforme HU-03, critério de aceite de preservação e RN-1. Os critérios de conformidade seguem a proposta de ADR-03 (suposição).

### ADR-02 — Preservar os contratos observáveis

- **Contexto:** HU-03 e RN-1 exigem preservar comportamento. `UsersResource` confirma as rotas `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Q-2 ainda não estabelece uma referência aprovada para comparação.
- **Decisão:** Tratar as rotas, seus contratos HTTP, o fluxo JWT e o esquema de persistência descrito em `architecture.md` como limites de compatibilidade. Como resposta proposta a Q-2 (suposição), usar o comportamento observável atual como baseline, incluindo respostas, erros, efeitos de persistência e autenticação.
- **Alternativas consideradas:** Alterar contratos ou regras durante a refatoração; ou presumir equivalência sem uma baseline.
- **Consequências:** A proposta limita mudanças intencionais, mas não afirma equivalência já comprovada. Se PO e TL escolherem outra referência para Q-2, essa referência substitui a baseline proposta sem ampliar o escopo de RN-1 (HU-03 e critério de aceite de preservação).

### ADR-03 — Adotar critérios observáveis provisórios para Q-1

- **Contexto:** HU-01 e HU-02 solicitam conformidade hexagonal e SOLID, mas Q-1 não define critérios observáveis.
- **Decisão:** Prosseguir com os critérios abaixo como resposta proposta a Q-1 (suposição):
  - **Hexagonal e inversão de dependência:** `domain` e `application` não importam Spring Web, Spring Data JPA, Jakarta Persistence ou Spring Security; chamadas de persistência e codificação de senha passam por portas implementadas por adaptadores.
  - **Responsabilidade única:** `UsersResource` trata HTTP; `UsersUseCase` coordena casos de uso; o adaptador JPA trata persistência e conversão; o adaptador de senha trata codificação.
  - **Aberto/fechado:** uma implementação alternativa de persistência ou codificação pode ser conectada pela respectiva porta sem adicionar dependências de framework ao caso de uso.
  - **Substituição de Liskov:** cada adaptador respeita os contratos da porta, sem alterar resultados ou erros observáveis.
  - **Segregação de interfaces:** cada porta contém somente operações necessárias à capacidade que representa; consumidores não dependem de operações não utilizadas.
- **Alternativas consideradas:** Adotar estes critérios provisórios; ou afirmar conformidade sem critérios verificáveis.
- **Consequências:** HU-01 e HU-02 podem ser avaliadas contra limites concretos. Se PO e TL responderem Q-1 com critérios diferentes, ajustar os limites e a avaliação antes de declarar conformidade, mantendo HU-01, HU-02 e RN-1.

### ADR-04 — Manter uma única implementação da porta de entrada

- **Contexto:** `UsersUseCase` e `UsersService` são anotados com `@Service` e implementam `UsersOperations`; `UsersService` recebe `UsersOperations` no construtor e delega suas operações a ela.
- **Decisão:** Manter `UsersUseCase` como implementação de `UsersOperations` e retirar `UsersService` desse fluxo (suposição), evitando a camada de delegação redundante.
- **Alternativas consideradas:** Manter as duas implementações e resolver a composição por configuração; ou manter `UsersService` como fachada e remover a implementação direta de `UsersUseCase`.
- **Consequências:** A composição da porta fica explícita e evita ambiguidade ou ciclo de dependências na injeção. A remoção é interna e deve preservar o comportamento exigido por HU-03 e RN-1, sem alterar HU-01 e HU-02.

## Requisitos não funcionais

- **RNF-01 — Isolamento arquitetural:** zero dependências de Spring Web, Spring Data JPA, Jakarta Persistence ou Spring Security nos pacotes `domain` e `application`; 100% das chamadas do núcleo a persistência e codificação de senha devem atravessar ports (HU-01, HU-02; critérios propostos em Q-1).
- **RNF-02 — Compatibilidade externa:** zero alterações intencionais nos caminhos dos quatro endpoints, nos payloads HTTP e nas tabelas/associações existentes; equivalência observável conforme a baseline proposta em Q-2 (HU-03, RN-1).
- **RNF-03 — Dados e privacidade:** zero novos campos persistidos ou novas categorias de dados introduzidas por esta refatoração. Dados pessoais e obrigações regulatórias não estão confirmados; aplicar a resposta proposta para Q-3 sem inferir conformidade regulatória.
- **RNF-04 — Desempenho e disponibilidade:** não há metas aprovadas de latência ou disponibilidade nas entradas. A arquitetura não deve introduzir chamadas de rede adicionais; a disponibilidade e a latência atuais são mantidas como referência, sem meta numérica inventada.

## Riscos

| ID | Risco | Impacto | Probabilidade | Mitigação | Papel responsável |
|---|---|---|---|---|---|
| R-01 | Os critérios provisórios de Q-1 podem divergir do que PO e TL consideram conformidade para HU-01 e HU-02. | Médio | Média | Registrar os critérios propostos em ADR-03 e ajustar os limites caso a resposta a Q-1 seja diferente, antes de declarar conformidade. | PO e TL |
| R-02 | O mapeamento entre modelos da aplicação e entidades JPA pode alterar resultados, erros ou dados, contrariando HU-03 e RN-1. | Alto | Média | Usar a baseline proposta para Q-2 e comparar respostas, erros e efeitos de persistência observáveis antes e depois da refatoração. | Software Engineer |
| R-03 | O acoplamento atual de `UsersUseCase`, `Users` e `Role` a Spring Security pode fazer dependências de framework vazarem para o núcleo durante a refatoração. | Médio | Média | Manter codificação de senha e conversão de tipos de segurança nos adaptadores propostos; verificar os limites definidos em ADR-03. | Software Engineer |
| R-04 | Os tipos `UserPersistencePort` e `UserDetailsLookupPort` são referenciados no desenho, mas não constam na lista de arquivos fornecida; a composição pode ficar incompleta ou falhar na compilação. | Alto | Média | Confirmar as referências no código e criar os contratos e implementações nos caminhos previstos no desenho, garantindo que os beans sejam conectados pelas portas. | Software Engineer |
| R-05 | `UsersService` e `UsersUseCase` implementam `UsersOperations`, com risco de ambiguidade ou ciclo na injeção de dependências. | Médio | Média | Aplicar a decisão de ADR-04: manter `UsersUseCase` como implementação da porta e retirar `UsersService` desse fluxo, preservando HU-03 e RN-1. | Software Engineer |
| R-06 | Dados pessoais ou obrigações regulatórias não foram confirmados em Q-3; a refatoração pode deixar controles relevantes fora da análise. | Médio | Baixa (suposição) | Usar a resposta proposta para Q-3 e não introduzir novos dados ou categorias de dados nesta mudança. | PO e responsável por privacidade/compliance |
