# Documentation · CORE-3

## Tech Docs

### `architecture.md` (alterar)

````markdown
# Arquitetura — loginproject

## Visão geral

O `loginproject` é uma aplicação Java 17 com Maven e Spring Boot. O `pom.xml`
confirma Spring Boot 3.0.13; portanto, a versão 3.0.2 mencionada anteriormente
neste documento estava desatualizada. O `README.md` ainda descreve uma
organização em camadas lógicas, enquanto o código consultado contém portas de
entrada, casos de uso e modelos de domínio, além de componentes HTTP, JPA,
segurança e observabilidade.

A demanda CORE-3 separa o núcleo das bordas por portas e adaptadores (HU-01,
HU-02; ADR-01, ADR-03). A implementação relaciona essa mudança a testes de
limites e compatibilidade (T-01 a T-11), mas a equivalência com uma baseline
anterior não foi comprovada (HU-03, RN-1; ADR-02). Os critérios arquiteturais
registrados para Q-1 são provisórios (suposição); não se deve declarar
conformidade final sem validar esses critérios.

## Módulos e responsabilidades

- **Porta de entrada — `application.port.in.UsersOperations`:** define
  operações para consultar e salvar usuários, validar campos, verificar
  e-mail, alterar autoridades e salvar papéis. Usa `UserAccount` e
  `UserRole`.
- **Caso de uso — `application.usecase.UsersUseCase`:** implementa
  `UsersOperations` e recebe `UserPersistencePort` e `PasswordHashPort`.
  Instrumenta operações com `Observability.observe`.
- **Domínio — `domain.model.UserAccount` e `UserRole`:** modelos Java de
  usuário e papel, sem anotações JPA ou imports de Spring nos arquivos
  consultados.
- **Adaptador HTTP — `resources.UsersResource`:** expõe as operações REST,
  encaminha operações de usuário a `UsersOperations` e usa
  `AuthenticationManager` e `JWTGenerator` no login. Os DTOs HTTP incluem
  `UserAccountRequestDTO`, `UserAccountResponseDTO`, `AuthResponseDTO`,
  `LoginDto` e `SetAuthoritiesDTO`.
- **Persistência — `entities.Users`, `entities.Role`, `repositories.UsersRepository`
  e `repositories.RolesRepository`:** `Users` e `Role` são entidades JPA e
  também implementam interfaces do Spring Security (`UserDetails` e
  `GrantedAuthority`, respectivamente).
- **Segurança — pacote `security`:** inclui `ImpUserDetailsService`,
  `WebSecurityConfig`, `JWTAuthenticationFilter` e `JWTGenerator`.
  `ImpUserDetailsService` consulta `UserDetailsLookupPort` e converte os
  papéis para `SimpleGrantedAuthority`.
- **Composição — `config.config`:** declara o bean `UsersOperations` como
  `UsersUseCase` e inicializa os papéis `ADMIN` e `USER` por meio da porta de
  entrada.
- **Observabilidade — `observability.Observability`:** cria spans OpenTelemetry,
  registra o contador `loginproject.operations`, o histograma
  `loginproject.operation.duration` em milissegundos e logs com operação,
  resultado e ID de correlação.
  `observability.CorrelationIdFilter` gera um UUID por requisição, define
  `X-Correlation-ID` na resposta e mantém o valor em `correlation_id` no MDC
  durante o processamento.
- **Exceções:** `resources.exceptions` e `services.exceptions` contêm handlers
  e tipos de exceção usados pela aplicação.

### Portas e adaptadores de saída: verificação pendente

`UsersUseCase`, `config.config` e `security.ImpUserDetailsService` importam
`UserPersistencePort`, `PasswordHashPort` e `UserDetailsLookupPort`. Entretanto,
esses arquivos e os adaptadores correspondentes não aparecem na relação de
arquivos fornecida para esta documentação. Ao mesmo tempo,
`ArchitectureBoundaryTests` referencia os caminhos
`adapters/out/persistence/JpaUserPersistenceAdapter.java` e
`adapters/out/security/SpringPasswordHashAdapter.java`, e verifica que
implementam as portas esperadas.

Assim, não é possível confirmar, com os arquivos consultados, a presença
dessas implementações nem a composição completa dos beans. Confirmar os
arquivos e executar os testes antes de considerar a integração de persistência,
busca de usuário e hash de senha verificada (T-03 a T-05, T-11; risco R-04 do
Solution Design).

A relação de arquivos fornecida não inclui `services.UsersService`.
`config.config` compõe `UsersOperations` com `UsersUseCase`, e
`LoginprojectApplicationTests` contém um teste unitário de `UsersUseCase`
(T-10). Isso não comprova, por si só, a remoção de toda implementação
duplicada na branch (ADR-04).

## Fluxos principais

### HTTP, autenticação e cadastro

`UsersResource` declara as seguintes rotas. Elas são limites de compatibilidade
a preservar, não evidência de equivalência comprovada (HU-03, RN-1; RNF-02;
ADR-02).

| Método | Caminho | Operação |
|---|---|---|
| `POST` | `/login/signup` | Valida e-mail, nome, idade e senha; verifica se o e-mail já existe; solicita o cadastro e retorna mensagem de sucesso. |
| `POST` | `/login/signin` | Autentica com `AuthenticationManager` e retorna token gerado por `JWTGenerator`. |
| `GET` | `/login/{email}` | Consulta usuário e monta `UserAccountResponseDTO`. |
| `POST` | `/login/authorities` | Solicita a alteração de autoridade e retorna mensagem de sucesso. |

O `README.md` contém exemplos descritivos de payloads e respostas, mas não
constitui uma baseline anterior executada. A comparação de respostas, erros,
efeitos de persistência e autenticação com uma referência aprovada permanece
pendente de Q-2. Não concluir que a compatibilidade foi comprovada apenas pela
existência de testes de caracterização (T-01, T-07; HU-03, RN-1).

No fluxo de autenticação, `ImpUserDetailsService` busca uma conta por
`UserDetailsLookupPort` e constrói um `User` do Spring Security com as
autoridades da conta. `UsersResource` autentica a solicitação de login e gera
o JWT. As regras efetivas de acesso também dependem de `WebSecurityConfig` e
dos filtros de segurança.

### Inicialização

`config.config` fornece o bean `UsersOperations` criado com `UsersUseCase`.
Seu `CommandLineRunner` tenta salvar os papéis `ADMIN` e `USER` usando a porta
de entrada. A inicialização da aplicação também depende dos beans das portas
de saída importadas pela configuração; sua presença não pôde ser confirmada
na relação de arquivos fornecida.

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
    OutAdapters["Adaptadores de saída<br/>presença a confirmar"]
    Repositories["UsersRepository<br/>RolesRepository"]
    Entities["Users / Role"]
    DB["MySQL"]
    Security["AuthenticationManager<br/>ImpUserDetailsService<br/>WebSecurityConfig"]
    JWT["JWTGenerator<br/>JWTAuthenticationFilter"]
    Observability["Observability<br/>CorrelationIdFilter"]

    Client --> Resource
    Resource --> InPort --> UseCase
    UseCase --> Domain
    UseCase --> PersistencePort --> OutAdapters
    UseCase --> HashPort --> OutAdapters
    Security --> LookupPort --> OutAdapters
    OutAdapters --> Repositories --> Entities --> DB
    Resource --> Security
    Resource --> JWT
    Resource --> Observability
    Client --> Observability
```

## Integrações

| Origem | Destino | Protocolo ou mecanismo | Dados |
|---|---|---|---|
| Cliente | `UsersResource` | HTTP/JSON | Cadastro, credenciais, consulta por e-mail e solicitação de alteração de autoridade. |
| `UsersResource` | `UsersOperations` | Chamada interna | Operações de usuário e papéis. |
| `UsersResource` | Spring Security e `JWTGenerator` | Chamada interna | Autenticação e geração de token no login. |
| `ImpUserDetailsService` | `UserDetailsLookupPort` | Chamada interna | Conta e papéis usados na autenticação. |
| Portas de saída | Implementações correspondentes | Chamada interna; implementação a confirmar | Persistência, busca para autenticação e codificação de senha. |
| Persistência JPA | MySQL | Spring Data JPA | Entidades `Users` e `Role`. |

## Dados

`Users` mapeia a tabela `tb_user` e a associação muitos-para-muitos
`usuarios_roles`; `Role` mapeia `tb_role`. A refatoração não declara alterações
intencionais nessas tabelas ou associações (RNF-02; HU-03, RN-1; ADR-02).
A equivalência dos dados persistidos não foi comprovada.

`application.properties` configura conexão com MySQL local, dialeto Hibernate
e `spring.jpa.hibernate.ddl-auto=create`, além da exibição de SQL. O arquivo
contém valores de conexão; não os reproduzir em documentação ou logs. A
relação de arquivos não confirma se há dados pessoais em uso nem quais
obrigações regulatórias se aplicam (Q-3; RNF-03).

## Decisões arquiteturais (ADR)

### ADR-01 — Completar os limites hexagonais

Manter `UsersResource` como adaptador HTTP e `UsersOperations` como porta de
entrada. Separar modelos de domínio das entidades JPA e encapsular persistência,
busca para autenticação e codificação de senha por portas e adaptadores
(HU-01, HU-02). A presença dos adaptadores de saída precisa ser confirmada
antes de declarar essa separação concluída.

### ADR-02 — Tratar comportamento observado como baseline provisória

Tratar os quatro caminhos HTTP, os contratos, o fluxo JWT e o esquema
persistido como limites de compatibilidade. Usar o comportamento atual
observável como baseline é uma proposta (suposição), não uma referência
aprovada para Q-2. A equivalência antes/depois não foi comprovada (HU-03,
RN-1; RNF-02).

### ADR-03 — Usar critérios arquiteturais verificáveis, sujeitos a Q-1

Os critérios a seguir são provisórios (suposição). Não declarar conformidade
final com arquitetura hexagonal ou SOLID sem confirmação de PO e TL:

- `domain` e `application` não importam Spring Web, Spring Data JPA,
  Jakarta Persistence ou Spring Security.
- Chamadas do núcleo a persistência e codificação de senha passam por portas.
- HTTP, coordenação de casos de uso, persistência/conversão e codificação de
  senha têm responsabilidades separadas.
- Implementações alternativas podem ser conectadas pelas portas sem adicionar
  dependências de framework ao caso de uso.
- Adaptadores respeitam os contratos das portas e se limitam às operações
  necessárias.

`ArchitectureBoundaryTests` verifica imports proibidos nos pacotes
`domain` e `application` e inspeciona o uso de portas e adaptadores. A
execução do teste e a presença de todos os arquivos referenciados não foram
confirmadas (HU-01, HU-02; RNF-01; T-11).

### ADR-04 — Manter uma única implementação da porta de entrada

`config.config` registra `UsersUseCase` como implementação de
`UsersOperations`. A ausência de outra implementação na branch precisa ser
confirmada antes de declarar que a composição não tem duplicidade.

## Regras, requisitos e perguntas em aberto

- **RN-1 / HU-03:** não alterar a lógica, as regras de negócio nem as
  funcionalidades existentes.
- **RNF-01:** isolamento arquitetural conforme os critérios provisórios de
  Q-1 (suposição).
- **RNF-02:** não alterar intencionalmente os quatro endpoints, seus payloads
  ou as tabelas existentes; equivalência observável ainda não comprovada.
- **RNF-03:** não introduzir campos persistidos ou novas categorias de dados.
  Dados pessoais e obrigações regulatórias não foram confirmados.
- **RNF-04:** não há metas aprovadas de latência ou disponibilidade; não
  introduzir chamadas de rede adicionais.

Permanecem em aberto: **Q-1**, critérios de conformidade hexagonal e SOLID;
**Q-2**, baseline e evidência para confirmar preservação; **Q-3**, dados
pessoais e restrições regulatórias. Não registrar essas perguntas como
resolvidas sem resposta de PO/TL.

## Como rodar e testar

O `pom.xml` confirma Java 17, Spring Boot 3.0.13 e Maven. Com Java 17 instalado,
os comandos Maven Wrapper a seguir são instruções de execução padrão
(suposição; a execução não foi fornecida):

- Linux/macOS: `./mvnw test`
- Windows: `mvnw.cmd test`
- Linux/macOS: `./mvnw spring-boot:run`
- Windows: `mvnw.cmd spring-boot:run`

A configuração atual aponta para MySQL local em `application.properties`.
A aplicação depende de uma instância MySQL compatível e dos beans das portas
de saída. A inicialização e a execução dos testes não foram comprovadas nesta
documentação. Os testes listados para a demanda incluem
`UsersResourceCompatibilityTests`, `UsersUseCaseCompatibilityTests`,
`ArchitectureBoundaryTests`, `ConfigTests`, `UserAccountTests`,
`UserRoleTests` e `ImpUserDetailsServiceTests`; a existência de arquivos de
teste não demonstra que tenham passado. A caracterização indicada para T-01
não substitui uma baseline anterior executada.
````

## Páginas do Vault

#### Página: Tribo/Produtos/loginproject/Arquitetura e decisões.md

# loginproject — Arquitetura e decisões

**Demanda:** [CORE-3 — Teste](https://github.com/gustavoh430/loginproject/pull/4)  
**Pull request:** [PR #4 — Completa a separação hexagonal e a observabilidade do loginproject](https://github.com/gustavoh430/loginproject/pull/4) — aberto, branch `aidlc/core-3-teste-v2` → `main`.

A aplicação usa Java 17, Maven e Spring Boot 3.0.13. CORE-3 direciona a separação entre núcleo e bordas por portas e adaptadores (HU-01, HU-02; [ADR-01](#adr-01--completar-os-limites-hexagonais), [ADR-03](#adr-03--usar-criterios-arquiteturais-verificaveis-sujeitos-a-q-1)).

`UsersResource` mantém as rotas `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. `UsersOperations` é a porta de entrada; `UsersUseCase` coordena operações com modelos `UserAccount` e `UserRole`. O login usa `AuthenticationManager` e `JWTGenerator`; `ImpUserDetailsService` consulta usuários por `UserDetailsLookupPort`.

A implementação descrita no PR separa persistência e codificação de senha por portas. Porém, na relação de arquivos fornecida para esta documentação, os arquivos das portas de saída e dos adaptadores de persistência e senha não aparecem, embora sejam importados por `UsersUseCase`, `config.config` e `ImpUserDetailsService`. Confirme sua presença e a composição dos beans na branch antes de considerar esses fluxos prontos para operação.

As entidades `Users` e `Role` continuam associadas ao Spring Security, além de serem entidades JPA. `config.config` configura `UsersUseCase` como implementação de `UsersOperations` e inicializa os papéis `ADMIN` e `USER`.

#### Decisões e limitações

- [ADR-01 — Completar os limites hexagonais](#adr-01--completar-os-limites-hexagonais): manter `UsersResource` como adaptador HTTP e `UsersOperations` como porta de entrada; isolar persistência e hash de senha por portas.
- [ADR-02 — Tratar comportamento observado como baseline provisória](#adr-02--tratar-comportamento-observado-como-baseline-provisoria): manter rotas, contratos, fluxo JWT e esquema persistido como limites de compatibilidade. A equivalência com uma baseline anterior não foi comprovada (HU-03, RN-1).
- [ADR-03 — Usar critérios arquiteturais verificáveis, sujeitos a Q-1](#adr-03--usar-criterios-arquiteturais-verificaveis-sujeitos-a-q-1): os critérios de conformidade são provisórios (suposição); não declarar conformidade final sem validação.
- [ADR-04 — Manter uma única implementação da porta de entrada](#adr-04--manter-uma-unica-implementacao-da-porta-de-entrada): `config.config` registra `UsersUseCase` para `UsersOperations`; confirmar na branch a ausência de implementações redundantes.

Q-1 (critérios de conformidade), Q-2 (baseline de compatibilidade) e Q-3 (dados pessoais e obrigações regulatórias) não estão confirmadas como resolvidas. A regra transversal é preservar lógica, regras de negócio e funcionalidades existentes (HU-03, RN-1).

#### Página: Tribo/Produtos/loginproject/Contratos e integrações.md

# loginproject — Contratos e integrações

**Demanda:** [CORE-3 — Teste](https://github.com/gustavoh430/loginproject/pull/4)  
**Pull request:** [PR #4](https://github.com/gustavoh430/loginproject/pull/4).

## Descrição do PR

Não incluída: o PR da demanda já existe, conforme informado nas entradas.

## Configuração e execução

O `pom.xml` confirma Java 17 e Spring Boot 3.0.13. `application.properties`
configura MySQL local, dialeto Hibernate, criação de esquema e exibição de
SQL. Não compartilhar valores de conexão do arquivo. A aplicação depende de
MySQL compatível para os fluxos com persistência.

Com Java 17 instalado, estes comandos Maven Wrapper são instruções padrão
(suposição; a execução não foi confirmada):

- Linux/macOS: `./mvnw test`
- Windows: `mvnw.cmd test`
- Linux/macOS: `./mvnw spring-boot:run`
- Windows: `mvnw.cmd spring-boot:run`

A inicialização depende dos beans de saída usados por `UsersUseCase`,
`config.config` e `ImpUserDetailsService`; confirmar a presença de suas
implementações na branch.

## Endpoints

| Método | Caminho | Operação |
|---|---|---|
| `POST` | `/login/signup` | Valida campos, verifica se o e-mail existe e solicita o cadastro. |
| `POST` | `/login/signin` | Autentica credenciais e retorna um token JWT. |
| `GET` | `/login/{email}` | Consulta usuário por e-mail. |
| `POST` | `/login/authorities` | Solicita a alteração de autoridade do usuário. |

`UsersResource` declara essas rotas. Trate caminhos e contratos como limites de compatibilidade (HU-03, RN-1; RNF-02; [ADR-02](#adr-02--tratar-comportamento-observado-como-baseline-provisoria)). A equivalência de respostas, erros, efeitos de persistência e autenticação com uma baseline anterior não foi comprovada.

## Observabilidade

`CorrelationIdFilter` gera um UUID por requisição, devolve-o no cabeçalho `X-Correlation-ID` e o mantém no MDC como `correlation_id` durante o processamento.

`Observability` registra spans OpenTelemetry, logs com operação, resultado e ID de correlação, além das métricas `loginproject.operations` e `loginproject.operation.duration` (unidade `ms`). A configuração de exportação para uma plataforma de métricas ou traces não foi confirmada.

## Integrações e dados

- `UsersResource` encaminha operações de usuário a `UsersOperations`; no login, usa `AuthenticationManager` e `JWTGenerator`.
- `ImpUserDetailsService` usa `UserDetailsLookupPort` para obter a conta e converte papéis em autoridades Spring Security.
- O desenho prevê portas de persistência e hash de senha; a relação de arquivos fornecida não confirma a presença das implementações dos adaptadores. Verifique a branch antes de depender desses fluxos.
- As entidades JPA `Users` e `Role` mapeiam, respectivamente, `tb_user` e `tb_role`; a associação de usuários e papéis usa `usuarios_roles`. Não estão previstas alterações intencionais no esquema (RNF-02; HU-03, RN-1).
- O PR da demanda está aberto. Consulte [CORE-3 / PR #4](https://github.com/gustavoh430/loginproject/pull/4) para o estado da implementação e dos testes; a existência dos testes não demonstra que passaram nem comprova equivalência com uma baseline anterior.

#### Página: Tribo/Produtos/loginproject/Operação e observabilidade.md

# loginproject — Operação e observabilidade

**Demanda:** [CORE-3 — Teste](https://github.com/gustavoh430/loginproject/pull/4)  
**Pull request:** [PR #4](https://github.com/gustavoh430/loginproject/pull/4).

## Execução e configuração

O projeto usa Java 17 e Spring Boot 3.0.13. `application.properties` configura conexão com MySQL local, criação de esquema (`spring.jpa.hibernate.ddl-auto=create`) e exibição de SQL. Não reproduza os valores de conexão desse arquivo em documentação ou logs.

Com Java 17 instalado, estes comandos Maven Wrapper são instruções de execução padrão (suposição; execução não confirmada):

- Linux/macOS: `./mvnw test`
- Windows: `mvnw.cmd test`
- Linux/macOS: `./mvnw spring-boot:run`
- Windows: `mvnw.cmd spring-boot:run`

A aplicação depende de uma instância MySQL compatível. A inicialização também requer os beans das portas de saída importadas pelo caso de uso, configuração e serviço de detalhes do usuário; confirme que estão presentes na branch antes de operar.
