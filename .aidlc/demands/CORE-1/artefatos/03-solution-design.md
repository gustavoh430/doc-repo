# Solution Design · CORE-1

## Visão geral

A solução separará `loginproject` em domínio e casos de uso independentes de Spring MVC, Spring Security e JPA, mantendo os endpoints, contratos HTTP, autenticação JWT, persistência MySQL e comportamentos existentes. Esta mudança atende diretamente à HU-01, HU-02 e HU-03, preservando RN-1 e RN-2 e mantendo ajustes de infraestrutura fora do escopo conforme RN-3.

## Arquitetura

### Componentes reais existentes que serão reorganizados

- `LoginprojectApplication`: ponto de inicialização Spring Boot; permanece como composição da aplicação.
- `UsersResource`: adaptador HTTP de entrada dos endpoints existentes. Permanece responsável por receber DTOs e produzir `ResponseEntity`, sem conter regras de negócio.
- `UsersService`: caso de uso existente. Será movido ou separado de `@Service` e de dependências Spring/JPA, passando a depender apenas de portas.
- `LoginDto`, `SetAuthoritiesDTO` e `AuthResponseDTO`: DTOs da camada HTTP; permanecem fora do núcleo.
- `UsersRepository` e `RolesRepository`: adaptadores de persistência JPA existentes. Adaptarão os métodos atuais às portas do núcleo.
- `ImpUserDetailsService`, `JWTAuthenticationFilter`, `JWTGenerator`, `WebSecurityConfig` e `JwtAuthEntryPoint`: permanecem na camada de segurança, sem integrarem regras de negócio.
- `Users` e `Role`: serão transformados em modelos de domínio puros ou substituídos por modelos persistentes internos aos adaptadores JPA. O núcleo não poderá depender das anotações JPA nem de `UserDetails`, `GrantedAuthority`, Jackson ou Spring Security.
- `config.java`: mantém a inicialização dos perfis `ADMIN` e `USER` por meio dos adaptadores JPA existentes.

### Novos componentes internos *(suposição)*

- `com.project.loginproject.domain.Users` e `com.project.loginproject.domain.Role`: entidades de domínio sem frameworks.
- `com.project.loginproject.application.UsersService`: orquestra cadastro, consulta e alteração de perfis.
- `UserRepositoryPort`: operações `findByEmail`, `findByPassword`, `existsByEmail` e `save`.
- `RoleRepositoryPort`: operações `findByName` e `save`.
- `PasswordEncoderPort`: abstração da codificação utilizada no cadastro.
- Adaptadores JPA de `Users` e `Role`: realizam conversão entre modelos JPA e modelos de domínio, mantendo `tb_user`, `tb_role` e `usuarios_roles`.

O núcleo não poderá conter imports de `org.springframework.web`, `org.springframework.security`, `jakarta.persistence`, `UsersResource`, `LoginDto`, `SetAuthoritiesDTO` ou DTOs HTTP.

### Fluxo principal

```mermaid
sequenceDiagram
    actor Cliente
    participant UsersResource
    participant UsersService
    participant PasswordEncoderPort
    participant UserRepositoryPort
    participant RoleRepositoryPort
    participant JPA
    participant MySQL
    participant Security

    alt POST /login/signup
        Cliente->>UsersResource: POST Users
        UsersResource->>UsersService: validar campos e executar cadastro
        UsersService->>UserRepositoryPort: existsByEmail
        UserRepositoryPort->>JPA: consultar por email
        JPA->>MySQL: SELECT tb_user
        UsersService->>PasswordEncoderPort: encode password
        UsersService->>RoleRepositoryPort: findByName("USER")
        RoleRepositoryPort->>JPA: consultar perfil
        JPA->>MySQL: SELECT tb_role
        UsersService->>UserRepositoryPort: save
        UserRepositoryPort->>JPA: persistir usuário e perfis
        JPA->>MySQL: INSERT
        UsersService-->>UsersResource: usuário persistido
        UsersResource-->>Cliente: 200 "User registered successfully"
    else POST /login/signin
        Cliente->>UsersResource: POST LoginDto
        UsersResource->>Security: AuthenticationManager.authenticate
        Security->>ImpUserDetailsService: loadUserByUsername(email)
        ImpUserDetailsService->>UserRepositoryPort: localizar usuário
        UserRepositoryPort->>JPA: consultar usuário e perfis
        JPA->>MySQL: SELECT
        Security->>JWTGenerator: generateToken
        JWTGenerator-->>UsersResource: token JWT
        UsersResource-->>Cliente: 200 AuthResponseDTO
    else GET /login/{email}
        Cliente->>JWTAuthenticationFilter: Authorization Bearer
        JWTAuthenticationFilter->>JWTGenerator: validar e decodificar token
        JWTAuthenticationFilter->>ImpUserDetailsService: carregar usuário
        ImpUserDetailsService->>UserRepositoryPort: localizar usuário
        UserRepositoryPort->>JPA: consultar usuário
        JPA->>MySQL: SELECT
        UsersResource->>UsersService: findByEmail
        UsersService->>UserRepositoryPort: consultar usuário
        UsersResource-->>Cliente: 200 Users
    else POST /login/authorities
        Cliente->>UsersResource: POST SetAuthoritiesDTO
        UsersResource->>UsersService: SetAuthoritiesService
        UsersService->>RoleRepositoryPort: findByName(role)
        UsersService->>UserRepositoryPort: findByEmail(email)
        UsersService->>UserRepositoryPort: save
        UserRepositoryPort->>JPA: atualizar perfis
        JPA->>MySQL: UPDATE usuarios_roles
        UsersResource-->>Cliente: 200 "Authority has been changed successfully"
    end
```

### Limites arquiteturais

- `domain` e `application`: somente regras, modelos de domínio e portas.
- `resources`, `dto` e `security`: adaptadores Spring MVC e Spring Security.
- `repositories` e `entities`: adaptação JPA e persistência.
- `config.java`: composição e inicialização dos perfis existentes.

## Integrações

| Origem | Destino | Protocolo | Dados | Autenticação |
|---|---|---|---|---|
| Cliente HTTP | `UsersResource` | HTTP/JSON | `Users`, `LoginDto`, `SetAuthoritiesDTO`, `AuthResponseDTO` | `/login/signup`, `/login/signin` e `/login/authorities` seguem `permitAll`; `/login/{email}` requer autenticação e autoridade `ADMIN`, conforme `WebSecurityConfig` |
| `JWTAuthenticationFilter` | `JWTGenerator` | Chamada Java | Cabeçalho `Authorization`, token Bearer e subject do JWT | Validação com o mecanismo existente |
| `ImpUserDetailsService` | `UserRepositoryPort` | Chamada Java | Email e senha persistida | Credenciais validadas pelo Spring Security existente |
| `UsersRepository` | MySQL | JDBC/JPA | `tb_user` e `usuarios_roles` | Credenciais de `application.properties` |
| `RolesRepository` | MySQL | JDBC/JPA | `tb_role` e `usuarios_roles` | Credenciais de `application.properties` |
| `PasswordEncoderPort` | Implementação BCrypt | Chamada Java | Senha em texto e hash BCrypt | BCrypt existente |
| `config.java` | `RolesRepository` | Inicialização Spring/JPA | Perfis `ADMIN` e `USER` | Nenhuma |

## Decisões (ADR)

### ADR-01: Separar casos de uso e domínio dos adaptadores técnicos

- **Contexto:** `UsersService` depende diretamente de `UsersRepository`, `RolesRepository`, Spring Security e entidades JPA, enquanto `UsersResource` mistura transporte HTTP com orquestração de regras. Isso viola a separação exigida por RN-1 e impede que o núcleo seja avaliado sem dependências MVC.
- **Decisão:** criar um núcleo independente em `com.project.loginproject.domain` e `com.project.loginproject.application` *(suposição)*. `UsersResource`, `ImpUserDetailsService`, `JWTAuthenticationFilter`, `JWTGenerator`, `WebSecurityConfig` e os repositórios JPA permanecerão fora do núcleo como adaptadores.
- **Alternativas consideradas:**
  1. Apenas reorganizar os pacotes, mantendo imports de Spring MVC, JPA ou Security no núcleo — rejeitada por não atender a CA-01.2.
  2. Reescrever a aplicação em outro framework — rejeitada por alterar tecnologias existentes e exceder RN-2 e RN-3.
- **Consequências:** o núcleo poderá ser testado sem Spring ou banco de dados. `UsersService` precisará de injeção por portas, e a composição será centralizada em `LoginprojectApplication` ou em classes de configuração existentes.
- **Histórias/requisitos:** HU-01; CA-01.1; CA-01.2; CA-01.3; RN-1.

### ADR-02: Separar modelos de domínio das entidades JPA e tipos de segurança

- **Contexto:** `Users` implementa `UserDetails` e possui anotações JPA, enquanto `Role` implementa `GrantedAuthority` e também possui anotações JPA. Essas implementações acoplam diretamente o modelo de domínio à persistência e à Spring Security.
- **Decisão:** manter classes persistentes específicas no pacote `entities` ou criar classes de persistência equivalentes *(suposição)* e criar modelos de domínio puros para usuários e perfis no núcleo. Adaptadores realizarão a conversão entre esses modelos.
- **Alternativas consideradas:**
  1. Manter `Users` e `Role` como entidades JPA no núcleo — rejeitada por violar RN-1 e a ausência de dependências JPA exigida por CA-01.2.
  2. Fazer `Users` e `Role` continuar implementando `UserDetails` e `GrantedAuthority` — rejeitada por manter dependências de Spring Security no domínio.
- **Consequências:** serão necessários adaptadores de conversão entre domínio e persistência. Os contratos HTTP existentes poderão continuar utilizando DTOs sem expor classes de domínio.
- **Histórias/requisitos:** HU-01; HU-02; CA-01.1; CA-02.1; RN-1; RN-2.

### ADR-03: Introduzir portas para persistência e codificação de senha

- **Contexto:** `UsersService` usa diretamente `UsersRepository`, `RolesRepository` e `BCryptPasswordEncoder`. Essa dependência impede que os casos de uso sejam isolados de JPA e Spring Security.
- **Decisão:** `UsersService` dependerá de portas independentes de persistência e codificação *(suposição)*. `UsersRepository` e `RolesRepository` implementaram adaptações JPA dessas operações, e `WebSecurityConfig` fornecerá a implementação existente de codificação BCrypt.
- **Alternativas consideradas:**
  1. Injetar `UsersRepository` e `RolesRepository` diretamente no núcleo — rejeitada por manter dependências JPA no núcleo.
  2. Reescrever a autenticação fora do Spring Security — rejeitada por alterar o comportamento atual e ampliar o prazo.
- **Consequências:** os casos de uso poderão ser exercitados sem banco ou Spring. Os adaptadores precisarão preservar os métodos `findByEmail`, `findByPassword`, `existsByEmail`, `findByName` e `save`.
- **Histórias/requisitos:** HU-01; HU-02; CA-01.1; CA-02.1; RN-1; RN-2.

### ADR-04: Manter `UsersResource` como adaptador HTTP sem alterar contratos

- **Contexto:** `UsersResource` expõe os contratos existentes em `/login/signup`, `/login/signin`, `/login/{email}` e `/login/authorities`, além de aceitar entidades JPA como payload em cadastro e consulta.
- **Decisão:** manter os métodos, caminhos, DTOs, respostas e handlers existentes em `UsersResource`; converter DTOs e entidades HTTP em tipos do núcleo apenas nos limites do adaptador.
- **Alternativas consideradas:**
  1. Alterar contratos ou formatos de resposta durante a migração — rejeitada por violar RN-2 e CA-02.1.
  2. Criar uma nova API independente — rejeitada por adicionar funcionalidade e ampliar desnecessariamente o escopo.
- **Consequências:** a migração não adicionará endpoints ou campos. A validação deverá comparar os quatro contratos documentados no `README.md` antes e depois da reorganização.
- **Histórias/requisitos:** HU-02; CA-02.1; CA-02.2; CA-02.3; RN-2.

### ADR-05: Manter autenticação, JWT e persistência existentes fora do núcleo

- **Contexto:** `ImpUserDetailsService`, `JWTAuthenticationFilter`, `JWTGenerator`, `WebSecurityConfig` e os repositórios JPA implementam mecanismos técnicos que já existem e devem continuar disponíveis.
- **Decisão:** preservar esses componentes como adaptadores técnicos, sem mover regras MVC ou Security para `domain` ou `application`. O núcleo solicitará usuários e perfis por portas, enquanto os adaptadores produzirão `UserDetails` e `GrantedAuthority` necessários ao Spring Security.
- **Alternativas consideradas:**
  1. Mover autenticação, JWT e regras de perfil para o núcleo — rejeitada por manter comportamentos técnicos acoplados ao domínio.
  2. Substituir Spring Security ou JWT por outra solução — rejeitada por alterar a integração atual e não ser necessária à arquitetura hexagonal.
- **Consequências:** os fluxos de login e autorização existentes continuarão com o mesmo mecanismo. Os adaptadores precisarão preservar o formato Bearer e os perfis `USER` e `ADMIN`.
- **Histórias/requisitos:** HU-01; HU-02; CA-01.1; CA-02.1; RN-1; RN-2.

### ADR-06: Não alterar infraestrutura ou configuração de banco

- **Contexto:** `pom.xml`, `application.properties`, `UsersRepository`, `RolesRepository` e a configuração MySQL compõem a infraestrutura existente. RN-3 exclui ajustes relacionados à infraestrutura.
- **Decisão:** não alterar banco, JDBC, credenciais, schema, `application.properties`, versão das dependências ou mapeamento JPA existente durante esta migração.
- **Alternativas consideradas:**
  1. Corrigir configuração de banco ou schema durante a migração — rejeitada por violar RN-3 e CA-01.4.
  2. Trocar MySQL ou JPA por outra tecnologia — rejeitada por ampliar o escopo e o prazo.
- **Consequências:** a migração permanecerá limitada à estrutura arquitetural e à preservação comportamental. Nenhuma mudança de infraestrutura será necessária para concluir a entrega.
- **Histórias/requisitos:** HU-02; HU-03; CA-01.4; CA-02.1; RN-2; RN-3.

## Requisitos não funcionais

- **RNF-01:** após a conclusão, o núcleo identificado em `com.project.loginproject.domain` e `com.project.loginproject.application` deverá possuir exatamente 0 dependências MVC, JPA e Spring Security. A presença de 1 dependência deverá impedir a entrega.
- **RNF-02:** os quatro endpoints existentes deverão continuar disponíveis com os mesmos métodos, caminhos, payloads e respostas documentados no `README.md`, com 0 novas funcionalidades adicionadas.
- **RNF-03:** a conclusão arquitetural e funcional deverá ocorrer até às 23:59:59 do dia definido como amanhã; às 00:00:00 do dia seguinte, a entrega deverá ser considerada atrasada, conforme CA-03.1 e CA-03.2.
- **RNF-04:** a migração não poderá alterar o volume ou a finalidade dos dados pessoais tratados por `Users`; não serão adicionadas novas retenções, exportações ou campos pessoais.
- **RNF-05:** o mecanismo existente de senha BCrypt e os fluxos existentes de JWT deverão continuar produzindo os mesmos formatos de autenticação e autorização.
- **RNF-06:** a alteração não deverá adicionar dependências externas ao Maven; apenas `pom.xml` já existente e seu conjunto atual poderão ser utilizados.
- **RNF-07:** a resposta funcional dos casos de uso existentes deverá permanecer disponível após a migração, sem alteração dos handlers de `ResourceNotFoundException`, `EmptyFieldsException`, `ExistingEmailException` e `AuthenticationCredentialsException`.

## Riscos

| R-nn | Risco | Impacto | Probabilidade | Mitigação | Papel responsável |
|---|---|---|---|---|---|
| R-01 | Dependências MVC, JPA ou Spring Security vazarem para o núcleo durante a separação. `UsersService` e `Users` confirmam o acoplamento atual. | alto | média | Validar os imports e anotações de `domain` e `application`; rejeitar a entrega ao identificar 1 dependência proibida, conforme RN-1 e CA-01.2. | Software Engineer |
| R-02 | Alteração dos quatro contratos existentes de `UsersResource` ou de suas respostas. | alto | média | Preservar `signup`, `signin`, `{email}` e `authorities`, além dos códigos HTTP e payloads atuais; comparar os contratos antes e depois da migração, conforme HU-02 e RN-2. | Software Engineer |
| R-03 | Falha na adaptação de `Users`, `Role`, `ImpUserDetailsService`, `JWTAuthenticationFilter` ou `JWTGenerator` durante a separação dos modelos de domínio e segurança. | alto | média | Preservar `UserDetails`, `GrantedAuthority`, JWT Bearer e perfis `ADMIN` e `USER` nos adaptadores; não alterar o fluxo de autenticação, conforme HU-02 e RN-2. | Software Engineer |
| R-04 | O `ImpUserDetailsService.loadUserByUsername` acessar `usuario.getRoles()` antes de tratar usuário inexistente, levando a `NullPointerException` durante alterações de integração. | alto | baixa | Manter ou restabelecer a verificação de usuário nulo antes de acessar `usuario.getRoles()`; validar o comportamento de login inexistente sem ampliar a funcionalidade. | Software Engineer |
| R-05 | Não conclusão da migração até às 23:59:59 do dia definido como amanhã. | alto | alta | Limitar a entrega à separação arquitetural e à preservação comportamental; não incluir ajustes de infraestrutura ou novas funcionalidades, conforme HU-03, CA-03.1 e RN-3. | Implementation Planner |
| R-06 | Falta de padrões arquiteturais adicionais ou regras explícitas de LGPD, impedindo validar a conformidade além da separação hexagonal. | médio | alta | Manter Q-2 aberto ao PO; aplicar como limite mínimo a ausência de nova coleta, retenção ou mudança em `Users`, sem ampliar o escopo da migração. | Solution Architect |
