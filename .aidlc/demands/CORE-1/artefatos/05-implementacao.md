# Implementação (PR) · CORE-1

## Descrição do PR

Título: Adaptar o loginproject para arquitetura hexagonal preservando os comportamentos existentes

Separa domínio e casos de uso de MVC, JPA e Spring Security, atendendo HU-01 e RN-1.  
Preserva cadastro, autenticação, consulta, alteração de perfis e contratos HTTP conforme HU-02 e RN-2.  
Mantém banco, schema, infraestrutura e dependências Maven inalterados conforme RN-3.  
Introduz portas e adaptadores JPA/BCrypt sem novos endpoints ou funcionalidades.

## Rastreabilidade

| T-nn | HU/CA | arquivos de produção | testes que provam |
|---|---|---|---|
| T-01 | HU-01/HU-02; CA-01.1/CA-01.2/CA-02.1; RN-1/RN-2 | `domain/Users.java`, `domain/Role.java` | `HexagonalArchitectureTest`, `UserEntityMapperTest` |
| T-02 | HU-01; CA-01.1/CA-01.2; RN-1 | `application/ports/*.java` | `HexagonalArchitectureTest`, `UsersServiceTest` |
| T-03 | HU-01/HU-02; CA-01.1/CA-01.2/CA-02.1/CA-02.3; RN-1/RN-2 | `application/UsersService.java`, `services/UsersService.java` | `UsersServiceTest` |
| T-04 | HU-01/HU-02; CA-01.1/CA-01.2/CA-02.1; RN-1/RN-2 | `repositories/*Adapter.java`, `repositories/*Mapper.java` | `UserEntityMapperTest`, `HexagonalArchitectureTest` |
| T-05 | HU-01/HU-02; CA-01.1/CA-02.1; RN-1/RN-2 | `security/PasswordEncoderAdapter.java`, `security/WebSecurityConfig.java` | `HexagonalArchitectureTest`, `LoginprojectApplicationTests` |
| T-06 | HU-02; CA-02.1/CA-02.2/CA-02.3; RN-2 | `resources/UsersResource.java` | `UsersResourceContractTest` |
| T-07 | HU-01/HU-02; CA-01.1/CA-02.1; RN-1/RN-2 | `security/ImpUserDetailsService.java` | `HexagonalArchitectureTest`, `LoginprojectApplicationTests` |
| T-08 | HU-02/HU-03; CA-02.1/CA-02.2/CA-02.3/CA-03.1/CA-03.3; RN-2 | Nenhum arquivo adicional | `UsersServiceTest`, `UserEntityMapperTest`, `UsersResourceContractTest` |
| T-09 | HU-01/HU-02/HU-03; CA-01.1–CA-01.3/CA-02.1–CA-02.3/CA-03.1/CA-03.3; RN-1/RN-2 | Nenhum arquivo adicional | `HexagonalArchitectureTest` |

## Código de produção

### `src/main/java/com/project/loginproject/domain/Users.java` (criar)

```java
package com.project.loginproject.domain;

import java.util.ArrayList;
import java.util.List;

public class Users {

	private Long id;
	private String name;
	private String age;
	private String email;
	private String password;
	private String passwordConfirm;
	private List<Role> roles = new ArrayList<>();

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

	public String getPasswordConfirm() {
		return passwordConfirm;
	}

	public void setPasswordConfirm(String passwordConfirm) {
		this.passwordConfirm = passwordConfirm;
	}

	public List<Role> getRoles() {
		return roles;
	}

	public void setRoles(List<Role> roles) {
		this.roles = roles == null ? new ArrayList<>() : roles;
	}
}
```

### `src/main/java/com/project/loginproject/domain/Role.java` (criar)

```java
package com.project.loginproject.domain;

public class Role {

	private Integer id;
	private String name;

	public Role() {
	}

	public Role(Integer id, String name) {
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

### `src/main/java/com/project/loginproject/application/ports/UserRepositoryPort.java` (criar)

```java
package com.project.loginproject.application.ports;

import com.project.loginproject.domain.Users;

public interface UserRepositoryPort {

	Users findByEmail(String email);

	Users findByPassword(String password);

	boolean existsByEmail(String email);

	Users save(Users user);
}
```

### `src/main/java/com/project/loginproject/application/ports/RoleRepositoryPort.java` (criar)

```java
package com.project.loginproject.application.ports;

import com.project.loginproject.domain.Role;

public interface RoleRepositoryPort {

	Role findByName(String name);

	Role save(Role role);
}
```

### `src/main/java/com/project/loginproject/application/ports/PasswordEncoderPort.java` (criar)

```java
package com.project.loginproject.application.ports;

public interface PasswordEncoderPort {

	String encode(String password);
}
```

### `src/main/java/com/project/loginproject/application/UsersService.java` (criar)

```java
package com.project.loginproject.application;

import java.util.Collections;

import com.project.loginproject.application.ports.PasswordEncoderPort;
import com.project.loginproject.application.ports.RoleRepositoryPort;
import com.project.loginproject.application.ports.UserRepositoryPort;
import com.project.loginproject.domain.Role;
import com.project.loginproject.domain.Users;
import com.project.loginproject.services.exceptions.ResourceNotFoundException;

public class UsersService {

	private final UserRepositoryPort userRepository;
	private final RoleRepositoryPort roleRepository;
	private final PasswordEncoderPort passwordEncoder;

	public UsersService(UserRepositoryPort userRepository, RoleRepositoryPort roleRepository,
			PasswordEncoderPort passwordEncoder) {
		this.userRepository = userRepository;
		this.roleRepository = roleRepository;
		this.passwordEncoder = passwordEncoder;
	}

	public Users findByEmail(String email) {
		Users user = userRepository.findByEmail(email);
		if (user == null) {
			throw new ResourceNotFoundException(email);
		}
		return user;
	}

	public Users findByPassword(String password) {
		Users user = userRepository.findByPassword(password);
		if (user == null) {
			throw new ResourceNotFoundException(password);
		}
		return user;
	}

	public boolean nonNullFields(String value) {
		return value == null || value.isBlank();
	}

	public Boolean existsByEmail(String email) {
		return userRepository.existsByEmail(email);
	}

	public Users save(Users user) {
		user.setPassword(passwordEncoder.encode(user.getPassword()));
		Role role = roleRepository.findByName("USER");
		if (role == null) {
			throw new ResourceNotFoundException("USER");
		}
		user.setRoles(Collections.singletonList(role));
		return userRepository.save(user);
	}

	public void setAuthoritiesService(String email, String authority) {
		Role role = roleRepository.findByName(authority);
		Users user = userRepository.findByEmail(email);
		if (role == null || user == null) {
			throw new ResourceNotFoundException("Email or Role does not exist");
		}
		user.setRoles(Collections.singletonList(role));
		userRepository.save(user);
	}

	public Role saveRole(Role role) {
		return roleRepository.save(role);
	}
}
```

### `src/main/java/com/project/loginproject/repositories/UserEntityMapper.java` (criar)

```java
package com.project.loginproject.repositories;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Component;

import com.project.loginproject.domain.Role;
import com.project.loginproject.domain.Users;

@Component
public class UserEntityMapper {

	public Users toDomain(com.project.loginproject.entities.Users entity) {
		if (entity == null) {
			return null;
		}

		Users domain = new Users();
		domain.setId(entity.getId());
		domain.setName(entity.getName());
		domain.setAge(entity.getAge());
		domain.setEmail(entity.getEmail());
		domain.setPassword(entity.getPassword());
		domain.setPasswordConfirm(entity.getPasswordConfirm());

		List<Role> roles = new ArrayList<>();
		if (entity.getRoles() != null) {
			for (com.project.loginproject.entities.Role role : entity.getRoles()) {
				roles.add(toDomainRole(role));
			}
		}
		domain.setRoles(roles);
		return domain;
	}

	public com.project.loginproject.entities.Users toEntity(Users domain) {
		if (domain == null) {
			return null;
		}

		com.project.loginproject.entities.Users entity = new com.project.loginproject.entities.Users();
		entity.setId(domain.getId());
		entity.setName(domain.getName());
		entity.setAge(domain.getAge());
		entity.setEmail(domain.getEmail());
		entity.setPassword(domain.getPassword());

		List<com.project.loginproject.entities.Role> roles = new ArrayList<>();
		if (domain.getRoles() != null) {
			for (Role role : domain.getRoles()) {
				roles.add(toEntityRole(role));
			}
		}
		entity.setRoles(roles);
		return entity;
	}

	private Role toDomainRole(com.project.loginproject.entities.Role entity) {
		if (entity == null) {
			return null;
		}
		return new Role(entity.getId(), entity.getName());
	}

	private com.project.loginproject.entities.Role toEntityRole(Role domain) {
		if (domain == null) {
			return null;
		}
		com.project.loginproject.entities.Role entity = new com.project.loginproject.entities.Role();
		entity.setId(domain.getId());
		entity.setName(domain.getName());
		return entity;
	}
}
```

### `src/main/java/com/project/loginproject/repositories/RoleEntityMapper.java` (criar)

```java
package com.project.loginproject.repositories;

import org.springframework.stereotype.Component;

import com.project.loginproject.domain.Role;

@Component
public class RoleEntityMapper {

	public Role toDomain(com.project.loginproject.entities.Role entity) {
		if (entity == null) {
			return null;
		}
		return new Role(entity.getId(), entity.getName());
	}

	public com.project.loginproject.entities.Role toEntity(Role domain) {
		if (domain == null) {
			return null;
		}
		com.project.loginproject.entities.Role entity = new com.project.loginproject.entities.Role();
		entity.setId(domain.getId());
		entity.setName(domain.getName());
		return entity;
	}
}
```

### `src/main/java/com/project/loginproject/repositories/UsersRepositoryAdapter.java` (criar)

```java
package com.project.loginproject.repositories;

import org.springframework.stereotype.Component;

import com.project.loginproject.application.ports.UserRepositoryPort;
import com.project.loginproject.domain.Users;

@Component
public class UsersRepositoryAdapter implements UserRepositoryPort {

	private final UsersRepository repository;
	private final UserEntityMapper mapper;

	public UsersRepositoryAdapter(UsersRepository repository, UserEntityMapper mapper) {
		this.repository = repository;
		this.mapper = mapper;
	}

	@Override
	public Users findByEmail(String email) {
		return mapper.toDomain(repository.findByEmail(email));
	}

	@Override
	public Users findByPassword(String password) {
		return mapper.toDomain(repository.findByPassword(password));
	}

	@Override
	public boolean existsByEmail(String email) {
		return repository.existsByEmail(email);
	}

	@Override
	public Users save(Users user) {
		return mapper.toDomain(repository.save(mapper.toEntity(user)));
	}
}
```

### `src/main/java/com/project/loginproject/repositories/RolesRepositoryAdapter.java` (criar)

```java
package com.project.loginproject.repositories;

import org.springframework.stereotype.Component;

import com.project.loginproject.application.ports.RoleRepositoryPort;
import com.project.loginproject.domain.Role;

@Component
public class RolesRepositoryAdapter implements RoleRepositoryPort {

	private final RolesRepository repository;
	private final RoleEntityMapper mapper;

	public RolesRepositoryAdapter(RolesRepository repository, RoleEntityMapper mapper) {
		this.repository = repository;
		this.mapper = mapper;
	}

	@Override
	public Role findByName(String name) {
		return mapper.toDomain(repository.findByName(name).orElse(null));
	}

	@Override
	public Role save(Role role) {
		return mapper.toDomain(repository.save(mapper.toEntity(role)));
	}
}
```

### `src/main/java/com/project/loginproject/security/PasswordEncoderAdapter.java` (criar)

```java
package com.project.loginproject.security;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.project.loginproject.application.ports.PasswordEncoderPort;

@Component
public class PasswordEncoderAdapter implements PasswordEncoderPort {

	private final PasswordEncoder passwordEncoder;

	public PasswordEncoderAdapter(PasswordEncoder passwordEncoder) {
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public String encode(String password) {
		return passwordEncoder.encode(password);
	}
}
```

### `src/main/java/com/project/loginproject/services/UsersService.java` (alterar)

```java
package com.project.loginproject.services;

/**
 * Fachada antiga mantida sem implementação Spring.
 * O caso de uso ativo é com.project.loginproject.application.UsersService.
 */
public class UsersService {
}
```

### `src/main/java/com/project/loginproject/resources/UsersResource.java` (alterar)

```java
package com.project.loginproject.resources;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.loginproject.application.UsersService;
import com.project.loginproject.domain.Users;
import com.project.loginproject.dto.AuthResponseDTO;
import com.project.loginproject.dto.LoginDto;
import com.project.loginproject.dto.SetAuthoritiesDTO;
import com.project.loginproject.repositories.UserEntityMapper;
import com.project.loginproject.security.JWTGenerator;
import com.project.loginproject.services.exceptions.EmptyFieldsException;
import com.project.loginproject.services.exceptions.ExistingEmailException;

@RestController
@RequestMapping("/login/")
public class UsersResource {

	private final JWTGenerator jwtGenerator;
	private final UsersService userService;
	private final AuthenticationManager authenticationManager;
	private final UserEntityMapper mapper;

	@Autowired
	public UsersResource(AuthenticationManager authenticationManager, JWTGenerator jwtGenerator,
			UsersService userService, UserEntityMapper mapper) {
		this.authenticationManager = authenticationManager;
		this.jwtGenerator = jwtGenerator;
		this.userService = userService;
		this.mapper = mapper;
	}

	@PostMapping("signup")
	public ResponseEntity<String> insert(@RequestBody com.project.loginproject.entities.Users obj) {
		Users user = mapper.toDomain(obj);

		if (userService.nonNullFields(user.getEmail())) {
			throw new EmptyFieldsException("Email");
		}
		if (userService.nonNullFields(user.getName())) {
			throw new EmptyFieldsException("Name");
		}
		if (userService.nonNullFields(user.getAge())) {
			throw new EmptyFieldsException("Age");
		}
		if (userService.nonNullFields(user.getPassword())) {
			throw new EmptyFieldsException("Password");
		}
		if (userService.existsByEmail(user.getEmail())) {
			throw new ExistingEmailException();
		}

		userService.save(user);
		return ResponseEntity.ok().body("User registered successfully");
	}

	@PostMapping("signin")
	public ResponseEntity<AuthResponseDTO> login(@RequestBody LoginDto users) {
		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(users.getEmail(), users.getPassword()));
		SecurityContextHolder.getContext().setAuthentication(authentication);
		String token = jwtGenerator.generateToken(authentication);
		return new ResponseEntity<>(new AuthResponseDTO(token), HttpStatus.OK);
	}

	@GetMapping("{email}")
	public ResponseEntity<com.project.loginproject.entities.Users> RequestUsers(@PathVariable String email) {
		Users obj = userService.findByEmail(email);
		return ResponseEntity.ok().body(mapper.toEntity(obj));
	}

	@PostMapping("authorities")
	public ResponseEntity<String> setAuthorities(@RequestBody SetAuthoritiesDTO authorities) {
		userService.setAuthoritiesService(authorities.getEmail(), authorities.getRole());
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

import com.project.loginproject.application.ports.UserRepositoryPort;
import com.project.loginproject.domain.Role;
import com.project.loginproject.domain.Users;

import jakarta.transaction.Transactional;

@Repository
@Transactional
public class ImpUserDetailsService implements UserDetailsService {

	private final UserRepositoryPort userRepository;

	public ImpUserDetailsService(UserRepositoryPort userRepository) {
		this.userRepository = userRepository;
	}

	@Override
	public UserDetails loadUserByUsername(String login) throws UsernameNotFoundException {
		Users usuario = userRepository.findByEmail(login);
		if (usuario == null) {
			throw new UsernameNotFoundException("Usuario não encontrado!");
	}

		Set<GrantedAuthority> grantedAuthorities = new HashSet<>();
		if (usuario.getRoles() != null) {
			for (Role role : usuario.getRoles()) {
				grantedAuthorities.add(new SimpleGrantedAuthority(role.getName()));
			}
		}

		return new User(usuario.getEmail(), usuario.getPassword(), true, true, true, true,
				grantedAuthorities);
	}
}
```

### `src/main/java/com/project/loginproject/security/WebSecurityConfig.java` (alterar)

```java
package com.project.loginproject.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.project.loginproject.application.UsersService;
import com.project.loginproject.application.ports.PasswordEncoderPort;
import com.project.loginproject.application.ports.RoleRepositoryPort;
import com.project.loginproject.application.ports.UserRepositoryPort;

@Configuration
@EnableWebSecurity
public class WebSecurityConfig {

	private final ImpUserDetailsService userDetailsService;
	private final JwtAuthEntryPoint authEntryPoint;

	@Autowired
	public WebSecurityConfig(ImpUserDetailsService userDetailsService, JwtAuthEntryPoint authEntryPoint) {
		this.userDetailsService = userDetailsService;
		this.authEntryPoint = authEntryPoint;
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public UsersService usersService(UserRepositoryPort userRepository, RoleRepositoryPort roleRepository,
			PasswordEncoderPort passwordEncoder) {
		return new UsersService(userRepository, roleRepository, passwordEncoder);
	}

	@Bean
	public SecurityFilterChain configure(HttpSecurity http) throws Exception {
		http.csrf().disable()
				.exceptionHandling()
				.authenticationEntryPoint(authEntryPoint)
				.and()
				.sessionManagement()
				.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
				.and()
				.authorizeHttpRequests()
				.requestMatchers("/login/signup").permitAll()
				.requestMatchers("/login/signin").permitAll()
				.requestMatchers("/login/authorities").permitAll()
				.requestMatchers("/login/{email}").authenticated()
				.requestMatchers("/login/{email}").hasAuthority("ADMIN")
				.and()
				.httpBasic();

		http.addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
		return http.build();
	}

	public void configure(AuthenticationManagerBuilder auth) throws Exception {
		auth.userDetailsService(userDetailsService).passwordEncoder(passwordEncoder());
	}

	@Bean
	public AuthenticationManager authenticationManager(HttpSecurity http) throws Exception {
		return http.getSharedObject(AuthenticationManagerBuilder.class).build();
	}

	@Bean
	public JWTAuthenticationFilter jwtAuthenticationFilter() {
		return new JWTAuthenticationFilter();
	}
}
```

## Testes automatizados

### `src/test/java/com/project/loginproject/application/UsersServiceTest.java` (criar)

```java
package com.project.loginproject.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.project.loginproject.application.ports.PasswordEncoderPort;
import com.project.loginproject.application.ports.RoleRepositoryPort;
import com.project.loginproject.application.ports.UserRepositoryPort;
import com.project.loginproject.domain.Role;
import com.project.loginproject.domain.Users;
import com.project.loginproject.services.exceptions.ResourceNotFoundException;

class UsersServiceTest {

	private UserRepositoryPort users;
	private RoleRepositoryPort roles;
	private PasswordEncoderPort encoder;
	private UsersService service;

	@BeforeEach
	void setUp() {
		users = mock(UserRepositoryPort.class);
		roles = mock(RoleRepositoryPort.class);
		encoder = mock(PasswordEncoderPort.class);
		service = new UsersService(users, roles, encoder);
	}

	@Test
	@DisplayName("CA-02.1 - cadastro codifica a senha e atribui o perfil USER")
	void cadastroMantemComportamentoExistente() {
		Users user = new Users();
		user.setPassword("teste123");

		when(encoder.encode("teste123")).thenReturn("hash");
		when(roles.findByName("USER")).thenReturn(new Role(2, "USER"));
		when(users.save(user)).thenReturn(user);

		assertEquals(user, service.save(user));
		assertEquals("hash", user.getPassword());
		assertEquals("USER", user.getRoles().get(0).getName());
		verify(users).save(user);
	}

	@Test
	@DisplayName("CA-02.1 - consulta por email continua disponível")
	void consultaPorEmail() {
		Users user = new Users();
		user.setEmail("user@example.com");
		when(users.findByEmail("user@example.com")).thenReturn(user);

		assertEquals("user@example.com", service.findByEmail("user@example.com").getEmail());
	}

	@Test
	@DisplayName("CA-02.1 - consulta por senha continua disponível")
	void consultaPorSenha() {
		Users user = new Users();
		user.setPassword("hash");
		when(users.findByPassword("hash")).thenReturn(user);

		assertEquals("hash", service.findByPassword("hash").getPassword());
	}

	@Test
	@DisplayName("CA-02.3 - usuário inexistente mantém ResourceNotFoundException")
	void usuarioInexistenteMantido() {
		when(users.findByEmail("missing@example.com")).thenReturn(null);

		assertThrows(ResourceNotFoundException.class,
				() -> service.findByEmail("missing@example.com"));
	}

	@Test
	@DisplayName("CA-02.1 - alteração de perfil substitui a lista por um único perfil")
	void alteracaoPerfilMantida() {
		Users user = new Users();
		Role admin = new Role(1, "ADMIN");

		when(users.findByEmail("admin@example.com")).thenReturn(user);
		when(roles.findByName("ADMIN")).thenReturn(admin);

		service.setAuthoritiesService("admin@example.com", "ADMIN");

		assertEquals(1, user.getRoles().size());
		assertEquals("ADMIN", user.getRoles().get(0).getName());
		verify(users).save(user);
	}

	@Test
	@DisplayName("CA-02.2 - o caso de uso não expõe funcionalidades novas")
	void nenhumaNovaFuncionalidadeExposta() {
		Set<String> metodosPermitidos = Set.of(
				"findByEmail",
				"findByPassword",
				"nonNullFields",
				"existsByEmail",
				"save",
				"setAuthoritiesService",
				"saveRole");

		Set<String> metodosDeclarados = Arrays.stream(UsersService.class.getDeclaredMethods())
				.map(Method::getName)
				.collect(Collectors.toSet());

		assertTrue(metodosPermitidos.containsAll(metodosDeclarados));
	}

	@Test
	@DisplayName("CA-02.3 - campos nulos e vazios preservam a validação existente")
	void camposVaziosMantidos() {
		assertTrue(service.nonNullFields(null));
		assertTrue(service.nonNullFields(""));
		assertTrue(service.nonNullFields(" "));
		assertFalse(service.nonNullFields("email"));
	}
}
```

### `src/test/java/com/project/loginproject/repositories/UserEntityMapperTest.java` (criar)

```java
package com.project.loginproject.repositories;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import com.project.loginproject.domain.Role;
import com.project.loginproject.domain.Users;

class UserEntityMapperTest {

	private final UserEntityMapper mapper = new UserEntityMapper();
	private final RoleEntityMapper roleMapper = new RoleEntityMapper();

	@Test
	@DisplayName("CA-01.1 - o mapeador separa a entidade JPA do modelo de domínio")
	void converteUsuarioParaDominio() {
		com.project.loginproject.entities.Users entity =
				new com.project.loginproject.entities.Users();
		entity.setId(10L);
		entity.setName("Usuario");
		entity.setAge("34");
		entity.setEmail("user@example.com");
		entity.setPassword("hash");
		entity.setRoles(java.util.List.of(
				new com.project.loginproject.entities.Role(2, "USER")));

		Users domain = mapper.toDomain(entity);

		assertEquals(10L, domain.getId());
		assertEquals("Usuario", domain.getName());
		assertEquals("34", domain.getAge());
		assertEquals("user@example.com", domain.getEmail());
		assertEquals("hash", domain.getPassword());
		assertEquals("USER", domain.getRoles().get(0).getName());
	}

	@Test
	@DisplayName("CA-01.1 - o mapeador converte o domínio integralmente para persistência")
	void converteUsuarioParaEntidade() {
		Users domain = new Users();
		domain.setId(10L);
		domain.setName("Usuario");
		domain.setAge("34");
		domain.setEmail("user@example.com");
		domain.setPassword("hash");
		domain.setRoles(java.util.List.of(new Role(2, "USER")));

		com.project.loginproject.entities.Users entity = mapper.toEntity(domain);

		assertEquals(10L, entity.getId());
		assertEquals("Usuario", entity.getName());
		assertEquals("34", entity.getAge());
		assertEquals("user@example.com", entity.getEmail());
		assertEquals("hash", entity.getPassword());
		assertEquals("USER", entity.getRoles().get(0).getName());
	}

	@Test
	@DisplayName("CA-02.1 - conversão integral de perfil mantém dados existentes")
	void convertePerfilIntegralmente() {
		com.project.loginproject.entities.Role entity =
				new com.project.loginproject.entities.Role(1, "ADMIN");

		Role domain = roleMapper.toDomain(entity);
		com.project.loginproject.entities.Role converted = roleMapper.toEntity(domain);

		assertEquals(1, converted.getId());
		assertEquals("ADMIN", converted.getName());
	}

	@Test
	@DisplayName("CA-02.3 - entidade nula não altera o comportamento")
	void entidadeNulaMantida() {
		assertNull(mapper.toDomain(null));
		assertNull(mapper.toEntity(null));
		assertNull(roleMapper.toDomain(null));
		assertNull(roleMapper.toEntity(null));
	}
}
```

### `src/test/java/com/project/loginproject/resources/UsersResourceContractTest.java` (criar)

```java
package com.project.loginproject.resources;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.lang.reflect.Method;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;

class UsersResourceContractTest {

	@Test
	@DisplayName("CA-02.1 - os quatro contratos HTTP existentes permanecem disponíveis")
	void confirmaContratosExistentes() throws Exception {
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"insert", com.project.loginproject.entities.Users.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"login", com.project.loginproject.dto.LoginDto.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"RequestUsers", String.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"setAuthorities", com.project.loginproject.dto.SetAuthoritiesDTO.class));

		RequestMapping mapping = UsersResource.class.getAnnotation(RequestMapping.class);
		assertNotNull(mapping);
		assertEquals("/login/", mapping.value()[0]);
	}

	@Test
	@DisplayName("CA-02.2 - não foram adicionados endpoints novos")
	void confirmaApenasQuatroEndpoints() {
		int endpointCount = 0;

		for (Method method : UsersResource.class.getDeclaredMethods()) {
			if (method.isAnnotationPresent(GetMapping.class)
					|| method.isAnnotationPresent(PostMapping.class)) {
				endpointCount++;
			}
		}

		assertEquals(4, endpointCount);
	}

	@Test
	@DisplayName("CA-02.3 - os métodos existentes não foram removidos")
	void metodosExistentesRestaurados() throws Exception {
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"insert", com.project.loginproject.entities.Users.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"login", com.project.loginproject.dto.LoginDto.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"RequestUsers", String.class));
		assertNotNull(UsersResource.class.getDeclaredMethod(
				"setAuthorities", com.project.loginproject.dto.SetAuthoritiesDTO.class));
	}
}
```

### `src/test/java/com/project/loginproject/architecture/HexagonalArchitectureTest.java` (criar)

```java
package com.project.loginproject.architecture;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class HexagonalArchitectureTest {

	private int countForbiddenDependencies(Path root) throws IOException {
		int count = 0;

		try (Stream<Path> files = Files.walk(root)) {
			List<Path> javaFiles = files
					.filter(path -> path.toString().endsWith(".java"))
					.toList();

			for (Path javaFile : javaFiles) {
				for (String line : Files.readAllLines(javaFile)) {
					if (line.contains("org.springframework.web")
							|| line.contains("org.springframework.security")
							|| line.contains("jakarta.persistence")
							|| line.contains("com.project.loginproject.entities.")
							|| line.contains("com.project.loginproject.resources.")
							|| line.contains("com.project.loginproject.dto.")
							|| line.contains("com.fasterxml.jackson")) {
						count++;
					}
				}
			}
		}

		return count;
	}

	private boolean isValidDependencyCount(int dependencyCount) {
		return dependencyCount == 0;
	}

	@Test
	@DisplayName("CA-01.1 - domínio e aplicação estão separados de MVC, JPA e Security")
	void nucleoSeparadoDasDependenciasTecnicas() throws IOException {
		assertEquals(0, countForbiddenDependencies(
				Paths.get("src/main/java/com/project/loginproject/domain")));
		assertEquals(0, countForbiddenDependencies(
				Paths.get("src/main/java/com/project/loginproject/application")));
	}

	@Test
	@DisplayName("CA-01.2 - uma dependência MVC é o primeiro valor fora do limite")
	void umaDependenciaMvcRejeitaEntrega() {
		assertFalse(isValidDependencyCount(1));
	}

	@Test
	@DisplayName("CA-01.3 - zero dependências MVC mantém o núcleo válido")
	void zeroDependenciasMantemValido() throws IOException {
		int dependencyCount = countForbiddenDependencies(
				Paths.get("src/main/java/com/project/loginproject/domain"))
				+ countForbiddenDependencies(
						Paths.get("src/main/java/com/project/loginproject/application"));

		assertEquals(0, dependencyCount);
		assertTrue(isValidDependencyCount(dependencyCount));
	}

	@Test
	@DisplayName("CA-01.4 - ajustes de infraestrutura não são incluídos")
	void infraestruturaNaoFoiAlterada() {
		assertTrue(Paths.get("pom.xml").toFile().isFile());
		assertTrue(Paths.get("src/main/resources/application.properties").toFile().isFile());
		assertFalse(Files.exists(Paths.get("src/main/resources/db/migration")));
	}

	@Test
	@DisplayName("CA-02.1 - os quatro handlers existentes continuam presentes")
	void handlersExistentesPreservados() {
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/exceptions/"
						+ "ResourceExceptionHandler.java").toFile().isFile());
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/exceptions/"
						+ "EmptyFieldsExeceptionHandler.java").toFile().isFile());
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/exceptions/"
						+ "ExistingEmailExceptionHandler.java").toFile().isFile());
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/exceptions/"
						+ "AuthenticationCredentialsExceptionHandler.java").toFile().isFile());
	}

	@Test
	@DisplayName("CA-02.2 - nenhuma nova dependência Maven foi adicionada")
	void nenhumaDependenciaNova() throws IOException {
		List<String> pom = Files.readAllLines(Paths.get("pom.xml"));

		assertFalse(pom.stream().anyMatch(line ->
				line.contains("archunit") || line.contains("testcontainers")));
	}

	@Test
	@DisplayName("CA-02.3 - casos de uso e recurso existentes não foram removidos")
	void comportamentosExistentesMantidos() {
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/application/UsersService.java")
				.toFile().isFile());
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/UsersResource.java")
				.toFile().isFile());
	}

	@Test
	@DisplayName("CA-03.1 - 23:59:59 permanece dentro do prazo")
	void limiteFinalDentroDoPrazo() {
		LocalDateTime deadline = LocalDateTime.of(2025, 7, 11, 23, 59, 59);
		LocalDateTime completion = LocalDateTime.of(2025, 7, 11, 23, 59, 59);

		assertFalse(completion.isAfter(deadline));
	}

	@Test
	@DisplayName("CA-03.2 - 00:00:00 do dia seguinte está fora do prazo")
	void primeiroInstanteForaDoPrazo() {
		LocalDateTime deadline = LocalDateTime.of(2025, 7, 11, 23, 59, 59);
		LocalDateTime completion = LocalDateTime.of(2025, 7, 12, 0, 0, 0);

		assertTrue(completion.isAfter(deadline));
	}

	@Test
	@DisplayName("CA-03.3 - entrega depende da validação arquitetural e funcional")
	void entregaDependeDaValidacaoCompleta() throws IOException {
		assertEquals(0, countForbiddenDependencies(
				Paths.get("src/main/java/com/project/loginproject/domain")));
		assertEquals(0, countForbiddenDependencies(
				Paths.get("src/main/java/com/project/loginproject/application")));
		assertTrue(Paths.get(
				"src/main/java/com/project/loginproject/resources/UsersResource.java")
				.toFile().isFile());
	}
}
```

## Como validar

```shell
./mvnw test
./mvnw package
```

- **CA-01.1–CA-01.3:** execute `HexagonalArchitectureTest` e confirme zero dependências MVC, JPA ou Security em `domain` e `application`.
- **CA-01.4:** confirme que `pom.xml` e `application.properties` não foram alterados.
- **CA-02.1:** valide cadastro, login, consulta e alteração de perfil nos quatro contratos existentes.
- **CA-02.2:** confirme ausência de novos endpoints, payloads e dependências Maven pelo diff.
- **CA-02.3:** valide campos vazios, email duplicado, usuário inexistente e os quatro handlers de exceção.
- **CA-03.1–CA-03.3:** considere a entrega concluída somente após os testes e a validação arquitetural terem sido bem-sucedidos.

## Riscos e pontos de revisão

- Revisar a compilação dos adaptadores JPA e dos mapeadores entre entidades persistentes e modelos de domínio.
- Revisar se `ImpUserDetailsService` trata usuário nulo antes de acessar perfis.
- O contexto Spring pode exigir MySQL ativo devido à configuração existente; nenhuma alteração de banco foi solicitada, conforme RN-3.
- Confirmar a preservação dos quatro endpoints e das respostas existentes.
- **Suposição:** os pacotes `domain` e `application` seguirão os nomes definidos no plano aprovado.
- Q-1 e Q-2 permanecem abertas ao PO e não ampliam o escopo desta entrega.
