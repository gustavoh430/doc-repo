# Solution Design · CORE-3

## Visão geral

Para atender HU-01 e HU-02, a proposta é separar a aplicação em núcleo de domínio/aplicação, portas e adaptadores, preservando a API e as regras existentes conforme RN-1. HU-03 exige comparar o comportamento com uma referência ainda não definida. Q-1 e Q-2 permanecem bloqueios para aprovar conformidade arquitetural/SOLID e preservação observável.

## architecture.md

Não existe `architecture.md` na raiz. O `README.md` descreve a arquitetura atual como camadas lógicas: controller, service e repository. O arquivo abaixo registra essa situação e propõe limites hexagonais para a adequação, sem afirmar conformidade antes dos critérios de Q-1 e sem alterar o comportamento (RN-1; HU-01, HU-02 e HU-03).

### `architecture.md` (criar)

````markdown
# Arquitetura — loginproject

## Visão geral

O `loginproject` é uma aplicação Spring Boot com Java 17 e Maven. O
`README.md` descreve a organização atual como camadas lógicas de controller,
service e repository. O código confirma `UsersResource`, `UsersService` e
repositórios Spring Data JPA, além de entidades e componentes de segurança.

A arquitetura-alvo desta demanda é separar o núcleo de aplicação e domínio
das integrações web, persistência e segurança por portas e adaptadores
(proposta para HU-01 e HU-02). A estrutura e os critérios observáveis de
conformidade dependem da resposta a Q-1. A alteração não deve modificar a
lógica, as regras de negócio nem as funcionalidades existentes (RN-1,
HU-03); a referência para verificar essa preservação depende de Q-2.

## Módulos e responsabilidades

### Estrutura atual confirmada

- `com.project.loginproject.resources`: contém `UsersResource`, controller
  REST com operações de cadastro, autenticação, consulta de usuário e
  alteração de autoridade.
- `com.project.loginproject.services`: contém `UsersService`, que implementa
  operações de usuário e acessa `UsersRepository` e `RolesRepository`.
- `com.project.loginproject.repositories`: contém `UsersRepository` e
  `RolesRepository`, interfaces Spring Data JPA.
- `com.project.loginproject.entities`: contém `Users` e `Role`, entidades JPA.
  `Users` também implementa `UserDetails`; `Role` implementa
  `GrantedAuthority`.
- `com.project.loginproject.security`: contém a configuração Spring Security,
  o serviço de detalhes do usuário e os componentes JWT.
- `com.project.loginproject.config`: contém `config`, que inicializa papéis
  por meio de `RolesRepository`.
- `com.project.loginproject.dto`: contém os DTOs de autenticação e alteração
  de autoridades.
- `com.project.loginproject.resources.exceptions` e
  `com.project.loginproject.services.exceptions`: contêm tratamento e tipos
  de exceção.

### Limites arquiteturais propostos

Os pacotes abaixo são limites-alvo propostos, não componentes já existentes.
Seus nomes e responsabilidades finais dependem dos critérios aprovados em Q-1.

- **Adaptador de entrada HTTP:** `UsersResource` e DTOs recebem e respondem
  solicitações HTTP; encaminham operações às portas de entrada propostas.
- **Aplicação:** casos de uso propostos coordenam as operações existentes em
  `UsersService`, sem depender de Spring MVC, JPA ou Spring Security.
- **Domínio:** núcleo proposto para regras e modelos independentes de
  frameworks. A extração de `Users` e `Role` desse limite depende de Q-1,
  pois hoje são entidades JPA e também integram tipos do Spring Security.
- **Portas de saída:** contratos propostos para persistência e serviços de
  autenticação necessários aos casos de uso.
- **Adaptadores de saída:** implementações propostas que encapsulam
  `UsersRepository`, `RolesRepository` e integrações de segurança.
- **Configuração e composição:** `config` e `WebSecurityConfig` permanecem
  na borda de configuração da aplicação; seus limites finais dependem de
  Q-1.

## Fluxos principais

Fluxo atual confirmado pelo código e limites-alvo propostos. As portas e os
casos de uso são conceitos-alvo; seus tipos ainda não existem.

```mermaid
flowchart LR
    Client["Cliente HTTP"]
    Resource["UsersResource<br/>POST /login/signup<br/>POST /login/signin<br/>GET /login/{email}<br/>POST /login/authorities"]
    InPort["Portas de entrada propostas"]
    UseCases["Casos de uso propostos<br/>operações atualmente em UsersService<br/>e autenticação"]
    OutPort["Portas de saída propostas"]
    Repositories["UsersRepository<br/>RolesRepository"]
    Entities["Users<br/>Role"]
    DB["MySQL<br/>configuração em application.properties"]
    Security["WebSecurityConfig<br/>ImpUserDetailsService<br/>JWTAuthenticationFilter<br/>JWTGenerator"]
    Exceptions["resources.exceptions<br/>services.exceptions"]

    Client --> Resource
    Resource --> InPort
    InPort --> UseCases
    UseCases --> OutPort
    OutPort --> Repositories
    Repositories --> Entities
    Entities --> DB
    Security --> Repositories
    Resource --> Security
    Resource --> Exceptions
```

Os endpoints listados são confirmados em `UsersResource`. O fluxo de
autenticação e autorização observado inclui `WebSecurityConfig`,
`ImpUserDetailsService`, `JWTAuthenticationFilter` e `JWTGenerator`.
Políticas e comportamento atuais devem ser tratados como referência a
preservar até a definição de Q-2; este documento não declara que sejam
validados ou corretos.

## Integrações

| Origem | Destino | Protocolo ou mecanismo | Dados |
|---|---|---|---|
| Cliente | `UsersResource` | HTTP/JSON | Dados de cadastro, credenciais, consulta por e-mail e solicitação de alteração de autoridade; contratos descritos em `README.md` |
| Aplicação | MySQL | Spring Data JPA/JDBC | Entidades `Users` e `Role`; configuração de conexão em `application.properties` |
| Spring Security | `UsersRepository` por `ImpUserDetailsService` | Chamada interna | Usuário e autoridades usados na autenticação |
| Aplicação | JWT | Componentes internos Spring Security/JWT | Geração e processamento de token por componentes no pacote `security` |

## Dados

`Users` está mapeada para a tabela `tb_user`, com associação muitos-para-muitos
a `Role` pela tabela `usuarios_roles`. `Role` está mapeada para `tb_role`.
Essas informações estão nas anotações JPA de `Users` e `Role`.

`application.properties` configura a conexão MySQL, o dialeto Hibernate e
`spring.jpa.hibernate.ddl-auto=create`. O arquivo também contém valores de
configuração de conexão; não os reproduzir neste documento. Não está
confirmado se há dados pessoais em uso nem quais obrigações regulatórias se
aplicam (Q-3).

A proposta arquitetural não inclui mudanças intencionais no esquema ou nos
dados persistidos (suposição derivada de RN-1). A referência para confirmar
preservação de comportamento e de persistência depende de Q-2.

## Decisões (ADR)

### ADR-01 — Separar o núcleo dos adaptadores

- **Contexto:** O código atual usa camadas de recursos, serviços e
  repositórios; HU-01 solicita arquitetura hexagonal.
- **Decisão:** Propor portas de entrada e saída entre os casos de uso e os
  adaptadores HTTP, persistência e segurança. Os critérios para avaliar os
  limites dependem de Q-1.
- **Alternativas:** Manter apenas a organização atual em camadas; ou fazer
  uma reescrita ampla de tecnologias e contratos.
- **Consequências:** As dependências do núcleo ficam explícitas, mas a
  conformidade não pode ser aprovada sem os critérios observáveis de Q-1.
  A mudança deve preservar lógica, regras e funcionalidades (RN-1).

### ADR-02 — Tratar comportamento existente como limite de compatibilidade

- **Contexto:** RN-1 e HU-03 exigem preservar o comportamento; Q-2 ainda não
  definiu a referência nem os casos de comparação.
- **Decisão:** Usar os endpoints e componentes atuais como limites observados
  para a proposta, sem declarar equivalência comportamental comprovada.
- **Alternativas:** Alterar contratos durante a reorganização; ou presumir
  preservação sem uma referência aprovada.
- **Consequências:** A preservação não pode ser verificada nem aprovada até
  que Q-2 seja respondida.

### ADR-03 — Não presumir critérios de conformidade

- **Contexto:** HU-01 e HU-02 pedem conformidade hexagonal e SOLID, mas Q-1
  mantém em aberto os critérios observáveis.
- **Decisão:** Registrar os limites-alvo como proposta e não afirmar que a
  estrutura atual, ou a proposta, já atende aos critérios hexagonais e a
  cada princípio SOLID.
- **Alternativas:** Definir critérios sem aprovação de PO e TL; ou declarar
  conformidade sem evidência.
- **Consequências:** A avaliação verificável de HU-01 e HU-02 depende de Q-1.

## Como rodar

O repositório contém `mvnw` e `pom.xml`, com Spring Boot 3.0.2 e Java 17.
Com Java 17 instalado, os comandos Maven Wrapper a seguir são uma forma
padrão de iniciar a aplicação (suposição; não há instruções de execução
confirmadas no `README.md`):

- Linux/macOS: `./mvnw spring-boot:run`
- Windows: `mvnw.cmd spring-boot:run`

A configuração atual aponta para MySQL local em `application.properties`;
a aplicação depende de uma instância compatível disponível conforme essa
configuração.
````

## Arquitetura

O repositório organiza hoje o serviço em pacotes por camada: `resources`, `services`, `repositories`, `entities` e `security`. Para HU-01 e HU-02, a proposta é estabelecer limites hexagonais entre os casos de uso e as bordas HTTP, persistência e segurança. Portas, casos de uso e adaptadores ainda não existem; seus critérios e limites dependem de Q-1. A mudança deve preservar lógica, regras e funcionalidades (RN-1; HU-03), mas a referência para verificar isso depende de Q-2.

Componentes existentes confirmados:

- `UsersResource`: controller REST com `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`.
- `UsersService`: operações de cadastro, consulta e alteração de autoridades; acessa diretamente `UsersRepository` e `RolesRepository`.
- `UsersRepository` e `RolesRepository`: interfaces Spring Data JPA.
- `Users` e `Role`: entidades JPA; também implementam, respectivamente, `UserDetails` e `GrantedAuthority`.
- `WebSecurityConfig`, `ImpUserDetailsService`, `JWTAuthenticationFilter` e `JWTGenerator`: configuração, carregamento de usuário, filtro e geração/validação de JWT.
- `resources.exceptions` e `services.exceptions`: handlers e exceções da aplicação.

O fluxo abaixo mostra as chamadas observadas e os limites hexagonais propostos. Os nomes “portas” e “casos de uso” são conceituais, não classes confirmadas.

```mermaid
flowchart LR
    Client["Cliente HTTP"]
    Resource["UsersResource<br/>POST /login/signup<br/>POST /login/signin<br/>GET /login/{email}<br/>POST /login/authorities"]
    InPort["Portas de entrada propostas<br/>(critérios pendentes: Q-1)"]
    UseCases["Casos de uso propostos<br/>operações hoje em UsersService<br/>e fluxo de autenticação"]
    OutPort["Portas de saída propostas<br/>(critérios pendentes: Q-1)"]
    Repos["UsersRepository<br/>RolesRepository"]
    Entities["Users<br/>Role"]
    DB["MySQL<br/>configurado em application.properties"]
    Security["WebSecurityConfig<br/>ImpUserDetailsService<br/>JWTAuthenticationFilter<br/>JWTGenerator"]
    AuthManager["AuthenticationManager"]
    Errors["resources.exceptions<br/>services.exceptions"]

    Client --> Resource
    Resource --> InPort
    InPort --> UseCases
    UseCases --> OutPort
    OutPort --> Repos
    Repos --> Entities
    Entities --> DB
    Resource --> AuthManager
    AuthManager --> Security
    Security --> Repos
    Security --> Resource
    Resource --> Errors
```

O diagrama não representa uma implementação já existente de portas nem comprova equivalência de comportamento. O contrato dos endpoints e os fluxos de autenticação/autorização devem ser preservados conforme RN-1; a validação depende de Q-2 (HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1 e CA-03.2).

## Integrações

| Origem | Destino | Protocolo | Dados | Autenticação |
|---|---|---|---|---|
| Cliente | `UsersResource` | HTTP/JSON | Cadastro, credenciais, consulta por e-mail e solicitação de alteração de autoridade | `WebSecurityConfig` permite acesso sem autenticação a `/login/signup`, `/login/signin` e `/login/authorities`; a consulta `/login/{email}` é configurada como autenticada e com autoridade `ADMIN` |
| Aplicação | MySQL | Spring Data JPA/JDBC | Entidades `Users` e `Role`; a configuração está em `application.properties` | Credenciais configuradas em `application.properties`; forma de fornecimento em produção não informada |
| `ImpUserDetailsService` | `UsersRepository` | Chamada interna | Usuário e autoridades carregados para autenticação | A chamada participa do fluxo Spring Security |
| `JWTAuthenticationFilter` | `JWTGenerator` | Chamada interna | Token JWT recebido no cabeçalho `Authorization: Bearer` | Validação do token pelo componente JWT |

## Aplicações impactadas

| Repositório | O que muda |
|---|---|
| `gustavoh430/loginproject` | Reorganização interna proposta para separar casos de uso e domínio dos adaptadores HTTP, persistência e segurança; preservação dos endpoints e do comportamento conforme RN-1, sujeita à referência de Q-2. |

Não foi informada outra aplicação consumidora. O contrato HTTP deste repositório deve permanecer compatível; não há versão de API informada. Como há apenas um repositório impactado, não existe ordem de deploy entre repositórios.

## Decisões (ADR)

### ADR-01 — Definir limites hexagonais sem antecipar a estrutura final

- **Contexto:** `UsersResource` chama `UsersService`, que acessa diretamente `UsersRepository` e `RolesRepository`. `Users` é entidade JPA e implementa `UserDetails`; `Role` integra JPA e Spring Security. HU-01 solicita separação por portas e adaptadores (CA-01.1, CA-01.2).
- **Decisão:** Adotar como alvo a separação dos casos de uso das bordas HTTP, persistência e segurança, com portas entre esses limites. Os nomes, pacotes e limites concretos dependem dos critérios de Q-1.
- **Alternativas consideradas:** Manter as dependências atuais entre camadas; ou definir agora uma estrutura detalhada sem os critérios observáveis de Q-1.
- **Consequências:** A proposta orienta a separação, mas não comprova conformidade. A interação entre `Users`, JPA e Spring Security exige atenção para não alterar comportamento, conforme RN-1.

### ADR-02 — Tratar comportamento existente como limite de compatibilidade

- **Contexto:** RN-1 e HU-03 proíbem mudanças de lógica, regras de negócio e funcionalidades. `UsersResource` expõe `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. A referência e os casos de comparação estão pendentes em Q-2 (CA-03.1, CA-03.2).
- **Decisão:** Considerar os endpoints e fluxos existentes limites de compatibilidade para a reorganização. Não declarar preservação comprovada até haver referência e casos definidos conforme Q-2.
- **Alternativas consideradas:** Alterar contratos durante a reorganização; ou presumir que a refatoração preserva comportamento sem uma referência aprovada.
- **Consequências:** A decisão restringe mudanças funcionais, mas impede aprovar a preservação observável enquanto Q-2 estiver aberta. CA-01.1 e CA-02.1 também dependem da referência de comportamento.

### ADR-03 — Não declarar conformidade SOLID ou hexagonal sem critérios aprovados

- **Contexto:** HU-01 e HU-02 requerem conformidade hexagonal e SOLID, mas os critérios observáveis e a forma de validação dependem de Q-1 (CA-01.1, CA-01.2, CA-02.1, CA-02.2).
- **Decisão:** Registrar a arquitetura hexagonal como alvo e não afirmar que a estrutura atual ou proposta atende aos critérios arquiteturais ou a cada princípio SOLID sem critérios aprovados por PO e TL.
- **Alternativas consideradas:** Definir critérios sem aprovação; ou declarar conformidade sem evidência.
- **Consequências:** Evita transformar uma interpretação em critério de aceite, mas bloqueia a aprovação verificável de HU-01 e HU-02 até a resposta de Q-1.

## Requisitos não funcionais

**RNF-01 — Compatibilidade comportamental:** zero diferenças nos casos definidos em relação à referência aprovada, conforme RN-1 e CA-03.1. A meta é verificável somente após Q-2.

**RNF-02 — Compatibilidade HTTP:** zero alterações intencionais nos quatro endpoints observados, métodos, formatos de dados e respostas documentados no código/README durante a adequação (suposição: esses contratos representam a referência a preservar). A confirmação depende de Q-2.

**RNF-03 — Desempenho:** a latência p95 dos endpoints, após a mudança, não deve exceder em mais de 10% a latência p95 medida antes da mudança nos mesmos cenários e ambiente (suposição; não há baseline nem meta de desempenho fornecidos). Se essa meta não for aprovada, PO/TL devem defini-la.

**RNF-04 — Persistência:** zero alteração intencional no esquema, nas associações ou nos dados existentes durante a refatoração (suposição derivada de RN-1). Q-3 precisa esclarecer regras de negócio e contexto regulatório aplicáveis.

**RNF-05 — Dados pessoais e regulação:** requisitos de tratamento, retenção e proteção de dados não podem ser especificados com as entradas disponíveis; Q-3 permanece em aberto. Não se presume presença ou ausência de dados pessoais.

## Riscos

| ID | Risco | Impacto | Probabilidade | Mitigação | Papel responsável |
|---|---|---|---|---|---|
| R-01 | Q-1 não define critérios observáveis para arquitetura hexagonal e cada princípio SOLID; a conformidade de HU-01 e HU-02 pode não ser verificável. | Alto | Alta enquanto Q-1 estiver aberta | PO e TL definem e aprovam os critérios antes de declarar conformidade (CA-01.1, CA-02.1). | PO e TL |
| R-02 | Q-2 não define referência e casos de comparação; não é possível demonstrar preservação do comportamento exigida por RN-1 e HU-03. | Alto | Alta enquanto Q-2 estiver aberta | PO e TL definem a referência e os casos; não aprovar preservação sem comparação (CA-03.1, CA-03.2). | PO e TL |
| R-03 | `Users` combina entidade JPA com `UserDetails`, e `Role` participa de JPA e implementa `GrantedAuthority`; separar esses papéis pode mudar persistência ou autenticação. | Alto | Média | Tratar essas dependências como limites de compatibilidade e não alterar comportamento sem referência aprovada em Q-2 (RN-1). | Software Engineer |
| R-04 | O tratamento de dados pessoais e as restrições regulatórias não foram esclarecidos (Q-3); requisitos aplicáveis podem não ser considerados. | Alto, se houver obrigações aplicáveis | Indeterminada | Esclarecer Q-3 antes de definir requisitos específicos de dados, retenção ou proteção. | PO e Threat Modeler |
| R-05 | `WebSecurityConfig` declara `/login/authorities` como `permitAll()` e contém dois matchers para `/login/{email}`; reorganizar a segurança pode alterar acessos observados. | Alto | Média | Manter as regras atuais durante a adequação e comparar o comportamento com a referência de Q-2; não corrigir ou modificar políticas como parte desta demanda (RN-1). | Software Engineer e Threat Modeler |
| R-06 | `application.properties` configura `spring.jpa.hibernate.ddl-auto=create`; mudanças na inicialização ou no mapeamento podem recriar o esquema e afetar dados existentes (suposição: há dados persistidos relevantes). | Alto, se houver dados a preservar | Média | Não alterar configuração ou mapeamentos como efeito incidental da refatoração; esclarecer a referência de persistência em Q-2 e considerar Q-3. | Software Engineer e SRE |
| R-07 | `application.properties` contém usuário e senha de banco configurados como `root`; uma reorganização da configuração pode propagar ou expor essas credenciais. | Alto | Média | Evitar reproduzir credenciais em documentação ou novos locais; confirmar com o responsável pela configuração como são fornecidas nos ambientes. | SRE e Threat Modeler |
