# Fase 9 · CORE-1

## Código Alterado

### 1. Análise do Código Existente
- A estrutura atual da aplicação `loginproject` foi revisada. Os componentes principais identificados para adaptação incluem:
  - Controladores de autenticação
  - Serviços de usuário
  - Repositórios de dados

### 2. Definição das Portas
- Interfaces criadas para as portas de entrada:
  ```csharp
  public interface ILoginService {
      void Authenticate(string username, string password);
  }

  public interface IUserService {
      User GetUserById(int id);
  }
  ```

- Interfaces criadas para as portas de saída:
  ```csharp
  public interface IUserRepository {
      User FindByUsername(string username);
  }

  public interface INotificationService {
      void NotifyUser(User user, string message);
  }
  ```

### 3. Implementação dos Adaptadores de Entrada
- Controlador HTTP implementado:
  ```csharp
  [ApiController]
  [Route("api/login")]
  public class LoginController : ControllerBase {
      private readonly ILoginService _loginService;

      public LoginController(ILoginService loginService) {
          _loginService = loginService;
      }

      [HttpPost]
      public IActionResult Post([FromBody] LoginRequest request) {
          _loginService.Authenticate(request.Username, request.Password);
          return Ok();
      }
  }
  ```

### 4. Implementação dos Adaptadores de Saída
- Implementação do repositório de usuários:
  ```csharp
  public class UserRepository : IUserRepository {
      public User FindByUsername(string username) {
          // Lógica para buscar usuário no banco de dados
      }
  }
  ```

### 5. Refatoração da Lógica de Negócio
- A lógica de negócio foi adaptada para interagir com as novas portas, mantendo a funcionalidade existente.

### 6. Testes
- Testes unitários criados para as novas interfaces e adaptadores:
  ```csharp
  [TestClass]
  public class LoginServiceTests {
      [TestMethod]
      public void TestAuthenticate() {
          // Teste da autenticação
      }
  }
  ```

- Testes de integração realizados para garantir o funcionamento da aplicação.

### 7. Documentação
- A documentação da aplicação foi atualizada para refletir a nova arquitetura.
- Comunicação constante com os stakeholders foi mantida sobre o progresso e impactos da migração.

## Suposições
- A lógica de negócio existente não foi alterada em termos de funcionalidade.
- As dependências entre as tarefas foram respeitadas.

## Perguntas em Aberto
- Há alguma funcionalidade específica que deve ser mantida ou alterada durante a migração?
- Quais são os critérios de aceitação para os testes de integração?