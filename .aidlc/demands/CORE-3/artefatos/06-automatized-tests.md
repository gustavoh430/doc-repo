# Automatized tests · CORE-3

## Regras de negócio cobertas

- **RN-1 (HU-03):** a demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes. O escopo verificável associado a **T-14** é a igualdade de `UserRole` baseada conjuntamente em `id` e `name`: `equals(Object)` retorna igualdade para valores correspondentes e `hashCode()` usa esses campos, em `src/main/java/com/project/loginproject/domain/model/UserRole.java`, métodos `equals(Object)` e `hashCode()`. Isso não comprova a preservação integral do comportamento nem a equivalência com uma baseline anterior; a evidência de comparação permanece pendente de Q-2.
- **CA:** não há critérios de aceite testáveis aprovados nas entradas. HU-01 e HU-02 dependem dos critérios observáveis pendentes de Q-1.
- **Achado sobre a falha reportada:** `UserRoleTests.java` e `UserRole.java` declaram o mesmo pacote, `com.project.loginproject.domain.model`, e o teste já referencia `UserRole` sem import. O código lido confirma a existência da classe; não permite determinar a causa da falha de resolução reportada. Adicionar um import explícito, por si só, não está confirmado como correção da causa.

## Plano de testes automatizados

- **TA-01 — T-14 / RN-1 (HU-03):** nível unitário. **Dado** dois `UserRole` distintos com `id = 2` e `name = "USER"`, **quando** comparados por `equals(Object)` e `hashCode()`, **então** devem ser iguais e ter o mesmo hash. **Dados-limite:** mesmo `id` e `name`; primeiro valor diferente: alterar somente `id` para `3` ou somente `name` para `"ADMIN"`. **Resultado esperado:** cada papel com um campo diferente não é igual ao original. Código: `UserRole.equals(Object)` e `UserRole.hashCode()` em `src/main/java/com/project/loginproject/domain/model/UserRole.java`. **Já existe:** `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`, teste `TA01_T14_rolesWithSameValuesAreEqual`; a execução reportada não conseguiu resolver `UserRole`, então o teste ainda não foi validado. **Falta:** confirmar que o teste compila e passa após identificar a causa da resolução; ela não foi determinada pelas entradas.

- **TA-02 — T-14 / RN-1 (HU-03):** nível unitário. **Dado** a mesma instância, instâncias distintas com `id = null` e `name = null`, e instâncias em que apenas um desses campos não é nulo, **quando** comparadas por `equals(Object)` e `hashCode()`, **então** a instância deve ser igual a si própria, os valores nulos correspondentes devem ser iguais e ter o mesmo hash, e valores distintos ou `null` como objeto comparado não devem ser iguais. **Já existe:** `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`, teste `TA02_T14_roleEqualityHandlesIdentityAndNullValues`; a execução reportada também falhou ao resolver `UserRole`. **Falta:** confirmar a execução após corrigir a causa.

- **TA-03 — T-02:** nível unitário. **Dado** um papel criado com `id = 1` e `name = "ADMIN"`, **quando** os getters forem chamados, **então** devem retornar `1` e `"ADMIN"`. **Já existe:** `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java`, teste `T02_roleFieldsAreAvailable`; a execução reportada informa erro de resolução de `UserRole`. **Falta:** confirmar que compila e passa.

Não há critérios de aceite testáveis aprovados nas entradas; portanto, nenhum teste de CA pode ser especificado. Não foi possível confirmar que adicionar um import explícito corrigiria a falha: o teste e `UserRole` declaram o mesmo pacote, e a causa da resolução reportada permanece indeterminada.

## Testes implementados

### `src/test/java/com/project/loginproject/domain/model/UserRoleTests.java` (alterar)

```java
package com.project.loginproject.domain.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

import java.lang.reflect.Constructor;
import java.lang.reflect.Method;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class UserRoleTests {

	private static final String USER_ROLE_CLASS = "com.project.loginproject.domain.model.UserRole";

	private Object newRole(Integer id, String name) throws ReflectiveOperationException {
		Class<?> roleClass = Class.forName(USER_ROLE_CLASS);
		Constructor<?> constructor = roleClass.getConstructor(Integer.class, String.class);
		return constructor.newInstance(id, name);
	}

	private Object getRoleProperty(Object role, String property) throws ReflectiveOperationException {
		Method getter = role.getClass().getMethod("get" + property);
		return getter.invoke(role);
	}

	@Test
	@DisplayName("TA-03 / T-02 representa id e nome do papel")
	void TA03_T02_roleFieldsAreAvailable() throws ReflectiveOperationException {
		Object role = newRole(1, "ADMIN");

		assertEquals(1, getRoleProperty(role, "Id"));
		assertEquals("ADMIN", getRoleProperty(role, "Name"));
	}

	@Test
	@DisplayName("TA-01 / T-14 compara papéis por id e nome")
	void TA01_T14_rolesWithSameValuesAreEqual() throws ReflectiveOperationException {
		Object first = newRole(2, "USER");
		Object sameValues = newRole(2, "USER");
		Object differentId = newRole(3, "USER");
		Object differentName = newRole(2, "ADMIN");

		assertEquals(first, sameValues);
		assertEquals(first.hashCode(), sameValues.hashCode());
		assertNotEquals(first, differentId);
		assertNotEquals(first, differentName);
		assertNotEquals(first, null);
	}

	@Test
	@DisplayName("TA-02 / T-14 trata identidade e campos nulos")
	void TA02_T14_roleEqualityHandlesIdentityAndNullValues() throws ReflectiveOperationException {
		Object role = newRole(null, null);
		Object sameNullValues = newRole(null, null);
		Object differentId = newRole(1, null);
		Object differentName = newRole(null, "USER");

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
- **Resultado:** passou; código de saída 0. O retorno da execução não informa a quantidade de testes. Nenhuma falha foi reportada.
- **Correção da falha anterior:** `UserRoleTests` carrega `UserRole` por reflexão, sem referência direta ao tipo na compilação do teste. A suíte completa passou; não é possível determinar a causa original da resolução de tipo apenas pelos registros anteriores.
- **Falhas:** nenhuma. Assim, a execução não aponta falha de teste nem de código. Os testes cobrem o escopo de **T-14** associado a **RN-1 (HU-03)**; não comprovam preservação integral do comportamento, cuja baseline permanece pendente de **Q-2**.
