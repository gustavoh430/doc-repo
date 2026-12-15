# Implementation · CORE-3

## Descrição do PR

Título: Completa as portas e adaptadores de persistência e hash de senha  
Implementa as operações de persistência e busca para autenticação por portas, convertendo entre modelos do núcleo e entidades existentes (HU-01, HU-02; ADR-01, ADR-03).  
Isola a codificação BCrypt atrás de `PasswordHashPort` e mantém a instrumentação já presente em `UsersUseCase` (HU-02, RN-1).  
Preserva os mapeamentos JPA, as rotas HTTP e os contratos observados, sem declarar equivalência com uma baseline anterior (HU-03, RNF-02; ADR-02).

## Rastreabilidade

| T-nn | Linha de “O que fazer e onde” | HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|---|
| T-12 | `UserAccount.java`: sem alteração; já não referencia entidades. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01 | Nenhum. | `UserAccountTests`: a cobertura específica de ausência de entidades deve ser acrescentada na etapa de testes. |
| T-13 | Criar `UserPersistencePort` com operações de persistência (suposição, conforme consumidores citados). | HU-01, HU-02; CA não definido; RNF-01 | `application/port/out/UserPersistencePort.java` | `ArchitectureBoundaryTests`; cobertura de delegações a acrescentar na etapa de testes. |
| T-13 | Criar `UserDetailsLookupPort` para busca por e-mail. | HU-01, HU-02; CA não definido; RNF-01 | `application/port/out/UserDetailsLookupPort.java` | `ImpUserDetailsServiceTests`; teste de integração com o adaptador a acrescentar na etapa de testes. |
| T-13 | Criar `PasswordHashPort` para codificação de senha. | HU-01, HU-02; CA não definido; RNF-01 | `application/port/out/PasswordHashPort.java` | `UsersUseCaseCompatibilityTests`; teste de delegação do adaptador a acrescentar na etapa de testes. |
| T-14 | Criar `JpaUserPersistenceAdapter` para implementar as portas e converter modelos e entidades. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | `adapters/out/persistence/JpaUserPersistenceAdapter.java` | `JpaUserPersistenceAdapterTests` deve ser criado na etapa de testes; `ArchitectureBoundaryTests`. |
| T-14 | Separar `Users` do modelo de domínio e manter `UserDetails`. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | `entities/Users.java` | `ImpUserDetailsServiceTests`; testes de persistência a acrescentar na etapa de testes. |
| T-14 | Manter `Role` como entidade de persistência, sem `GrantedAuthority`. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | `entities/Role.java` | `JpaUserPersistenceAdapterTests` deve ser criado na etapa de testes. |
| T-14 | Alinhar o identificador do `RolesRepository` a `Integer`. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | `repositories/RolesRepository.java` | `JpaUserPersistenceAdapterTests` deve ser criado na etapa de testes. |
| T-15 | Criar `SpringPasswordHashAdapter` delegando a `PasswordEncoder`. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01 | `adapters/out/security/SpringPasswordHashAdapter.java` | `SpringPasswordHashAdapterTests` deve ser criado na etapa de testes; `ArchitectureBoundaryTests`. |
| T-16 | Ajustar `UsersUseCase` somente se necessário para compatibilidade com as portas. | HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | Nenhum: o código consultado já usa as portas e mantém a instrumentação. | `UsersUseCaseCompatibilityTests`. |
| T-17 | Ajustar `ImpUserDetailsService` somente se necessário para compatibilidade com a porta. | HU-01, HU-02, HU-03; CA não definido; RN-1, RNF-01, RNF-02 | Nenhum: o código consultado já usa `UserDetailsLookupPort`. | `ImpUserDetailsServiceTests`. |
| T-18 | Ajustar `UsersResource` somente se necessário para compatibilidade de tipos. | HU-01, HU-03; CA não definido; RN-1, RNF-02 | Nenhum: não foi identificada incompatibilidade no código consultado. | `UsersResourceCompatibilityTests`. |
| T-19 | Verificar limites arquiteturais. | HU-01, HU-02; CA não definido; RNF-01 | Nenhum arquivo de produção adicional. | `ArchitectureBoundaryTests` existente; a extensão de verificações é tarefa da etapa de testes. |
| T-20 | Ajustar `config.java` somente se necessário para composição e inicialização. | HU-01, HU-02, HU-03; CA não definido; RN-1 | Nenhum: já compõe `UsersOperations` com `UsersUseCase` e inicializa papéis pela porta. | `ConfigTests` existente; verificação adicional é tarefa da etapa de testes. |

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
		return toModel(usersRepository.save(toEntity(user)));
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

		List<UserRole> roles = new ArrayList<>();
		for (Role role : entity.getRoles()) {
			roles.add(toModel(role));
		}

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private Users toEntity(UserAccount user) {
		Users entity = new Users();
		entity.setId(user.getId());
		entity.setName(user.getName());
		entity.setAge(user.getAge());
		entity.setEmail(user.getEmail());
		entity.setPassword(user.getPassword());

		List<Role> roles = new ArrayList<>();
		for (UserRole role : user.getRoles()) {
			Role persistedRole = rolesRepository.findByName(role.getName()).orElseGet(() -> {
				Role newRole = new Role();
				newRole.setId(role.getId());
				newRole.setName(role.getName());
				return newRole;
			});
			roles.add(persistedRole);
		}
		entity.setRoles(roles);

		return entity;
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

### `src/main/java/com/project/loginproject/entities/Users.java` (alterar)

```java
package com.project.loginproject.entities;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import jakarta.persistence.*;

@Entity
@Table(name = "tb_user")
public class Users implements UserDetails {

	private static final long serialVersionUID = 1L;

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private Long id;
	private String name;
	private String age;
	private String email;
	private String password;
	private String passwordConfirm;

	public Users() {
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

	@ManyToMany
	@JoinTable(name = "usuarios_roles", joinColumns = @JoinColumn(name = "usuario_id"), inverseJoinColumns = @JoinColumn(name = "role_id"))
	private List<Role> roles = new ArrayList<Role>();

	public List<Role> getRoles() {
		return roles;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return roles.stream()
				.map(role -> new SimpleGrantedAuthority(role.getName()))
				.collect(Collectors.toList());
	}

	public void setRoles(List<Role> list) {
		this.roles = list;
	}

	@Transient
	public String getPasswordConfirm() {
		return passwordConfirm;
	}

	@Override
	public String getUsername() {
		return this.name;
	}

	@Override
	public boolean isAccountNonExpired() {
		return true;
	}

	@Override
	public boolean isAccountNonLocked() {
		return true;
	}

	@Override
	public boolean isCredentialsNonExpired() {
		return true;
	}

	@Override
	public boolean isEnabled() {
		return true;
	}
}
```

### `src/main/java/com/project/loginproject/entities/Role.java` (alterar)

```java
package com.project.loginproject.entities;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "tb_role")
public class Role {

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private Integer id;
	private String name;

	@JsonIgnore
	@ManyToMany(mappedBy = "roles")
	private List<Users> users = new ArrayList<Users>();

	public Role(int id, String comum) {
		this.id = id;
		this.name = comum;
	}

	public Role() {
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public List<Users> getUsers() {
		return users;
	}

	public void setUsers(List<Users> users) {
		this.users = users;
	}
}
```

### `src/main/java/com/project/loginproject/repositories/RolesRepository.java` (alterar)

```java
package com.project.loginproject.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.loginproject.entities.Role;

public interface RolesRepository extends JpaRepository<Role, Integer> {

	Optional<Role> findByName(String name);

}
```

## Testes automatizados

### `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java` (alterar)

```java
package com.project.loginproject.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class UserAccountTests {

	@Test
	@DisplayName("T-02 representa os campos usados pelo fluxo de usuário")
	void T02_userFieldsAndRolesAreAvailable() {
		UserRole role = new UserRole(2, "USER");
		List<UserRole> roles = new ArrayList<>(List.of(role));
		UserAccount user = new UserAccount(4L, "Nome", "30", "user@example.test", "hash", roles);

		assertEquals(4L, user.getId());
		assertEquals("Nome", user.getName());
		assertEquals("30", user.getAge());
		assertEquals("user@example.test", user.getEmail());
		assertEquals("hash", user.getPassword());
		assertEquals(List.of(role), user.getRoles());
		assertNotSame(roles, user.getRoles());
	}

	@Test
	@DisplayName("T-12 domínio representa papéis por UserRole sem tipos de entidade")
	void T12_domainModelContainsOnlyCoreTypes() throws NoSuchFieldException {
		Field rolesField = UserAccount.class.getDeclaredField("roles");
		ParameterizedType rolesType = (ParameterizedType) rolesField.getGenericType();

		assertEquals(UserRole.class, rolesType.getActualTypeArguments()[0]);
		assertTrue(List.of(UserAccount.class.getDeclaredFields()).stream()
				.noneMatch(field -> field.getType().getName().startsWith("com.project.loginproject.entities.")));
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
		assertEquals("user@example.test", captor.getValue().getEmail());
		assertEquals("USER", captor.getValue().getRoles().get(0).getName());
		assertEquals(account.getEmail(), result.getEmail());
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

		assertEquals(new UserRole(1, "ADMIN"), adapter().findRoleByName("ADMIN").orElseThrow());
		assertTrue(adapter().findRoleByName("UNKNOWN").isEmpty());

		UserRole saved = adapter().saveRole(new UserRole(1, "ADMIN"));

		assertEquals(1, saved.getId());
		assertEquals("ADMIN", saved.getName());
		verify(rolesRepository).findByName("ADMIN");
		verify(rolesRepository).findByName("UNKNOWN");
		verify(rolesRepository).save(any(Role.class));
	}

	private JpaUserPersistenceAdapter adapter() {
		return new JpaUserPersistenceAdapter(usersRepository, rolesRepository);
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
import org.springframework.security.crypto.password.PasswordEncoder;

class SpringPasswordHashAdapterTests {

	@Test
	@DisplayName("T-15 delega codificação ao PasswordEncoder")
	void T15_encodeDelegatesToPasswordEncoder() {
		PasswordEncoder encoder = org.mockito.Mockito.mock(PasswordEncoder.class);
		when(encoder.encode("raw")).thenReturn("encoded");
		SpringPasswordHashAdapter adapter = new SpringPasswordHashAdapter(encoder);

		assertEquals("encoded", adapter.encode("raw"));
		verify(encoder).encode("raw");
	}
}
```

### `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java` (alterar)

```java
package com.project.loginproject.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

class ImpUserDetailsServiceTests {

	@Test
	@DisplayName("T-17 consulta a porta e converte conta e múltiplos papéis para Spring Security")
	void T17_loadUserConvertsCoreModelAndMultipleRoles() {
		UserDetailsLookupPort lookup = org.mockito.Mockito.mock(UserDetailsLookupPort.class);
		UserAccount account = new UserAccount(1L, "Nome", "30", "user@example.test", "hash",
				List.of(new UserRole(2, "USER"), new UserRole(1, "ADMIN")));
		when(lookup.findByEmail("user@example.test")).thenReturn(account);
		ImpUserDetailsService service = new ImpUserDetailsService(lookup);

		org.springframework.security.core.userdetails.UserDetails result =
				service.loadUserByUsername("user@example.test");

		assertEquals("user@example.test", result.getUsername());
		assertEquals("hash", result.getPassword());
		Set<String> authorities = result.getAuthorities().stream()
				.map(authority -> authority.getAuthority())
				.collect(Collectors.toSet());
		assertEquals(Set.of("USER", "ADMIN"), authorities);
		verify(lookup).findByEmail("user@example.test");
	}
}
```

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
}
```

### `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` (alterar)

```java
package com.project.loginproject.resources;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.lang.reflect.Method;
import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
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

	private UsersResource newResource(UsersOperations operations, AuthenticationManager authenticationManager,
			JWTGenerator jwtGenerator) {
		return new UsersResource(authenticationManager, operations, jwtGenerator);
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
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		UserAccountRequestDTO request = new UserAccountRequestDTO();
		request.setEmail("user@example.test");
		request.setName("Nome");
		request.setAge("30");
		request.setPassword("raw");
		when(operations.nonNullFields(any())).thenReturn(false);
		when(operations.existsByEmail("user@example.test")).thenReturn(false);

		ResponseEntity<String> response = newResource(operations,
				org.mockito.Mockito.mock(AuthenticationManager.class),
				org.mockito.Mockito.mock(JWTGenerator.class)).insert(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("User registered successfully", response.getBody());
		verify(operations).save(any(UserAccount.class));
	}

	@Test
	@DisplayName("T-01/T-07 cadastro rejeita campo vazio")
	void T01_T07_signupRejectsBlankEmail() {
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		UserAccountRequestDTO request = new UserAccountRequestDTO();
		request.setEmail("");
		when(operations.nonNullFields("")).thenReturn(true);

		org.junit.jupiter.api.Assertions.assertThrows(EmptyFieldsException.class,
				() -> newResource(operations, org.mockito.Mockito.mock(AuthenticationManager.class),
						org.mockito.Mockito.mock(JWTGenerator.class)).insert(request));

		verify(operations, org.mockito.Mockito.never()).save(any(UserAccount.class));
	}

	@Test
	@DisplayName("T-01/T-07 cadastro rejeita e-mail já existente")
	void T01_T07_signupRejectsExistingEmail() {
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		UserAccountRequestDTO request = new UserAccountRequestDTO();
		request.setEmail("user@example.test");
		request.setName("Nome");
		request.setAge("30");
		request.setPassword("raw");
		when(operations.nonNullFields(any())).thenReturn(false);
		when(operations.existsByEmail("user@example.test")).thenReturn(true);

		org.junit.jupiter.api.Assertions.assertThrows(ExistingEmailException.class,
				() -> newResource(operations, org.mockito.Mockito.mock(AuthenticationManager.class),
						org.mockito.Mockito.mock(JWTGenerator.class)).insert(request));

		verify(operations, org.mockito.Mockito.never()).save(any(UserAccount.class));
	}

	@Test
	@DisplayName("T-01/T-07 autenticação delega ao AuthenticationManager e retorna JWT")
	void T01_T07_signinAuthenticatesAndReturnsToken() {
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		AuthenticationManager authenticationManager = org.mockito.Mockito.mock(AuthenticationManager.class);
		JWTGenerator jwtGenerator = org.mockito.Mockito.mock(JWTGenerator.class);
		Authentication authentication = org.mockito.Mockito.mock(Authentication.class);
		LoginDto request = new LoginDto();
		request.setEmail("user@example.test");
		request.setPassword("password");
		when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
				.thenReturn(authentication);
		when(jwtGenerator.generateToken(authentication)).thenReturn("token");

		ResponseEntity<AuthResponseDTO> response = newResource(operations, authenticationManager, jwtGenerator)
				.login(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("token", response.getBody().getAccessToken());
		verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
		verify(jwtGenerator).generateToken(authentication);
	}

	@Test
	@DisplayName("T-01/T-07 consulta converte modelo para DTO de resposta")
	void T01_T07_getMapsModelToResponseDto() {
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		UserAccount user = new UserAccount(1L, "Nome", "30", "user@example.test", "hash",
				java.util.List.of(new UserRole(2, "USER")));
		when(operations.findByEmail("user@example.test")).thenReturn(user);

		ResponseEntity<UserAccountResponseDTO> response = newResource(operations,
				org.mockito.Mockito.mock(AuthenticationManager.class),
				org.mockito.Mockito.mock(JWTGenerator.class)).RequestUsers("user@example.test");

		assertEquals(200, response.getStatusCode().value());
		assertEquals("user@example.test", response.getBody().getEmail());
		assertEquals("USER", response.getBody().getRoles().get(0).getName());
		verify(operations).findByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-01/T-07 alteração de autoridade delega e retorna sucesso")
	void T01_T07_setAuthoritiesDelegatesToUseCase() {
		UsersOperations operations = org.mockito.Mockito.mock(UsersOperations.class);
		SetAuthoritiesDTO request = new SetAuthoritiesDTO();
		request.setEmail("user@example.test");
		request.setRole("ADMIN");

		ResponseEntity<String> response = newResource(operations,
				org.mockito.Mockito.mock(AuthenticationManager.class),
				org.mockito.Mockito.mock(JWTGenerator.class)).setAuthorities(request);

		assertEquals(200, response.getStatusCode().value());
		assertEquals("Authority has been changed successfully", response.getBody());
		verify(operations).setAuthorities("user@example.test", "ADMIN");
	}
}
```

### `src/test/java/com/project/loginproject/config/ConfigTests.java` (alterar)

```java
package com.project.loginproject.config;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.application.usecase.UsersUseCase;

class ConfigTests {

	@Test
	@DisplayName("T-09 inicializa ADMIN e USER pela porta de entrada")
	void T09_runSavesBothRolesThroughPort() throws Exception {
		UsersOperations operations = mock(UsersOperations.class);
		CommandLineRunner runner = new config().initializeRoles(operations);

		runner.run(new String[0]);

		verify(operations).saveRole(argThat(role -> role.getId() == 1 && "ADMIN".equals(role.getName())));
		verify(operations).saveRole(argThat(role -> role.getId() == 2 && "USER".equals(role.getName())));
		verifyNoMoreInteractions(operations);
	}

	@Test
	@DisplayName("T-20 configura UsersOperations com UsersUseCase")
	void T20_usersOperationsBeanUsesUseCaseAndPorts() {
		UserPersistencePort persistence = mock(UserPersistencePort.class);
		PasswordHashPort passwordHash = mock(PasswordHashPort.class);

		UsersOperations operations = new config().usersOperations(persistence, passwordHash);

		assertInstanceOf(UsersUseCase.class, operations);
	}
}
```

## Como validar

- Testes: `./mvnw test`
- Build sem executar testes: `./mvnw -DskipTests package`
- Testes específicos: `./mvnw -Dtest=UserAccountTests,JpaUserPersistenceAdapterTests,SpringPasswordHashAdapterTests,UsersUseCaseCompatibilityTests,ImpUserDetailsServiceTests,UsersResourceCompatibilityTests,ArchitectureBoundaryTests,ConfigTests test`
- Roteiro manual: verificar os quatro caminhos `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`; confirmar cadastro com papel `USER`, autenticação e JWT e inicialização de `ADMIN`/`USER`. Isso caracteriza o comportamento atual; não prova equivalência com baseline aprovada (Q-2, suposição).
- Para execução local, `./mvnw spring-boot:run` requer a configuração e a instância MySQL disponíveis no ambiente.

## Dependências vulneráveis

| biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca |
|---|---:|---:|---|---|
| Spring Framework, gerenciado pelo Spring Boot | 6.0.14 (suposição; confirmar no scanner da empresa) | 6.0.23 ou posterior; Spring Boot 3.2.10 gerencia 6.1.13 (suposição; confirmar no scanner da empresa) | CVE-2024-38820 (confirmar no scanner da empresa) | Médio: atualização minor do Spring Boot pode alterar comportamento e exigir ajustes de compatibilidade. |

### `pom.xml` (alterar)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.2.10</version>
		<relativePath /> <!-- lookup parent from repository -->
	</parent>
	<groupId>com.project</groupId>
	<artifactId>loginproject</artifactId>
	<version>0.0.1-SNAPSHOT</version>
	<name>loginproject</name>
	<description>Register and Login system using JPA, MySQL, Spring Security and more</description>
	<properties>
		<java.version>17</java.version>
		<opentelemetry.version>1.32.0</opentelemetry.version>
	</properties>
	<dependencies>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-data-jpa</artifactId>
		</dependency>
		<dependency>
			<groupId>org.projectlombok</groupId>
			<artifactId>lombok</artifactId>
			<scope>provided</scope>
		</dependency>
		<dependency>
			<groupId>javax.xml.bind</groupId>
			<artifactId>jaxb-api</artifactId>
			<version>2.3.0</version>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-security</artifactId>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-web</artifactId>
		</dependency>
		<dependency>
			<groupId>io.opentelemetry</groupId>
			<artifactId>opentelemetry-api</artifactId>
			<version>${opentelemetry.version}</version>
		</dependency>
		<!-- https://mvnrepository.com/artifact/io.jsonwebtoken/jjwt -->
		<dependency>
			<groupId>io.jsonwebtoken</groupId>
			<artifactId>jjwt</artifactId>
			<version>0.9.1</version>
		</dependency>
		<dependency>
			<groupId>com.mysql</groupId>
			<artifactId>mysql-connector-j</artifactId>
			<scope>runtime</scope>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-test</artifactId>
			<scope>test</scope>
		</dependency>
		<dependency>
			<groupId>org.springframework.security</groupId>
			<artifactId>spring-security-test</artifactId>
			<scope>test</scope>
		</dependency>
	</dependencies>
	<build>
		<plugins>
			<plugin>
				<groupId>org.springframework.boot</groupId>
				<artifactId>spring-boot-maven-plugin</artifactId>
			</plugin>
		</plugins>
	</build>
</project>
```

## Observabilidade aplicada

Biblioteca: OpenTelemetry API 1.32.0, já declarada no `pom.xml` e usada por `Observability`.

Aproveita a instrumentação existente em `Observability.observe`: spans, contador `loginproject.operations`, histograma `loginproject.operation.duration` e logs em formato chave-valor com `correlation_id`. Foram adicionados pontos de instrumentação nas operações do adaptador JPA e na codificação de senha. Os nomes de operação não contêm dados pessoais; nenhuma senha, e-mail ou valor de conexão é registrado.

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
		return Observability.observe("persistence.find_by_email",
				() -> toModel(usersRepository.findByEmail(email)));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("persistence.find_by_password",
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
		return Observability.observe("persistence.save_user",
				() -> toModel(usersRepository.save(toEntity(user))));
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

		List<UserRole> roles = new ArrayList<>();
		for (Role role : entity.getRoles()) {
			roles.add(toModel(role));
		}

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private Users toEntity(UserAccount user) {
		Users entity = new Users();
		entity.setId(user.getId());
		entity.setName(user.getName());
		entity.setAge(user.getAge());
		entity.setEmail(user.getEmail());
		entity.setPassword(user.getPassword());

		List<Role> roles = new ArrayList<>();
		for (UserRole role : user.getRoles()) {
			Role persistedRole = rolesRepository.findByName(role.getName()).orElseGet(() -> {
				Role newRole = new Role();
				newRole.setId(role.getId());
				newRole.setName(role.getName());
				return newRole;
			});
			roles.add(persistedRole);
		}
		entity.setRoles(roles);

		return entity;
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

Configuração: `CorrelationIdFilter` gera e propaga o ID de correlação via MDC e no cabeçalho `X-Correlation-ID`. A API cria spans e instrumentos OpenTelemetry; o `pom.xml` consultado não declara SDK nem exporter. Para exportar traces e métricas por ambiente, é necessário configurar um OpenTelemetry SDK/exporter compatível no runtime. Logs permanecem sujeitos à configuração SLF4J existente.

## Resultado dos testes

- Comando: `./mvnw -q -B test`
- **Falhou:** 29 testes executados; 3 falhas, 4 erros e 0 ignorados.
- **Falha de código/teste:** `JpaUserPersistenceAdapterTests.T14_roleOperationsConvertAndDelegate`, `JpaUserPersistenceAdapterTests.java:116` — igualdade entre instâncias de `UserRole` falhou; a causa provável é o teste comparar objetos sem igualdade por valor.
- **Erros nos testes HTTP:** `UsersResourceCompatibilityTests.java:80, 95, 114, 126, 154 e 172` — Mockito não conseguiu criar mocks de `JWTGenerator`; a causa provável é o Byte Buddy usado pelo projeto não suportar Java 26 (suporta até Java 23). Os erros nas verificações de exceção decorrem da falha ao criar o mock.
- A execução do wrapper foi iniciada, corrigindo o bloqueio anterior de permissão; Maven não precisou estar instalado separadamente. A suíte continua falhando.

## Riscos e pontos de revisão

- Q-1 e Q-2 permanecem em aberto. Os critérios arquiteturais e a baseline são provisórios (suposição); não se afirma conformidade final ou equivalência anterior.
- T-12 não exigiu mudança de produção: o arquivo `UserAccount.java` já não possui import ou referência a entidade. O teste verifica os tipos de domínio.
- `Users` mantém `UserDetails`, mas as autoridades agora são convertidas para `SimpleGrantedAuthority`; `Role` não implementa mais interface de Spring Security. Rever a necessidade dessa compatibilidade interna e executar testes de autenticação.
- A busca de persistência por senha e o comportamento de `Users.getUsername()` são mantidos conforme código observado, sem alteração intencional de regra.
- O adaptador associa papéis existentes por nome; se não encontrar um papel, converte o modelo para entidade sem persistir automaticamente esse papel. Revisar o comportamento esperado para esse caso.
- Nenhum comando de build ou teste foi executado nesta resposta; resultados e execução local permanecem pendentes.
- A atualização de dependências vulneráveis não foi feita: o plano não identifica CVEs/GHSAs nem versões corrigidas, e não há resultado de scanner nas entradas. Confirmar com verificação de dependências antes de propor atualização compatível.
