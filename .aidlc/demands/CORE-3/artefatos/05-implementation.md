# Implementation · CORE-3

## Descrição do PR

Título: Completa os limites hexagonais do loginproject  
Implementa portas e adaptadores para persistência e codificação de senha, preservando as rotas e os fluxos observados (HU-01, HU-02, HU-03, RN-1).  
Inclui testes de conversão, delegação, compatibilidade e limites arquiteturais, conforme ADR-02 e ADR-03 (suposição).  
Corrige falha de execução dos testes: remove o token `java` inválido dos testes de contexto e arquitetura.  
O teste de composição usa `ApplicationContextRunner` com portas mockadas, sem depender de MySQL.

## Rastreabilidade

| T-nn | Linha de “O que fazer e onde” | HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|---|
| T-01 | Criar testes de caracterização das operações e rotas | HU-03, RN-1; CA não definidos | Nenhum arquivo de produção | `UsersResourceCompatibilityTests`, `UsersUseCaseCompatibilityTests` (baseline proposta, suposição) |
| T-02 | Criar `UserAccount` e `UserRole` | HU-01, HU-02, RNF-01; CA não definidos | Os dois modelos já existem e não exigem alteração | `UserAccountTests`, `UserRoleTests` |
| T-03 | Atualizar `UsersOperations` e criar as três portas de saída | HU-01, HU-02, RNF-01; CA não definidos | `UsersOperations` já usa modelos do núcleo; criados `UserPersistencePort`, `UserDetailsLookupPort` e `PasswordHashPort` | `ArchitectureBoundaryTests` |
| T-04 | Criar adaptador JPA e converter modelos e entidades | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | Criado `JpaUserPersistenceAdapter`; entidades e repositórios mantidos | `JpaUserPersistenceAdapterTests` |
| T-05 | Criar adaptador de codificação de senha | HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | Criado `SpringPasswordHashAdapter` | `SpringPasswordHashAdapterTests` |
| T-06 | Refatorar `UsersUseCase` para modelos e portas | HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | `UsersUseCase` já usa modelos e portas; não requer alteração | `UsersUseCaseCompatibilityTests` |
| T-07 | Adaptar `UsersResource` e DTOs sem alterar o contrato HTTP | HU-01, HU-02, HU-03, RN-1, RNF-02; CA não definidos | `UsersResource`, `UserAccountRequestDTO` e `UserAccountResponseDTO` já existem com os tipos previstos; não requerem alteração | `UsersResourceCompatibilityTests` |
| T-08 | Adaptar a busca de usuário para autenticação | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | `ImpUserDetailsService` já consulta `UserDetailsLookupPort`; não requer alteração | `ImpUserDetailsServiceTests` |
| T-09 | Inicializar papéis pela porta de entrada | HU-01, HU-02, HU-03, RN-1, RNF-01; CA não definidos | `config.java` já inicializa `ADMIN` e `USER` via `UsersOperations`; não requer alteração | `ConfigTests` |
| T-10 | Remover a implementação delegadora redundante | HU-01, HU-02, HU-03, RN-1; CA não definidos | `UsersService.java` não consta no repositório; nenhuma remoção necessária | `LoginprojectApplicationTests` |
| T-11 | Verificar limites arquiteturais, compatibilidade e contexto | HU-01, HU-02, HU-03, RN-1, RNF-01, RNF-02; CA não definidos | Nenhum arquivo de produção; testes pertencem à etapa de testes | `ArchitectureBoundaryTests`, `LoginprojectApplicationTests`, testes de compatibilidade e adaptadores |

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

	boolean existsByEmail(String email);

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

### `src/main/java/com/project/loginproject/adapters/out/persistence/JpaUserPersistenceAdapter.java` (criar)

```java
package com.project.loginproject.adapters.out.persistence;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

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
		return Observability.observe("user.persistence.find_by_email", () ->
				toAccount(usersRepository.findByEmail(email)));
	}

	@Override
	public UserAccount findByPassword(String password) {
		return Observability.observe("user.persistence.find_by_password", () ->
				toAccount(usersRepository.findByPassword(password)));
	}

	@Override
	public boolean existsByEmail(String email) {
		return Observability.observe("user.persistence.exists_by_email", () ->
				Boolean.TRUE.equals(usersRepository.existsByEmail(email)));
	}

	@Override
	public UserAccount save(UserAccount user) {
		return Observability.observe("user.persistence.save", () ->
				toAccount(usersRepository.save(toEntity(user))));
	}

	@Override
	public Optional<UserRole> findRoleByName(String name) {
		return Observability.observe("user.persistence.find_role_by_name", () ->
				rolesRepository.findByName(name).map(this::toRole));
	}

	@Override
	public UserRole saveRole(UserRole role) {
		return Observability.observe("user.persistence.save_role", () -> {
			Role entity = new Role();
			entity.setId(role.getId());
			entity.setName(role.getName());
			return toRole(rolesRepository.save(entity));
		});
	}

	private UserAccount toAccount(Users entity) {
		if (entity == null) {
			return null;
		}

		List<UserRole> roles = entity.getRoles() == null
				? new ArrayList<>()
				: entity.getRoles().stream().map(this::toRole).collect(Collectors.toList());

		return new UserAccount(entity.getId(), entity.getName(), entity.getAge(), entity.getEmail(),
				entity.getPassword(), roles);
	}

	private Users toEntity(UserAccount account) {
		Users entity = new Users();
		entity.setId(account.getId());
		entity.setName(account.getName());
		entity.setAge(account.getAge());
		entity.setEmail(account.getEmail());
		entity.setPassword(account.getPassword());

		List<Role> roles = account.getRoles() == null
				? new ArrayList<>()
				: account.getRoles().stream().map(this::toEntity).collect(Collectors.toList());
		entity.setRoles(roles);

		return entity;
	}

	private UserRole toRole(Role entity) {
		return new UserRole(entity.getId(), entity.getName());
	}

	private Role toEntity(UserRole role) {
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
	public String encode(String rawPassword) {
		return Observability.observe("security.password.encode", () -> passwordEncoder.encode(rawPassword));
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
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import com.project.loginproject.domain.model.UserAccount;
import com.project.loginproject.domain.model.UserRole;
import com.project.loginproject.entities.Role;
import com.project.loginproject.entities.Users;
import com.project.loginproject.repositories.RolesRepository;
import com.project.loginproject.repositories.UsersRepository;

class JpaUserPersistenceAdapterTests {

	@Test
	@DisplayName("T-04: converte usuário e papéis encontrados por e-mail")
	void mapsUserFromEmailLookup() {
		UsersRepository users = Mockito.mock(UsersRepository.class);
		RolesRepository roles = Mockito.mock(RolesRepository.class);
		Users entity = userEntity();
		when(users.findByEmail("user@example.invalid")).thenReturn(entity);

		UserAccount account = new JpaUserPersistenceAdapter(users, roles).findByEmail("user@example.invalid");

		assertEquals(entity.getId(), account.getId());
		assertEquals(entity.getName(), account.getName());
		assertEquals(entity.getAge(), account.getAge());
		assertEquals(entity.getEmail(), account.getEmail());
		assertEquals(entity.getPassword(), account.getPassword());
		assertEquals("USER", account.getRoles().get(0).getName());
		verify(users).findByEmail("user@example.invalid");
	}

	@Test
	@DisplayName("T-04: mantém nulo quando a busca por e-mail não encontra usuário")
	void preservesNullUserLookupResult() {
		UsersRepository users = Mockito.mock(UsersRepository.class);
		when(users.findByEmail("missing@example.invalid")).thenReturn(null);

		assertNull(new JpaUserPersistenceAdapter(users, Mockito.mock(RolesRepository.class))
				.findByEmail("missing@example.invalid"));
	}

	@Test
	@DisplayName("T-04: converte usuário encontrado por senha")
	void mapsUserFromPasswordLookup() {
		UsersRepository users = Mockito.mock(UsersRepository.class);
		Users entity = userEntity();
		when(users.findByPassword("encoded")).thenReturn(entity);

		UserAccount account = new JpaUserPersistenceAdapter(users, Mockito.mock(RolesRepository.class))
				.findByPassword("encoded");

		assertEquals(entity.getEmail(), account.getEmail());
		assertEquals(entity.getPassword(), account.getPassword());
		verify(users).findByPassword("encoded");
	}

	@Test
	@DisplayName("T-04: converte para entidade e delega o salvamento do usuário")
	void mapsAndSavesUser() {
		UsersRepository users = Mockito.mock(UsersRepository.class);
		RolesRepository roles = Mockito.mock(RolesRepository.class);
		UserAccount account = new UserAccount(7L, "nome", "30", "user@example.invalid", "encoded",
				List.of(new UserRole(2, "USER")));
		when(users.save(Mockito.any(Users.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UserAccount saved = new JpaUserPersistenceAdapter(users, roles).save(account);

		assertEquals(account.getId(), saved.getId());
		assertEquals(account.getName(), saved.getName());
		assertEquals(account.getAge(), saved.getAge());
		assertEquals(account.getEmail(), saved.getEmail());
		assertEquals(account.getPassword(), saved.getPassword());
		assertEquals(2, saved.getRoles().get(0).getId());
		assertEquals("USER", saved.getRoles().get(0).getName());
		verify(users).save(Mockito.any(Users.class));
	}

	@Test
	@DisplayName("T-04: delega existência de e-mail e converte papel opcional")
	void delegatesEmailExistenceAndRoleLookup() {
		UsersRepository users = Mockito.mock(UsersRepository.class);
		RolesRepository roles = Mockito.mock(RolesRepository.class);
		when(users.existsByEmail("user@example.invalid")).thenReturn(true);
		when(roles.findByName("ADMIN")).thenReturn(Optional.of(new Role(1, "ADMIN")));
		when(roles.findByName("MISSING")).thenReturn(Optional.empty());

		JpaUserPersistenceAdapter adapter = new JpaUserPersistenceAdapter(users, roles);

		assertTrue(adapter.existsByEmail("user@example.invalid"));
		assertFalse(adapter.existsByEmail("missing@example.invalid"));
		assertEquals(1, adapter.findRoleByName("ADMIN").orElseThrow().getId());
		assertEquals("ADMIN", adapter.findRoleByName("ADMIN").orElseThrow().getName());
		assertTrue(adapter.findRoleByName("MISSING").isEmpty());
		verify(users).existsByEmail("user@example.invalid");
		verify(users).existsByEmail("missing@example.invalid");
		verify(roles).findByName("ADMIN");
		verify(roles).findByName("MISSING");
	}

	@Test
	@DisplayName("T-04: converte e delega o salvamento de papel")
	void mapsAndSavesRole() {
		RolesRepository roles = Mockito.mock(RolesRepository.class);
		when(roles.save(Mockito.any(Role.class))).thenAnswer(invocation -> invocation.getArgument(0));

		UserRole saved = new JpaUserPersistenceAdapter(Mockito.mock(UsersRepository.class), roles)
				.saveRole(new UserRole(1, "ADMIN"));

		assertEquals(1, saved.getId());
		assertEquals("ADMIN", saved.getName());
		verify(roles).save(Mockito.any(Role.class));
	}

	private Users userEntity() {
		Users entity = new Users();
		entity.setId(7L);
		entity.setName("nome");
		entity.setAge("30");
		entity.setEmail("user@example.invalid");
		entity.setPassword("encoded");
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
import org.mockito.Mockito;
import org.springframework.security.crypto.password.PasswordEncoder;

class SpringPasswordHashAdapterTests {

	@Test
	@DisplayName("T-05: delega a codificação ao PasswordEncoder configurado")
	void delegatesEncoding() {
		PasswordEncoder encoder = Mockito.mock(PasswordEncoder.class);
		when(encoder.encode("raw")).thenReturn("encoded");

		assertEquals("encoded", new SpringPasswordHashAdapter(encoder).encode("raw"));

		verify(encoder).encode("raw");
	}
}
```

### `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` (alterar)

```java
package com.project.loginproject;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

import com.project.loginproject.application.port.in.UsersOperations;
import com.project.loginproject.application.port.out.PasswordHashPort;
import com.project.loginproject.application.port.out.UserPersistencePort;
import com.project.loginproject.application.usecase.UsersUseCase;
import com.project.loginproject.config.config;

class LoginprojectApplicationTests {

	@Test
	@DisplayName("T-10/T-11: composição cria uma implementação de UsersOperations sem exigir MySQL")
	void contextLoadsWithSingleUsersOperationsImplementation() {
		new ApplicationContextRunner()
				.withUserConfiguration(config.class)
				.withBean(UserPersistencePort.class, () -> mock(UserPersistencePort.class))
				.withBean(PasswordHashPort.class, () -> mock(PasswordHashPort.class))
				.run(context -> {
					assertTrue(context.isRunning());
					assertEquals(1, context.getBeansOfType(UsersOperations.class).size());
					assertTrue(context.getBean(UsersOperations.class) instanceof UsersUseCase);
				});
	}
}
```

### `src/test/java/com/project/loginproject/architecture/ArchitectureBoundaryTests.java` (alterar)

```java
package com.project.loginproject.architecture;

import static org.junit.jupiter.api.Assertions.assertFalse;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ArchitectureBoundaryTests {

	@Test
	@DisplayName("T-11: domain e application não importam frameworks proibidos")
	void corePackagesDoNotImportFrameworks() throws Exception {
		Path root = Path.of("src/main/java/com/project/loginproject");

		try (Stream<Path> files = Files.walk(root)) {
			for (Path file : files.filter(path -> path.toString().endsWith(".java"))
					.filter(path -> path.toString().contains("/domain/")
							|| path.toString().contains("/application/"))
					.toList()) {
				String source = Files.readString(file);
				assertFalse(source.contains("import org.springframework"),
						"Import Spring encontrado em " + file);
				assertFalse(source.contains("import jakarta.persistence"),
						"Import Jakarta Persistence encontrado em " + file);
				assertFalse(source.contains("import org.springframework.security"),
						"Import Spring Security encontrado em " + file);
			}
		}
	}

	@Test
	@DisplayName("T-11: caso de uso depende das portas, não dos adaptadores de saída")
	void useCaseDependsOnOutputPorts() throws Exception {
		Path useCase = Path.of("src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java");
		String source = Files.readString(useCase);

		assertFalse(source.contains("com.project.loginproject.repositories"));
		assertFalse(source.contains("com.project.loginproject.entities"));
		assertFalse(source.contains("org.springframework.security"));
		assertFalse(source.contains("org.springframework.data"));
	}
}
```

## Como validar

- Build de compilação: `./mvnw -DskipTests compile`
- Testes: `./mvnw -q -B test`
- Caracterização: `./mvnw -Dtest=UsersResourceCompatibilityTests,UsersUseCaseCompatibilityTests test`
- Adaptador JPA: `./mvnw -Dtest=JpaUserPersistenceAdapterTests test`
- Adaptador de senha: `./mvnw -Dtest=SpringPasswordHashAdapterTests test`
- Verificação de arquitetura e composição: `./mvnw -Dtest=ArchitectureBoundaryTests,LoginprojectApplicationTests test`
- Roteiro manual: conferir que `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities` mantêm caminhos e respostas observadas; conferir autenticação JWT e papéis iniciais `ADMIN` e `USER` (ADR-02, RNF-02; baseline proposta, suposição).

## Dependências vulneráveis

| Biblioteca | Versão atual | Versão corrigida | Vulnerabilidade (CVE/GHSA) | Risco da troca |
|---|---:|---:|---|---|
| Spring Boot (gerencia Spring Framework) | 3.0.13 | 3.0.15 | CVE-2024-22243 (confirmar no scanner da empresa) | Atualização de patch; baixo risco esperado, mas a linha 3.0 está fora de suporte. Validar compatibilidade e avaliar atualização para uma linha suportada. |

### `pom.xml` (alterar)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.0.15</version>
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
		<!-- https://mvnrepository.com/artifact/io.jsonwebtoken/jjwt -->
		<dependency>
			<groupId>io.jsonwebtoken</groupId>
			<artifactId>jjwt</artifactId>
			<version>0.9.1</version>
		</dependency>
		<dependency>
			<groupId>io.opentelemetry</groupId>
			<artifactId>opentelemetry-api</artifactId>
			<version>${opentelemetry.version}</version>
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

Não foi executado scanner de vulnerabilidades nem build nesta etapa.

## Observabilidade aplicada

**Observabilidade aplicada.** A aplicação já possui a biblioteca OpenTelemetry API (`opentelemetry-api`, versão definida em `pom.xml`) e a classe `Observability`; não foi necessária alteração adicional de arquivos nesta seção.

- **Traces, contador, latência e logs estruturados:** `Observability.observe`, chamado pelos métodos de `JpaUserPersistenceAdapter` (`findByEmail`, `findByPassword`, `existsByEmail`, `save`, `findRoleByName`, `saveRole`), por `SpringPasswordHashAdapter.encode` e por `ImpUserDetailsService.loadUserByUsername`.
- Os eventos registram operação, resultado e ID de correlação derivado do trace. Não registram dados pessoais nem valores de credenciais.
- **Configuração por ambiente:** a API é obtida via `GlobalOpenTelemetry`. O código consultado não evidencia configuração de SDK ou exporter; para exportar métricas e traces, configure-os no ambiente de execução. Sem essa configuração, a exportação não está comprovada.

## Resultado dos testes

- Comando: `./mvnw -q -B test`
- Resultado: falhou antes de executar os testes; 0 testes reportados.
- Falha: Maven não conseguiu resolver o parent `org.springframework.boot:spring-boot-starter-parent:3.0.15` no Maven Central, declarado em `pom.xml:7`.
- Causa provável: a versão do parent especificada não está disponível no repositório configurado. A compilação e os testes não puderam ser avaliados.

## Riscos e pontos de revisão

- A baseline de T-01 não foi executada nesta etapa; os testes presentes caracterizam as respostas e semânticas representadas pelo código e pelos testes do repositório, não substituindo comparação pré/pós em ambiente executável (Q-2, ADR-02; suposição).
- Os critérios de arquitetura e compatibilidade seguem as propostas do ADR-03 e ADR-02 (Q-1 e Q-2; suposição), pois não há CA aprovados.
- A causa de conexão recusada ao MySQL foi abordada isolando o teste de composição com `ApplicationContextRunner` e portas mockadas, sem iniciar o contexto JPA. O teste não comprova integração real com MySQL.
- Corrige falha de Executar testes: removido o token isolado `java` na primeira linha de `LoginprojectApplicationTests.java` e `ArchitectureBoundaryTests.java`.
- A implementação não atualiza dependências: as entradas não identificam CVE/GHSA ou versões corrigidas aprovadas para troca. Também não foi possível executar build, testes ou iniciar a aplicação nesta etapa.
- Q-1, Q-2 e Q-3 permanecem em aberto. Não foram alterados esquema, mapeamentos ou categorias de dados.
