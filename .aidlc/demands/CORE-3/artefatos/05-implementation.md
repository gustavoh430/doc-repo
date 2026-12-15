# Implementation · CORE-3

> Mudança em 1 aplicação(ões): `gustavoh430/loginproject`. Cada parte abaixo é de um repositório; o PR de cada um sai da própria parte.

<!-- aidlc:aplicacao gustavoh430/loginproject -->
# Aplicação `gustavoh430/loginproject`

## Descrição do PR

Título: Registra a arquitetura atual e os limites hexagonais propostos  
Cria `architecture.md`, separando a estrutura confirmada das propostas para HU-01 e HU-02.  
Registra Q-1 e Q-2 como pendências, sem declarar conformidade ou preservação comprovada.  
A mudança é documental e respeita RN-1: não altera código de produção, endpoints, regras ou persistência.  
T-03 não foi implementada, pois depende dos casos de referência aprovados em Q-2.

## Rastreabilidade

| T-nn | HU/CA | arquivos de produção | testes que provam |
|---|---|---|---|
| T-01 | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1 | Nenhum. Respostas aprovadas de Q-1, Q-2 e status de Q-3 não foram fornecidos. | Não aplicável; T-01 depende de registro nos artefatos do ciclo. |
| T-02 | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1; RN-1 | `architecture.md` | Não aplicável; tarefa documental, sem alteração de comportamento. |
| T-03 | HU-03; CA-03.1, CA-03.2; RN-1 | Nenhum. Bloqueada por T-01 e pela ausência dos casos de referência de Q-2. | Não implementados; não foram inventados casos sem Q-2 aprovada. |
| T-04 | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1 | Nenhum. Decomposição depende das respostas de Q-1 e de T-03. | Não implementados; adequação arquitetural não foi iniciada. |

## Código de produção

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

## Testes automatizados

Nenhum arquivo de teste foi alterado. T-03 depende de T-01 e dos casos aprovados em Q-2, que não foram fornecidos. Sem a referência e os casos de comportamento, não é possível criar testes para CA-03.1 e CA-03.2 sem inventar comportamentos esperados. CA-01.1, CA-01.2, CA-02.1 e CA-02.2 também não são testáveis sem os critérios observáveis de Q-1.

## Como validar

- Compile e execute os testes: `./mvnw clean verify` (Windows: `mvnw.cmd clean verify`). O comando não foi executado nesta fase.
- Antes de executar, confirme Java 17 e uma base MySQL isolada e descartável: a configuração atual usa `spring.jpa.hibernate.ddl-auto=create`. Não use uma base com dados que precisem ser preservados.
- **CA-01.1 e CA-02.1:** após Q-1 definir os checklists e Q-2 definir a referência, avalie a aplicação; a aprovação requer 0 critérios não atendidos e 0 diferenças comportamentais.
- **CA-01.2 e CA-02.2:** usando o método aprovado em Q-1, confirme que 1 critério não atendido reprova a conformidade.
- **CA-03.1 e CA-03.2:** após Q-2 definir a referência e os casos, compare os quatro endpoints indicados em T-03; 0 diferenças atende ao critério e 1 diferença reprova a preservação.
- Os roteiros por CA estão bloqueados até a definição de Q-1 e Q-2; não foram inventados casos ou resultados esperados.

## Dependências vulneráveis

| biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca |
|---|---:|---:|---|---|
| Spring Boot (`spring-boot-starter-parent`) | 3.0.2 | 3.0.7 (correção mínima conhecida) | CVE-2023-20883 (confirmar no scanner da empresa) | Atualizar o parent também altera versões de dependências gerenciadas. A linha 3.0.x é antiga; 3.0.7 não deve ser interpretada como atualização completa de segurança. |
| JJWT (`jjwt`) | 0.9.1 | Não determinada | Nenhuma CVE/GHSA específica confirmada nesta execução; verificar no scanner da empresa. | Atualizar pode exigir mudanças de API e na divisão dos artefatos; não foi alterado sem confirmar vulnerabilidade e compatibilidade. |

Nenhum arquivo de dependências foi alterado. Sem scanner e sem uma versão corrigida atual confirmada para a linha Spring Boot usada, não apliquei uma atualização parcial que poderia deixar vulnerabilidades conhecidas sem correção. A troca do parent e de JJWT requer confirmação no scanner e validação de compatibilidade.

## Observabilidade aplicada

Não houve instrumentação nesta entrega: as tarefas executáveis aqui são documentais; a caracterização e a refatoração estão bloqueadas por Q-1/Q-2, e nenhum método de aplicação foi alterado. O `pom.xml` e o código consultado não indicam biblioteca de observabilidade. OpenTelemetry seria a escolha por suposição caso haja código a instrumentar, mas não adicionei dependências nem configuração sem pontos de instrumentação definidos. Não há arquivos alterados por esta seção.

## Resultado dos testes

- **Comando:** não executado.
- **Resultado:** não foi possível confirmar a execução segura. O teste `contextLoads()` inicia o contexto Spring e a configuração `src/main/resources/application.properties` aponta para MySQL local com `spring.jpa.hibernate.ddl-auto=create`, que pode recriar o esquema.
- **Testes executados:** 0.
- **Falhas:** nenhuma observada; a causa provável de não execução é a ausência de confirmação de que o banco configurado é isolado e descartável.

## Resultado do build

- **Comando:** `./mvnw -q -B -DskipTests package`
- **Resultado:** falhou, código de saída 126.
- **Artefato:** não gerado.
- **Causa provável:** o arquivo `mvnw` não tem permissão de execução (`Permission denied`).

## Aplicação local

Não há arquivo Docker Compose no repositório; nenhum serviço foi iniciado nesta etapa.

- **Comando para iniciar:** `./mvnw spring-boot:run` (Linux/macOS) ou `mvnw.cmd spring-boot:run` (Windows).
- **Pré-requisitos:** Java 17 e MySQL disponível em `localhost:3306`, com a base configurada em `application.properties`. Use uma instância local isolada; a configuração atual pode recriar o esquema.
- **Status:** aplicação e banco não iniciados nem verificados.
- **URL/porta:** `http://localhost:8080` (porta padrão do Spring Boot; suposição, pois não há porta configurada no arquivo consultado).
- **Verificação:** não há endpoint de health check configurado no projeto. Após a inicialização, confira os logs e teste `POST /login/signup` e `POST /login/signin` com dados de teste. Os casos por CA não podem ser especificados enquanto Q-1 e Q-2 estiverem pendentes.

## Riscos e pontos de revisão

- Q-1 e Q-2 seguem sem respostas aprovadas. T-01, T-03 e T-04 não podem ser concluídas; conformidade hexagonal/SOLID e preservação comportamental permanecem sem validação.
- Q-3 permanece pendente; o contexto de dados pessoais e eventuais restrições regulatórias não foi confirmado.
- Revise `architecture.md` para garantir que fatos confirmados estejam distintos das propostas e que não haja declaração de conformidade ou equivalência comportamental.
