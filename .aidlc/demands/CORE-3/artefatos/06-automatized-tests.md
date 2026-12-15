# Automatized tests · CORE-3

## Regras de negócio cobertas

- **RN-1:** a demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes, conforme informado pelo PO. **Não é possível provar a preservação**: Q-2 não fornece baseline nem evidência de comparação. Os comportamentos abaixo são caracterizações do código atual e não comprovam equivalência com uma versão anterior.
  - `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`, método `nonNullFields`: retorna `value.isBlank()`. O teste proposto caracteriza `""` e `" "` como `true` e `"a"` como `false` (**suposição**: esses valores representam o limite e o primeiro valor fora dele; não são critérios aprovados).
  - `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`, método `save`: codifica a senha, busca o papel `"USER"`, atribui-o ao usuário e delega o salvamento a `userPersistence.save`. O teste proposto caracteriza esse fluxo (**suposição**: comportamento atual como referência; não comprova preservação histórica).
- **CA:** não há critérios de aceite definidos nas entradas. HU-01 e HU-02 não têm regras observáveis para testar; Q-1 permanece em aberto.

## Plano de testes automatizados

- **TA-01 — RN-1 (caracterização; não comprova equivalência histórica):** nível unitário. **Dado** `UsersUseCase`, **quando** `nonNullFields` recebe `""`, `" "` e `"a"`, **então** retorna `true`, `true` e `false`, respectivamente. Esses valores são uma **suposição** de limite e primeiro valor fora dele, inferida da chamada a `String.isBlank()` em `UsersUseCase.nonNullFields`. **Já existe:** `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`, teste `T01_T06_validatesBlankAndNonBlankValues`, que cobre `" "` e `"valor"`. **Falta:** incluir `""` e `"a"` explicitamente.
- **TA-02 — RN-1 (caracterização; não comprova equivalência histórica):** nível unitário. **Dado** um usuário com senha `"raw"`, codificador que retorna `"encoded"` e papel `"USER"` disponível, **quando** `UsersUseCase.save` é chamado, **então** a senha é codificada, o papel é atribuído e `UserPersistencePort.save` é chamado. **Já existe:** `src/test/java/com/project/loginproject/application/usecase/UsersUseCaseCompatibilityTests.java`, teste `T01_T06_signupDelegatesObservedOperations`; cobre esse fluxo.
- **TA-03 — RN-1 (caracterização dos contratos observados; não comprova equivalência histórica):** nível unitário. **Dado** solicitações de cadastro válidas, com e-mail vazio ou com e-mail já existente, **quando** `UsersResource.insert` é chamado, **então** o cadastro válido retorna HTTP 200 e `"User registered successfully"`, e os casos inválidos lançam `EmptyFieldsException` ou `ExistingEmailException`, sem salvar o usuário. **Já existe:** `src/test/java/com/project/loginproject/resources/UsersResourceCompatibilityTests.java`, testes `T01_T07_signupReturnsObservedSuccessBody`, `T01_T07_signupRejectsBlankEmail` e `T01_T07_signupRejectsExistingEmail`.
- **TA-04 — RN-1:** nível de integração. Comparar a saída dos fluxos existentes com uma baseline anterior aprovada, incluindo cadastro, autenticação, consulta e alteração de autoridade. **Dados e resultados esperados:** dependem de Q-2; sem baseline e evidência definidos, o teste não pode ser especificado nem afirmar preservação.
- **HU-01 e HU-02:** não há CA testáveis nas entradas. Critérios observáveis para arquitetura hexagonal e SOLID dependem de Q-1; portanto, não é possível definir testes de conformidade sem inventar requisitos.

## Testes implementados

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

## Resultado da execução

- **Comando:** `./mvnw -q -B test`
- **Resultado:** passou; 26 testes executados, 0 falhas, 0 erros e 0 ignorados.
- **Falhas:** nenhuma.
- **Causa provável:** não se aplica.
- **RN-1:** a suíte caracteriza comportamentos atuais, mas não comprova equivalência com uma baseline anterior. O teste de integração TA-04 permanece sem especificação e execução por depender da resposta à Q-2.
