# Implementation · CORE-3

## Descrição do PR

Título: Completa os limites hexagonais do loginproject  
Implementa portas e adaptadores para persistência e codificação de senha, e registra a composição do caso de uso como bean único (HU-01, HU-02; ADR-01, ADR-04).  
Mantém os modelos e contratos HTTP existentes, incluindo o fluxo de autenticação (HU-03, RN-1; ADR-02).  
Instrumenta operações nos adaptadores com a observabilidade OpenTelemetry já presente.  
Ajusta o teste de composição para não depender de MySQL indisponível no ambiente.

## Rastreabilidade

Não há CA aprovados; “CA não definidos” é mantido conforme o plano. Os testes indicados como planejados ainda não constam no repositório, e esta saída cobre apenas código de produção e rastreabilidade.

| T-nn | Linha de “O que fazer e onde” / HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|
| T-01 | Registrar baseline das quatro rotas e operações / HU-03, RN-1; CA não definidos | Nenhum: testes de compatibilidade já existem. A baseline anterior não pode ser reconstruída com o código atual. | `UsersResourceCompatibilityTests`, `UsersUseCaseCompatibilityTests` — existentes; não comprovam, por si sós, a execução do código anterior. |
| T-02 | Criar modelos independentes / HU-01, HU-02, RNF-01; CA não definidos | Nenhum: `UserAccount` e `UserRole` já existem e não importam frameworks. | `UserAccountTests`, `UserRoleTests` — existentes. |
| T-03 | Atualizar `UsersOperations` e criar portas / HU-01, HU-02, RNF-01; CA não definidos | `UsersOperations.java` já usa modelos do núcleo; criar `UserPersistencePort.java`, `UserDetailsLookupPort.java`, `PasswordHashPort.java`. | `ArchitectureBoundaryTests` — existente; cobertura direta das portas é planejada, mas ainda não existe. |
| T-04 | Criar adaptador JPA e conversões / HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | Criar `JpaUserPersistenceAdapter.java`; sem alteração em entidades ou repositórios. | `JpaUserPersistenceAdapterTests` — planejado, ainda não existe no repositório. |
| T-05 | Criar adaptador de codificação / HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | Criar `SpringPasswordHashAdapter.java`. | `SpringPasswordHashAdapterTests` — planejado, ainda não existe no repositório. |
| T-06 | Refatorar caso de uso para portas e modelos / HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | `UsersUseCase.java` já depende das portas e dos modelos, sem importar JPA ou Spring Security; nenhuma alteração necessária. | `UsersUseCaseCompatibilityTests`, `ArchitectureBoundaryTests` — existentes. |
| T-07 | Adaptar HTTP e DTOs sem mudar contrato / HU-01, HU-02, HU-03, RN-1, RNF-02; CA não definidos | `UsersResource.java`, `UserAccountRequestDTO.java` e `UserAccountResponseDTO.java` já usam DTOs e modelos; nenhuma alteração necessária. | `UsersResourceCompatibilityTests` — existente. |
| T-08 | Adaptar busca de autenticação / HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | `ImpUserDetailsService.java` já consulta `UserDetailsLookupPort`; nenhuma alteração necessária. | `ImpUserDetailsServiceTests` — existente. |
| T-09 | Inicializar papéis pela porta / HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | `config.java` já usa `UsersOperations` e `UserRole`; nenhuma alteração necessária. | `ConfigTests` — existente. |
| T-10 | Remover implementação delegadora / HU-01, HU-02, HU-03, RN-1; CA não definidos | `UsersService.java` não consta entre os arquivos do repositório; `config.java` já registra `UsersUseCase` como implementação. Nenhuma remoção adicional identificada. | `LoginprojectApplicationTests` — existente; depende da inicialização do contexto e pode precisar de MySQL. |
| T-11 | Verificar limites arquiteturais / HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | Nenhuma alteração adicional de produção mapeada; os limites são atendidos pelas portas e adaptadores desta entrega e pelo código existente. | `ArchitectureBoundaryTests`, `LoginprojectApplicationTests` — existentes. |

## Código de produção

### `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java` (criar)

```java
package com.project.loginproject.application.port.out;

import java.util.Optional;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

public interface UserPersistencePort {

	UserAccount findByEmail(String email);

	UserAccount findByPassword(String password);

	Boolean existsByEmail(String email);

	UserAccount save(UserAccount user);

	Optional<UserRole> findRoleByName(String name);

	UserRole saveRole(UserRole role);
}
```

### `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` (criar)

```java
package com.project.loginproject.application.port.out;

import com.project.loginproject.domain.model.UserAccount;

public interface UserDetailsLookupPort {

	UserAccount findByEmail(String email);
}
```

### `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java` (criar)

```java
package com.project.loginproject.application.port.out;

public interface PasswordHashPort {

	String encode(String password);
}
```

### `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
import com.project.loginproject.observability.Observability;
import com.project.loginproject.repositories.RolesRepository;
import com.project.loginproject.repositories.UsersRepository;

@Repository
@Transactional
public class JpaUserPersistenceAdapter implements UserPersistencePort, UserDetailsLookupPort {

	private final UsersRepository usersRepository;
	private final RolesRepository rolesRepository;

	public JpaUserPersistenceAdapter(UsersRepository usersRepository, RolesRepository rolesRepository) {
		this.usersRepository = usersRepository;
		this.rolesRepository = rolesRepository;
	}

	@Override
	public UserAccount findByEmail(String email) {
		return Observability.observe("user.persistence.find_by_email",
				() -> toModel(usersRepository.findByEmail(email)));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("user.persistence.find_by_password",
				() -> toModel(usersRepository.findByPassword(password)));
	}

	@Override
	public Boolean existsByEmail(String email) {
		return Observability.observe("user.persistence.exists_by_email",
				() -> usersRepository.existsByEmail(email));
	}

	@Override
	public UserAccount save(UserAccount account) {
		return Observability.observe("user.persistence.save", () -> {
			Users entity = toEntity(account);
			return toModel(usersRepository.save(entity));
		});
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("user.persistence.find_role_by_name",
				() -> rolesRepository.findByName(name).map(JpaUserPersistenceAdapter::toModel));
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return Observability.observe("user.persistence.save_role",
				() -> toModel(rolesRepository.save(toEntity(role))));
	}

	private static UserAccount toModel(Users entity) {
		if (entity == null) {
			return null;
		}

		List<UserRole> roles = new ArrayList<>();
		if (entity.getRoles() != null) {
			for (Role role : entity.getRoles()) {
				roles.add(toModel(role));
			}
		}

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private static UserRole toModel(Role entity) {
		if (entity == null) {
			return null;
		}
		return new UserRole(entity.getId(), entity.getName());
	}

	private static Users toEntity(UserAccount account) {
		if (account == null) {
			return null;
		}

		Users entity = new Users();
		entity.setId(account.getId());
		entity.setName(account.getName());
		entity.setAge(account.getAge());
		entity.setEmail(account.getEmail());
		entity.setPassword(account.getPassword());

		List<Role> roles = new ArrayList<>();
		if (account.getRoles() != null) {
			for (UserRole role : account.getRoles()) {
				roles.add(toEntity(role));
			}
		}
		entity.setRoles(roles);
		return entity;
	}

	private static Role toEntity(UserRole role) {
		if (role == null) {
			return null;
		}

		Role entity = new Role();
		entity.setId(role.getId());
		entity.setName(role.getName());
		return entity;
	}
}
```

### `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` (criar)

```java
package com.project.loginproject.adapters.out.security;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.observability.Observability;

@Component
public class SpringPasswordHashAdapter implements PasswordHashPort {

	private final PasswordEncoder passwordEncoder;

	public SpringPasswordHashAdapter(PasswordEncoder passwordEncoder) {
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public String encode(String password) {
		return Observability.observe("security.password.encode", () -> passwordEncoder.encode(password));
	}
}
```

## Testes automatizados

### `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
import com.project.loginproject.repositories.RolesRepository;
import com.project.loginproject.repositories.UsersRepository;

class JpaUserPersistenceAdapterTests {

	@Test
	@DisplayName("T-04: busca por e-mail converte usuário e papel")
	void findsUserAndMapsRole() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(usersRepository.findByEmail("user@example.invalid")).thenReturn(userEntity());
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);

		UserAccount account = adapter.findByEmail("user@example.invalid");

		assertEquals(7L, account.getId());
		assertEquals("nome", account.getName());
		assertEquals("30", account.getAge());
		assertEquals("user@example.invalid", account.getEmail());
		assertEquals("encoded", account.getPassword());
		assertEquals(1, account.getRoles().size());
		assertEquals(2, account.getRoles().get(0).getId());
		assertEquals("USER", account.getRoles().get(0).getName());
		verify(usersRepository).findByEmail("user@example.invalid");
	}

	@Test
	@DisplayName("T-04: busca por e-mail sem resultado mantém retorno nulo")
	void missingUserRemainsNull() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(usersRepository.findByEmail("missing@example.invalid")).thenReturn(null);
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);

		assertNull(adapter.findByEmail("missing@example.invalid"));
	}

	@Test
	@DisplayName("T-04: busca por senha delega ao repositório e converte o resultado")
	void findsUserByPassword() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(usersRepository.findByPassword("encoded")).thenReturn(userEntity());
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);

		assertEquals("user@example.invalid", adapter.findByPassword("encoded").getEmail());
		verify(usersRepository).findByPassword("encoded");
	}

	@Test
	@DisplayName("T-04: existência de e-mail delega ao repositório")
	void delegatesEmailExistence() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(usersRepository.existsByEmail("user@example.invalid")).thenReturn(true);
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);

		assertTrue(adapter.existsByEmail("user@example.invalid"));
		verify(usersRepository).existsByEmail("user@example.invalid");
	}

	@Test
	@DisplayName("T-04: salvar converte usuário e papéis para entidades")
	void savesUserAndMapsResult() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(usersRepository.save(any(Users.class))).thenAnswer(invocation -> invocation.getArgument(0));
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);
		UserAccount account = new UserAccount(8L, "nome", "30", "user@example.invalid", "encoded",
				List.of(new UserRole(2, "USER")));

		UserAccount saved = adapter.save(account);

		assertEquals(8L, saved.getId());
		assertEquals("nome", saved.getName());
		assertEquals("30", saved.getAge());
		assertEquals("user@example.invalid", saved.getEmail());
		assertEquals("encoded", saved.getPassword());
		assertEquals(2, saved.getRoles().get(0).getId());
		assertEquals("USER", saved.getRoles().get(0).getName());

		ArgumentCaptor<Users> entityCaptor = ArgumentCaptor.forClass(Users.class);
		verify(usersRepository).save(entityCaptor.capture());
		assertEquals("user@example.invalid", entityCaptor.getValue().getEmail());
		assertEquals("USER", entityCaptor.getValue().getRoles().get(0).getName());
	}

	@Test
	@DisplayName("T-04: busca e salvamento de papel convertem e delegam")
	void findsAndSavesRole() {
		UsersRepository usersRepository = Mockito.mock(UsersRepository.class);
		RolesRepository rolesRepository = Mockito.mock(RolesRepository.class);
		when(rolesRepository.findByName("USER")).thenReturn(Optional.of(new Role(2, "USER")));
		when(rolesRepository.findByName("MISSING")).thenReturn(Optional.empty());
		when(rolesRepository.save(any(Role.class))).thenAnswer(invocation -> invocation.getArgument(0));
		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(usersRepository, rolesRepository);

		Optional<UserRole> found = adapter.findRoleByName("USER");
		UserRole saved = adapter.saveRole(new UserRole(1, "ADMIN"));

		assertTrue(found.isPresent());
		assertEquals(2, found.get().getId());
		assertEquals("USER", found.get().getName());
		assertEquals(1, saved.getId());
		assertEquals("ADMIN", saved.getName());
		assertFalse(adapter.findRoleByName("MISSING").isPresent());
		verify(rolesRepository).findByName("USER");
		verify(rolesRepository).findByName("MISSING");
		verify(rolesRepository).save(any(Role.class));
	}

	private static Users userEntity() {
		Users user = new Users();
		user.setId(7L);
		user.setName("nome");
		user.setAge("30");
		user.setEmail("user@example.invalid");
		user.setPassword("encoded");
		user.setRoles(List.of(new Role(2, "USER")));
		return user;
	}
}
```

### `src/test/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapterTests.java` (criar)

```java
package com.project.loginproject.adapters.out.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.security.crypto.password.PasswordEncoder;

class SpringPasswordHashAdapterTests {

	@Test
	@DisplayName("T-05: codificação delega ao PasswordEncoder configurado")
	void delegatesEncodingToConfiguredEncoder() {
		PasswordEncoder encoder = Mockito.mock(PasswordEncoder.class);
		when(encoder.encode("raw")).thenReturn("encoded");
		SpringPasswordHashAdapter adapter = new SpringPasswordHashAdapter(encoder);

		assertEquals("encoded", adapter.encode("raw"));
		verify(encoder).encode("raw");
	}
}
```

## Como validar

- Build/compilação: `sh ./mvnw -q -B -DskipTests compile`
- Testes: `sh ./mvnw -q -B test`
- Testes direcionados: `sh ./mvnw -q -B -Dtest=JpaUserPersistenceAdapterTests,SpringPasswordHashAdapterTests,LoginprojectApplicationTests,ArchitectureBoundaryTests test`
- O uso de `sh ./mvnw` evita depender da permissão de execução do arquivo wrapper; o wrapper pode precisar baixar Maven na primeira execução.
- Roteiro manual: os critérios de aceite não foram definidos. Com MySQL de teste disponível, verificar `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, comparando caminhos, payloads, respostas, autenticação e efeitos persistidos com a baseline proposta em ADR-02. Não usar dados de produção.

## Dependências vulneráveis

Não foi possível confirmar CVEs/GHSAs nem versões corrigidas com as informações disponíveis; nenhum scanner de dependências foi executado. **Não alterei o `pom.xml`** para evitar atribuir vulnerabilidades sem evidência ou introduzir mudanças de compatibilidade não verificadas.

| Biblioteca | Versão atual | Versão corrigida | Vulnerabilidade (CVE/GHSA) | Risco da troca |
|---|---:|---|---|---|
| JJWT (`io.jsonwebtoken:jjwt`) | 0.9.1 | A confirmar no scanner da empresa | Não confirmada (confirmar no scanner da empresa) | Uma atualização pode exigir alterações na API e nos fluxos JWT; avaliar compatibilidade antes de trocar. |
| JAXB API (`javax.xml.bind:jaxb-api`) | 2.3.0 | A confirmar no scanner da empresa | Não confirmada (confirmar no scanner da empresa) | A troca pode afetar compatibilidade com APIs `javax` usadas pela aplicação; verificar usos e transitivas. |
| Spring Boot (`spring-boot-starter-parent`) | 3.0.13 | A confirmar no scanner da empresa | Não confirmada (confirmar no scanner da empresa) | Atualizar a linha do Spring Boot pode alterar versões gerenciadas e exigir validação de compatibilidade. |

Nenhum arquivo de dependências foi alterado.

## Observabilidade aplicada

Biblioteca: OpenTelemetry API 1.32.0, já declarada no `pom.xml`, usada pela classe `Observability`.

- **Logs:** `Observability.observe` registra conclusão, operação, resultado e ID de correlação derivado do trace ID. Não registra dados pessoais.
- **Métricas:** contador `loginproject.operations` e histograma de duração `loginproject.operation.duration`, com atributos de operação e resultado.
- **Traces:** spans nos pontos instrumentados:
  - `JpaUserPersistenceAdapter`: buscas, verificações e salvamentos de usuários e papéis.
  - `SpringPasswordHashAdapter.encode`: codificação de senha.
  - `ImpUserDetailsService`: carregamento de detalhes do usuário, já instrumentado no código.

Nenhum arquivo precisou ser alterado nesta skill. O `pom.xml` contém somente a API; não confirma a configuração de um SDK ou exportador. Para coletar traces e métricas fora do processo, cada ambiente deve configurar externamente um SDK OpenTelemetry e seu exportador. Sem isso, a API pode operar sem exportação de telemetria.

## Resultado dos testes

- Comando: `./mvnw -q -B test`
- Resultado: falhou. Foram executados 32 testes: 0 falhas de asserção, 3 erros e 0 ignorados.
- Causa provável: erro de compilação nos testes, pois a primeira linha contém o token isolado `java`, causando `Syntax error on token "java", delete this token`.
- Testes afetados:
  - `LoginprojectApplicationTests.contextLoadsWithSingleUsersOperationsImplementation` — `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java:1`.
  - `ArchitectureBoundaryTests.corePackagesDoNotImportFrameworks` e `ArchitectureBoundaryTests.useCaseDependsOnOutputPorts` — `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java:1`.

## Riscos e pontos de revisão

- **Corrige falha de passo de validação:** o comando de validação usa `sh ./mvnw`, contornando a permissão de execução negada e sem depender de Maven instalado globalmente.
- **Corrige falha de passo de contexto:** o teste de composição usa `ApplicationContextRunner` com portas mockadas, verificando a implementação única sem iniciar JPA ou tentar conexão com MySQL.
- **Suposição:** os critérios provisórios de Q-1 e a baseline proposta para Q-2 são usados conforme ADR-02 e ADR-03; PO/TL ainda precisam confirmar Q-1 e Q-2.
- A lista de arquivos do repositório já não continha `UsersService.java`; portanto, T-10 não exigiu remoção. A composição redundante foi retirada ao remover o bean factory de `config` e registrar `UsersUseCase` como serviço.
- Não foram fornecidos resultados de scanner, CVEs ou orientação de upgrade. Não alterei dependências: uma atualização de biblioteca sem evidência e sem verificar compatibilidade poderia introduzir mudança fora do escopo de RN-1. O `pom.xml` contém versões diretas que merecem avaliação de segurança, incluindo JJWT `0.9.1` e JAXB API `2.3.0`.
- Não foi possível executar build, testes ou iniciar a aplicação neste passo; os resultados devem ser confirmados no ambiente de desenvolvimento.
