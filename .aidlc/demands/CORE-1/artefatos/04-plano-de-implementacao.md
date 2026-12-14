# Plano de implementação · CORE-1

## Tarefas

### T-01 — Criar modelos de domínio puros
- **Objetivo:** criar modelos de usuário e perfil sem dependências de frameworks.
- **HU/CA atendidos:** HU-01, HU-02; CA-01.1, CA-01.2, CA-02.1; RN-1, RN-2.
- **ADR relacionados:** ADR-01, ADR-02.
- **Arquivos que cria ou altera:**
  - Cria: `src/main/java/com/project/loginproject/domain/Users.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/domain/Role.java` *(suposição)*.
  - Mantém sem alterações: `src/main/java/com/project/loginproject/entities/Users.java`, `src/main/java/com/project/loginproject/entities/Role.java`.
- **Critério de pronto verificável:**
  - Os modelos preservam `id`, `name`, `age`, `email`, `password`, `passwordConfirm` e perfis.
  - Não possuem imports de Spring MVC, Spring Security, JPA, Jackson ou classes HTTP.
  - Não implementam `UserDetails` nem `GrantedAuthority`.
- **Depende de:** nenhuma.
- **Estimativa:** P.

### T-02 — Criar portas da aplicação
- **Objetivo:** declarar contratos independentes de frameworks para persistência e codificação.
- **HU/CA atendidos:** HU-01; CA-01.1, CA-01.2; RN-1.
- **ADR relacionados:** ADR-01, ADR-03.
- **Arquivos que cria ou altera:**
  - Cria: `src/main/java/com/project/loginproject/application/ports/UserRepositoryPort.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/application/ports/RoleRepositoryPort.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/application/ports/PasswordEncoderPort.java` *(suposição)*.
- **Critério de pronto verificável:**
  - `UserRepositoryPort` declara `findByEmail(String)`, `findByPassword(String)`, `existsByEmail(String)` e `save(Users)`.
  - `RoleRepositoryPort` declara `findByName(String)` e `save(Role)`.
  - `PasswordEncoderPort` declara `encode(String)`.
  - Os métodos utilizam exclusivamente `domain/Users` e `domain/Role`.
- **Depende de:** T-01.
- **Estimativa:** P.

### T-03 — Extrair o caso de uso de usuário
- **Objetivo:** mover cadastro, consulta e alteração de perfis para um serviço independente de frameworks.
- **HU/CA atendidos:** HU-01, HU-02; CA-01.1, CA-01.2, CA-02.1, CA-02.3; RN-1, RN-2.
- **ADR relacionados:** ADR-01, ADR-03.
- **Arquivos que cria ou altera:**
  - Cria: `src/main/java/com/project/loginproject/application/UsersService.java` *(suposição)*.
  - Altera: `src/main/java/com/project/loginproject/services/UsersService.java`, removendo a implementação acoplada ou convertendo-a em fachada não utilizada.
  - Mantém sem alterações: `src/main/java/com/project/loginproject/services/exceptions/`.
- **Critério de pronto verificável:**
  - O novo `UsersService` depende apenas de modelos de domínio e das portas criadas em T-02.
  - Preserva `findByEmail`, `findByPassword`, `existsByEmail`, `save`, `SetAuthoritiesService` e `saveRole`.
  - Cadastro atribui o perfil `USER`; alteração de perfil substitui a lista por um único perfil.
  - Não possui imports de Spring MVC, JPA ou Spring Security.
- **Depende de:** T-01 e T-02.
- **Estimativa:** M.

### T-04 — Implementar adaptadores JPA
- **Objetivo:** conectar as portas aos repositórios JPA existentes e converter modelos de persistência.
- **HU/CA atendidos:** HU-01, HU-02; CA-01.1, CA-01.2, CA-02.1; RN-1, RN-2.
- **ADR relacionados:** ADR-02, ADR-03.
- **Arquivos que cria ou altera:**
  - Cria: `src/main/java/com/project/loginproject/repositories/UsersRepositoryAdapter.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/repositories/RolesRepositoryAdapter.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/repositories/UserEntityMapper.java` *(suposição)*.
  - Cria: `src/main/java/com/project/loginproject/repositories/RoleEntityMapper.java` *(suposição)*.
  - Mantém sem alterações: `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java`.
- **Critério de pronto verificável:**
  - Os adaptadores implementam `UserRepositoryPort` e `RoleRepositoryPort`.
  - Os mapeadores convertem integralmente `entities/Users` e `entities/Role` para os modelos de domínio e vice-versa.
  - Consultas e persistência continuam usando `UsersRepository`, `RolesRepository`, `tb_user`, `tb_role` e `usuarios_roles`.
  - Nenhum arquivo em `domain` ou `application` importa JPA ou Spring Data.
- **Depende de:** T-01 e T-02.
- **Estimativa:** M.

### T-05 — Compor dependências e BCrypt
- **Objetivo:** configurar injeção dos casos de uso e preservar a codificação BCrypt existente.
- **HU/CA atendidos:** HU-01, HU-02; CA-01.1, CA-02.1; RN-1, RN-2.
- **ADR relacionados:** ADR-01, ADR-03, ADR-06.
- **Arquivos que cria ou altera:**
  - Cria: `src/main/java/com/project/loginproject/security/PasswordEncoderAdapter.java` *(suposição)*.
  - Altera: `src/main/java/com/project/loginproject/security/WebSecurityConfig.java`.
  - Mantém sem alterações: `src/main/java/com/project/loginproject/LoginprojectApplication.java`, `src/main/java/com/project/loginproject/config/config.java`, `pom.xml`, `src/main/resources/application.properties`.
- **Critério de pronto verificável:**
  - `application/UsersService` é criado com `UserRepositoryPort`, `RoleRepositoryPort` e `PasswordEncoderPort`.
  - `PasswordEncoderAdapter` delega ao `PasswordEncoder` BCrypt já fornecido por `WebSecurityConfig`.
  - Não existe um segundo bean `@Service` para `UsersService`.
  - `config.java` continua inicializando `ADMIN` e `USER` sem alterar banco ou schema.
- **Depende de:** T-03 e T-04.
- **Estimativa:** M.

### T-06 — Adaptar o recurso HTTP
- **Objetivo:** preservar os quatro endpoints convertendo dados entre HTTP e domínio.
- **HU/CA atendidos:** HU-02; CA-02.1, CA-02.2, CA-02.3; RN-2.
- **ADR relacionados:** ADR-04.
- **Arquivos que cria ou altera:**
  - Altera: `src/main/java/com/project/loginproject/resources/UsersResource.java`.
  - Mantém sem alterações: `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java`, `src/main/java/com/project/loginproject/dto/LoginDto.java`, `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java`.
- **Critério de pronto verificável:**
  - Permanecem disponíveis `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`.
  - Cadastro aceita `name`, `age`, `email` e `password` e retorna `"User registered successfully"`.
  - Consulta retorna o mesmo contrato HTTP documentado no `README.md`.
  - Alteração de perfil retorna `"Authority has been changed successfully"`, conforme a implementação atual em `UsersResource`.
  - Nenhum endpoint, payload ou funcionalidade nova é criado.
- **Depende de:** T-03 e T-05.
- **Estimativa:** M.

### T-07 — Adaptar autenticação e Spring Security
- **Objetivo:** preservar `UserDetails`, perfis, JWT e autorização fora do núcleo.
- **HU/CA atendidos:** HU-01, HU-02; CA-01.1, CA-02.1; RN-1, RN-2.
- **ADR relacionados:** ADR-05.
- **Arquivos que cria ou altera:**
  - Altera: `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`.
  - Mantém sem alterações de fluxo: `src/main/java/com/project/loginproject/security/JWTAuthenticationFilter.java`, `src/main/java/com/project/loginproject/security/JWTGenerator.java`, `src/main/java/com/project/loginproject/security/SecurityConstants.java`, `src/main/java/com/project/loginproject/security/WebSecurityConfig.java`, `src/main/java/com/project/loginproject/security/JwtAuthEntryPoint.java`.
- **Critério de pronto verificável:**
  - `loadUserByUsername` verifica usuário nulo antes de acessar perfis.
  - `ImpUserDetailsService` obtém o usuário pela nova porta e produz `UserDetails` e `GrantedAuthority`.
  - Perfis `USER` e `ADMIN`, Bearer JWT e regras de `WebSecurityConfig` permanecem iguais.
  - Nenhuma regra de autenticação é adicionada ao `domain` ou `application`.
- **Depende de:** T-04 e T-05.
- **Estimativa:** M.

### T-08 — Testar comportamentos existentes
- **Objetivo:** validar caso de uso, conversões JPA e contratos HTTP após a migração.
- **HU/CA atendidos:** HU-02, HU-03; CA-02.1, CA-02.2, CA-02.3, CA-03.1, CA-03.3; RN-2.
- **ADR relacionados:** ADR-02, ADR-03, ADR-04, ADR-05.
- **Arquivos que cria ou altera:**
  - Cria: `src/test/java/com/project/loginproject/application/UsersServiceTest.java` *(suposição)*.
  - Cria: `src/test/java/com/project/loginproject/repositories/UserEntityMapperTest.java` *(suposição)*.
  - Cria ou altera testes HTTP em `src/test/java/com/project/loginproject/`.
  - Pode alterar: `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`.
- **Critério de pronto verificável:**
  - Testes cobrem campos vazios, email duplicado, cadastro com perfil `USER`, consulta, senha e alteração de perfil.
  - Testes cobrem conversão de `entities/Users` e `entities/Role` para domínio e vice-versa.
  - O contexto Spring inicia com o caso de uso e os adaptadores configurados.
  - Testes não exigem endpoint, campo ou funcionalidade inexistente antes da migração.
- **Depende de:** T-05, T-06 e T-07.
- **Estimativa:** M.

### T-09 — Validar limites arquiteturais e entrega
- **Objetivo:** impedir vazamento técnico no núcleo e confirmar a ausência de alterações fora do escopo.
- **HU/CA atendidos:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-01.3, CA-02.1, CA-02.2, CA-02.3, CA-03.1, CA-03.3; RN-1, RN-2.
- **ADR relacionados:** ADR-01, ADR-02, ADR-03, ADR-04, ADR-05.
- **Arquivos que cria ou altera:**
  - Cria: `src/test/java/com/project/loginproject/architecture/HexagonalArchitectureTest.java` *(suposição)*.
  - Pode alterar: `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`.
- **Critério de pronto verificável:**
  - `./mvnw test` termina com sucesso.
  - `domain` e `application` possuem 0 imports de MVC, JPA e Spring Security.
  - Os testes confirmam os quatro endpoints existentes e os quatro handlers de exceção correspondentes.
  - A entrega possui 0 novos endpoints, 0 novas dependências Maven e 0 alterações em `pom.xml` ou `application.properties`.
- **Depende de:** T-08.
- **Estimativa:** P.

## Sequência e paralelismo

- **Onda 1:** T-01 — criar `domain/Users` e `domain/Role` sem frameworks.
- **Onda 2:** T-02 — criar as portas em `application/ports`, dependentes dos modelos puros de T-01.
- **Onda 3:** executar T-03 e T-04 em paralelo:
  - T-03 extrai `application/UsersService` e o fluxo de cadastro/perfis.
  - T-04 cria adaptadores JPA e mapeadores para `entities/Users`, `entities/Role`, `UsersRepository` e `RolesRepository`.
- **Onda 4:** T-05 — configurar `application/UsersService`, os adaptadores JPA e `PasswordEncoderAdapter` em `WebSecurityConfig`.
- **Onda 5:** executar T-06 e T-07 em paralelo:
  - T-06 adapta `UsersResource` aos casos de uso sem alterar os quatro endpoints.
  - T-07 adapta `ImpUserDetailsService` para usar a porta de usuários e preservar Spring Security/JWT.
- **Onda 6:** T-08 — testar casos de uso, mapeamentos JPA e comportamento dos recursos HTTP.
- **Onda 7:** T-09 — validar imports proibidos no núcleo, os contratos existentes e a execução de `./mvnw test`.

## Pontos de atenção

- **Migrações:** T-04 e T-09 não devem criar ou alterar migrations. Preservar `tb_user`, `tb_role` e `usuarios_roles`, conforme os mapeamentos JPA existentes em `entities/Users.java` e `entities/Role.java`.
- **Compatibilidade de API:** T-06 deve preservar `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, além das respostas atuais confirmadas em `UsersResource.java`.
- **Configuração:** T-05 deve manter `pom.xml`, `application.properties`, credenciais MySQL e `config.java` sem alterações, preservando a inicialização de `ADMIN` e `USER`.
- **Segurança:** T-05 e T-07 devem manter BCrypt, JWT Bearer, `ADMIN`, `USER` e `WebSecurityConfig.java`. Em `ImpUserDetailsService.java`, T-07 deve verificar usuário nulo antes de acessar `usuario.getRoles()`.
- **Prazo:** T-08 e T-09 devem concluir a validação antes das 23:59:59 do dia definido como amanhã. Não ampliar o escopo com infraestrutura ou funcionalidades novas.
