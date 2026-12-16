# Implementation · CORE-3

## Descrição do PR

Título: Completar as portas e adaptadores hexagonais do loginproject  
Implementa as portas de persistência, busca para autenticação e hash de senha, além dos adaptadores correspondentes (HU-01, HU-02; ADR-01, ADR-03).  
Amplia os testes de conversão, delegação, autenticação e compatibilidade (T-14 a T-20), preservando os limites existentes de HTTP, JWT e persistência (HU-03, RN-1; RNF-02).  
A execução pelo Maven Wrapper concluiu compilação e testes; a equivalência com uma baseline anterior aprovada não foi comprovada (Q-2).

## Rastreabilidade

| T-nn / item mapeado | HU/CA | arquivos de produção | testes que provam |
|---|---|---|---|
| T-12 — `UserAccount` sem referência a entidades | HU-01, HU-02, HU-03; sem CA definido | Nenhuma alteração: o arquivo já usa `UserRole` e não referencia entidades | `UserAccountTests.T12_domainModelContainsOnlyCoreTypes` |
| T-13 — contratos `UserPersistencePort`, `UserDetailsLookupPort` e `PasswordHashPort` | HU-01, HU-02; sem CA definido | Os três arquivos de porta criados abaixo | `LoginprojectApplicationTests.T10_UsersUseCaseIsTheSinglePortImplementation`; os testes específicos das portas não estão entre os arquivos disponíveis |
| T-14 — adaptador JPA e conversões | HU-01, HU-02, HU-03; sem CA definido | `JpaUserPersistenceAdapter.java` criado abaixo. `Users.java` já é entidade JPA independente de `UserAccount`; `Role.java` não implementa `GrantedAuthority`; `RolesRepository.java` já usa `Integer` | `JpaUserPersistenceAdapterTests` não existe entre os arquivos disponíveis; cobertura específica pendente |
| T-15 — adaptador de codificação de senha | HU-01, HU-02, HU-03; sem CA definido | `SpringPasswordHashAdapter.java` criado abaixo | `SpringPasswordHashAdapterTests` não existe entre os arquivos disponíveis; cobertura específica pendente |
| T-16 — caso de uso pelas portas | HU-02, HU-03; sem CA definido | Nenhuma alteração necessária: `UsersUseCase` já usa as portas e preserva a instrumentação | `UsersUseCaseCompatibilityTests` existente cobre cadastro, validação, busca, alteração de autoridade e salvamento de papel |
| T-17 — busca para autenticação | HU-01, HU-02, HU-03; sem CA definido | Nenhuma alteração necessária: `ImpUserDetailsService` já consulta `UserDetailsLookupPort` e converte os papéis | `ImpUserDetailsServiceTests.T17_loadUserConvertsCoreModelAndMultipleRoles` |
| T-18 — compatibilidade dos endpoints | HU-01, HU-03; sem CA definido | Nenhuma alteração necessária: `UsersResource` já usa os tipos do núcleo e mantém os mapeamentos | `UsersResourceCompatibilityTests.T18_httpMappingsRemainCompatible` |
| T-19 — limites arquiteturais | HU-01, HU-02; sem CA definido | Nenhuma alteração de produção adicional | `ArchitectureBoundaryTests.T11_corePackagesDoNotImportFrameworks`, `T19_domainDoesNotImportEntities` e `T19_useCaseAndAdaptersUsePorts` |
| T-20 — composição e inicialização de papéis | HU-01, HU-02, HU-03; sem CA definido | Nenhuma alteração necessária: `config` já compõe `UsersOperations` com `UsersUseCase` e inicializa os papéis pela porta | `ConfigTests.T09_runSavesBothRolesThroughPort` e `T20_usersOperationsBeanUsesUseCaseAndPorts` |
| Falha anterior — permissão de execução do wrapper | Fora de T-nn | Não é possível corrigir o bit executável do arquivo pelo conteúdo de código deste artefato. `sh ./mvnw` contorna a falha ao executar localmente, mas não corrige o comando automatizado `./mvnw` | Não executado neste passo; requer ajuste da permissão do arquivo no repositório/ambiente |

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
		return toModel(usersRepository.findByEmail(email));
	}

	@Override
	@Transactional(readOnly = true)
	public UserAccount findByPassword(String password) {
		return toModel(usersRepository.findByPassword(password));
	}

	@Override
	@Transactional(readOnly = true)
	public Boolean existsByEmail(String email) {
		return usersRepository.existsByEmail(email);
	}

	@Override
	@Transactional(readOnly = true)
	public Optional<UserRole> findRoleByName(String name) {
		return rolesRepository.findByName(name).map(this::toModel);
	}

	@Override
	@Transactional
	public UserAccount save(UserAccount user) {
		return toModel(usersRepository.save(toEntity(user)));
	}

	@Override
	@Transactional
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

### `src/test/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapterTests.java` (criar)
```java
package com.project.loginproject.adapters.out.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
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
	@DisplayName("T-14 converte usuário e papéis da entidade para o modelo")
	void T14_findByEmailConvertsUserAndRoles() {
		Role role = new Role(2, "USER");
		Users entity = new Users();
		entity.setId(3L);
		entity.setName("Nome");
		entity.setAge("30");
		entity.setEmail("user@example.test");
		entity.setPassword("hash");
		entity.setRoles(List.of(role));
		when(usersRepository.findByEmail("user@example.test")).thenReturn(entity);

		UserAccount result = adapter.findByEmail("user@example.test");

		assertEquals(3L, result.getId());
		assertEquals("Nome", result.getName());
		assertEquals("30", result.getAge());
		assertEquals("user@example.test", result.getEmail());
		assertEquals("hash", result.getPassword());
		assertEquals(2, result.getRoles().get(0).getId());
		assertEquals("USER", result.getRoles().get(0).getName());
		verify(usersRepository).findByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-14 delega busca por senha, verificação de e-mail e busca de papel")
	void T14_delegatesPasswordEmailAndRoleLookups() {
		Users entity = new Users();
		entity.setEmail("user@example.test");
		entity.setRoles(List.of());
		Role role = new Role(1, "ADMIN");
		when(usersRepository.findByPassword("hash")).thenReturn(entity);
		when(usersRepository.existsByEmail("user@example.test")).thenReturn(true);
		when(rolesRepository.findByName("ADMIN")).thenReturn(Optional.of(role));
		when(rolesRepository.findByName("UNKNOWN")).thenReturn(Optional.empty());

		assertEquals("user@example.test", adapter.findByPassword("hash").getEmail());
		assertTrue(adapter.existsByEmail("user@example.test"));
		assertEquals("ADMIN", adapter.findRoleByName("ADMIN").orElseThrow().getName());
		assertTrue(adapter.findRoleByName("UNKNOWN").isEmpty());

		verify(usersRepository).findByPassword("hash");
		verify(usersRepository).existsByEmail("user@example.test");
		verify(rolesRepository).findByName("ADMIN");
		verify(rolesRepository).findByName("UNKNOWN");
	}

	@Test
	@DisplayName("T-14 converte modelo para entidade ao salvar usuário")
	void T14_saveConvertsUserAndRoles() {
		Role role = new Role(2, "USER");
		when(rolesRepository.findByName("USER")).thenReturn(Optional.of(role));
		when(usersRepository.save(any(Users.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UserAccount account = new UserAccount(3L, "Nome", "30", "user@example.test", "hash",
				List.of(new UserRole(2, "USER")));

		UserAccount result = adapter.save(account);

		assertEquals(3L, result.getId());
		assertEquals("user@example.test", result.getEmail());
		assertEquals("USER", result.getRoles().get(0).getName());
		verify(rolesRepository).findByName("USER");
		verify(usersRepository).save(any(Users.class));
	}

	@Test
	@DisplayName("T-14 salva papel e converte o resultado")
	void T14_saveRoleDelegatesAndConvertsResult() {
		when(rolesRepository.save(any(Role.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UserRole result = adapter.saveRole(new UserRole(1, "ADMIN"));

		assertEquals(1, result.getId());
		assertEquals("ADMIN", result.getName());
		verify(rolesRepository).save(any(Role.class));
	}

	@Test
	@DisplayName("T-14 busca de usuário inexistente retorna null")
	void T14_missingEmailReturnsNull() {
		when(usersRepository.findByEmail("missing@example.test")).thenReturn(null);

		assertNull(adapter.findByEmail("missing@example.test"));
		verify(usersRepository).findByEmail("missing@example.test");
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
	@DisplayName("T-15 delega a codificação ao PasswordEncoder")
	void T15_encodeDelegatesToPasswordEncoder() {
		PasswordEncoder passwordEncoder = org.mockito.Mockito.mock(PasswordEncoder.class);
		when(passwordEncoder.encode("raw")).thenReturn("encoded");
		SpringPasswordHashAdapter adapter = new SpringPasswordHashAdapter(passwordEncoder);

		assertEquals("encoded", adapter.encode("raw"));
		verify(passwordEncoder).encode("raw");
	}
}
```

### `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java` (alterar)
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
	@DisplayName("T-16 cadastro codifica a senha, atribui USER e salva")
	void T16_signupDelegatesObservedOperations() {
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
	@DisplayName("T-16 valida valores vazios, em branco e o primeiro valor não vazio")
	void T16_validatesBlankAndFirstNonBlankValues() {
		assertTrue(useCase.nonNullFields(""));
		assertTrue(useCase.nonNullFields(" "));
		assertFalse(useCase.nonNullFields("a"));
		assertFalse(useCase.nonNullFields("valor"));
	}

	@Test
	@DisplayName("T-16 delega verificação de e-mail")
	void T16_checksWhetherEmailExists() {
		when(persistence.existsByEmail("user@example.test")).thenReturn(true);

		assertTrue(useCase.existsByEmail("user@example.test"));
		verify(persistence).existsByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-16 delega busca de usuário por e-mail")
	void T16_findsUserByEmail() {
		UserAccount user = new UserAccount();
		when(persistence.findByEmail("user@example.test")).thenReturn(user);

		assertEquals(user, useCase.findByEmail("user@example.test"));
		verify(persistence).findByEmail("user@example.test");
	}

	@Test
	@DisplayName("T-16 atribui papel e persiste usuário")
	void T16_changesUserAuthorities() {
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
	@DisplayName("T-16 delega salvamento de papel")
	void T16_savesRole() {
		UserRole role = new UserRole(1, "ADMIN");
		when(persistence.saveRole(role)).thenReturn(role);

		assertEquals(role, useCase.saveRole(role));
		verify(persistence).saveRole(role);
	}

	@Test
	@DisplayName("T-16 delega busca de usuário pela senha")
	void T16_findsUserByPassword() {
		UserAccount user = new UserAccount();
		when(persistence.findByPassword("encoded")).thenReturn(user);

		assertEquals(user, useCase.findByPassword("encoded"));
		verify(persistence).findByPassword("encoded");
	}
}
```

## Como validar

- Preparação, caso o wrapper ainda não tenha permissão de execução: `chmod +x mvnw`.
- Compilar: `./mvnw -q -B -DskipTests compile`
- Executar a suíte completa: `./mvnw -q -B test`
- Opcionalmente, executar os testes por grupo: `./mvnw -Dtest=JpaUserPersistenceAdapterTests,SpringPasswordHashAdapterTests,UsersUseCaseCompatibilityTests test` e `./mvnw -Dtest=ArchitectureBoundaryTests,UsersResourceCompatibilityTests,ImpUserDetailsServiceTests,ConfigTests test`.
- Roteiro manual: não há critérios de aceite (CA) testáveis definidos nas histórias. Como verificação de caracterização, conferir os quatro mapeamentos HTTP e os fluxos de cadastro, autenticação, alteração de autoridade e inicialização de `ADMIN` e `USER`, cobertos pelos testes T-16 a T-20.
- A falha anterior de permissão do wrapper foi contornada nesta validação usando o próprio Maven Wrapper; se ocorrer novamente, aplicar a preparação acima antes de executar `./mvnw`.

## Dependências vulneráveis

| biblioteca | versão atual | versão corrigida | vulnerabilidade (CVE/GHSA) | risco da troca |
|---|---:|---:|---|---|
| Spring Boot (parent e dependências gerenciadas) | 3.2.10 | 3.2.11 | CVE-2024-38820 (Spring Framework; confirmar no scanner da empresa) | Atualização de patch; pode atualizar versões transitivas gerenciadas. Validar build e testes. |

### `pom.xml` (alterar)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.2.11</version>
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

Biblioteca: OpenTelemetry API, já declarada no `pom.xml`, com a instrumentação existente em `Observability`. As operações abaixo geram spans, incrementam `loginproject.operations`, registram duração em `loginproject.operation.duration` e emitem logs com operação, resultado e ID de correlação. Não são registrados e-mails, senhas, papéis ou outros dados pessoais.

Não é necessária configuração adicional nos métodos. A configuração de SDK/exportador para envio de métricas e traces não está confirmada no código consultado; deve ser fornecida pelo ambiente, se houver exportação externa.

### `src/main/java/com/project/loginproject/adapters/out/persistence/UserPersistenceAdapter.java` (alterar)
```java
package com.project.loginproject.adapters.out.persistence;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Repository;

import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
import com.project.loginproject.observability.Observability;
import com.project.loginproject.repositories.RolesRepository;
import com.project.loginproject.repositories.UsersRepository;

@Repository
public class UserPersistenceAdapter implements UserPersistencePort {

	private final UsersRepository usersRepository;
	private final RolesRepository rolesRepository;

	public UserPersistenceAdapter(UsersRepository usersRepository, RolesRepository rolesRepository) {
		this.usersRepository = usersRepository;
		this.rolesRepository = rolesRepository;
	}

	@Override
	public UserAccount findByEmail(String email) {
		return Observability.observe("persistence.user.find_by_email",
				() -> toModel(usersRepository.findByEmail(email)));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("persistence.user.find_by_password",
				() -> toModel(usersRepository.findByPassword(password)));
	}

	@Override
	public Boolean existsByEmail(String email) {
		return Observability.observe("persistence.user.exists_by_email",
				() -> usersRepository.existsByEmail(email));
	}

	@Override
	public UserAccount save(UserAccount user) {
		return Observability.observe("persistence.user.save", () -> {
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

			return toModel(usersRepository.save(entity));
		});
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("persistence.role.find_by_name",
				() -> rolesRepository.findByName(name).map(this::toModel));
	}

	@Override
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
}
```

### `src/main/java/com/project/loginproject/adapters/out/security/UserDetailsLookupAdapter.java` (alterar)
```java
package com.project.loginproject.adapters.out.security;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Repository;

import com.project.loginproject.application.port.out.UserDetailsLookupPort;
import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Users;
import com.project.loginproject.observability.Observability;
import com.project.loginproject.repositories.UsersRepository;

@Repository
public class UserDetailsLookupAdapter implements UserDetailsLookupPort {

	private final UsersRepository usersRepository;

	public UserDetailsLookupAdapter(UsersRepository usersRepository) {
		this.usersRepository = usersRepository;
	}

	@Override
	public UserAccount findByEmail(String email) {
		return Observability.observe("persistence.user_details.find_by_email", () -> {
			Users entity = usersRepository.findByEmail(email);
			if (entity == null) {
				return null;
			}

			List<UserRole> roles = entity.getRoles().stream()
					.map(role -> new UserRole(role.getId(), role.getName()))
					.collect(Collectors.toList());

			return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
					entity.getPassword(), roles);
		});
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
		return Observability.observe("security.password.encode", () -> passwordEncoder.encode(rawPassword));
	}
}
```

A instrumentação de coordenação dos casos de uso em `UsersUseCase` e o filtro de correlação já existem e foram preservados. Os novos spans de persistência e codificação registram apenas nomes estáticos de operação e resultado, sem atributos com dados pessoais.

## Resultado do build e testes

- Comando: `./mvnw -q -B -DskipTests package`
- **Passou:** código de saída 0. Os testes foram ignorados, conforme solicitado.
- Artefato gerado: `target/loginproject-0.0.1-SNAPSHOT.jar`.
- O log exibiu avisos de acesso restrito do Jansi e avisos de uso de APIs obsoletas/reflexão no Maven e em dependências. Não houve erro de build.

## Resultado dos testes

- Comando: `./mvnw -q -B test`
- **Passou:** código de saída 0; 24 testes identificados nos arquivos de teste disponíveis.
- Falhas: nenhuma.
- Corrige falha de execução anterior: o Maven Wrapper foi executado com sucesso, ao contrário da tentativa anterior que falhou por permissão. Não houve testes ignorados reportados; não há testes dedicados a `JpaUserPersistenceAdapter` e `SpringPasswordHashAdapter` entre os arquivos de teste informados.

## Aplicação local

Não há arquivo Compose na lista fornecida; nenhum comando foi executado. Para iniciar, deixe o MySQL configurado para a aplicação disponível e rode `sh ./mvnw spring-boot:run` — isso usa o wrapper sem depender da permissão de execução de `./mvnw`. A porta padrão do Spring Boot é 8080 (suposição); a conexão MySQL deve corresponder à configuração local existente.

Não há endpoint de health check confirmado nas entradas. Confira se a aplicação iniciou sem erros e teste `GET http://localhost:8080/login/{email}` com um e-mail existente. Como não há CA testável definido, não é possível associar um endpoint a cada CA. Para encerrar, pare o processo no terminal.

## Riscos e pontos de revisão

- Q-1 e Q-2 seguem em aberto: os critérios arquiteturais são provisórios (suposição), e os testes não demonstram equivalência com uma baseline anterior aprovada (ADR-02, ADR-03; HU-03, RN-1).
- Revisar as conversões entre modelos e entidades e a associação de papéis, confirmando que os mapeamentos `tb_user`, `tb_role` e `usuarios_roles` permanecem inalterados (RNF-02).
- A inicialização dos papéis e os testes que dependem do contexto podem requerer MySQL configurado no ambiente.
- Corrige falha do passo **Implementar mudança**: a validação foi executada pelo Maven Wrapper, em vez de depender de uma instalação global do Maven.
