# Implementation Plan · CORE-3

## Tarefas

> Todas as tarefas ocorrem no repositório `loginproject`. Não há critérios de aceite (CA) aprovados; os critérios verificáveis abaixo usam as propostas de ADR-02 e ADR-03 como suposições.

- **T-01 — Registrar a baseline observável.**  
  **Objetivo:** caracterizar, antes da refatoração, os resultados observáveis das operações existentes e das quatro rotas de `UsersResource`: cadastro, autenticação, consulta por e-mail e alteração de autoridade. Obter as respostas, erros e efeitos executando o código atual, sem presumir resultados.  
  **Atende:** HU-03, RN-1; CA não definidos.  
  **ADR:** ADR-02.  
  **Arquivos:** criar `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`; criar `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`.  
  **Pronto quando:** os testes registram a baseline observada para as quatro rotas e operações relevantes, incluindo respostas, erros e efeitos de persistência/autenticação; nenhum resultado esperado é inventado (suposição).  
  **Depende de:** nenhuma.  
  **Estimativa:** M.

- **T-02 — Criar modelos independentes de framework.**  
  **Objetivo:** criar `UserAccount` com os dados necessários aos fluxos atuais de usuário e `UserRole` com os dados de papel, sem dependências de Spring, JPA, Jakarta Persistence ou Spring Security. Os campos devem representar os dados observados em `Users` e `Role`, sem introduzir dados novos.  
  **Atende:** HU-01, HU-02; CA não definidos; RN-1, RNF-01.  
  **ADR:** ADR-01, ADR-03.  
  **Arquivos:** criar `src/main/java/com/project/loginproject/domain/model/UserAccount.java`; criar `src/main/java/com/project/loginproject/domain/model/UserRole.java`; criar `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java`; criar `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`.  
  **Pronto quando:** os modelos compilam sem imports dos frameworks proibidos e os testes verificam os dados necessários aos fluxos existentes.  
  **Depende de:** T-01.  
  **Estimativa:** M.

- **T-03 — Definir as portas com tipos do núcleo.**  
  **Objetivo:** atualizar `UsersOperations` para não expor entidades ou DTOs de borda e criar portas de saída distintas para persistência, busca usada na autenticação e codificação de senha. Manter operações equivalentes às atuais: busca, validação de campos, verificação de e-mail, salvamento, alteração de autoridade e salvamento de papel. `UsersUseCase` e `ImpUserDetailsService` já referenciam portas de saída que não constam nos arquivos fornecidos; completar os contratos nos caminhos propostos.  
  **Atende:** HU-01, HU-02; CA não definidos; RNF-01.  
  **ADR:** ADR-01, ADR-03.  
  **Arquivos:** alterar `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`; criar `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`; criar `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java`; criar `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java`.  
  **Pronto quando:** os contratos usam modelos/valores do núcleo, não expõem `Users`, `Role`, `SetAuthoritiesDTO` nem tipos de framework, e cada porta contém somente operações da capacidade que representa.  
  **Depende de:** T-02.  
  **Estimativa:** M.

- **T-04 — Implementar o adaptador de persistência.**  
  **Objetivo:** criar `JpaUserPersistenceAdapter` para implementar as portas de persistência e busca, convertendo entre `UserAccount`/`UserRole` e `Users`/`Role`. Usar `UsersRepository` e `RolesRepository`, preservando os mapeamentos existentes de `tb_user`, `tb_role` e `usuarios_roles`.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01, RNF-02.  
  **ADR:** ADR-01, ADR-02, ADR-03.  
  **Arquivos:** criar `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java`; criar `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java`; usar como dependências existentes `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java`, `src/main/java/com/project/loginproject/entities/Users.java` e `src/main/java/com/project/loginproject/entities/Role.java`, sem alterar seus mapeamentos.  
  **Pronto quando:** testes verificam conversões e delegações necessárias aos fluxos da baseline; não há alteração intencional de tabelas, associações ou dados persistidos.  
  **Depende de:** T-03.  
  **Estimativa:** G.

- **T-05 — Isolar a codificação de senha.**  
  **Objetivo:** criar `SpringPasswordHashAdapter` para implementar `PasswordHashPort` usando o `PasswordEncoder` configurado em `WebSecurityConfig`, retirando do núcleo a responsabilidade de codificação BCrypt.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01.  
  **ADR:** ADR-01, ADR-03.  
  **Arquivos:** criar `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java`; criar `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java`; consultar `src/main/java/com/project/loginproject/security/WebSecurityConfig.java`.  
  **Pronto quando:** o adaptador implementa `PasswordHashPort`, usa o codificador Spring configurado e os testes confirmam a delegação.  
  **Depende de:** T-03.  
  **Estimativa:** P.

- **T-06 — Refatorar `UsersUseCase` para coordenar portas e modelos.**  
  **Objetivo:** manter `UsersUseCase` como implementação de `UsersOperations` e substituir suas dependências de entidades, DTOs e Spring Security por modelos e portas. Preservar os resultados e a sequência observados em T-01 para busca, cadastro, alteração de autoridade e salvamento de papéis.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01.  
  **ADR:** ADR-01, ADR-02, ADR-03, ADR-04.  
  **Arquivos:** alterar `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`; atualizar `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`.  
  **Pronto quando:** `UsersUseCase` não importa entidades JPA nem Spring Security, delega codificação à `PasswordHashPort` e passa os testes de compatibilidade atualizados com os contratos novos.  
  **Depende de:** T-03, T-04, T-05.  
  **Estimativa:** G.

- **T-07 — Adaptar `UsersResource` sem alterar o contrato HTTP.**  
  **Objetivo:** manter `UsersResource` como adaptador HTTP e mapear os dados de entrada e saída para tipos da borda e modelos usados por `UsersOperations`. Preservar as rotas atuais e o fluxo de `signin` com `AuthenticationManager` e `JWTGenerator`; definir os DTOs a partir dos resultados observados em T-01 (suposição).  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-02.  
  **ADR:** ADR-01, ADR-02, ADR-03.  
  **Arquivos:** alterar `src/main/java/com/project/loginproject/resources/UsersResource.java`; criar `src/main/java/com/project/loginproject/dto/UserAccountRequestDTO.java`; criar `src/main/java/com/project/loginproject/dto/UserAccountResponseDTO.java`; atualizar `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`; manter como DTOs existentes `src/main/java/com/project/loginproject/dto/LoginDto.java`, `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java` e `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java`.  
  **Pronto quando:** os testes confirmam equivalência com a baseline nos caminhos, payloads e respostas; `UsersResource` não passa nem retorna entidades JPA pela porta de entrada.  
  **Depende de:** T-06.  
  **Estimativa:** G.

- **T-08 — Adaptar a busca de usuário para autenticação.**  
  **Objetivo:** alterar `ImpUserDetailsService` para buscar pelo `UserDetailsLookupPort` e converter o resultado em tipos Spring Security somente na borda. Preservar o comportamento observado em T-01.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01, RNF-02.  
  **ADR:** ADR-01, ADR-02, ADR-03.  
  **Arquivos:** alterar `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`; criar `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java`.  
  **Pronto quando:** os testes verificam a consulta pela porta e a conversão para `UserDetails`; o serviço não consulta repositórios nem entidades JPA diretamente.  
  **Depende de:** T-03, T-04.  
  **Estimativa:** M.

- **T-09 — Inicializar papéis pela porta de entrada.**  
  **Objetivo:** alterar `config.run` para salvar `ADMIN` e `USER` usando `UsersOperations` e `UserRole`, sem acesso direto a repositórios ou entidades JPA na configuração. Preservar os valores atuais dos papéis observados em `config.run`.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01.  
  **ADR:** ADR-01, ADR-02, ADR-03.  
  **Arquivos:** alterar `src/main/java/com/project/loginproject/config/config.java`; criar `src/test/java/com/project/loginproject/config/ConfigTests.java`.  
  **Pronto quando:** os testes confirmam a inicialização dos dois papéis pela porta e `config` não importa entidades JPA ou repositórios.  
  **Depende de:** T-06.  
  **Estimativa:** P.

- **T-10 — Remover a implementação delegadora redundante.**  
  **Objetivo:** aplicar ADR-04 removendo `UsersService`, que implementa `UsersOperations` e delega para outra instância do mesmo contrato; manter `UsersUseCase` como implementação da porta.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1.  
  **ADR:** ADR-04.  
  **Arquivos:** excluir `src/main/java/com/project/loginproject/services/UsersService.java`; revisar e, se necessário, alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`.  
  **Pronto quando:** `UsersUseCase` é a única implementação de `UsersOperations`, não há referências restantes a `UsersService` e o teste de contexto confirma a inicialização sem ambiguidade de injeção.  
  **Depende de:** T-06, T-07, T-08, T-09.  
  **Estimativa:** P.

- **T-11 — Verificar compatibilidade e limites arquiteturais.**  
  **Objetivo:** adicionar testes para os limites provisórios de ADR-03 e executar a suíte de compatibilidade e de contexto após a integração das mudanças.  
  **Atende:** HU-01, HU-02, HU-03; CA não definidos; RN-1, RNF-01, RNF-02.  
  **ADR:** ADR-02, ADR-03.  
  **Arquivos:** criar `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java`; alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`; ajustar, se necessário, os testes de compatibilidade e adaptadores criados em T-01, T-04, T-05, T-08 e T-09.  
  **Pronto quando:** a suíte passa; os testes confirmam ausência de imports dos frameworks proibidos em `domain` e `application`, uso das portas para persistência e codificação de senha e equivalência com a baseline de T-01 (suposição).  
  **Depende de:** T-10.  
  **Estimativa:** M.

## Sequência e paralelismo

- **Onda 1:** T-01, para registrar a baseline antes das mudanças.
- **Onda 2:** T-02 e, em paralelo, preparação dos testes de caracterização de T-01 caso sejam executáveis independentemente. T-02 precisa estar concluída antes de T-03.
- **Onda 3:** T-03. Depois dela, T-04 e T-05 podem ocorrer em paralelo: persistência e codificação são adaptadores distintos.
- **Onda 4:** T-06, após T-03, T-04 e T-05.
- **Onda 5:** T-07, T-08 e T-09 podem ocorrer em paralelo após T-06; cada uma adapta uma borda distinta.
- **Onda 6:** T-10, após integração das alterações anteriores.
- **Onda 7:** T-11, como verificação final antes do PR.

## Pontos de atenção

- **Q-1 (suposição):** usar os critérios provisórios do ADR-03 para avaliar isolamento, responsabilidade única, extensibilidade, substituição de implementações e segregação de portas. Não declarar conformidade se os testes de limites não passarem.
- **Q-2 (suposição):** a baseline é o comportamento atual observado, com respostas, erros, efeitos de persistência e autenticação. Não há CA aprovados nem evidência de baseline fornecida; T-01 deve obtê-la antes de alterar o comportamento.
- **Q-3 (suposição):** não introduzir novos campos persistidos ou categorias de dados; não presumir conformidade regulatória.
- **Compatibilidade:** preservar as quatro rotas, payloads e respostas observados, o fluxo JWT e o esquema existente, conforme ADR-02 e RNF-02. O conteúdo JSON exato dos novos DTOs deve ser definido a partir de T-01, não presumido.
- **Migrações:** não previstas; não alterar entidades/mapeamentos nem tabelas e associações existentes.
- **Segurança:** manter `AuthenticationManager`, `JWTGenerator`, `WebSecurityConfig` e o fluxo de autenticação na borda. Codificação BCrypt fica no adaptador `SpringPasswordHashAdapter`.
- **Código existente:** `UsersUseCase` já referencia `UserPersistencePort` e `ImpUserDetailsService` já referencia `UserDetailsLookupPort`; esses tipos não constam nos arquivos fornecidos e devem ser criados em T-03. `pom.xml` confirma Spring Boot 3.0.9, divergente dos 3.0.2 mencionados em `architecture.md`; esta demanda não propõe atualização de versão.
- **Falha potencial a observar:** em `UsersUseCase`, `Optional.of(...)` envolve resultados de busca e pode falhar para valores nulos. T-01 registra o comportamento atual; não alterar essa semântica sem evidência de baseline e sem preservar RN-1.

## Passo a passo

1. **Preparação — antes de T-01.** Crie uma branch de trabalho, por exemplo, `feature/CORE-3-test` (`git switch -c feature/CORE-3-test`). Confirme que Java 17 está disponível e que o MySQL configurado em `src/main/resources/application.properties` está acessível para os testes que dependam de banco. Use uma base descartável ou de teste; não altere dados de produção. **Arquivos alterados:** nenhum; `application.properties` é apenas referência de configuração. **Verifique antes de seguir:** branch ativa, Java 17 e banco de teste disponível.

2. **T-01 — Registrar a baseline.** Crie testes de caracterização para as quatro rotas e os fluxos de operações, usando o comportamento atual como referência (suposição, ADR-02). Execute `./mvnw -Dtest=UsersResourceCompatibilityTests,UsersUseCaseCompatibilityTests test` (Windows: `mvnw.cmd -Dtest=UsersResourceCompatibilityTests,UsersUseCaseCompatibilityTests test`). **Arquivos:** criar `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` e `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`. **Verifique antes de seguir:** os testes registram respostas, erros e efeitos observados sem fixar resultados não medidos.

3. **T-02 — Criar os modelos do núcleo.** Implemente `UserAccount` e `UserRole` sem dependências de framework e cubra seus dados e conversões básicas com testes. Execute `./mvnw -Dtest=UserAccountTests,UserRoleTests test`. **Arquivos:** criar `src/main/java/com/project/loginproject/domain/model/UserAccount.java`, `src/main/java/com/project/loginproject/domain/model/UserRole.java`, `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java` e `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`. **Verifique antes de seguir:** os testes passam e os modelos não importam Spring, JPA, Jakarta Persistence ou Spring Security (ADR-03).

4. **T-03 — Definir as portas.** Atualize `UsersOperations` para usar modelos e valores da aplicação; crie portas específicas para persistência, busca de autenticação e codificação de senha. Execute `./mvnw -DskipTests compile`. **Arquivos:** alterar `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`; criar `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`, `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` e `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java`. **Verifique antes de seguir:** compilação passa e os contratos não expõem entidades, DTOs de borda ou tipos de framework.

5. **T-04 — Implementar o adaptador de persistência.** Crie `JpaUserPersistenceAdapter` com conversão entre modelos e entidades, mantendo os mapeamentos e efeitos observáveis da baseline. Execute `./mvnw -Dtest=JpaUserPersistenceAdapterTests test`. **Arquivos:** criar `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` e `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java`. Use, sem alterar seus mapeamentos, `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java`, `src/main/java/com/project/loginproject/entities/Users.java` e `src/main/java/com/project/loginproject/entities/Role.java`. **Verifique antes de seguir:** testes cobrem conversões e delegações necessárias, sem alteração intencional de tabelas ou associações.

6. **T-05 — Isolar a codificação de senha.** Crie `SpringPasswordHashAdapter` como implementação de `PasswordHashPort`. Execute `./mvnw -Dtest=SpringPasswordHashAdapterTests test`. **Arquivos:** criar `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` e `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java`; confira a configuração existente em `src/main/java/com/project/loginproject/security/WebSecurityConfig.java`, sem alterá-la salvo necessidade comprovada. **Verifique antes de seguir:** o adaptador delega ao codificador Spring configurado e a codificação não permanece no núcleo.

7. **T-06 — Refatorar `UsersUseCase`.** Faça o caso de uso implementar `UsersOperations` usando modelos e portas; preserve a sequência e os resultados observados na baseline. Execute `./mvnw -Dtest=UsersUseCaseCompatibilityTests test`. **Arquivos:** alterar `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` e `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`. **Verifique antes de seguir:** os testes passam, a codificação usa `PasswordHashPort` e o caso de uso não importa Spring Security nem entidades JPA (ADR-03).

8. **T-07 — Adaptar o HTTP.** Atualize `UsersResource` e introduza DTOs de borda que reproduzam os payloads e respostas medidos em T-01 (suposição). Preserve as quatro rotas e o fluxo de `signin` com `AuthenticationManager` e `JWTGenerator`. Execute `./mvnw -Dtest=UsersResourceCompatibilityTests test`. **Arquivos:** alterar `src/main/java/com/project/loginproject/resources/UsersResource.java` e `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`; criar `src/main/java/com/project/loginproject/dto/UserAccountRequestDTO.java` e `src/main/java/com/project/loginproject/dto/UserAccountResponseDTO.java`. Preserve os DTOs de autenticação e autoridades em `src/main/java/com/project/loginproject/dto/LoginDto.java`, `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java` e `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java`. **Verifique antes de seguir:** rotas, payloads e respostas correspondem à baseline, e o caso de uso não recebe nem retorna entidades JPA.

9. **T-08 — Adaptar a busca de autenticação.** Atualize `ImpUserDetailsService` para consultar `UserDetailsLookupPort` e converter o resultado na borda Spring Security. Execute `./mvnw -Dtest=ImpUserDetailsServiceTests test`. **Arquivos:** alterar `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`; criar `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java`. **Verifique antes de seguir:** os testes passam e o serviço não consulta diretamente entidades ou repositórios JPA.

10. **T-09 — Encaminhar a inicialização de papéis pela porta.** Atualize `config.run` para inicializar `ADMIN` e `USER` usando `UsersOperations` e `UserRole`. Execute `./mvnw -Dtest=ConfigTests test`. **Arquivos:** alterar `src/main/java/com/project/loginproject/config/config.java`; criar `src/test/java/com/project/loginproject/config/ConfigTests.java`. **Verifique antes de seguir:** os testes confirmam a inicialização dos dois papéis sem acesso direto a repositórios ou entidades JPA na configuração.

11. **T-10 — Remover a implementação delegadora.** Exclua `UsersService` após integrar as adaptações e confirme que `UsersUseCase` é a única implementação de `UsersOperations`. Execute `./mvnw -Dtest=LoginprojectApplicationTests test`. **Arquivos:** excluir `src/main/java/com/project/loginproject/services/UsersService.java`; revisar e, se necessário, alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`. **Verifique antes de seguir:** o contexto inicia sem ambiguidade de injeção e não há referências restantes a `UsersService` (ADR-04).

12. **T-11 — Verificação final.** Adicione e execute as verificações de limites arquiteturais e rode a suíte completa: `./mvnw clean verify` (Windows: `mvnw.cmd clean verify`). **Arquivos:** criar `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java`; alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`; ajustar, se necessário, os testes de T-01, T-04, T-05, T-08 e T-09. **Verifique antes do PR:** todos os testes passam, os limites provisórios de ADR-03 são respeitados e os resultados observáveis continuam equivalentes à baseline de T-01 (suposição, ADR-02).

## O que fazer e onde

| T-nn | arquivo (caminho real) | símbolo (classe, método, endpoint) | mudança exata |
|---|---|---|---|
| T-01 | `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` | `UsersResourceCompatibilityTests` | Criar testes de caracterização para `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Registrar respostas, erros e efeitos observados antes da refatoração, sem inventar resultados esperados. Novo arquivo no pacote `com.project.loginproject.resources`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-01 | `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` | `UsersUseCaseCompatibilityTests` | Criar testes de caracterização das operações atuais de busca, cadastro, alteração de autoridade e salvamento de papéis, registrando resultados e efeitos observados. Novo arquivo no pacote `com.project.loginproject.application.usecase`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-02 | `src/main/java/com/project/loginproject/domain/model/UserAccount.java` | `UserAccount` | Criar modelo independente de frameworks para representar os dados de usuário observados em `Users`: id, nome, idade, e-mail, senha e papéis; não incluir `passwordConfirm` no domínio (suposição). Novo arquivo no pacote `com.project.loginproject.domain.model`; usar `Users.java` como referência para os dados existentes. |
| T-02 | `src/main/java/com/project/loginproject/domain/model/UserRole.java` | `UserRole` | Criar modelo independente de frameworks para representar id e nome do papel observados em `Role`. Novo arquivo no pacote `com.project.loginproject.domain.model`; usar `Role.java` como referência para os dados existentes. |
| T-02 | `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java` | `UserAccountTests` | Criar testes dos dados e operações dos modelos necessários aos fluxos atuais, sem imports de Spring, JPA, Jakarta Persistence ou Spring Security. Novo arquivo no pacote `com.project.loginproject.domain.model`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-02 | `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java` | `UserRoleTests` | Criar testes dos dados do papel e confirmar que o modelo não depende de frameworks. Novo arquivo no pacote `com.project.loginproject.domain.model`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-03 | `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java` | `UsersOperations` | Substituir parâmetros e retornos `Users`, `Role` e `SetAuthoritiesDTO` por `UserAccount`, `UserRole` e valores/comandos do núcleo; manter capacidades equivalentes às operações atuais: busca, validação de campos, verificação de e-mail, salvamento, alteração de autoridade e salvamento de papel (suposição). |
| T-03 | `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java` | `UserPersistencePort` | Criar contrato independente de frameworks para persistir e consultar usuários e papéis. Definir operações equivalentes às chamadas observadas em `UsersUseCase`: busca por e-mail e senha, existência por e-mail, salvamento de usuário, busca de papel por nome e salvamento de papel (suposição). Novo arquivo no pacote `com.project.loginproject.application.port.out`; usar `UsersOperations.java` como referência para a declaração de contrato. |
| T-03 | `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` | `UserDetailsLookupPort` | Criar contrato independente de frameworks para buscar por e-mail o usuário e seus papéis, usando modelos do núcleo (suposição). Novo arquivo no pacote `com.project.loginproject.application.port.out`; usar `UsersOperations.java` como referência para a declaração de contrato. |
| T-03 | `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java` | `PasswordHashPort` | Criar contrato independente de frameworks para codificar uma senha e devolver seu hash (suposição). Novo arquivo no pacote `com.project.loginproject.application.port.out`; usar `UsersOperations.java` como referência para a declaração de contrato. |
| T-04 | `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` | `JpaUserPersistenceAdapter` | Criar adaptador que implemente as portas de persistência e busca; delegar a `UsersRepository` e `RolesRepository` e converter `UserAccount`/`UserRole` para `Users`/`Role` e vice-versa. Preservar os mapeamentos existentes. Novo arquivo no pacote `com.project.loginproject.adapters.out.persistence`; usar `UsersRepository.java` e `RolesRepository.java` como referência para as chamadas de repositório. |
| T-04 | `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` | `JpaUserPersistenceAdapterTests` | Criar testes de conversão e delegação do adaptador para as operações necessárias à baseline. Novo arquivo no pacote `com.project.loginproject.adapters.out.persistence`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-05 | `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` | `SpringPasswordHashAdapter` | Criar adaptador de `PasswordHashPort` que delegue a codificação a `PasswordEncoder`, usando o codificador BCrypt configurado em `WebSecurityConfig.passwordEncoder()`. Novo arquivo no pacote `com.project.loginproject.adapters.out.security`; usar `WebSecurityConfig.java` como referência para o tipo e a configuração do codificador. |
| T-05 | `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java` | `SpringPasswordHashAdapterTests` | Criar testes que verifiquem a delegação ao codificador recebido pelo adaptador. Novo arquivo no pacote `com.project.loginproject.adapters.out.security`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-06 | `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` | `UsersUseCase` | Remover imports e uso de `Users`, `Role`, `SetAuthoritiesDTO`, `BCryptPasswordEncoder`, `PasswordEncoder` e tipos Spring Security. Implementar `UsersOperations` com modelos e portas; delegar hash a `PasswordHashPort`; manter a sequência e os resultados observados para busca, cadastro, alteração de autoridade e salvamento de papéis. |
| T-06 | `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` | `UsersUseCaseCompatibilityTests` | Atualizar os testes de caracterização para os contratos e modelos novos, preservando as verificações da baseline de T-01. |
| T-07 | `src/main/java/com/project/loginproject/resources/UsersResource.java` | `UsersResource.insert`, `UsersResource.login`, `UsersResource.RequestUsers`, `UsersResource.setAuthorities` | Manter os quatro mapeamentos atuais e os fluxos de autenticação com `AuthenticationManager` e `JWTGenerator`. Mapear os DTOs HTTP para os tipos aceitos por `UsersOperations` e mapear seus resultados para respostas HTTP compatíveis com T-01; não passar entidades JPA pela porta. |
| T-07 | `src/main/java/com/project/loginproject/dto/UserAccountRequestDTO.java` | `UserAccountRequestDTO` | Criar DTO HTTP para os campos necessários ao cadastro, reproduzindo o payload observado em T-01 (suposição). Novo arquivo no pacote `com.project.loginproject.dto`; usar `LoginDto.java` como referência para DTOs de entrada. |
| T-07 | `src/main/java/com/project/loginproject/dto/UserAccountResponseDTO.java` | `UserAccountResponseDTO` | Criar DTO HTTP para a resposta de consulta, reproduzindo os campos e a serialização observados em T-01 (suposição). Novo arquivo no pacote `com.project.loginproject.dto`; usar `AuthResponseDTO.java` como referência para DTOs de resposta. |
| T-07 | `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` | `UsersResourceCompatibilityTests` | Atualizar os testes para verificar que caminhos, payloads, respostas e erros continuam compatíveis com a baseline de T-01. |
| T-08 | `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` | `ImpUserDetailsService.loadUserByUsername` | Consultar `UserDetailsLookupPort` e converter `UserAccount`/`UserRole` para `UserDetails` e `GrantedAuthority` na borda Spring Security. Remover o acesso direto a `Users` e `Role`; preservar mensagem e comportamento de usuário não encontrado observados em T-01. |
| T-08 | `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java` | `ImpUserDetailsServiceTests` | Criar testes da consulta pela porta, conversão para `UserDetails` e caminho de usuário não encontrado. Novo arquivo no pacote `com.project.loginproject.security`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-09 | `src/main/java/com/project/loginproject/config/config.java` | `config.run` | Substituir a criação e o salvamento de `Role` por `UserRole` e chamada à porta de entrada `UsersOperations`; manter os nomes `ADMIN` e `USER` e os ids observados no código. Remover imports de entidades e tipos de persistência. |
| T-09 | `src/test/java/com/project/loginproject/config/ConfigTests.java` | `ConfigTests` | Criar testes que confirmem a inicialização dos papéis `ADMIN` e `USER` pela porta de entrada. Novo arquivo no pacote `com.project.loginproject.config`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-10 | `src/main/java/com/project/loginproject/services/UsersService.java` | `UsersService` | Excluir a implementação delegadora de `UsersOperations`, mantendo `UsersUseCase` como implementação da porta (suposição do ADR-04). |
| T-10 | `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` | `LoginprojectApplicationTests.TA_07_contextLoads` | Manter o teste de inicialização e ajustá-lo para confirmar que o contexto inicia com uma única implementação de `UsersOperations`, sem ambiguidade de injeção. |
| T-11 | `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` | `ArchitectureBoundaryTests` | Criar testes de limites que verifiquem ausência de imports Spring Web, Spring Data JPA, Jakarta Persistence e Spring Security em `domain` e `application`, e dependência de portas para persistência e hash. Novo arquivo no pacote `com.project.loginproject.architecture`; usar `LoginprojectApplicationTests.java` como referência para a estrutura de testes. |
| T-11 | `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` | `LoginprojectApplicationTests.TA_07_contextLoads` | Integrar ao teste de contexto a verificação de inicialização após a remoção de `UsersService`; manter as verificações de compatibilidade e limites nos testes dedicados das tarefas anteriores. |
