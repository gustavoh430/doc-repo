# Solution Design · CORE-3

## Visão geral

A proposta separa as operações hoje concentradas em `UsersService` em limites explícitos de aplicação, domínio e integração, preservando `UsersResource`, os endpoints, a persistência e o comportamento observável. Atende HU-01 e HU-02; HU-03 e RN-1 limitam a mudança à refatoração estrutural, sem alterar lógica, regras ou funcionalidades. A aprovação verificável depende de Q-1 e Q-2.

## architecture.md

O `architecture.md` descreve o `loginproject` como aplicação Spring Boot com Java 17 e Maven, organizada atualmente em recursos, serviços e repositórios. Identifica `UsersResource`, `UsersService`, `UsersRepository`, `RolesRepository`, as entidades `Users` e `Role`, e componentes de segurança e JWT. As entidades combinam responsabilidades JPA e Spring Security.

O arquivo propõe separar aplicação e domínio das integrações HTTP, persistência e segurança por portas e adaptadores. Esse desenho segue os limites-alvo registrados no arquivo; não os apresenta como componentes já existentes. A proposta mantém endpoints, integrações e comportamento como limites de compatibilidade, conforme RN-1 e HU-03. A conformidade com arquitetura hexagonal e SOLID depende dos critérios ainda em aberto em Q-1; a validação da preservação depende de Q-2. O contexto de dados pessoais e regulação permanece pendente em Q-3.

Para refletir a solução após a definição dos limites, o `architecture.md` deverá ser atualizado com os nomes e responsabilidades reais das portas, casos de uso e adaptadores; o fluxo principal; e a relação entre esses componentes e `UsersResource`, `UsersService`, repositórios, entidades e segurança. Também deverá registrar os critérios aprovados em Q-1 e a referência de compatibilidade definida em Q-2. A aplicação de eventuais requisitos relativos a dados pessoais ou regulação depende de Q-3.

## Arquitetura

A proposta mantém os contratos HTTP e desloca gradualmente a coordenação das operações de `UsersService` para casos de uso isolados por portas. Portas, casos de uso e adaptadores são **componentes propostos, ainda sem classes ou nomes definidos**; seus limites finais dependem de Q-1. A preservação do comportamento depende da referência ainda pendente em Q-2 (HU-03, RN-1).

Componentes existentes envolvidos:

- `resources.UsersResource`: adaptador HTTP atual, mapeado em `/login/`; expõe `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Encaminha cadastro, consulta e alteração de autoridades a `UsersService`; autentica e emite JWT no fluxo de login.
- `services.UsersService`: coordena operações de usuário e acessa diretamente `UsersRepository` e `RolesRepository`. É o ponto de partida para separar casos de uso e dependências por portas, sem alterar a lógica existente.
- `repositories.UsersRepository` e `repositories.RolesRepository`: repositórios Spring Data JPA; ficam atrás de uma porta de saída proposta e de seu adaptador de persistência.
- `entities.Users` e `entities.Role`: entidades JPA; `Users` também implementa `UserDetails` e `Role`, `GrantedAuthority`. A separação de modelos de domínio não está definida e depende de Q-1.
- `security.WebSecurityConfig`, `security.ImpUserDetailsService`, `security.JWTAuthenticationFilter` e `security.JWTGenerator`: configuração e componentes de autenticação/JWT. Permanecem na borda; mudanças de responsabilidade devem preservar o comportamento de referência a definir em Q-2.
- `config.config`: inicializa papéis por meio de `RolesRepository`; sua composição final depende dos limites aprovados em Q-1.

O diagrama mostra a estrutura-alvo proposta, não classes já existentes. O login atualmente passa por `AuthenticationManager` e `JWTGenerator` em `UsersResource`; `JWTAuthenticationFilter` usa `ImpUserDetailsService` para carregar usuários nas requisições com token.

```mermaid
sequenceDiagram
    participant Cliente as Cliente HTTP
    participant Resource as UsersResource (existente)
    participant Entrada as Porta de entrada (proposta)
    participant CasoUso as Caso de uso (proposto; operações de UsersService)
    participant Saida as Porta de saída (proposta)
    participant Adaptador as Adaptador de persistência (proposto)
    participant Repo as UsersRepository / RolesRepository (existentes)
    participant DB as MySQL
    participant Security as Spring Security / JWT (existentes)

    Cliente->>Resource: Requisição aos endpoints atuais
    Resource->>Entrada: Encaminha operação
    Entrada->>CasoUso: Invoca caso de uso
    CasoUso->>Saida: Solicita acesso a dados
    Saida->>Adaptador: Chamada interna
    Adaptador->>Repo: Operação Spring Data JPA
    Repo->>DB: Consulta ou gravação
    DB-->>CasoUso: Resultado pela cadeia de persistência
    CasoUso-->>Resource: Resultado da operação
    Resource-->>Cliente: Resposta HTTP atual

    Cliente->>Resource: POST /login/signin
    Resource->>Security: Autenticação via AuthenticationManager
    Security-->>Resource: Resultado da autenticação
    Resource->>Security: JWTGenerator gera token
    Resource-->>Cliente: AuthResponseDTO atual

    Security->>Security: JWTAuthenticationFilter processa token
    Security->>Security: ImpUserDetailsService carrega usuário
    Security->>Repo: Consulta usuário e autoridades
```

## Integrações

| Origem | Destino | Protocolo | Dados | Autenticação |
|---|---|---|---|---|
| Cliente HTTP | `UsersResource` | HTTP/JSON | Cadastro, credenciais, consulta por e-mail e solicitação de alteração de autoridade; endpoints atuais | `POST /login/signup`, `POST /login/signin` e `POST /login/authorities` estão configurados como permitidos; `GET /login/{email}` exige autenticação conforme `WebSecurityConfig` |
| Aplicação, via `UsersRepository` e `RolesRepository` | MySQL | Spring Data JPA | Entidades `Users` e `Role`; configuração em `application.properties` | Configuração de conexão no ambiente; credenciais não reproduzidas |
| `ImpUserDetailsService` | `UsersRepository` | Chamada interna | Usuário e autoridades para autenticação | Contexto interno de Spring Security |
| `UsersResource` e componentes `security` | Spring Security e `JWTGenerator` | Chamadas internas | Autenticação, emissão e validação de JWT | Credenciais do login e token bearer conforme o fluxo existente |

## Aplicações impactadas

| Repositório | O que muda |
|---|---|
| `loginproject` (repositório aberto; owner e URL de clone não informados) | Refatoração interna proposta em torno de `UsersResource`, `UsersService`, repositórios e segurança. Os endpoints e contratos externos devem permanecer compatíveis (HU-03, RN-1). |

Não há outra aplicação identificada nas entradas. O contrato entre componentes é interno; não há alteração de API prevista (suposição). Como há somente um repositório impactado, a publicação é única (suposição).

## Decisões (ADR)

### ADR-01 — Separar o núcleo dos adaptadores por portas

- **Contexto:** `UsersService` acessa diretamente `UsersRepository` e `RolesRepository`. HU-01 solicita arquitetura hexagonal, mas os critérios observáveis dependem de Q-1 (CA-01.1 e CA-01.2).
- **Decisão:** Propor portas entre os casos de uso e os adaptadores HTTP, persistência e segurança. Os nomes e limites definitivos dependem dos critérios aprovados em Q-1.
- **Alternativas consideradas:** Manter as dependências diretas atuais; ou reescrever amplamente tecnologias e contratos.
- **Consequências:** As dependências do núcleo ficam explícitas na proposta, mas não se declara conformidade sem os critérios de Q-1. A mudança permanece limitada por RN-1.

### ADR-02 — Tratar o comportamento atual como limite de compatibilidade

- **Contexto:** HU-03 e RN-1 exigem preservar lógica, regras e funcionalidades. Q-2 ainda não define a referência nem os casos de comparação (CA-03.1 e CA-03.2).
- **Decisão:** Manter endpoints e integrações existentes como limites de compatibilidade da proposta, sem afirmar equivalência comportamental comprovada.
- **Alternativas consideradas:** Alterar contratos durante a reorganização; ou presumir preservação sem referência aprovada.
- **Consequências:** A preservação não pode ser verificada nem aprovada até Q-2 ser respondida.

### ADR-03 — Não presumir critérios de conformidade hexagonal ou SOLID

- **Contexto:** HU-01 e HU-02 pedem conformidade, mas Q-1 mantém em aberto os critérios e a forma de validação (CA-01.1, CA-01.2, CA-02.1 e CA-02.2).
- **Decisão:** Tratar portas, casos de uso e adaptadores como limites-alvo propostos; não declarar conformidade atual ou futura sem critérios observáveis aprovados.
- **Alternativas consideradas:** Definir critérios sem aprovação do PO e do TL; ou declarar conformidade sem evidência.
- **Consequências:** A avaliação verificável de HU-01 e HU-02 depende de Q-1.

### ADR-04 — Manter inicialmente as integrações existentes na borda

- **Contexto:** `Users` e `Role` combinam responsabilidades JPA e Spring Security; `UsersResource` participa do fluxo de autenticação. Separações que alterem o comportamento contrariam RN-1 e HU-03.
- **Decisão:** Manter inicialmente as integrações existentes encapsuladas pelos limites propostos. A eventual separação dos modelos de domínio depende dos critérios de Q-1 e da referência de comportamento de Q-2.
- **Alternativas consideradas:** Extrair imediatamente entidades e fluxos de segurança; ou deixar essas integrações diretamente acessíveis a todos os casos de uso.
- **Consequências:** Reduz o risco de mudança funcional, mas pode limitar o isolamento do domínio até a definição de Q-1. Não há mudança intencional de esquema ou dados persistidos (suposição derivada de RN-1).

## Requisitos não funcionais

- **RNF-01 — Compatibilidade comportamental:** meta de **0 diferenças** nos casos de verificação aprovados em Q-2, conforme HU-03, CA-03.1 e RN-1. A meta não pode ser validada até Q-2 ser respondida.
- **RNF-02 — Compatibilidade HTTP e persistência:** **0 endpoints removidos ou alterados** e **0 mudanças intencionais** no esquema ou nos dados persistidos (suposição derivada de RN-1). Os contratos e o esquema de referência precisam ser confirmados para verificação.
- **RNF-03 — Conformidade arquitetural:** **0 critérios não atendidos** no checklist de arquitetura hexagonal e de cada princípio SOLID aprovado em Q-1, conforme CA-01.1 e CA-02.1. Critérios ainda não definidos.
- **RNF-04 — Desempenho e disponibilidade:** manter latência e disponibilidade observadas antes da mudança, sem regressão mensurável. Não há baseline, metas numéricas nem método de medição nas entradas; valores objetivos dependem de definição do time (suposição).
- **RNF-05 — Dados pessoais e regulação:** não introduzir novos dados armazenados nem alterar retenção (suposição derivada de RN-1). Tratamento de dados pessoais e obrigações regulatórias não foram confirmados; dependem de Q-3.

## Riscos

| ID | Risco | Impacto | Probabilidade | Mitigação | Papel responsável |
|---|---|---|---|---|---|
| R-01 | Sem critérios observáveis aprovados em Q-1, não é possível avaliar a conformidade hexagonal e SOLID nem aprovar HU-01 e HU-02 (CA-01.1/02.1). | Alto | Alta | PO e TL definem e aprovam os critérios e a forma de validação antes de declarar conformidade. | PO e TL |
| R-02 | Sem referência e casos definidos em Q-2, não é possível verificar a preservação exigida por RN-1 e HU-03 (CA-03.1/03.2). | Alto | Alta | PO e TL aprovam a referência de comportamento e os casos de comparação antes da avaliação. | PO e TL |
| R-03 | `Users` e `Role` combinam responsabilidades JPA e Spring Security; separá-las pode alterar autenticação, autorização ou persistência, contrariando RN-1. | Alto | Média | Manter inicialmente essas integrações encapsuladas; considerar separação somente com critérios de Q-1 e referência de Q-2 definidos. | Software Engineer |
| R-04 | Dados pessoais e obrigações regulatórias não foram confirmados em Q-3; controles aplicáveis podem não ser considerados. | Alto | Indeterminada | Confirmar dados, regras e obrigações aplicáveis antes de decisões que possam afetá-los. | PO |
| R-05 | A introdução de limites e chamadas internas pode afetar latência ou disponibilidade; não há baseline informado para comparação (RNF-04). | Médio | Indeterminada | Definir baseline e comparar latência e disponibilidade antes e depois da mudança. | SRE |
| R-06 | `config.config` inicializa papéis por meio de `RolesRepository`; mover persistência sem preservar essa integração pode afetar a inicialização da aplicação. | Alto | Média | Manter explícito o fluxo de inicialização e incluir `config.config` na definição dos limites e da composição final, conforme Q-1. | Software Engineer |
| R-07 | `UsersResource` participa da autenticação e da emissão de JWT; transferir essas responsabilidades durante a refatoração pode alterar o fluxo ou as respostas observáveis, contrariando RN-1. | Alto | Média | Tratar os endpoints e o fluxo de autenticação atuais como limites de compatibilidade; validar contra a referência a definir em Q-2. | Software Engineer |
