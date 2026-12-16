# Automatized tests · CORE-3

## Regras de negócio cobertas

- **RN-1 (HU-03):** “A demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes.” Essa regra ampla não está implementada como uma regra local verificável em um método específico. O teste relacionado a **T-14** cobre somente a igualdade de `UserRole`: `src/main/java/com/project/loginproject/domain/model/UserRole.java`, métodos `equals(Object)` e `hashCode()`. O código considera iguais papéis cujos campos `id` e `name` são iguais, e calcula o hash com base nesses campos. Isso não comprova a preservação integral do comportamento; a baseline e a evidência comparativa de **Q-2** continuam pendentes.
- **Sem CA testável:** a Inception não definiu critérios de aceite testáveis; portanto, não há **CA-nn.m** a associar aos testes.

## Plano de testes automatizados

- **TA-01 — RN-1 / T-14:** nível unitário. **Já existe** em `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`, teste `T14_rolesWithSameValuesAreEqual`. Dado papéis com valores `(2, "USER")`, `(3, "USER")` e `(2, "ADMIN")`; quando comparados; então os papéis com valores iguais são iguais e têm o mesmo hash, e a diferença em `id` ou `name` resulta em desigualdade. Esse teste verifica a igualdade por valor em `UserRole.equals(Object)` e `UserRole.hashCode()`; não comprova sozinho a preservação integral exigida por RN-1, cuja baseline permanece pendente em Q-2.
- **TA-02 — RN-1 / T-14:** nível unitário. **Falta** no repositório; priorizar. Dado papéis com ambos os campos nulos, com `id` nulo e `name` `"USER"`, e com `id` `1` e `name` nulo; quando comparados; então papéis com campos nulos correspondentes são iguais e têm o mesmo hash, a diferença em qualquer campo resulta em desigualdade, a instância é igual a si mesma e não é igual a `null`.
- **Critérios de aceite:** não há CA testável definido na Inception. A cobertura acima se limita ao comportamento de igualdade de `UserRole` alterado em T-14; não substitui a referência comparativa ainda pendente em Q-2.

## Testes implementados

### `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java` (alterar)

```java
package com.project.loginproject.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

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

	@Test
	@DisplayName("TA-01 / T-14 compara papéis por id e nome")
	void TA01_T14_rolesWithSameValuesAreEqual() {
		UserRole first = new UserRole(2, "USER");
		UserRole sameValues = new UserRole(2, "USER");
		UserRole differentId = new UserRole(3, "USER");
		UserRole differentName = new UserRole(2, "ADMIN");

		assertEquals(first, sameValues);
		assertEquals(first.hashCode(), sameValues.hashCode());
		assertNotEquals(first, differentId);
		assertNotEquals(first, differentName);
		assertNotEquals(first, null);
	}

	@Test
	@DisplayName("TA-02 / T-14 trata identidade e campos nulos")
	void TA02_T14_roleEqualityHandlesIdentityAndNullValues() {
		UserRole role = new UserRole(null, null);
		UserRole sameNullValues = new UserRole(null, null);
		UserRole differentId = new UserRole(1, null);
		UserRole differentName = new UserRole(null, "USER");

		assertEquals(role, role);
		assertEquals(role, sameNullValues);
		assertEquals(role.hashCode(), sameNullValues.hashCode());
		assertNotEquals(role, null);
		assertNotEquals(role, differentId);
		assertNotEquals(role, differentName);
	}
}
```

## Resultado da execução

- **Comando:** `./mvnw -q -B test`
- **Resultado:** falhou; 34 testes executados, 0 falhas de asserção, 3 erros e 0 testes ignorados.
- **Falhas:** `UserRoleTests.T02_roleFieldsAreAvailable` (`UserRoleTests.java:14`), `TA01_T14_rolesWithSameValuesAreEqual` (`UserRoleTests.java:23`) e `TA02_T14_roleEqualityHandlesIdentityAndNullValues` (`UserRoleTests.java:38`). Todas reportam `UserRole cannot be resolved to a type`.
- **Causa provável:** os erros ocorrem na resolução de `UserRole` pelo teste. A classe existe em `src/main/java/com/project/loginproject/domain/model/UserRole.java` e o teste declara o mesmo pacote, mas a execução não esclarece por que a compilação não a resolve. Não foi possível confirmar a causa nem corrigir antes da execução; portanto, **RN-1 (HU-03)** não foi validada para o comportamento de **T-14**. A falha está na compilação/resolução do teste, não há evidência de falha na lógica de igualdade do código de produção.
