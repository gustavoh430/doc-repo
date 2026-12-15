# Implementation Plan · CORE-3

## Tarefas

> T-01 a T-11 já aparecem nas entradas como referências a testes e rastreabilidade; para preservar esses IDs, as tarefas deste plano começam em T-12. Todas ocorrem no repositório `loginproject` (owner não informado). As entradas não definem critérios de aceite testáveis; as tarefas referenciam HU e RNF pertinentes.

### T-12 — Remover referência de entidade do modelo de domínio
- **Objetivo:** Remover de `UserAccount` o import não utilizado de `entities.Role`; manter os campos e a representação dos papéis por `UserRole`.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; nenhum CA testável definido; RN-1, RNF-01.
- **ADR:** ADR-01, ADR-03.
- **Arquivos:**
  - Alterar `src/main/java/com/project/loginproject/domain/model/UserAccount.java`: remover o import de `com.project.loginproject.entities.Role`.
  - Alterar `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java`: verificar que campos e papéis continuam representados sem referência a entidades.
- **Pronto quando:** `UserAccount` não importa nem referencia entidades e `UserAccountTests` passa.
- **Depende de:** nenhuma.
- **Estimativa:** P.

### T-13 — Criar contratos das portas de saída
- **Objetivo:** Criar os contratos usados por `UsersUseCase`, `config` e `ImpUserDetailsService`, com modelos do núcleo e sem tipos de framework nos contratos.
- **Atende (HU/CA):** HU-01, HU-02; nenhum CA testável definido; RNF-01.
- **ADR:** ADR-01, ADR-03.
- **Arquivos:**
  - Criar `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`: declarar as operações já chamadas por `UsersUseCase` e `config`: buscar usuário por e-mail e senha, verificar existência por e-mail, buscar papel por nome, salvar usuário e salvar papel.
  - Criar `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java`: declarar busca de `UserAccount` por e-mail, usada por `ImpUserDetailsService`.
  - Criar `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java`: declarar codificação de senha usada por `UsersUseCase`.
- **Pronto quando:** os contratos usam `UserAccount` e `UserRole`, não expõem entidades JPA nem tipos Spring Security e permitem compilar seus consumidores.
- **Depende de:** T-12.
- **Estimativa:** P.

### T-14 — Separar entidades e implementar adaptador JPA
- **Objetivo:** Implementar as portas de persistência e busca para autenticação, convertendo entre os modelos do núcleo e as entidades existentes.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; nenhum CA testável definido; RN-1, RNF-01, RNF-02.
- **ADR:** ADR-01, ADR-02, ADR-03.
- **Arquivos:**
  - Criar `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java`: implementar `UserPersistencePort` e `UserDetailsLookupPort`; usar `UsersRepository` e `RolesRepository`; converter campos e papéis entre `UserAccount`/`UserRole` e `Users`/`Role`.
  - Alterar `src/main/java/com/project/loginproject/entities/Users.java`: deixar de herdar de `UserAccount` e implementar `UserDetails`; manter a entidade e seus mapeamentos JPA, incluindo a associação com `Role`.
  - Alterar `src/main/java/com/project/loginproject/repositories/RolesRepository.java`: alinhar o tipo do identificador genérico ao `Integer` declarado em `Role`.
  - Criar `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java`: testar conversões de usuário e papéis e delegações aos repositórios.
- **Pronto quando:** os testes cobrem conversões e operações; os mapeamentos existentes `tb_user`, `tb_role` e `usuarios_roles` são mantidos, sem novas colunas ou alteração intencional de esquema.
- **Depende de:** T-13.
- **Estimativa:** G.

### T-15 — Implementar adaptador de codificação de senha
- **Objetivo:** Isolar a codificação Spring Security atrás de `PasswordHashPort`.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; nenhum CA testável definido; RN-1, RNF-01.
- **ADR:** ADR-01, ADR-03.
- **Arquivos:**
  - Criar `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java`: implementar `PasswordHashPort` delegando a um codificador Spring Security; disponibilidade do bean codificador é uma suposição.
  - Criar `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java`: testar a delegação ao codificador.
- **Pronto quando:** o adaptador implementa `PasswordHashPort` e seu teste confirma a delegação.
- **Depende de:** T-13.
- **Estimativa:** M.

### T-16 — Ajustar e testar o caso de uso pelas portas
- **Objetivo:** Confirmar que `UsersUseCase` coordena as operações usando as portas e preserva os comportamentos já caracterizados nos testes.
- **Atende (HU/CA):** HU-02, HU-03; nenhum CA testável definido; RN-1, RNF-01, RNF-02.
- **ADR:** ADR-02, ADR-03, ADR-04.
- **Arquivos:**
  - Alterar `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` somente para compatibilizar as assinaturas das portas criadas em T-13; preservar operações e instrumentação existentes.
  - Alterar `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`: cobrir as delegações de busca, cadastro com papel `USER`, alteração de autoridade, salvamento de papel e validação já observadas.
- **Pronto quando:** os testes passam e `UsersUseCase` não importa entidades JPA nem Spring Security.
- **Depende de:** T-13, T-14 e T-15.
- **Estimativa:** M.

### T-17 — Verificar a integração de busca para autenticação
- **Objetivo:** Confirmar que a borda de segurança consulta `UserDetailsLookupPort` e converte a conta e seus papéis para tipos Spring Security.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; nenhum CA testável definido; RN-1, RNF-01, RNF-02.
- **ADR:** ADR-01, ADR-02, ADR-03.
- **Arquivos:**
  - Alterar `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java`: verificar busca por e-mail e conversão de e-mail, senha e autoridades, incluindo mais de um papel.
  - Alterar `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` somente se necessário para compatibilizar com a porta de T-13; manter a conversão na borda de segurança.
- **Pronto quando:** o teste confirma a chamada à porta e as autoridades geradas; a dependência de Spring Security permanece fora de `domain` e `application`.
- **Depende de:** T-13 e T-14.
- **Estimativa:** P.

### T-18 — Verificar compatibilidade dos endpoints HTTP
- **Objetivo:** Reforçar a caracterização dos quatro endpoints sem alterar intencionalmente seus contratos.
- **Atende (HU/CA):** HU-01, HU-03; nenhum CA testável definido; RN-1, RNF-02.
- **ADR:** ADR-02.
- **Arquivos:**
  - Alterar `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`: verificar os mapeamentos `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, além dos resultados já cobertos.
  - Alterar `src/main/java/com/project/loginproject/resources/UsersResource.java` somente se necessário para compatibilizar tipos após a refatoração; não alterar rotas, DTOs ou fluxo JWT.
- **Pronto quando:** os testes verificam os quatro caminhos e os comportamentos cobertos não apresentam mudança intencional de contrato.
- **Depende de:** T-14, T-16 e T-17.
- **Estimativa:** M.

### T-19 — Verificar limites arquiteturais
- **Objetivo:** Testar os limites provisórios de isolamento descritos em ADR-03.
- **Atende (HU/CA):** HU-01, HU-02; nenhum CA testável definido; RNF-01.
- **ADR:** ADR-01, ADR-03.
- **Arquivos:**
  - Alterar `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java`: manter a verificação de imports proibidos em `domain` e `application`; acrescentar verificação de que `domain` não importa entidades e confirmar que os adaptadores implementam suas portas.
- **Pronto quando:** o teste falha diante de imports proibidos ou implementações ausentes e passa com os limites implementados.
- **Depende de:** T-12, T-14 e T-15.
- **Estimativa:** P.

### T-20 — Verificar composição e inicialização de papéis
- **Objetivo:** Confirmar a composição de `UsersOperations` com `UsersUseCase` e a inicialização dos papéis pela porta de entrada.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; nenhum CA testável definido; RN-1.
- **ADR:** ADR-04.
- **Arquivos:**
  - Alterar `src/test/java/com/project/loginproject/config/ConfigTests.java`: manter a verificação do salvamento de `ADMIN` e `USER`; acrescentar verificação da composição de `UsersOperations` com `UsersUseCase`.
  - Alterar `src/main/java/com/project/loginproject/config/config.java` somente se necessário para conectar os adaptadores; manter a inicialização dos papéis via `UsersOperations`, sem acesso direto a repositórios.
- **Pronto quando:** os testes confirmam a composição configurada e o salvamento dos dois papéis pela porta de entrada.
- **Depende de:** T-14, T-15 e T-16.
- **Estimativa:** M.

## Sequência e paralelismo

- **Onda 1:** T-12. A remoção da dependência do modelo é a base para as conversões.
- **Onda 2:** T-13, após T-12, para definir contratos antes das implementações.
- **Onda 3:** T-14 e T-15 podem ocorrer em paralelo: persistência e codificação implementam portas distintas.
- **Onda 4:** T-16, T-17 e T-19 podem ocorrer em paralelo após T-14 e T-15; T-17 depende também de T-13. T-19 verifica os limites implementados.
- **Onda 5:** T-18 após T-16 e T-17; T-20 após T-14, T-15 e T-16.
- **Fechamento:** executar a suíte completa após T-18, T-19 e T-20; corrigir falhas antes do PR.

## Pontos de atenção

- **Q-1 (suposição):** usar os critérios provisórios de ADR-03 para verificar limites hexagonais e SOLID; não declarar conformidade final como aprovada sem resposta de PO e TL.
- **Q-2 (suposição):** usar o comportamento atual observável como baseline proposta. Os testes deste plano não provam equivalência com uma execução anterior aprovada; cobrem caracterização da branch e devem comparar respostas, erros, efeitos de persistência e autenticação conforme a referência que vier a ser aprovada.
- **Q-3:** dados pessoais e restrições regulatórias não foram confirmados. Não introduzir campos persistidos nem novas categorias de dados, conforme RNF-03.
- **Persistência:** não alterar esquema, tabelas ou associação. A mudança em `RolesRepository` deve alinhar o tipo Java do ID ao campo `Integer` da entidade, sem migração ou alteração de tabela.
- **Segurança:** não registrar senhas, valores de conexão ou dados sensíveis nos testes e logs. Manter a codificação BCrypt através do adaptador e o fluxo de autenticação/JWT existente.
- **Compatibilidade:** preservar rotas, payloads, respostas e fluxo JWT conforme ADR-02 e RNF-02; não há feature flag prevista nas entradas.
- **Composição:** `config.config` já declara `UsersUseCase` como implementação de `UsersOperations`. A relação de arquivos não contém `UsersService`; confirmar durante a implementação que a branch não contém outra implementação antes de declarar removida a duplicidade de ADR-04.
- **Repositório:** as entradas identificam apenas `loginproject`; owner/repo e URL de clone não foram informados. Não há outra aplicação impactada.

## Passo a passo

1. **Preparar a branch e registrar a referência de teste.** Na raiz do repositório `loginproject`, criar uma branch de trabalho (nome sugerido: `CORE-3-refatoracao-hexagonal`, suposição) e executar `./mvnw test`. Registrar os resultados antes das alterações para comparação; essa execução caracteriza a branch atual, mas não comprova equivalência com uma baseline anterior aprovada (Q-2, suposição). **Verificar antes de seguir:** registrar quais testes passaram ou falharam e preservar essa evidência. **Arquivos alterados:** nenhum.

2. **T-12 — Isolar o modelo de domínio de entidades.** Em `src/main/java/com/project/loginproject/domain/model/UserAccount.java`, remover o import não utilizado de `com.project.loginproject.entities.Role`, mantendo campos, construtores e acesso a `UserRole`. Em `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java`, manter ou ajustar a cobertura dos campos e da cópia da lista de papéis. Executar `./mvnw -Dtest=UserAccountTests test`. **Verificar antes de seguir:** o teste passa e `UserAccount` não referencia entidades JPA. **Arquivos alterados:** os dois caminhos citados.

3. **T-13 — Definir as portas de saída.** Criar `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`, `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` e `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java`. Definir operações conforme o uso de `UsersUseCase`, `config.config` e `ImpUserDetailsService`; os contratos devem usar `UserAccount` e `UserRole`, sem expor entidades ou tipos Spring Security. **Verificar antes de seguir:** compilar os consumidores com `./mvnw -DskipTests compile`. **Dependência:** T-12.

4. **T-14 — Implementar o adaptador de persistência.** Criar `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` para implementar `UserPersistencePort` e `UserDetailsLookupPort`, usando `src/main/java/com/project/loginproject/repositories/UsersRepository.java` e `src/main/java/com/project/loginproject/repositories/RolesRepository.java`. Converter entre `UserAccount`/`UserRole` e `Users`/`Role`. Em `src/main/java/com/project/loginproject/entities/Users.java`, separar a entidade do modelo de domínio e preservar os mapeamentos existentes. Em `src/main/java/com/project/loginproject/entities/Role.java`, manter o mapeamento e remover a implementação de `GrantedAuthority` se não for necessária à persistência. Em `src/main/java/com/project/loginproject/repositories/RolesRepository.java`, alinhar o tipo do identificador ao `Integer` da entidade. Criar `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` para testar conversões e delegações. Executar `./mvnw -Dtest=JpaUserPersistenceAdapterTests test`. **Verificar antes de seguir:** testes cobrem usuário, papéis e operações; `tb_user`, `tb_role` e `usuarios_roles` permanecem inalterados. Não há migração prevista (RNF-02; ADR-02). **Dependência:** T-13.

5. **T-15 — Implementar o adaptador de hash.** Criar `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java`, implementando `PasswordHashPort` com o codificador Spring Security, e `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java` para verificar a delegação. Executar `./mvnw -Dtest=SpringPasswordHashAdapterTests test`. **Verificar antes de seguir:** o adaptador implementa a porta e o caso de uso não precisa importar nem instanciar tipos de codificação Spring Security. **Dependência:** T-13. **Paralelo:** pode ocorrer junto de T-14.

6. **T-16 — Ajustar e testar o caso de uso.** Em `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`, ajustar somente o necessário às portas e modelos definidos, mantendo operações, resultados observados e instrumentação existente. Em `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`, cobrir as delegações de busca, cadastro com papel padrão, atribuição de autoridade e salvamento, preservando a cobertura atual de senha e validação. Executar `./mvnw -Dtest=UsersUseCaseCompatibilityTests test`. **Verificar antes de seguir:** os testes passam e `UsersUseCase` não importa entidades JPA nem Spring Security. **Dependências:** T-13, T-14 e T-15.

7. **T-17 — Verificar a integração de autenticação.** Em `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`, ajustar apenas o necessário para usar `UserDetailsLookupPort` e converter `UserAccount`/`UserRole` para os tipos Spring Security na borda. Em `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java`, cobrir busca, e-mail, senha e autoridades. Executar `./mvnw -Dtest=ImpUserDetailsServiceTests test`. **Verificar antes de seguir:** o teste confirma a chamada à porta e a conversão das autoridades. **Dependências:** T-13 e T-14.

8. **T-18 — Verificar os contratos HTTP.** Em `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`, verificar os caminhos `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, incluindo resultados e delegações já observados. Alterar `src/main/java/com/project/loginproject/resources/UsersResource.java` somente se necessário para compatibilidade de tipos; não mudar rotas, DTOs, respostas intencionais nem fluxo JWT. Executar `./mvnw -Dtest=UsersResourceCompatibilityTests test`. **Verificar antes de seguir:** os quatro caminhos e os comportamentos cobertos passam sem mudança intencional de contrato (RNF-02; ADR-02). **Dependências:** T-14, T-16 e T-17.

9. **T-19 — Verificar limites arquiteturais.** Em `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java`, manter as verificações de imports proibidos em `domain` e `application`, acrescentar a proibição de dependência do domínio em entidades e verificar a implementação das portas por `JpaUserPersistenceAdapter` e `SpringPasswordHashAdapter`. Executar `./mvnw -Dtest=ArchitectureBoundaryTests test`. **Verificar antes de seguir:** os testes falham diante de dependências proibidas ou adaptadores ausentes e passam com os limites implementados (ADR-03; RNF-01). **Dependências:** T-12, T-14 e T-15. **Paralelo:** pode ocorrer junto de T-16 e T-17.

10. **T-20 — Verificar composição e inicialização.** Em `src/test/java/com/project/loginproject/config/ConfigTests.java`, confirmar a inicialização de `ADMIN` e `USER` pela porta e a composição de `UsersOperations` com `UsersUseCase`. Alterar `src/main/java/com/project/loginproject/config/config.java` somente se necessário para conectar os adaptadores; manter a inicialização via porta, sem acesso direto a repositórios. Executar `./mvnw -Dtest=ConfigTests test`. **Verificar antes de seguir:** testes confirmam a composição configurada e o salvamento dos dois papéis. **Dependências:** T-14, T-15 e T-16.

11. **Executar a verificação final antes do PR.** Após T-18, T-19 e T-20, executar `./mvnw test` e revisar o diff para confirmar que não houve alteração intencional das rotas, payloads, respostas, fluxo JWT ou esquema persistido. Se os testes de contexto exigirem MySQL, usar a configuração de teste disponível sem reproduzir valores de conexão em logs; a necessidade de instância MySQL é indicada no contexto da aplicação. **Verificar:** registrar o resultado da suíte completa e comparar com a evidência do passo 1; não afirmar equivalência com baseline aprovada sem essa referência (HU-03, RN-1; ADR-02; RNF-02). **Arquivos alterados:** os arquivos de produção e teste indicados nas T-12 a T-20. **Dependências:** T-18, T-19 e T-20.

## O que fazer e onde

O T-12 do rascunho não corresponde ao código consultado: `UserAccount.java` não importa nem referencia `entities.Role`. Não há mudança a fazer nesse arquivo; não criar uma alteração artificial para esse item.

| T-nn | arquivo (caminho real) | símbolo (classe, método, endpoint) | mudança exata |
|---|---|---|---|
| T-13 | `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java` **(novo; pacote `com.project.loginproject.application.port.out`; usar `UsersOperations.java` como modelo de interface)** | `UserPersistencePort` | Declarar operações com modelos do núcleo: `UserAccount findByEmail(String email)`, `UserAccount findByPassword(String password)`, `Boolean existsByEmail(String email)`, `Optional<UserRole> findRoleByName(String name)`, `UserAccount save(UserAccount user)` e `UserRole saveRole(UserRole role)` (suposição, com base nos consumidores consultados). |
| T-13 | `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` **(novo; mesmo pacote; usar `UsersOperations.java` como modelo)** | `UserDetailsLookupPort` | Declarar `UserAccount findByEmail(String email)` para a busca usada por `ImpUserDetailsService` (suposição). |
| T-13 | `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java` **(novo; mesmo pacote; usar `UsersOperations.java` como modelo)** | `PasswordHashPort` | Declarar `String encode(String rawPassword)` para a codificação solicitada por `UsersUseCase` (suposição). |
| T-14 | `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` **(novo; pacote `com.project.loginproject.adapters.out.persistence`; usar `src/main/java/com/project/loginproject/repositories/UsersRepository.java` como modelo de acesso Spring Data)** | `JpaUserPersistenceAdapter` | Implementar `UserPersistencePort` e `UserDetailsLookupPort`. Injetar `UsersRepository` e `RolesRepository`; implementar as buscas, verificação de e-mail e salvamentos definidos em T-13; converter campos e papéis entre `UserAccount`/`UserRole` e `Users`/`Role`. |
| T-14 | `src/main/java/com/project/loginproject/entities/Users.java` | `Users` | Remover a dependência de Spring Security da entidade: retirar `implements UserDetails`, imports e métodos exclusivamente necessários a essa interface (`getAuthorities`, `getUsername` e métodos de estado da conta), preservando campos, getters/setters e mapeamentos JPA. |
| T-14 | `src/main/java/com/project/loginproject/entities/Role.java` | `Role` | Remover `implements GrantedAuthority`, o import correspondente e `getAuthority()`. Preservar campos, associação JPA e mapeamento `tb_role`; a conversão para autoridade Spring Security permanece em `ImpUserDetailsService`. |
| T-14 | `src/main/java/com/project/loginproject/repositories/RolesRepository.java` | `RolesRepository` | Alterar a declaração de `JpaRepository<Role, String>` para `JpaRepository<Role, Integer>`, alinhando o identificador ao campo `Role.id`. |
| T-14 | `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` **(novo; pacote `com.project.loginproject.adapters.out.persistence`; usar `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` como modelo de teste com Mockito)** | testes de `JpaUserPersistenceAdapter` | Testar conversões entre modelos e entidades e delegações a `UsersRepository`/`RolesRepository` para busca por e-mail e senha, existência de e-mail, busca/salvamento de papel e salvamento de usuário. |
| T-15 | `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` **(novo; pacote `com.project.loginproject.adapters.out.security`; usar `src/main/java/com/project/loginproject/security/WebSecurityConfig.java` como referência para `PasswordEncoder`)** | `SpringPasswordHashAdapter` | Implementar `PasswordHashPort` e delegar `encode(String rawPassword)` ao `PasswordEncoder` injetado. A disponibilidade do bean codificador é uma suposição; reutilizar o bean `passwordEncoder()` existente em `WebSecurityConfig`. |
| T-15 | `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java` **(novo; pacote `com.project.loginproject.adapters.out.security`; usar `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java` como modelo)** | teste de `SpringPasswordHashAdapter` | Verificar que `encode` delega ao codificador injetado e devolve o resultado recebido. |
| T-16 | `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` | `UsersUseCase` | Ajustar apenas incompatibilidades de assinatura com as portas de T-13. Manter as operações, as chamadas a `Observability.observe`, a atribuição do papel `USER`, a codificação via `PasswordHashPort` e os comportamentos existentes. Não adicionar imports de Spring Security nem de entidades JPA. |
| T-16 | `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` | `UsersUseCaseCompatibilityTests` | Manter os testes existentes e cobrir também a delegação de busca por e-mail, o resultado de `findRoleByName` ausente e o tratamento de falha em `setAuthorities`, sem alterar os resultados observados sem evidência de baseline aprovada. |
| T-17 | `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` | `loadUserByUsername(String login)` | Manter a consulta a `UserDetailsLookupPort` e a conversão de `UserAccount`/`UserRole` para `User`/`SimpleGrantedAuthority`. Corrigir a ordem da verificação de `usuario == null`, se aplicável, para verificar antes de acessar seus papéis; preservar o tipo de erro já previsto no método. |
| T-17 | `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java` | `T08_loadUserConvertsCoreModel` | Ampliar a cobertura para mais de um papel e verificar que cada papel vira uma autoridade; acrescentar caso de usuário ausente verificando `UsernameNotFoundException`. |
| T-18 | `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` | testes de `UsersResource` | Manter os testes existentes e acrescentar verificação dos mapeamentos `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, além dos contratos de resposta e erros já caracterizados. |
| T-18 | `src/main/java/com/project/loginproject/resources/UsersResource.java` | `UsersResource` | Alterar somente se necessário para compatibilizar os tipos após T-14/T-16. Preservar as quatro rotas, DTOs, chamadas a `AuthenticationManager` e geração do JWT. |
| T-19 | `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` | `T11_corePackagesDoNotImportFrameworks` | Além dos imports proibidos já verificados, incluir a proibição de imports de `com.project.loginproject.entities` nos pacotes `domain` e `application`. |
| T-19 | `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` | `T11_useCaseAndAdaptersUsePorts` | Manter as verificações existentes de uso das portas e presença textual dos adaptadores; reforçar que os adaptadores implementam as portas esperadas e que os arquivos de porta existem. |
| T-20 | `src/test/java/com/project/loginproject/config/ConfigTests.java` | `ConfigTests` | Acrescentar teste que chama `config.usersOperations(...)` com portas mockadas e verifica que o objeto retornado é `UsersUseCase`; manter o teste que confirma o salvamento de `ADMIN` e `USER` pela porta. |
| T-20 | `src/main/java/com/project/loginproject/config/config.java` | `usersOperations(...)`, `initializeRoles(...)` | Alterar somente se a composição precisar conectar os adaptadores. Preservar a composição de `UsersUseCase` com `UsersOperations` e a inicialização dos papéis via porta, sem acesso direto a repositórios. |
