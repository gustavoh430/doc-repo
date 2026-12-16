# Implementation · CORE-3

## Descrição do PR

Título: Completar as portas e adaptadores de persistência e hash de senha  
Implementa as portas de saída e os adaptadores JPA e de codificação de senha previstos em T-13 a T-15 (HU-01, HU-02; ADR-01, ADR-03).  
Acrescenta testes de conversão, delegação e busca por e-mail para apoiar a caracterização em T-14 a T-17 (HU-03, RN-1).  
Preserva os endpoints, o fluxo JWT e os mapeamentos existentes, sem alteração intencional de contratos (ADR-02; RNF-02).  
A execução do build e dos testes não foi possível neste passo.

## Rastreabilidade

| T-nn | Linha de “O que fazer e onde” / item mapeado | HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|---|
| T-12 | `UserAccount.java`: sem alteração necessária; já não referencia entidades | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum | `UserAccountTests` |
| T-13 | Criar `UserPersistencePort` com operações de persistência e papéis | HU-01, HU-02; nenhum CA testável definido | `application/port/out/UserPersistencePort.java` | `UsersUseCaseCompatibilityTests`; `JpaUserPersistenceAdapterTests` |
| T-13 | Criar `UserDetailsLookupPort` para busca por e-mail | HU-01, HU-02; nenhum CA testável definido | `application/port/out/UserDetailsLookupPort.java` | `ImpUserDetailsServiceTests`; `JpaUserPersistenceAdapterTests` |
| T-13 | Criar `PasswordHashPort` para codificação de senha | HU-01, HU-02; nenhum CA testável definido | `application/port/out/PasswordHashPort.java` | `UsersUseCaseCompatibilityTests`; `SpringPasswordHashAdapterTests` |
| T-14 | Implementar adaptador JPA e converter modelos e entidades | HU-01, HU-02, HU-03; nenhum CA testável definido | `adapters/out/persistence/JpaUserPersistenceAdapter.java` | `JpaUserPersistenceAdapterTests` |
| T-14 | Separar entidade `Users` do modelo de domínio | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum: `Users.java` já é entidade JPA independente de `UserAccount` | `JpaUserPersistenceAdapterTests`; `ArchitectureBoundaryTests` |
| T-14 | Preservar mapeamento da entidade `Role` | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum: `Role.java` já não implementa `GrantedAuthority` | `JpaUserPersistenceAdapterTests` |
| T-14 | Alinhar o identificador de `RolesRepository` a `Integer` | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum: `RolesRepository.java` já usa `Integer` | `JpaUserPersistenceAdapterTests` |
| T-15 | Implementar adaptador de codificação Spring Security | HU-01, HU-02, HU-03; nenhum CA testável definido | `adapters/out/security/SpringPasswordHashAdapter.java` | `SpringPasswordHashAdapterTests` |
| T-16 | Ajustar `UsersUseCase` às portas | HU-02, HU-03; nenhum CA testável definido | Nenhum: já utiliza `UserPersistencePort` e `PasswordHashPort`, sem imports de JPA ou Spring Security | `UsersUseCaseCompatibilityTests` |
| T-17 | Compatibilizar `ImpUserDetailsService` com a porta | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum: já consulta `UserDetailsLookupPort` e converte os papéis na borda | `ImpUserDetailsServiceTests` |
| T-18 | Compatibilizar `UsersResource` com os modelos | HU-01, HU-03; nenhum CA testável definido | Nenhum: não foi necessária mudança no recurso ou nas rotas | `UsersResourceCompatibilityTests` |
| T-19 | Validar limites arquiteturais | HU-01, HU-02; nenhum CA testável definido | Nenhum: verificação mapeada é de teste | `ArchitectureBoundaryTests` |
| T-20 | Validar composição e inicialização de papéis | HU-01, HU-02, HU-03; nenhum CA testável definido | Nenhum: `config.config` já usa `UsersOperations` para inicializar papéis | `ConfigTests` |

## Código de produção

### `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java` (alterar)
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

### `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java` (alterar)
```java
package com.project.loginproject.application.port.out;

import com.project.loginproject.domain.model.UserAccount;

public interface UserDetailsLookupPort {

	UserAccount findByEmail(String email);
}
```

### `src/main/java/com/project/loginproject/application/port/out/PasswordHashPort.java` (alterar)
```java
package com.project.loginproject.application.port.out;

public interface PasswordHashPort {

	String encode(String rawPassword);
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

## Testes automatizados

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

		assertEquals("user@example.test", adapter.findByPassword("hash").getEmail());
		assertTrue(adapter.existsByEmail("user@example.test"));
		assertEquals("ADMIN", adapter.findRoleByName("ADMIN").orElseThrow().getName());

		verify(usersRepository).findByPassword("hash");
		verify(usersRepository).existsByEmail("user@example.test");
		verify(rolesRepository).findByName("ADMIN");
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
	@DisplayName("T-14 busca inexistente não cria modelo de usuário")
	void T14_missingEmailReturnsNull() {
		when(usersRepository.findByEmail("missing@example.test")).thenReturn(null);

		assertFalse(Optional.ofNullable(adapter.findByEmail("missing@example.test")).isPresent());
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
	@DisplayName("TA-01 RN-1 caracteriza valores vazios, em branco e o primeiro valor não vazio")
	void TA01_validatesBlankAndFirstNonBlankValues() {
		assertTrue(useCase.nonNullFields(""));
		assertTrue(useCase.nonNullFields(" "));
		assertFalse(useCase.nonNullFields("a"));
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
	@DisplayName("T-16 delega busca de usuário por e-mail")
	void T16_findsUserByEmail() {
		UserAccount user = new UserAccount();
		when(persistence.findByEmail("user@example.test")).thenReturn(user);

		assertEquals(user, useCase.findByEmail("user@example.test"));
		verify(persistence).findByEmail("user@example.test");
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

## Como validar

- Suíte Maven completa: `./mvnw test`
- Compilação sem testes: `./mvnw -DskipTests compile`
- Testes de persistência: `./mvnw -Dtest=JpaUserPersistenceAdapterTests test`
- Teste de hash: `./mvnw -Dtest=SpringPasswordHashAdapterTests test`
- Teste de caso de uso: `./mvnw -Dtest=UsersUseCaseCompatibilityTests test`
- Testes de arquitetura, HTTP, segurança e configuração: `./mvnw -Dtest=ArchitectureBoundaryTests,UsersResourceCompatibilityTests,ImpUserDetailsServiceTests,ConfigTests test`

Roteiro manual: verificar os quatro mapeamentos em `UsersResourceCompatibilityTests`; confirmar cadastro, autenticação e alteração de autoridade pela suíte compatível; verificar a conversão de conta e múltiplos papéis em `ImpUserDetailsServiceTests`; conferir a inicialização de `ADMIN` e `USER` em `ConfigTests`. Não há CA testável definido nas histórias; os testes existentes e acrescentados são associados aos T-nn.

## Resultado do build e testes

Não executado: este passo disponibiliza acesso de leitura ao repositório, sem ferramenta para executar Maven. Portanto, não há contagem de testes, resultado de build ou artefato gerado a reportar.

## Riscos e pontos de revisão

- Q-1 e Q-2 permanecem em aberto. Os critérios arquiteturais usados são provisórios (suposição), e os testes não provam equivalência com uma baseline anterior aprovada (ADR-03; ADR-02; RN-1).
- A conversão de papéis pressupõe que os papéis atribuídos já estejam persistidos, conforme a inicialização existente; validar esse fluxo com a configuração real do banco (suposição).
- `Users.java` já implementa `UserDetails` sem herdar de `UserAccount`; `Role.java` não implementa `GrantedAuthority`; e `RolesRepository` já usa `Integer`. Esses itens de T-14 não precisaram de alteração.
- T-12 não exigiu mudança de produção: o arquivo atual `UserAccount.java` já não importa nem referencia entidades; o teste existente caracteriza esse limite.
- O plano não define versões corrigidas nem CVE/GHSA para bibliotecas vulneráveis. Não alterei dependências sem identificador de vulnerabilidade e versão de correção confirmados.
- A observabilidade existente em `UsersUseCase` foi preservada; não foi acrescentada instrumentação além do escopo de alterações mapeado.
