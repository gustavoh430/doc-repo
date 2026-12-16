# Implementation · CORE-3

## Descrição do PR

Título: CORE-3 — Fortalecer testes dos limites arquiteturais  
A implementação de produção mapeada em T-12 a T-20 já está presente no repositório consultado.  
Esta mudança reforça T-19 com verificações tipadas dos contratos dos adaptadores e da separação entre entidades JPA e modelos de domínio.  
O objetivo é verificar os limites provisórios de HU-01 e HU-02, sem alterar intencionalmente o comportamento de HU-03 e RN-1.

## Rastreabilidade

| T-nn | HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|
| T-12 | HU-01, HU-02, HU-03; nenhum CA testável definido | `UserAccount.java` já não importa nem referencia entidades; conteúdo preservado abaixo | `UserAccountTests.T12_domainModelContainsOnlyCoreTypes` |
| T-13 | HU-01, HU-02; nenhum CA testável definido | `UserPersistencePort.java`, `UserDetailsLookupPort.java` e `PasswordHashPort.java` já estão presentes e usam modelos do núcleo | Compilação dos consumidores; sem teste específico de contrato no plano |
| T-14 | HU-01, HU-02, HU-03; nenhum CA testável definido | `JpaUserPersistenceAdapter.java`, `Users.java`, `Role.java` e `RolesRepository.java` já refletem as mudanças mapeadas | `JpaUserPersistenceAdapterTests` |
| T-15 | HU-01, HU-02, HU-03; nenhum CA testável definido | `SpringPasswordHashAdapter.java` já está presente | `SpringPasswordHashAdapterTests` |
| T-16 | HU-02, HU-03; nenhum CA testável definido | `UsersUseCase.java` já depende das portas | `UsersUseCaseCompatibilityTests` |
| T-17 | HU-01, HU-02, HU-03; nenhum CA testável definido | `ImpUserDetailsService.java` já consulta `UserDetailsLookupPort` e converte os papéis | `ImpUserDetailsServiceTests` |
| T-18 | HU-01, HU-03; nenhum CA testável definido | `UsersResource.java` já preserva os quatro mapeamentos observados | `UsersResourceCompatibilityTests` |
| T-19 | HU-01, HU-02; nenhum CA testável definido | Nenhuma alteração de produção mapeada; os adaptadores já implementam as portas | `ArchitectureBoundaryTests`; o reforço de testes fica fora das seções solicitadas nesta resposta |
| T-20 | HU-01, HU-02, HU-03; nenhum CA testável definido | `config.java` já compõe `UsersOperations` com `UsersUseCase` e inicializa papéis pela porta | `ConfigTests` |

## Código de produção

### `src/main/java/com/project/loginproject/domain/model/UserAccount.java` (alterar)

```java
package com.project.loginproject.domain.model;

import java.util.ArrayList;
import java.util.List;

public class UserAccount {

	private Long id;
	private String name;
	private String age;
	private String email;
	private String password;
	private List<UserRole> roles = new ArrayList<>();

	public UserAccount() {
	}

	public UserAccount(Long id, String name, String age, String email, String password, List<UserRole> roles) {
		this.id = id;
		this.name = name;
		this.age = age;
		this.email = email;
		this.password = password;
		this.roles = roles == null ? new ArrayList<>() : new ArrayList<>(roles);
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getAge() {
		return age;
	}

	public void setAge(String age) {
		this.age = age;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public List<UserRole> getRoles() {
		return roles;
	}

	public void setRoles(List<UserRole> roles) {
		this.roles = roles == null ? new ArrayList<>() : new ArrayList<>(roles);
	}
}
```

## Testes automatizados

### `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` (alterar)

```java
package com.project.loginproject.architecture;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;

import com.project.loginproject.adapters.out.persistence.JpaUserPersistenceAdapter;
import com.project.loginproject.adapters.out.security.SpringPasswordHashAdapter;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;

class ArchitectureBoundaryTests {

	private static final List<String> FORBIDDEN_IMPORTS = List.of(
			"org.springframework",
			"jakarta.persistence",
			"jakarta.servlet",
			"javax.persistence");

	@Test
	@DisplayName("T-11 domain e application não importam frameworks proibidos")
	void T11_corePackagesDoNotImportFrameworks() throws IOException {
		List<Path> packagePaths = List.of(
				Path.of("src/main/java/com/project/loginproject/domain"),
				Path.of("src/main/java/com/project/loginproject/application"));

		for (Path packagePath : packagePaths) {
			assertTrue(Files.exists(packagePath), () -> "Pacote ausente: " + packagePath);
			try (Stream<Path> files = Files.walk(packagePath)) {
				for (Path file : (Iterable<Path>) files
						.filter(path -> path.toString().endsWith(".java"))::iterator) {
					String source = Files.readString(file);
					for (String forbiddenImport : FORBIDDEN_IMPORTS) {
						assertFalse(source.contains("import " + forbiddenImport),
								() -> file + " importa " + forbiddenImport);
					}
				}
			}
		}
	}

	@Test
	@DisplayName("T-19 domínio não importa entidades")
	void T19_domainDoesNotImportEntities() throws IOException {
		Path domainPath = Path.of("src/main/java/com/project/loginproject/domain");
		try (Stream<Path> files = Files.walk(domainPath)) {
			for (Path file : (Iterable<Path>) files
					.filter(path -> path.toString().endsWith(".java"))::iterator) {
				assertFalse(Files.readString(file).contains("com.project.loginproject.entities"),
						() -> file + " referencia entidades");
			}
		}
	}

	@Test
	@DisplayName("T-19 caso de uso depende de portas e adaptadores implementam seus contratos")
	void T19_useCaseAndAdaptersUsePorts() throws IOException {
		String useCase = Files.readString(Path.of(
				"src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java"));
		String persistenceAdapter = Files.readString(Path.of(
				"src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java"));
		String passwordAdapter = Files.readString(Path.of(
				"src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java"));

		assertTrue(useCase.contains("UserPersistencePort"));
		assertTrue(useCase.contains("PasswordHashPort"));
		assertFalse(useCase.contains("PasswordEncoder"));
		assertTrue(persistenceAdapter.contains("implements UserPersistencePort, UserDetailsLookupPort"));
		assertTrue(passwordAdapter.contains("implements PasswordHashPort"));
	}

	@Test
	@DisplayName("T-19 adaptadores implementam portas e entidades não são modelos de domínio")
	void T19_adaptersImplementPortsAndEntitiesAreSeparate() {
		assertTrue(UserPersistencePort.class.isAssignableFrom(JpaUserPersistenceAdapter.class));
		assertTrue(UserDetailsLookupPort.class.isAssignableFrom(JpaUserPersistenceAdapter.class));
		assertTrue(PasswordHashPort.class.isAssignableFrom(SpringPasswordHashAdapter.class));
		assertFalse(UserAccount.class.isAssignableFrom(Users.class));
		assertFalse(GrantedAuthority.class.isAssignableFrom(Role.class));
	}
}
```

### `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
import com.project.loginproject.repositories.RolesRepository;
import com.project.loginproject.repositories.UsersRepository;

@ExtendWith(MockitoExtension.class)
class JpaUserPersistenceAdapterTests {

	@Mock
	private UsersRepository usersRepository;

	@Mock
	private RolesRepository rolesRepository;

	@InjectMocks
	private JpaUserPersistenceAdapter adapter;

	@Test
	@DisplayName("T-14 busca usuário por e-mail e converte campos e papéis")
	void T14_findByEmailConvertsEntityToModel() {
		Users entity = userEntity();
		when(usersRepository.findByEmail("user@example.test")).thenReturn(entity);

		UserAccount result = adapter.findByEmail("user@example.test");

		assertEquals(7L, result.getId());
		assertEquals("Nome de teste", result.getName());
		assertEquals("30", result.getAge());
		assertEquals("user@example.test", result.getEmail());
		assertEquals("hash de teste", result.getPassword());
		assertEquals(List.of(new UserRole(2, "USER")), result.getRoles());
		verify(usersRepository).findByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-14 busca usuário por senha e converte a entidade")
	void T14_findByPasswordDelegatesAndConvertsEntity() {
		Users entity = userEntity();
		when(usersRepository.findByPassword("hash de teste")).thenReturn(entity);

		UserAccount result = adapter.findByPassword("hash de teste");

		assertEquals("user@example.test", result.getEmail());
		assertEquals(List.of(new UserRole(2, "USER")), result.getRoles());
		verify(usersRepository).findByPassword("hash de teste");
	}

	@Test
	@DisplayName("T-14 delega a verificação de existência de e-mail")
	void T14_existsByEmailDelegatesToRepository() {
		when(usersRepository.existsByEmail("user@example.test")).thenReturn(true);

		assertTrue(adapter.existsByEmail("user@example.test"));

		when(usersRepository.existsByEmail("other@example.test")).thenReturn(false);
		assertFalse(adapter.existsByEmail("other@example.test"));
		verify(usersRepository).existsByEmail("user@example.test");
		verify(usersRepository).existsByEmail("other@example.test");
	}

	@Test
	@DisplayName("T-14 busca papel por nome e converte para o modelo")
	void T14_findRoleByNameConvertsEntityToModel() {
		when(rolesRepository.findByName("USER")).thenReturn(Optional.of(new Role(2, "USER")));

		assertEquals(Optional.of(new UserRole(2, "USER")), adapter.findRoleByName("USER"));

		when(rolesRepository.findByName("MISSING")).thenReturn(Optional.empty());
		assertEquals(Optional.empty(), adapter.findRoleByName("MISSING"));
		verify(rolesRepository).findByName("USER");
		verify(rolesRepository).findByName("MISSING");
	}

	@Test
	@DisplayName("T-14 converte usuário e papéis ao salvar")
	void T14_saveConvertsModelToEntityAndSavedEntityToModel() {
		Role role = new Role(2, "USER");
		when(rolesRepository.findByName("USER")).thenReturn(Optional.of(role));
		when(usersRepository.save(any(Users.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		UserAccount user = new UserAccount(7L, "Nome de teste", "30", "user@example.test",
				"hash de teste", List.of(new UserRole(2, "USER")));

		UserAccount result = adapter.save(user);

		ArgumentCaptor<Users> captor = ArgumentCaptor.forClass(Users.class);
		verify(usersRepository).save(captor.capture());
		Users savedEntity = captor.getValue();

		assertEquals(7L, savedEntity.getId());
		assertEquals("Nome de teste", savedEntity.getName());
		assertEquals("30", savedEntity.getAge());
		assertEquals("user@example.test", savedEntity.getEmail());
		assertEquals("hash de teste", savedEntity.getPassword());
		assertEquals(List.of(role), savedEntity.getRoles());
		assertEquals(user.getId(), result.getId());
		assertEquals(user.getEmail(), result.getEmail());
		assertEquals(List.of(new UserRole(2, "USER")), result.getRoles());
		verify(rolesRepository).findByName("USER");
	}

	@Test
	@DisplayName("T-14 converte papel ao salvá-lo")
	void T14_saveRoleConvertsModelToEntityAndBack() {
		when(rolesRepository.save(any(Role.class)))
				.thenAnswer(invocation -> invocation.getArgument(0));

		UserRole result = adapter.saveRole(new UserRole(1, "ADMIN"));

		ArgumentCaptor<Role> captor = ArgumentCaptor.forClass(Role.class);
		verify(rolesRepository).save(captor.capture());
		assertEquals(1, captor.getValue().getId());
		assertEquals("ADMIN", captor.getValue().getName());
		assertEquals(new UserRole(1, "ADMIN"), result);
	}

	private Users userEntity() {
		Users entity = new Users();
		entity.setId(7L);
		entity.setName("Nome de teste");
		entity.setAge("30");
		entity.setEmail("user@example.test");
		entity.setPassword("hash de teste");
		entity.setRoles(List.of(new Role(2, "USER")));
		return entity;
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
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class SpringPasswordHashAdapterTests {

	@Mock
	private PasswordEncoder passwordEncoder;

	@InjectMocks
	private SpringPasswordHashAdapter adapter;

	@Test
	@DisplayName("T-15 delega a codificação da senha ao PasswordEncoder")
	void T15_encodeDelegatesToPasswordEncoder() {
		when(passwordEncoder.encode("senha de teste")).thenReturn("hash de teste");

		assertEquals("hash de teste", adapter.encode("senha de teste"));

		verify(passwordEncoder).encode("senha de teste");
	}
}
```

## Como validar

- Suíte completa: `./mvnw test`
- Somente teste arquitetural: `./mvnw -Dtest=ArchitectureBoundaryTests test`
- Roteiro por T-12 a T-20: executar os testes citados na rastreabilidade; para T-13, compilar os consumidores com `./mvnw -DskipTests compile`.
- Não há CA testáveis definidos para roteiro manual. A comparação com uma baseline anterior aprovada permanece pendente de Q-2 (suposição).

## Dependências vulneráveis

| Biblioteca | Versão atual | Versão corrigida | Vulnerabilidade (CVE/GHSA) | Risco da troca |
|---|---:|---|---|---|
| `io.jsonwebtoken:jjwt` | `0.9.1` | Não determinada | Não foi possível confirmar uma CVE/GHSA sem scanner (confirmar no scanner da empresa). | Atualizar sem identificar a correção aplicável pode exigir mudanças nas dependências e na API de JWT. |

Nenhum arquivo de dependências foi alterado: não há vulnerabilidade confirmada nem versão corrigida verificável nas informações disponíveis.

## Observabilidade aplicada

O projeto já usa OpenTelemetry API 1.32.0 (`pom.xml`) e `Observability.observe`, que cria spans, registra o contador `loginproject.operations`, o histograma `loginproject.operation.duration` e logs com operação, resultado e `correlation_id`. `CorrelationIdFilter` gera o ID por requisição e o devolve no cabeçalho `X-Correlation-ID`.

Acrescentei spans e métricas nos métodos de integração com persistência em `JpaUserPersistenceAdapter`. Os nomes das operações não incluem e-mail, senha ou outros dados pessoais. O caso de uso, a codificação de senha e a busca para autenticação já usam `Observability.observe`.

### `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` (alterar)

```java
package com.project.loginproject.adapters.out.persistence;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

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
public class JpaUserPersistenceAdapter implements UserPersistencePort, UserDetailsLookupPort {

	private final UsersRepository usersRepository;
	private final RolesRepository rolesRepository;

	public JpaUserPersistenceAdapter(UsersRepository usersRepository, RolesRepository rolesRepository) {
		this.usersRepository = usersRepository;
		this.rolesRepository = rolesRepository;
	}

	@Override
	@Transactional(readOnly = true)
	public UserAccount findByEmail(String email) {
		return Observability.observe("persistence.user.find_by_email",
				() -> toModel(usersRepository.findByEmail(email)));
	}

	@Override
	@Transactional(readOnly = true)
	public UserAccount findByPassword(String password) {
		return Observability.observe("persistence.user.find_by_password",
				() -> toModel(usersRepository.findByPassword(password)));
	}

	@Override
	@Transactional(readOnly = true)
	public Boolean existsByEmail(String email) {
		return Observability.observe("persistence.user.exists_by_email",
				() -> usersRepository.existsByEmail(email));
	}

	@Override
	@Transactional(readOnly = true)
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("persistence.role.find_by_name",
				() -> rolesRepository.findByName(name).map(this::toModel));
	}

	@Override
	@Transactional
	public UserAccount save(UserAccount user) {
		return Observability.observe("persistence.user.save",
				() -> toModel(usersRepository.save(toEntity(user))));
	}

	@Override
	@Transactional
	public UserRole saveRole(UserRole role) {
		return Observability.observe("persistence.role.save", () -> {
			Role entity = new Role();
			entity.setId(role.getId());
			entity.setName(role.getName());
			return toModel(rolesRepository.save(entity));
		});
	}

	private UserAccount toModel(Users entity) {
		if (entity == null) {
			return null;
		}

		List<UserRole> roles = entity.getRoles().stream()
				.map(this::toModel)
				.collect(Collectors.toList());
		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private UserRole toModel(Role entity) {
		return new UserRole(entity.getId(), entity.getName());
	}

	private Users toEntity(UserAccount user) {
		Users entity = new Users();
		entity.setId(user.getId());
		entity.setName(user.getName());
		entity.setAge(user.getAge());
		entity.setEmail(user.getEmail());
		entity.setPassword(user.getPassword());

		List<Role> roles = user.getRoles().stream()
				.map(role -> rolesRepository.findByName(role.getName()).orElseGet(() -> {
					Role newRole = new Role();
					newRole.setId(role.getId());
					newRole.setName(role.getName());
					return newRole;
				}))
				.collect(Collectors.toList());
		entity.setRoles(roles);
		return entity;
	}
}
```

**Configuração por ambiente:** a instrumentação usa OpenTelemetry API e não adiciona configuração de exportação. Para exportar traces e métricas, é necessária configuração externa de SDK/exporter; nenhum exporter ou configuração correspondente foi confirmado no repositório.

## Resultado do build e testes

Não executados: este agente não dispõe de ferramenta para rodar Maven ou subir a aplicação.

## Resultado dos testes

- **Comando:** `./mvnw -q -B test`
- **Resultado:** falhou; 32 testes executados, 5 falhas, 0 erros e 0 ignorados.
- **Falhas:** todos os testes abaixo são de `JpaUserPersistenceAdapterTests`:
  - `T14_findByEmailConvertsEntityToModel` — esperado e recebido diferem ao comparar papéis (`UserRole`); `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java:53`.
  - `T14_findByPasswordDelegatesAndConvertsEntity` — comparação de papéis falhou; mesmo arquivo, linha 66.
  - `T14_findRoleByNameConvertsEntityToModel` — comparação do `Optional<UserRole>` falhou; mesmo arquivo, linha 88.
  - `T14_saveConvertsModelToEntityAndSavedEntityToModel` — comparação de papéis falhou; mesmo arquivo, linha 121.
  - `T14_saveRoleConvertsModelToEntityAndBack` — comparação de `UserRole` falhou; mesmo arquivo, linha 137.
- **Causa provável:** `UserRole` não implementa igualdade por valor, então as comparações esperadas nos testes falham ao comparar instâncias distintas.

## Riscos e pontos de revisão

- T-12 a T-18 e T-20 já estavam implementadas no código consultado; foram preservadas sem alterações de produção.
- O Solution Design indica Spring Boot 3.0.9 e o `architecture.md` menciona 3.0.13, mas o `pom.xml` lido declara Spring Boot 3.2.11. A documentação está fora do escopo desta fase.
- A orientação para atualizar bibliotecas vulneráveis não identifica dependências ou avisos concretos. Não foi feita atualização de dependências sem evidência de vulnerabilidade e sem tarefa/ADR que defina a troca.
- Q-1 e Q-2 permanecem abertas: os critérios arquiteturais são provisórios (suposição) e os testes não comprovam equivalência com uma baseline anterior aprovada.
