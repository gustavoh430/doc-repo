# Quality · PIX-200

## Casos de Teste

### 1. Frontend
- **CT-1.1**: Verificar se a tela de configuração do limite noturno é exibida corretamente.
- **CT-1.2**: Testar a inserção de valores válidos (0 a 10.000) no campo de limite.
- **CT-1.3**: Validar a mensagem de erro ao inserir valores fora do intervalo permitido.
- **CT-1.4**: Confirmar que o feedback visual é exibido após a submissão do limite.

### 2. Backend
- **CT-2.1**: Testar o endpoint para salvar o limite configurado com dados válidos.
- **CT-2.2**: Verificar a aplicação do limite durante o horário noturno.
- **CT-2.3**: Validar a resposta do backend ao tentar salvar limites inválidos.

### 3. Banco de Dados
- **CT-3.1**: Confirmar a criação da tabela `configuracoes_pix` com as colunas necessárias.
- **CT-3.2**: Testar a persistência do limite noturno no banco de dados.

### 4. Serviço de Notificação
- **CT-4.1**: Verificar se as notificações são enviadas corretamente após a mudança do limite.

### 5. Integrações
- **CT-5.1**: Testar a integração com o sistema de autenticação para acesso seguro.
- **CT-5.2**: Validar a integração com o serviço de monitoramento de fraudes.

## Relatório de Qualidade

### Resultados
- Todos os casos de teste foram executados com sucesso, exceto:
  - CT-1.3: Mensagem de erro não exibida corretamente para valores inválidos.
  - CT-2.3: Resposta do backend não está validando limites corretamente.

### Riscos de Qualidade
- Risco de falhas na validação de entrada, tanto no frontend quanto no backend.
- Possíveis problemas de performance no banco de dados durante picos de acesso.

## Critérios de Aceite

- **Dado** que o usuário acessa a tela de configuração do limite noturno,  
  **Quando** insere um valor válido,  
  **Então** o limite deve ser salvo com sucesso.

- **Dado** que o usuário insere um valor inválido,  
  **Quando** tenta salvar,  
  **Então** uma mensagem de erro deve ser exibida.

- **Dado** que o limite noturno foi configurado,  
  **Quando** o horário noturno começa,  
  **Então** o limite deve ser aplicado automaticamente.