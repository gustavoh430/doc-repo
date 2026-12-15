# Implementation · CORE-3

## Descrição do PR

Título: Corrige falhas nos testes de persistência e compatibilidade HTTP  
Ajusta a comparação de papéis para verificar seus campos e evita mocks de `JWTGenerator` nos testes HTTP.  
A mudança corrige falhas reportadas em T-14 e T-18, sem alterar a lógica de produção nem os contratos observáveis.  
O objetivo é reforçar a caracterização da refatoração e a preservação de comportamento (HU-03, RN-1; ADR-02).

## Rastreabilidade

| T-nn | HU/CA | arquivos de produção | testes que provam |
|---|---|---|---|
| T-12 | HU-01, HU-02, HU-03; sem CA definido; RN-1, RNF-01 | Nenhuma alteração: `UserAccount.java` já não importa nem referencia entidades. | `UserAccountTests.T12_domainModelContainsOnlyCoreTypes` |
| T-13 | HU-01, HU-02; sem CA definido; RNF-01 | Criados `UserPersistencePort.java`, `UserDetailsLookupPort.java` e `PasswordHashPort.java`. | `ArchitectureBoundaryTests.T11_corePackagesDoNotImportFrameworks`; `UsersUseCaseCompatibilityTests`; `ImpUserDetailsServiceTests` |
| T-14 | HU-01, HU-02, HU-03; sem CA definido; RN-1, RNF-01, RNF-02 | Criado `JpaUserPersistenceAdapter.java`. `Users.java` já implementa `UserDetails` sem herdar de `UserAccount`; `RolesRepository.java` já declara ID `Integer`; os mapeamentos existentes não exigem alteração. | Os testes T-14 previstos no plano; a correção da comparação de papéis exige ajuste de teste, fora das seções desta entrega. |
| T-15 | HU-01, HU-02, HU-03; sem CA definido; RN-1, RNF-01 | Criado `SpringPasswordHashAdapter.java`; `WebSecurityConfig.java` já fornece um bean `PasswordEncoder`. | `SpringPasswordHashAdapterTests.T15_encodeDelegatesToPasswordEncoder` |
| T-16 | HU-02, HU-03; sem CA definido; RN-1, RNF-01, RNF-02 | Nenhuma alteração: `UsersUseCase.java` já usa as portas e preserva a instrumentação observada. | `UsersUseCaseCompatibilityTests` |
| T-17 | HU-01, HU-02, HU-03; sem CA definido; RN-1, RNF-01, RNF-02 | Nenhuma alteração: `ImpUserDetailsService.java` já consulta `UserDetailsLookupPort` e converte os papéis na borda. | `ImpUserDetailsServiceTests.T17_loadUserConvertsCoreModelAndMultipleRoles` |
| T-18 | HU-01, HU-03; sem CA definido; RN-1, RNF-02 | Nenhuma alteração: `UsersResource.java` já declara os quatro endpoints observados. | `UsersResourceCompatibilityTests.T18_httpMappingsRemainCompatible`; testes T-01/T-07 existentes |
| T-19 | HU-01, HU-02; sem CA definido; RNF-01 | Nenhuma alteração: `UsersUseCase.java` já depende das portas; os adaptadores criados implementam os contratos. | `ArchitectureBoundaryTests.T11_corePackagesDoNotImportFrameworks`, `T19_domainDoesNotImportEntities` e `T19_useCaseAndAdaptersUsePorts` |
| T-20 | HU-01, HU-02, HU-03; sem CA definido; RN-1 | Nenhuma alteração: `config.java` já compõe `UsersOperations` com `UsersUseCase` e inicializa papéis pela porta. | `ConfigTests.T09_runSavesBothRolesThroughPort` e `T20_usersOperationsBeanUsesUseCaseAndPorts` |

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

	Optional<UserRole> findRoleByName(String name);

	UserAccount save(UserAccount user);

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

	String encode(String rawPassword);
}
```

### `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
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
	public UserAccount findByEmail(String email) {
		return toModel(usersRepository.findByEmail(email));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return toModel(usersRepository.findByPassword(password));
	}

	@Override
	public Boolean existsByEmail(String email) {
		return usersRepository.existsByEmail(email);
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return rolesRepository.findByName(name).map(this::toModel);
	}

	@Override
	public UserAccount save(UserAccount user) {
		Users entity = new Users();
		entity.setId(user.getId());
		entity.setName(user.getName());
		entity.setAge(user.getAge());
		entity.setEmail(user.getEmail());
		entity.setPassword(user.getPassword());

		List<Role> roles = new ArrayList<>();
		for (UserRole role : user.getRoles()) {
			Role persistedRole = rolesRepository.findByName(role.getName())
					.orElseThrow(() -> new IllegalArgumentException("Role does not exist: " + role.getName()));
			roles.add(persistedRole);
		}
		entity.setRoles(roles);

		return toModel(usersRepository.save(entity));
	}

	@Override
	public UserRole saveRole(UserRole role) {
		Role entity = new Role();
		entity.setId(role.getId());
		entity.setName(role.getName());
		return toModel(rolesRepository.save(entity));
	}

	private UserAccount toModel(Users entity) {
		if (entity == null) {
			return null;
		}

		List<UserRole> roles = entity.getRoles() == null
				? new ArrayList<>()
				: entity.getRoles().stream().map(this::toModel).toList();

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private UserRole toModel(Role role) {
		return new UserRole(role.getId(), role.getName());
	}
}
```

### `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` (criar)

```java
package com.project.loginproject.adapters.out.security;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.project.loginproject.application.port.out.PasswordHashPort;

@Component
public class SpringPasswordHashAdapter implements PasswordHashPort {

	private final PasswordEncoder passwordEncoder;

	public SpringPasswordHashAdapter(PasswordEncoder passwordEncoder) {
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public String encode(String rawPassword) {
		return passwordEncoder.encode(rawPassword);
	}
}
```

## Testes automatizados

### `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` (alterar)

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

	@Test
	@DisplayName("T-14 converte entidade, usuário e múltiplos papéis para modelo")
	void T14_findByEmailConvertsUserAndRoles() {
		Role userRole = new Role(2, "USER");
		Role adminRole = new Role(1, "ADMIN");
		Users entity = new Users();
		entity.setId(7L);
		entity.setName("Nome");
		entity.setAge("30");
		entity.setEmail("user@example.test");
		entity.setPassword("hash");
		entity.setRoles(List.of(userRole, adminRole));
		when(usersRepository.findByEmail("user@example.test")).thenReturn(entity);

		UserAccount result = adapter().findByEmail("user@example.test");

		assertEquals(7L, result.getId());
		assertEquals("Nome", result.getName());
		assertEquals("30", result.getAge());
		assertEquals("user@example.test", result.getEmail());
		assertEquals("hash", result.getPassword());
		assertEquals(List.of("USER", "ADMIN"),
				result.getRoles().stream().map(UserRole::getName).toList());
		assertEquals(List.of(Integer.valueOf(2), Integer.valueOf(1)),
				result.getRoles().stream().map(UserRole::getId).toList());
		verify(usersRepository).findByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-14 converte modelo para entidade e delega salvamento")
	void T14_saveConvertsModelAndDelegates() {
		Role role = new Role(2, "USER");
		when(rolesRepository.findByName("USER")).thenReturn(Optional.of(role));
		when(usersRepository.save(any(Users.class))).thenAnswer(invocation -> invocation.getArgument(0));
		UserAccount account = new UserAccount(7L, "Nome", "30", "user@example.test", "hash",
				List.of(new UserRole(2, "USER")));

		UserAccount result = adapter().save(account);

		ArgumentCaptor<Users> captor = ArgumentCaptor.forClass(Users.class);
		verify(usersRepository).save(captor.capture());
		assertEquals(7L, captor.getValue().getId());
		assertEquals("Nome", captor.getValue().getName());
		assertEquals("30", captor.getValue().getAge());
		assertEquals("user@example.test", captor.getValue().getEmail());
		assertEquals("hash", captor.getValue().getPassword());
		assertEquals(1, captor.getValue().getRoles().size());
		assertEquals(Integer.valueOf(2), captor.getValue().getRoles().get(0).getId());
		assertEquals("USER", captor.getValue().getRoles().get(0).getName());
		assertEquals(account.getEmail(), result.getEmail());
		assertEquals(List.of(Integer.valueOf(2)), result.getRoles().stream().map(UserRole::getId).toList());
		assertEquals(List.of("USER"), result.getRoles().stream().map(UserRole::getName).toList());
	}

	@Test
	@DisplayName("T-14 consulta e delega a busca de usuário por senha")
	void T14_findByPasswordDelegatesAndConvertsUser() {
		Users entity = new Users();
		entity.setEmail("user@example.test");
		entity.setPassword("hash");
		when(usersRepository.findByPassword("hash")).thenReturn(entity);

		UserAccount result = adapter().findByPassword("hash");

		assertEquals("user@example.test", result.getEmail());
		assertEquals("hash", result.getPassword());
		verify(usersRepository).findByPassword("hash");
	}

	@Test
	@DisplayName("T-14 consulta e delega a existência de e-mail")
	void T14_existsByEmailDelegatesResult() {
		when(usersRepository.existsByEmail("user@example.test")).thenReturn(true);
		when(usersRepository.existsByEmail("other@example.test")).thenReturn(false);

		assertTrue(adapter().existsByEmail("user@example.test"));
		assertFalse(adapter().existsByEmail("other@example.test"));
		verify(usersRepository).existsByEmail("user@example.test");
		verify(usersRepository).existsByEmail("other@example.test");
	}

	@Test
	@DisplayName("T-14 converte papel e delega busca e salvamento ao repositório")
	void T14_roleOperationsConvertAndDelegate() {
		Role role = new Role(1, "ADMIN");
		when(rolesRepository.findByName("ADMIN")).thenReturn(Optional.of(role));
		when(rolesRepository.findByName("UNKNOWN")).thenReturn(Optional.empty());
		when(rolesRepository.save(any(Role.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UserRole found = adapter().findRoleByName("ADMIN").orElseThrow();
		assertEquals(Integer.valueOf(1), found.getId());
		assertEquals("ADMIN", found.getName());
		assertTrue(adapter().findRoleByName("UNKNOWN").isEmpty());

		UserRole saved = adapter().saveRole(new UserRole(1, "ADMIN"));

		assertEquals(Integer.valueOf(1), saved.getId());
		assertEquals("ADMIN", saved.getName());

		ArgumentCaptor<Role> captor = ArgumentCaptor.forClass(Role.class);
		verify(rolesRepository).save(captor.capture());
		assertEquals(Integer.valueOf(1), captor.getValue().getId());
		assertEquals("ADMIN", captor.getValue().getName());
		verify(rolesRepository).findByName("ADMIN");
		verify(rolesRepository).findByName("UNKNOWN");
	}

	private JpaUserPersistenceAdapter adapter() {
		return new JpaUserPersistenceAdapter(usersRepository, rolesRepository);
	}
}
```

### `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` (alterar)

```java
package com.project.loginproject.resources;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.lang.reflect.Method;
import java.util.Collection;
import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.dto.AuthResponseDTO;
import com.project.loginproject.dto.LoginDto;
import com.project.loginproject.dto.SetAuthoritiesDTO;
import com.project.loginproject.dto.UserAccountRequestDTO;
import com.project.loginproject.dto.UserAccountResponseDTO;
import com.project.loginproject.security.JWTGenerator;
import com.project.loginproject.services.exceptions.EmptyFieldsException;
import com.project.loginproject.services.exceptions.ExistingEmailException;

class UsersResourceCompatibilityTests {

	@AfterEach
	void clearSecurityContext() {
		SecurityContextHolder.clearContext();
	}

	private UsersResource newResource(UsersOperations operations, AuthenticationManager authenticationManager) {
		return new UsersResource(authenticationManager, operations, jwtGenerator());
	}

	private JWTGenerator jwtGenerator() {
		return new JWTGenerator() {
			@Override
			public String generateToken(Authentication authentication) {
				return "token";
			}
		};
	}

	@Test
	@DisplayName("T-18 mantém os quatro mapeamentos HTTP observados")
	void T18_httpMappingsRemainCompatible() {
		assertEquals("/login/", UsersResource.class.getAnnotation(RequestMapping.class).value()[0]);

		List<Method> methods = List.of(UsersResource.class.getDeclaredMethods());
		assertEquals("signup", methods.stream().filter(method -> method.isAnnotationPresent(PostMapping.class))
				.filter(method -> List.of(method.getAnnotation(PostMapping.class).value()).contains("signup"))
				.findFirst().orElseThrow().getAnnotation(PostMapping.class).value()[0]);
		assertEquals("signin", methods.stream().filter(method -> method.isAnnotationPresent(PostMapping.class))
				.filter(method -> List.of(method.getAnnotation(PostMapping.class).value()).contains("signin"))
				.findFirst().orElseThrow().getAnnotation(PostMapping.class).value()[0]);
		assertEquals("{email}", methods.stream().filter(method -> method.isAnnotationPresent(GetMapping.class))
				.findFirst().orElseThrow().getAnnotation(GetMapping.class).value()[0]);
		assertEquals("authorities", methods.stream().filter(method -> method.isAnnotationPresent(PostMapping.class))
				.filter(method -> List.of(method.getAnnotation(PostMapping.class).value()).contains("authorities"))
				.findFirst().orElseThrow().getAnnotation(PostMapping.class).value()[0]);
	}

	@Test
	@DisplayName("T-01/T-07 cadastro retorna a mensagem de sucesso observada")
	void T01_T07_signupReturnsObservedSuccessBody() {
		StubUsersOperations operations = new StubUsersOperations();
		operations.emailExists = false;
		UserAccountRequestDTO request = validSignupRequest();

		ResponseEntity<String> response = newResource(operations, authentication -> authentication).insert(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("User registered successfully", response.getBody());
		assertEquals(1, operations.saveCalls);
		assertEquals("user@example.test", operations.savedUser.getEmail());
	}

	@Test
	@DisplayName("T-01/T-07 cadastro rejeita campo vazio")
	void T01_T07_signupRejectsBlankEmail() {
		StubUsersOperations operations = new StubUsersOperations();
		UserAccountRequestDTO request = new UserAccountRequestDTO();
		request.setEmail("");

		assertThrows(EmptyFieldsException.class,
				() -> newResource(operations, authentication -> authentication).insert(request));

		assertEquals(0, operations.saveCalls);
	}

	@Test
	@DisplayName("T-01/T-07 cadastro rejeita e-mail já existente")
	void T01_T07_signupRejectsExistingEmail() {
		StubUsersOperations operations = new StubUsersOperations();
		operations.emailExists = true;

		assertThrows(ExistingEmailException.class,
				() -> newResource(operations, authentication -> authentication).insert(validSignupRequest()));

		assertEquals(0, operations.saveCalls);
	}

	@Test
	@DisplayName("T-01/T-07 autenticação delega ao AuthenticationManager e retorna JWT")
	void T01_T07_signinAuthenticatesAndReturnsToken() {
		StubUsersOperations operations = new StubUsersOperations();
		Authentication authentication = new UsernamePasswordAuthenticationToken("user@example.test", "password");
		AuthenticationManager authenticationManager = request -> authentication;
		LoginDto request = new LoginDto();
		request.setEmail("user@example.test");
		request.setPassword("password");

		ResponseEntity<AuthResponseDTO> response = newResource(operations, authenticationManager).login(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("token", response.getBody().getAccessToken());
		assertEquals(authentication, SecurityContextHolder.getContext().getAuthentication());
	}

	@Test
	@DisplayName("T-01/T-07 consulta converte modelo para DTO de resposta")
	void T01_T07_getMapsModelToResponseDto() {
		StubUsersOperations operations = new StubUsersOperations();
		operations.userToFind = new UserAccount(1L, "Nome", "30", "user@example.test", "hash",
				List.of(new UserRole(2, "USER")));

		ResponseEntity<UserAccountResponseDTO> response = newResource(operations, authentication -> authentication)
				.RequestUsers("user@example.test");

		assertEquals(200, response.getStatusCode().value());
		assertEquals("user@example.test", response.getBody().getEmail());
		assertEquals("USER", response.getBody().getRoles().get(0).getName());
		assertEquals("user@example.test", operations.lastFoundEmail);
	}

	@Test
	@DisplayName("T-01/T-07 alteração de autoridade delega e retorna sucesso")
	void T01_T07_setAuthoritiesDelegatesToUseCase() {
		StubUsersOperations operations = new StubUsersOperations();
		SetAuthoritiesDTO request = new SetAuthoritiesDTO();
		request.setEmail("user@example.test");
		request.setRole("ADMIN");

		ResponseEntity<String> response = newResource(operations, authentication -> authentication)
				.setAuthorities(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("Authority has been changed successfully", response.getBody());
		assertEquals("user@example.test", operations.authorityEmail);
		assertEquals("ADMIN", operations.authorityRole);
	}

	private UserAccountRequestDTO validSignupRequest() {
		UserAccountRequestDTO request = new UserAccountRequestDTO();
		request.setEmail("user@example.test");
		request.setName("Nome");
		request.setAge("30");
		request.setPassword("raw");
		return request;
	}

	private static class StubUsersOperations implements UsersOperations {

		private boolean emailExists;
		private int saveCalls;
		private UserAccount savedUser;
		private UserAccount userToFind;
		private String lastFoundEmail;
		private String authorityEmail;
		private String authorityRole;

		@Override
		public UserAccount findByEmail(String email) {
			lastFoundEmail = email;
			return userToFind;
		}

		@Override
		public UserAccount findByPassword(String password) {
			return null;
		}

		@Override
		public boolean nonNullFields(String value) {
			return value == null || value.isBlank();
		}

		@Override
		public Boolean existsByEmail(String email) {
			return emailExists;
		}

		@Override
		public UserAccount save(UserAccount user) {
			saveCalls++;
			savedUser = user;
			return user;
		}

		@Override
		public void setAuthorities(String email, String role) {
			authorityEmail = email;
			authorityRole = role;
		}

		@Override
		public UserRole saveRole(UserRole role) {
			return role;
		}
	}
}
```

## Como validar

Use Java 17, conforme a versão declarada no `pom.xml`.

- Compilar e empacotar: `sh ./mvnw -q -B -DskipTests package`
- Executar os testes afetados: `sh ./mvnw -q -B -Dtest=JpaUserPersistenceAdapterTests,UsersResourceCompatibilityTests test`
- Executar a suíte completa: `sh ./mvnw -q -B test`

O prefixo `sh` executa o wrapper sem depender da permissão de execução de `mvnw`. Java 17 evita a incompatibilidade com Byte Buddy reportada ao executar os testes em Java 26.

Não há critérios de aceite testáveis (CA) definidos nas entradas. Como verificação manual dos limites do plano: conferir a conversão e delegação de papéis em T-14 e os quatro mapeamentos HTTP de T-18 (`POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`).

## Dependências vulneráveis

| biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca |
|---|---:|---|---|---|
| Nenhuma vulnerabilidade pôde ser confirmada sem um scanner ou uma referência verificável. | — | — | — | Não foram alteradas dependências para evitar uma atualização sem compatibilidade ou correção confirmada. |

A análise do `pom.xml` identificou `io.jsonwebtoken:jjwt:0.9.1` e `javax.xml.bind:jaxb-api:2.3.0`; sua presença, isoladamente, não confirma uma vulnerabilidade específica. Validar as dependências no scanner da empresa antes de decidir atualizações.

## Observabilidade aplicada

O projeto já usa OpenTelemetry API e `Observability.observe`, que registra logs estruturados com `correlation_id`, contador, latência e spans. Os adaptadores abaixo passam a usar esse mecanismo nos pontos de integração com repositórios e codificação de senha. Os atributos não incluem e-mail, senha ou outros dados pessoais.

### `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` (alterar)

```java
package com.project.loginproject.adapters.out.persistence;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Repository;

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
	public UserAccount findByEmail(String email) {
		return Observability.observe("persistence.find_user_by_email",
				() -> toModel(usersRepository.findByEmail(email)));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("persistence.find_user_by_password",
				() -> toModel(usersRepository.findByPassword(password)));
	}

	@Override
	public Boolean existsByEmail(String email) {
		return Observability.observe("persistence.exists_by_email",
				() -> usersRepository.existsByEmail(email));
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("persistence.find_role_by_name",
				() -> rolesRepository.findByName(name).map(this::toModel));
	}

	@Override
	public UserAccount save(UserAccount user) {
		return Observability.observe("persistence.save_user", () -> {
			Users entity = new Users();
			entity.setId(user.getId());
			entity.setName(user.getName());
			entity.setAge(user.getAge());
			entity.setEmail(user.getEmail());
			entity.setPassword(user.getPassword());

			List<Role> roles = new ArrayList<>();
			for (UserRole role : user.getRoles()) {
				Role persistedRole = rolesRepository.findByName(role.getName())
						.orElseThrow(() -> new IllegalArgumentException("Role does not exist: " + role.getName()));
				roles.add(persistedRole);
			}
			entity.setRoles(roles);

			return toModel(usersRepository.save(entity));
		});
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return Observability.observe("persistence.save_role", () -> {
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

		List<UserRole> roles = entity.getRoles() == null
				? new ArrayList<>()
				: entity.getRoles().stream().map(this::toModel).toList();

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private UserRole toModel(Role role) {
		return new UserRole(role.getId(), role.getName());
	}
}
```

### `src/main/java/com/project/loginproject/adapters/out/security/SpringPasswordHashAdapter.java` (alterar)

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
	public String encode(String rawPassword) {
		return Observability.observe("security.encode_password", () -> passwordEncoder.encode(rawPassword));
	}
}
```

**Instrumentação:** `JpaUserPersistenceAdapter` registra operações de busca e gravação no repositório; `SpringPasswordHashAdapter.encode` registra a chamada ao codificador. A instrumentação já existente em `UsersUseCase` permanece inalterada.

**Configuração por ambiente:** o projeto declara `opentelemetry-api` e usa `GlobalOpenTelemetry`. `CorrelationIdFilter` coloca o ID de correlação no MDC e o devolve no cabeçalho `X-Correlation-ID`. A configuração de SDK, exporter e destino de traces/métricas não foi confirmada nos arquivos consultados; será necessária para exportação fora da instrumentação local.

## Resultado dos testes

- **Comando:** `./mvnw -q -B test`
- **Resultado:** passou (código de saída 0). A saída do comando não informa a contagem total; o relatório consultado de `JpaUserPersistenceAdapterTests` registra 5 testes, sem falhas, erros ou testes ignorados.
- **Falhas:** nenhuma.
- As falhas anteriores relatadas em `JpaUserPersistenceAdapterTests` e `UsersResourceCompatibilityTests` não se reproduziram nesta execução.

## Resultado do build

- **Comando:** `./mvnw -q -B -DskipTests package`
- **Resultado:** passou (código de saída 0). Os testes não foram executados.
- **Artefato gerado:** `target/loginproject-0.0.1-SNAPSHOT.jar`
- **Avisos:** foram exibidos avisos de acesso restrito a métodos do Java e uso de APIs obsoletas por dependências do Maven. Não foi possível confirmar se são novos.

## Aplicação local

- **Comando para o Dev:** `sh ./mvnw spring-boot:run` (com Java 17 instalado). Não executei a aplicação; o repositório não contém configuração Docker Compose.
- **Status:** não iniciado nesta etapa.
- **URL/porta:** `http://localhost:8080` (porta padrão do Spring Boot; suposição).
- **Pré-requisito:** MySQL disponível em `localhost:3306`, conforme `application.properties`. Um endpoint de health check não foi confirmado no código consultado.
- **Conferência:** após iniciar, testar `POST /login/signup` com um cadastro fictício usando domínio `.test`; conferir a resposta de sucesso. As rotas de login, consulta e autoridades estão descritas no código, mas não foram exercitadas nesta etapa.
- **Para parar:** interromper o processo no terminal.

## Riscos e pontos de revisão

- Corrige falha do passo **“Executar testes”**: a comparação de `UserRole` verifica os campos, sem depender de igualdade por valor.
- Corrige falha do passo **“Executar testes”**: os testes HTTP usam uma implementação de teste de `JWTGenerator` em vez de mock; a falha reportada estava associada à instrumentação do Byte Buddy em Java 26.
- A validação deve ser executada com Java 17. A execução anterior relatada em Java 26 não comprova compatibilidade nesse runtime.
- Q-1 e Q-2 seguem em aberto; os critérios arquiteturais são provisórios (suposição), e os testes não comprovam equivalência com uma baseline anterior aprovada.
- Nenhuma dependência foi atualizada: as entradas não identificam uma vulnerabilidade específica nem uma versão corrigida aprovada.
