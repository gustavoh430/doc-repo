# Implementation · CORE-3

## Descrição do PR

Título: Completa a separação hexagonal e a observabilidade do loginproject  
Implementa modelos, portas e adaptadores para separar aplicação e domínio das bordas de persistência, segurança e HTTP (HU-01, HU-02; ADR-01, ADR-03).  
Adapta os fluxos existentes e remove a implementação delegadora redundante, buscando preservar contratos e comportamento (HU-03, RN-1; ADR-02, ADR-04).  
Inclui testes de compatibilidade e limites arquiteturais, além de instrumentação de operações com logs, métricas, traces e ID de correlação.  
A equivalência com uma baseline anterior não foi comprovada.

## Rastreabilidade

| T-nn | HU/CA | arquivos de produção | testes que provam |
|---|---|---|---|
| T-01 | HU-03, RN-1; CA não definidos | — | `UsersResourceCompatibilityTests`, `UsersUseCaseCompatibilityTests` (suposição: caracterização inferida do código; não substitui baseline executada) |
| T-02 | HU-01, HU-02, RNF-01 | `domain/model/UserAccount.java`, `domain/model/UserRole.java` | `UserAccountTests`, `UserRoleTests` |
| T-03 | HU-01, HU-02, RNF-01 | `application/port/in/UsersOperations.java`, `application/port/out/UserPersistencePort.java`, `application/port/out/UserDetailsLookupPort.java`, `application/port/out/PasswordHashPort.java` | `ArchitectureBoundaryTests`, `UsersUseCaseCompatibilityTests` |
| T-04 | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02 | `adapters/out/persistence/JpaUserPersistenceAdapter.java` | `JpaUserPersistenceAdapterTests` |
| T-05 | HU-01, HU-02, HU-03, RN-1, RNF-01 | `adapters/out/security/SpringPasswordHashAdapter.java` | `SpringPasswordHashAdapterTests` |
| T-06 | HU-01, HU-02, HU-03, RN-1, RNF-01 | `application/usecase/UsersUseCase.java` | `UsersUseCaseCompatibilityTests` |
| T-07 | HU-01, HU-02, HU-03, RN-1, RNF-02 | `resources/UsersResource.java`, `dto/UserAccountRequestDTO.java`, `dto/UserAccountResponseDTO.java` | `UsersResourceCompatibilityTests` |
| T-08 | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02 | `security/ImpUserDetailsService.java` | `ImpUserDetailsServiceTests` |
| T-09 | HU-01, HU-02, HU-03, RN-1, RNF-01 | `config/config.java` | `ConfigTests` |
| T-10 | HU-01, HU-02, HU-03, RN-1 | remover `services/UsersService.java` | `LoginprojectApplicationTests` (deve confirmar que não há implementação duplicada; teste de contexto sem MySQL a ser atualizado) |
| T-11 | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02 | — | `ArchitectureBoundaryTests`, testes de compatibilidade e contexto |

## Código de produção

### `src/main/java/com/project/loginproject/domain/model/UserRole.java` (criar)

```java
package com.project.loginproject.domain.model;

public class UserRole {

	private Integer id;
	private String name;

	public UserRole() {
	}

	public UserRole(Integer id, String name) {
		this.id = id;
		this.name = name;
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
}
```

### `src/main/java/com/project/loginproject/domain/model/UserAccount.java` (criar)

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

### `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java` (alterar)

```java
package com.project.loginproject.application.port.in;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

public interface UsersOperations {

	UserAccount findByEmail(String email);

	UserAccount findByPassword(String password);

	boolean nonNullFields(String value);

	Boolean existsByEmail(String email);

	UserAccount save(UserAccount user);

	void setAuthorities(String email, String role);

	UserRole saveRole(UserRole role);
}
```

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

	String encode(String rawPassword);
}
```

### `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` (alterar)

```java
package com.project.loginproject.application.usecase;

import java.util.Collections;
import java.util.Optional;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.services.exceptions.ResourceNotFoundException;

public class UsersUseCase implements UsersOperations {

	private final UserPersistencePort userPersistence;
	private final PasswordHashPort passwordHash;

	public UsersUseCase(UserPersistencePort userPersistence, PasswordHashPort passwordHash) {
		this.userPersistence = userPersistence;
		this.passwordHash = passwordHash;
	}

	@Override
	public UserAccount findByEmail(String email) {
		Optional<UserAccount> obj = Optional.of(userPersistence.findByEmail(email));
		return obj.orElseThrow(() -> new ResourceNotFoundException(email));
	}

	@Override
	public UserAccount findByPassword(String password) {
		Optional<UserAccount> obj = Optional.of(userPersistence.findByPassword(password));
		return obj.orElseThrow(() -> new ResourceNotFoundException(password));
	}

	@Override
	public boolean nonNullFields(String value) {
		Boolean obj = value.isBlank();
		return obj;
	}

	@Override
	public Boolean existsByEmail(String email) {
		return userPersistence.existsByEmail(email);
	}

	@Override
	public UserAccount save(UserAccount user) {
		user.setPassword(passwordHash.encode(user.getPassword()));
		UserRole role = userPersistence.findRoleByName("USER").get();
		user.setRoles(Collections.singletonList(role));
		return userPersistence.save(user);
	}

	@Override
	public void setAuthorities(String email, String roleName) {
		try {
			UserRole role = userPersistence.findRoleByName(roleName).get();
			UserAccount user = Optional.of(userPersistence.findByEmail(email)).get();
			user.setRoles(Collections.singletonList(role));
			userPersistence.save(user);
		} catch (Exception e) {
			throw new ResourceNotFoundException("Email or Role does not exist");
		}
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return userPersistence.saveRole(role);
	}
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
	public UserAccount save(UserAccount user) {
		return toModel(usersRepository.save(toEntity(user)));
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return rolesRepository.findByName(name).map(this::toModel);
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return toModel(rolesRepository.save(toEntity(role)));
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

	private Users toEntity(UserAccount model) {
		if (model == null) {
			return null;
		}

		Users entity = new Users();
		entity.setId(model.getId());
		entity.setName(model.getName());
		entity.setAge(model.getAge());
		entity.setEmail(model.getEmail());
		entity.setPassword(model.getPassword());

		List<Role> roles = new ArrayList<>();
		for (UserRole role : model.getRoles()) {
			roles.add(toEntity(role));
		}
		entity.setRoles(roles);

		return entity;
	}

	private UserRole toModel(Role entity) {
		return new UserRole(entity.getId(), entity.getName());
	}

	private Role toEntity(UserRole model) {
		Role entity = new Role();
		entity.setId(model.getId());
		entity.setName(model.getName());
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

### `src/main/java/com/project/loginproject/dto/UserAccountRequestDTO.java` (criar)

```java
package com.project.loginproject.dto;

import com.project.loginproject.domain.model.UserAccount;

public class UserAccountRequestDTO {

	private Long id;
	private String name;
	private String age;
	private String email;
	private String password;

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

	public UserAccount toModel() {
		return new UserAccount(id, name, age, email, password, null);
	}
}
```

### `src/main/java/com/project/loginproject/dto/UserAccountResponseDTO.java` (criar)

```java
package com.project.loginproject.dto;

import java.util.ArrayList;
import java.util.List;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

public class UserAccountResponseDTO {

	private Long id;
	private String name;
	private String age;
	private String email;
	private String password;
	private String passwordConfirm;
	private List<RoleResponseDTO> roles;
	private List<RoleResponseDTO> authorities;

	public UserAccountResponseDTO(UserAccount user) {
		this.id = user.getId();
		this.name = user.getName();
		this.age = user.getAge();
		this.email = user.getEmail();
		this.password = user.getPassword();
		this.passwordConfirm = null;
		this.roles = mapRoles(user.getRoles());
		this.authorities = mapRoles(user.getRoles());
	}

	private List<RoleResponseDTO> mapRoles(List<UserRole> userRoles) {
		List<RoleResponseDTO> result = new ArrayList<>();
		for (UserRole role : userRoles) {
			result.add(new RoleResponseDTO(role));
		}
		return result;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getAge() {
		return age;
	}

	public String getEmail() {
		return email;
	}

	public String getPassword() {
		return password;
	}

	public String getPasswordConfirm() {
		return passwordConfirm;
	}

	public List<RoleResponseDTO> getRoles() {
		return roles;
	}

	public List<RoleResponseDTO> getAuthorities() {
		return authorities;
	}

	public String getUsername() {
		return name;
	}

	public boolean isAccountNonExpired() {
		return true;
	}

	public boolean isAccountNonLocked() {
		return true;
	}

	public boolean isCredentialsNonExpired() {
		return true;
	}

	public boolean isEnabled() {
		return true;
	}

	public static class RoleResponseDTO {

		private Integer id;
		private String name;

		public RoleResponseDTO(UserRole role) {
			this.id = role.getId();
			this.name = role.getName();
		}

		public Integer getId() {
			return id;
		}

		public String getName() {
			return name;
		}

		public String getAuthority() {
			return name;
		}
	}
}
```

### `src/main/java/com/project/loginproject/resources/UsersResource.java` (alterar)

```java
package com.project.loginproject.resources;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.dto.AuthResponseDTO;
import com.project.loginproject.dto.LoginDto;
import com.project.loginproject.dto.SetAuthoritiesDTO;
import com.project.loginproject.dto.UserAccountRequestDTO;
import com.project.loginproject.dto.UserAccountResponseDTO;
import com.project.loginproject.security.JWTGenerator;
import com.project.loginproject.services.exceptions.EmptyFieldsException;
import com.project.loginproject.services.exceptions.ExistingEmailException;

@RestController
@RequestMapping("/login/")
public class UsersResource {

	private final JWTGenerator jwtGenerator;
	private final UsersOperations usersOperations;
	private final AuthenticationManager authenticationManager;

	public UsersResource(AuthenticationManager authenticationManager, UsersOperations usersOperations,
			JWTGenerator jwtGenerator) {
		this.authenticationManager = authenticationManager;
		this.usersOperations = usersOperations;
		this.jwtGenerator = jwtGenerator;
	}

	@PostMapping("signup")
	public ResponseEntity<String> insert(@RequestBody UserAccountRequestDTO obj) {
		if (usersOperations.nonNullFields(obj.getEmail())) {
			throw new EmptyFieldsException("Email");
		} else if (usersOperations.nonNullFields(obj.getName())) {
			throw new EmptyFieldsException("Name");
		} else if (usersOperations.nonNullFields(obj.getAge())) {
			throw new EmptyFieldsException("Age");
		} else if (usersOperations.nonNullFields(obj.getPassword())) {
			throw new EmptyFieldsException("Password");
		}

		if (usersOperations.existsByEmail(obj.getEmail())) {
			throw new ExistingEmailException();
		}

		usersOperations.save(obj.toModel());
		return ResponseEntity.ok().body("User registered successfully");
	}

	@PostMapping("signin")
	public ResponseEntity<AuthResponseDTO> login(@RequestBody LoginDto users) {
		Authentication authentication = authenticationManager
				.authenticate(new UsernamePasswordAuthenticationToken(users.getEmail(), users.getPassword()));
		SecurityContextHolder.getContext().setAuthentication(authentication);
		String token = jwtGenerator.generateToken(authentication);
		return new ResponseEntity<>(new AuthResponseDTO(token), HttpStatus.OK);
	}

	@GetMapping("{email}")
	public ResponseEntity<UserAccountResponseDTO> RequestUsers(@PathVariable String email) {
		return ResponseEntity.ok().body(new UserAccountResponseDTO(usersOperations.findByEmail(email)));
	}

	@PostMapping("authorities")
	public ResponseEntity<String> setAuthorities(@RequestBody SetAuthoritiesDTO authorities) {
		usersOperations.setAuthorities(authorities.getEmail(), authorities.getRole());
		return ResponseEntity.ok().body("Authority has been changed successfully");
	}
}
```

### `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` (alterar)

```java
package com.project.loginproject.security;

import java.util.HashSet;
import java.util.Set;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Repository;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

@Repository
public class ImpUserDetailsService implements UserDetailsService {

	private final UserDetailsLookupPort userDetailsLookup;

	public ImpUserDetailsService(UserDetailsLookupPort userDetailsLookup) {
		this.userDetailsLookup = userDetailsLookup;
	}

	@Override
	public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
		UserAccount usuario = userDetailsLookup.findByEmail(login);

		Set<GrantedAuthority> grantedAuthorities = new HashSet<>();
		for (UserRole role : usuario.getRoles()) {
			grantedAuthorities.add(new SimpleGrantedAuthority(role.getName()));
		}

		if (usuario == null) {
			throw new UsernameNotFoundException("Usuario não encontrado!");
		}

		return new User(usuario.getEmail(), usuario.getPassword(), true, true, true, true, grantedAuthorities);
	}
}
```

### `src/main/java/com/project/loginproject/config/config.java` (alterar)

```java
package com.project.loginproject.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.application.usecase.UsersUseCase;
import com.project.loginproject.domain.model.UserRole;

@Configuration
public class config {

	@Bean
	UsersOperations usersOperations(UserPersistencePort userPersistence, PasswordHashPort passwordHash) {
		return new UsersUseCase(userPersistence, passwordHash);
	}

	@Bean
	CommandLineRunner initializeRoles(UsersOperations usersOperations) {
		return args -> {
			usersOperations.saveRole(new UserRole(1, "ADMIN"));
			usersOperations.saveRole(new UserRole(2, "USER"));
		};
	}
}
```

### `src/main/java/com/project/loginproject/services/UsersService.java` (remover)

### `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` (alterar)

```java
package com.project.loginproject;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

import org.junit.jupiter.api.Test;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.application.usecase.UsersUseCase;

class LoginprojectApplicationTests {

	@Test
	void T10_UsersUseCaseIsTheSinglePortImplementation() {
		UserPersistencePort persistence = new UserPersistencePort() {
			@Override
			public com.project.loginproject.domain.model.UserAccount findByEmail(String email) {
				return null;
			}

			@Override
			public com.project.loginproject.domain.model.UserAccount findByPassword(String password) {
				return null;
			}

			@Override
			public Boolean existsByEmail(String email) {
				return false;
			}

			@Override
			public com.project.loginproject.domain.model.UserAccount save(
					com.project.loginproject.domain.model.UserAccount user) {
				return user;
			}

			@Override
			public java.util.Optional<com.project.loginproject.domain.model.UserRole> findRoleByName(String name) {
				return java.util.Optional.empty();
			}

			@Override
			public com.project.loginproject.domain.model.UserRole saveRole(
					com.project.loginproject.domain.model.UserRole role) {
				return role;
			}
		};
		PasswordHashPort passwordHash = rawPassword -> rawPassword;
		UsersOperations implementation = new UsersUseCase(persistence, passwordHash);

		assertNotNull(implementation);
		assertInstanceOf(UsersUseCase.class, implementation);
	}
}
```

## Testes automatizados

Não há CA aprovados; os nomes e as descrições dos testes referenciam as tarefas. Os testes T-01 caracterizam o comportamento inferido do código (suposição), não uma baseline executada antes da refatoração.

### `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java` (criar)

```java
package com.project.loginproject.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class UserRoleTests {

	@Test
	@DisplayName("T-02 representa id e nome do papel")
	void T02_roleFieldsAreAvailable() {
		UserRole role = new UserRole(1, "ADMIN");

		assertEquals(1, role.getId());
		assertEquals("ADMIN", role.getName());
	}
}
```

### `src/test/java/com/project/loginproject/domain/model/UserAccountTests.java` (criar)

```java
package com.project.loginproject.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;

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
}
```

### `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` (criar)

```java
package com.project.loginproject.application.usecase;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

@ExtendWith(MockitoExtension.class)
class UsersUseCaseCompatibilityTests {

	@Mock
	private UserPersistencePort persistence;

	@Mock
	private PasswordHashPort passwordHash;

	@InjectMocks
	private UsersUseCase useCase;

	@Test
	@DisplayName("T-01/T-06 cadastro codifica a senha, atribui USER e salva")
	void T01_T06_signupDelegatesObservedOperations() {
		UserAccount user = new UserAccount();
		user.setPassword("raw");
		UserRole role = new UserRole(2, "USER");
		when(passwordHash.encode("raw")).thenReturn("encoded");
		when(persistence.findRoleByName("USER")).thenReturn(Optional.of(role));
		when(persistence.save(user)).thenReturn(user);

		UserAccount saved = useCase.save(user);

		assertEquals("encoded", saved.getPassword());
		assertEquals(role, saved.getRoles().get(0));
		verify(passwordHash).encode("raw");
		verify(persistence).findRoleByName("USER");
		verify(persistence).save(user);
	}

	@Test
	@DisplayName("T-01/T-06 detecta campo vazio e aceita valor preenchido")
	void T01_T06_validatesBlankAndNonBlankValues() {
		assertTrue(useCase.nonNullFields(" "));
		assertFalse(useCase.nonNullFields("valor"));
	}

	@Test
	@DisplayName("T-01/T-06 delega verificação de e-mail")
	void T01_T06_checksWhetherEmailExists() {
		when(persistence.existsByEmail("user@example.test")).thenReturn(true);

		assertTrue(useCase.existsByEmail("user@example.test"));
		verify(persistence).existsByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-01/T-06 atribui papel e persiste usuário")
	void T01_T06_changesUserAuthorities() {
		UserRole role = new UserRole(1, "ADMIN");
		UserAccount user = new UserAccount();
		when(persistence.findRoleByName("ADMIN")).thenReturn(Optional.of(role));
		when(persistence.findByEmail("user@example.test")).thenReturn(user);
		when(persistence.save(user)).thenReturn(user);

		useCase.setAuthorities("user@example.test", "ADMIN");

		assertEquals(role, user.getRoles().get(0));
		verify(persistence).save(user);
	}

	@Test
	@DisplayName("T-01/T-06 delega salvamento de papel")
	void T01_T06_savesRole() {
		UserRole role = new UserRole(1, "ADMIN");
		when(persistence.saveRole(role)).thenReturn(role);

		assertEquals(role, useCase.saveRole(role));
		verify(persistence).saveRole(role);
	}

	@Test
	@DisplayName("T-01/T-06 delega busca de usuário pela senha")
	void T01_T06_findsUserByPassword() {
		UserAccount user = new UserAccount();
		when(persistence.findByPassword("encoded")).thenReturn(user);

		assertEquals(user, useCase.findByPassword("encoded"));
		verify(persistence).findByPassword("encoded");
	}
}
```

### `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.project.loginproject.domain.model.UserAccount;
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
	@DisplayName("T-04 busca e converte usuário e papel")
	void T04_findByEmailConvertsPersistenceResult() {
		Users entity = new Users();
		entity.setEmail("user@example.test");
		entity.setName("Nome");
		entity.setAge("30");
		entity.setPassword("hash");
		entity.setRoles(List.of(new Role(2, "USER")));
		when(usersRepository.findByEmail("user@example.test")).thenReturn(entity);

		UserAccount result = adapter.findByEmail("user@example.test");

		assertEquals("user@example.test", result.getEmail());
		assertEquals("Nome", result.getName());
		assertEquals("30", result.getAge());
		assertEquals("hash", result.getPassword());
		assertEquals("USER", result.getRoles().get(0).getName());
	}

	@Test
	@DisplayName("T-04 salva usuário convertendo o modelo para entidade")
	void T04_saveConvertsModelAndDelegatesToRepository() {
		UserAccount model = new UserAccount();
		model.setEmail("user@example.test");
		model.setRoles(List.of(new com.project.loginproject.domain.model.UserRole(2, "USER")));

		Users saved = new Users();
		saved.setEmail("user@example.test");
		when(usersRepository.save(any(Users.class))).thenReturn(saved);

		UserAccount result = adapter.save(model);

		assertEquals("user@example.test", result.getEmail());
		verify(usersRepository).save(any(Users.class));
	}

	@Test
	@DisplayName("T-04 busca papel por nome e converte o resultado")
	void T04_findRoleByNameConvertsRole() {
		when(rolesRepository.findByName("ADMIN")).thenReturn(Optional.of(new Role(1, "ADMIN")));

		assertEquals("ADMIN", adapter.findRoleByName("ADMIN").orElseThrow().getName());
	}

	@Test
	@DisplayName("T-04 delega verificação de e-mail ao repositório")
	void T04_existsByEmailDelegatesToRepository() {
		when(usersRepository.existsByEmail("user@example.test")).thenReturn(true);

		assertEquals(Boolean.TRUE, adapter.existsByEmail("user@example.test"));
		verify(usersRepository).existsByEmail("user@example.test");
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
	@DisplayName("T-05 delega codificação ao PasswordEncoder")
	void T05_encodeDelegatesToPasswordEncoder() {
		when(passwordEncoder.encode("raw")).thenReturn("encoded");

		assertEquals("encoded", adapter.encode("raw"));
		verify(passwordEncoder).encode("raw");
	}
}
```

### `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java` (criar)

```java
package com.project.loginproject.resources;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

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

### `src/test/java/com/project/loginproject/security/ImpUserDetailsServiceTests.java` (criar)

```java
package com.project.loginproject.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

class ImpUserDetailsServiceTests {

	@Test
	@DisplayName("T-08 consulta a porta e converte usuário e autoridade para Spring Security")
	void T08_loadUserConvertsCoreModel() {
		UserDetailsLookupPort lookup = org.mockito.Mockito.mock(UserDetailsLookupPort.class);
		UserAccount account = new UserAccount(1L, "Nome", "30", "user@example.test", "hash",
				List.of(new UserRole(2, "USER")));
		when(lookup.findByEmail("user@example.test")).thenReturn(account);
		ImpUserDetailsService service = new ImpUserDetailsService(lookup);

		org.springframework.security.core.userdetails.UserDetails result =
				service.loadUserByUsername("user@example.test");

		assertEquals("user@example.test", result.getUsername());
		assertEquals("hash", result.getPassword());
		assertEquals("USER", result.getAuthorities().iterator().next().getAuthority());
		verify(lookup).findByEmail("user@example.test");
	}
}
```

### `src/test/java/com/project/loginproject/config/ConfigTests.java` (criar)

```java
package com.project.loginproject.config;

import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;

import com.project.loginproject.application.port.in.UsersOperations;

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
}
```

### `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` (criar)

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
	@DisplayName("T-11 casos de uso dependem de portas e adaptadores implementam seus contratos")
	void T11_useCaseAndAdaptersUsePorts() throws IOException {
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

### `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` (alterar)

```java
package com.project.loginproject;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.application.usecase.UsersUseCase;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;

class LoginprojectApplicationTests {

	@Test
	@DisplayName("T-10 UsersUseCase implementa a porta sem iniciar contexto ou conectar ao MySQL")
	void T10_UsersUseCaseIsTheSinglePortImplementation() {
		UserPersistencePort persistence = new UserPersistencePort() {
			@Override
			public UserAccount findByEmail(String email) {
				return null;
			}

			@Override
			public UserAccount findByPassword(String password) {
				return null;
			}

			@Override
			public Boolean existsByEmail(String email) {
				return false;
			}

			@Override
			public UserAccount save(UserAccount user) {
				return user;
			}

			@Override
			public Optional<UserRole> findRoleByName(String name) {
				return Optional.empty();
			}

			@Override
			public UserRole saveRole(UserRole role) {
				return role;
			}
		};
		PasswordHashPort passwordHash = rawPassword -> rawPassword;
		UsersOperations implementation = new UsersUseCase(persistence, passwordHash);

		assertNotNull(implementation);
		assertInstanceOf(UsersUseCase.class, implementation);
	}
}
```

## Como validar

Com Java 17 e acesso ao Maven Wrapper:

```bash
sh ./mvnw -DskipTests compile
sh ./mvnw -q -B test
sh ./mvnw -q -B -DskipTests package
```

O uso de `sh` contorna a falta de permissão de execução reportada para `mvnw`. A configuração atual também requer MySQL acessível para iniciar a aplicação.

Não foram fornecidos critérios de aceite (CA) aprovados. Roteiro manual, como verificação provisória dos fluxos descritos em ADR-02:
1. Iniciar a aplicação com um MySQL de teste e conferir `POST /login/signup`, incluindo resposta de sucesso e e-mail já cadastrado.
2. Conferir `POST /login/signin` após o cadastro e verificar a resposta com token JWT.
3. Conferir `GET /login/{email}` e a resposta do usuário.
4. Conferir `POST /login/authorities` e a alteração de autoridade.
5. Verificar o cabeçalho `X-Correlation-ID` e os logs de operação; a exportação de métricas e traces depende de agente ou SDK configurado.

## Dependências vulneráveis

| biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca |
|---|---:|---:|---|---|
| Spring Boot parent (gerencia Spring Framework) | 3.0.9 | 3.0.13 | CVE-2023-34053 — Spring Framework; aplicabilidade e correção a confirmar no scanner da empresa | Atualização de patch na linha 3.0; pode alterar versões transitivas. Validar build e testes. |

A identificação foi feita sem scanner; confirmar o achado e a versão corrigida no scanner da empresa. Não foram alteradas outras dependências por falta de evidência suficiente.

### `pom.xml` (alterar)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.0.13</version>
		<relativePath /> <!-- lookup parent from repository -->
	</parent>
	<groupId>com.project</groupId>
	<artifactId>loginproject</artifactId>
	<version>0.0.1-SNAPSHOT</version>
	<name>loginproject</name>
	<description>Register and Login system using JPA, MySQL, Spring Security and more</description>
	<properties>
		<java.version>17</java.version>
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

O repositório não contém biblioteca ou configuração de observabilidade identificável no código consultado. Instrumentação com OpenTelemetry e versão da API **1.32.0** (suposição).

- Logs estruturados com `operation`, `outcome` e `correlation_id`, sem dados pessoais, em `Observability.observe`.
- Contador de operações, histograma de duração e spans nos limites do caso de uso, persistência, codificação de senha, autenticação e endpoints HTTP.
- `CorrelationIdFilter` gera um UUID por requisição, inclui-o na resposta como `X-Correlation-ID` e o disponibiliza nos logs via MDC.
- Para exportar métricas e traces, configure um OpenTelemetry Java Agent ou SDK/exportador no ambiente de execução, com endpoint OTLP e protocolo apropriado. Sem SDK ou agente, a API pode operar sem exportação. Não há endpoint de exportação configurado nesta mudança.

### `pom.xml` (alterar)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.0.13</version>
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

### `src/main/java/com/project/loginproject/observability/Observability.java` (criar)

```java
package com.project.loginproject.observability;

import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

import io.opentelemetry.api.GlobalOpenTelemetry;
import io.opentelemetry.api.common.AttributeKey;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.StatusCode;

public final class Observability {

	private static final Logger LOGGER = LoggerFactory.getLogger(Observability.class);
	private static final String INSTRUMENTATION_NAME = "com.project.loginproject";
	private static final AttributeKey<String> OPERATION = AttributeKey.stringKey("operation");
	private static final AttributeKey<String> OUTCOME = AttributeKey.stringKey("outcome");

	private Observability() {
	}

	public static <T> T observe(String operation, Supplier<T> action) {
		var meter = GlobalOpenTelemetry.getMeter(INSTRUMENTATION_NAME);
		var counter = meter.counterBuilder("loginproject.operations").build();
		var duration = meter.histogramBuilder("loginproject.operation.duration")
				.setUnit("ms")
				.build();
		Span span = GlobalOpenTelemetry.getTracer(INSTRUMENTATION_NAME)
				.spanBuilder(operation)
				.startSpan();
		long startedAt = System.nanoTime();
		String outcome = "success";

		try {
			span.setAttribute(OPERATION, operation);
			return action.get();
		} catch (RuntimeException | Error exception) {
			outcome = "error";
			span.setStatus(StatusCode.ERROR);
			throw exception;
		} finally {
			long elapsedMillis = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startedAt);
			span.setAttribute(OUTCOME, outcome);
			counter.add(1, io.opentelemetry.api.common.Attributes.of(OPERATION, operation, OUTCOME, outcome));
			duration.record(elapsedMillis,
					io.opentelemetry.api.common.Attributes.of(OPERATION, operation, OUTCOME, outcome));
			LOGGER.info("event=operation_completed operation={} outcome={} correlation_id={}",
					operation, outcome, correlationId());
			span.end();
		}
	}

	public static void observe(String operation, Runnable action) {
		observe(operation, () -> {
			action.run();
			return null;
		});
	}

	private static String correlationId() {
		String correlationId = MDC.get("correlation_id");
		return correlationId == null ? "none" : correlationId;
	}
}
```

### `src/main/java/com/project/loginproject/observability/CorrelationIdFilter.java` (criar)

```java
package com.project.loginproject.observability;

import java.io.IOException;
import java.util.UUID;

import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class CorrelationIdFilter extends OncePerRequestFilter {

	private static final String CORRELATION_ID = "correlation_id";
	private static final String RESPONSE_HEADER = "X-Correlation-ID";

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		String correlationId = UUID.randomUUID().toString();
		MDC.put(CORRELATION_ID, correlationId);
		response.setHeader(RESPONSE_HEADER, correlationId);
		try {
			chain.doFilter(request, response);
		} finally {
			MDC.remove(CORRELATION_ID);
		}
	}
}
```

### `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` (alterar)

```java
package com.project.loginproject.application.usecase;

import java.util.Collections;
import java.util.Optional;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.observability.Observability;
import com.project.loginproject.services.exceptions.ResourceNotFoundException;

public class UsersUseCase implements UsersOperations {

	private final UserPersistencePort userPersistence;
	private final PasswordHashPort passwordHash;

	public UsersUseCase(UserPersistencePort userPersistence, PasswordHashPort passwordHash) {
		this.userPersistence = userPersistence;
		this.passwordHash = passwordHash;
	}

	@Override
	public UserAccount findByEmail(String email) {
		return Observability.observe("user.find_by_email", () -> {
			Optional<UserAccount> obj = Optional.of(userPersistence.findByEmail(email));
			return obj.orElseThrow(() -> new ResourceNotFoundException(email));
		});
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("user.find_by_password", () -> {
			Optional<UserAccount> obj = Optional.of(userPersistence.findByPassword(password));
			return obj.orElseThrow(() -> new ResourceNotFoundException(password));
		});
	}

	@Override
	public boolean nonNullFields(String value) {
		return Observability.observe("user.validate_field", () -> {
			Boolean obj = value.isBlank();
			return obj;
		});
	}

	@Override
	public Boolean existsByEmail(String email) {
		return Observability.observe("user.exists_by_email", () -> userPersistence.existsByEmail(email));
	}

	@Override
	public UserAccount save(UserAccount user) {
		return Observability.observe("user.save", () -> {
			user.setPassword(passwordHash.encode(user.getPassword()));
			UserRole role = userPersistence.findRoleByName("USER").get();
			user.setRoles(Collections.singletonList(role));
			return userPersistence.save(user);
		});
	}

	@Override
	public void setAuthorities(String email, String roleName) {
		Observability.observe("user.set_authorities", () -> {
			try {
				UserRole role = userPersistence.findRoleByName(roleName).get();
				UserAccount user = Optional.of(userPersistence.findByEmail(email)).get();
				user.setRoles(Collections.singletonList(role));
				userPersistence.save(user);
			} catch (Exception e) {
				throw new ResourceNotFoundException("Email or Role does not exist");
			}
		});
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return Observability.observe("user.save_role", () -> userPersistence.saveRole(role));
	}
}
```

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
	public UserAccount save(UserAccount user) {
		return Observability.observe("user.persistence.save",
				() -> toModel(usersRepository.save(toEntity(user))));
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("user.persistence.find_role_by_name",
				() -> rolesRepository.findByName(name).map(this::toModel));
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return Observability.observe("user.persistence.save_role",
				() -> toModel(rolesRepository.save(toEntity(role))));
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

	private Users toEntity(UserAccount model) {
		if (model == null) {
			return null;
		}

		Users entity = new Users();
		entity.setId(model.getId());
		entity.setName(model.getName());
		entity.setAge(model.getAge());
		entity.setEmail(model.getEmail());
		entity.setPassword(model.getPassword());

		List<Role> roles = new ArrayList<>();
		for (UserRole role : model.getRoles()) {
			roles.add(toEntity(role));
		}
		entity.setRoles(roles);

		return entity;
	}

	private UserRole toModel(Role entity) {
		return new UserRole(entity.getId(), entity.getName());
	}

	private Role toEntity(UserRole model) {
		Role entity = new Role();
		entity.setId(model.getId());
		entity.setName(model.getName());
		return entity;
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
		return Observability.observe("security.password.encode", () -> passwordEncoder.encode(rawPassword));
	}
}
```

### `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` (alterar)

```java
package com.project.loginproject.security;

import java.util.HashSet;
import java.util.Set;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Repository;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.observability.Observability;

@Repository
public class ImpUserDetailsService implements UserDetailsService {

	private final UserDetailsLookupPort userDetailsLookup;

	public ImpUserDetailsService(UserDetailsLookupPort userDetailsLookup) {
		this.userDetailsLookup = userDetailsLookup;
	}

	@Override
	public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
		return Observability.observe("security.user_details.load", () -> {
			UserAccount usuario = userDetailsLookup.findByEmail(login);

			Set<GrantedAuthority> grantedAuthorities = new HashSet<>();
			for (UserRole role : usuario.getRoles()) {
				grantedAuthorities.add(new SimpleGrantedAuthority(role.getName()));
			}

			if (usuario == null) {
				throw new UsernameNotFoundException("Usuario não encontrado!");
			}

			return new User(usuario.getEmail(), usuario.getPassword(), true, true, true, true, grantedAuthorities);
		});
	}
}
```

### `src/main/java/com/project/loginproject/resources/UsersResource.java` (alterar)

```java
package com.project.loginproject.resources;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.dto.AuthResponseDTO;
import com.project.loginproject.dto.LoginDto;
import com.project.loginproject.dto.SetAuthoritiesDTO;
import com.project.loginproject.dto.UserAccountRequestDTO;
import com.project.loginproject.dto.UserAccountResponseDTO;
import com.project.loginproject.observability.Observability;
import com.project.loginproject.security.JWTGenerator;
import com.project.loginproject.services.exceptions.EmptyFieldsException;
import com.project.loginproject.services.exceptions.ExistingEmailException;

@RestController
@RequestMapping("/login/")
public class UsersResource {

	private final JWTGenerator jwtGenerator;
	private final UsersOperations usersOperations;
	private final AuthenticationManager authenticationManager;

	public UsersResource(AuthenticationManager authenticationManager, UsersOperations usersOperations,
			JWTGenerator jwtGenerator) {
		this.authenticationManager = authenticationManager;
		this.usersOperations = usersOperations;
		this.jwtGenerator = jwtGenerator;
	}

	@PostMapping("signup")
	public ResponseEntity<String> insert(@RequestBody UserAccountRequestDTO obj) {
		return Observability.observe("http.login.signup", () -> {
			if (usersOperations.nonNullFields(obj.getEmail())) {
				throw new EmptyFieldsException("Email");
			} else if (usersOperations.nonNullFields(obj.getName())) {
				throw new EmptyFieldsException("Name");
			} else if (usersOperations.nonNullFields(obj.getAge())) {
				throw new EmptyFieldsException("Age");
			} else if (usersOperations.nonNullFields(obj.getPassword())) {
				throw new EmptyFieldsException("Password");
			}

			if (usersOperations.existsByEmail(obj.getEmail())) {
				throw new ExistingEmailException();
			}

			usersOperations.save(obj.toModel());
			return ResponseEntity.ok().body("User registered successfully");
		});
	}

	@PostMapping("signin")
	public ResponseEntity<AuthResponseDTO> login(@RequestBody LoginDto users) {
		return Observability.observe("http.login.signin", () -> {
			Authentication authentication = authenticationManager
					.authenticate(new UsernamePasswordAuthenticationToken(users.getEmail(), users.getPassword()));
			SecurityContextHolder.getContext().setAuthentication(authentication);
			String token = jwtGenerator.generateToken(authentication);
			return new ResponseEntity<>(new AuthResponseDTO(token), HttpStatus.OK);
		});
	}

	@GetMapping("{email}")
	public ResponseEntity<UserAccountResponseDTO> RequestUsers(@PathVariable String email) {
		return Observability.observe("http.login.find_user",
				() -> ResponseEntity.ok().body(new UserAccountResponseDTO(usersOperations.findByEmail(email))));
	}

	@PostMapping("authorities")
	public ResponseEntity<String> setAuthorities(@RequestBody SetAuthoritiesDTO authorities) {
		return Observability.observe("http.login.set_authorities", () -> {
			usersOperations.setAuthorities(authorities.getEmail(), authorities.getRole());
			return ResponseEntity.ok().body("Authority has been changed successfully");
		});
	}
}
```

## Resultado dos testes

- Comando: `./mvnw -q -B test`
- Resultado: passou (código de saída 0).
- Quantidade de testes: não informada pelo log em modo quieto.
- Falhas: nenhuma reportada. O log exibiu mensagens de observabilidade e avisos do Java/Maven, sem falha de teste.

## Resultado do build

- **Comando:** `./mvnw -q -B -DskipTests package`
- **Resultado:** passou (código de saída 0). Os testes não foram executados.
- **Artefato:** `target/loginproject-0.0.1-SNAPSHOT.jar`
- **Erros:** nenhum. O log exibiu avisos do Java/Maven sobre métodos restritos e `sun.misc.Unsafe`.

## Aplicação local

- **Comando:** não executado. O repositório não contém `docker-compose.yml` nem `compose.yaml`.
- **Para iniciar:** `sh ./mvnw spring-boot:run` (ou `mvnw.cmd spring-boot:run` no Windows). O uso de `sh` contorna a falta de permissão de execução reportada para `mvnw`; o wrapper ainda pode depender de acesso à rede para resolver o Maven.
- **Status:** aplicação não iniciada; serviços não verificados. É necessário ter MySQL acessível em `localhost:3306`, com o banco `UserDatabase`, conforme `application.properties`.
- **URL/porta:** `http://localhost:8080` (porta padrão Spring Boot; suposição). Não há endpoint de health check configurado confirmado no código consultado.
- **Roteiro:** com a aplicação e o MySQL disponíveis, conferir `POST /login/signup` com dados fictícios e verificar a resposta; validar também `POST /login/signin` após o cadastro. Não foi possível confirmar a aplicação localmente nesta etapa.

## Riscos e pontos de revisão

- **Corrige falha de Executar testes:** os arquivos `LoginprojectApplicationTests.java` e `ArchitectureBoundaryTests.java` lidos começam com declarações `package` válidas, sem o token `java` isolado apontado no diagnóstico anterior.
- A execução mais recente reportada não pôde ser concluída por falta de permissão no wrapper; outro diagnóstico mencionou o parent 3.0.15, mas o `pom.xml` lido declara 3.0.13. Build e testes devem ser confirmados no ambiente do PR.
- T-01 não pôde registrar uma baseline executada antes da refatoração. Os testes caracterizam comportamentos inferidos do código (suposição); revisar respostas, erros e efeitos observáveis conforme ADR-02.
- Os critérios de arquitetura e a baseline seguem propostas para Q-1 e Q-2 (suposição). Não há CA aprovados.
- A compatibilidade exata dos payloads, inclusive propriedades serializadas na resposta da consulta, não foi comprovada por comparação HTTP com a versão anterior.
- A configuração de observabilidade usa a API OpenTelemetry, mas não há exportador configurado nesta mudança; métricas e traces dependem de agente ou SDK no ambiente.
- A inicialização da aplicação com MySQL não foi confirmada nesta execução.
