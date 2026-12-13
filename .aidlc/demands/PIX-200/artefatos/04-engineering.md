# Engineering · PIX-200

## Tarefas

### 1. Frontend
- **1.1**: Criar tela de configuração do limite noturno.
- **1.2**: Implementar campo para inserir o limite.
- **1.3**: Adicionar validação de entrada (0 a 10.000).
- **1.4**: Implementar feedback visual para o usuário após a submissão.

### 2. Backend
- **2.1**: Criar endpoint para salvar o limite configurado.
- **2.2**: Implementar lógica para aplicar o limite durante o horário noturno.
- **2.3**: Validar limite no backend.

### 3. Banco de Dados
- **3.1**: Criar tabela `configuracoes_pix` com colunas necessárias.
- **3.2**: Implementar lógica para persistir o limite noturno.

### 4. Serviço de Notificação
- **4.1**: Implementar envio de e-mails ou notificações push para alertar clientes sobre mudanças no limite.

### 5. Integrações
- **5.1**: Integrar com o sistema de autenticação para garantir acesso seguro.
- **5.2**: Integrar com o serviço de monitoramento de fraudes.

### 6. Testes
- **6.1**: Criar testes unitários para validação de entrada.
- **6.2**: Criar testes de integração para o fluxo de configuração do limite.
- **6.3**: Implementar testes de performance para acesso ao banco de dados.

## Plano de Implementação

### Sequência
1. **Banco de Dados**: Criar a tabela `configuracoes_pix`.
2. **Backend**: Implementar endpoint para salvar o limite e lógica de aplicação do limite noturno.
3. **Frontend**: Criar tela de configuração e implementar validação.
4. **Integrações**: Integrar com sistema de autenticação e serviço de monitoramento.
5. **Serviço de Notificação**: Implementar notificações para clientes.
6. **Testes**: Criar e executar testes unitários e de integração.

### Dependências
- O **Banco de Dados** deve ser implementado antes do **Backend**.
- O **Backend** deve estar pronto antes do **Frontend**.
- As **Integrações** dependem da implementação do **Backend**.
- Os **Testes** devem ser realizados após a implementação dos componentes.

### Pontos de Atenção
- Garantir que a validação de entrada funcione corretamente em ambos os lados (frontend e backend).
- Monitorar a performance do banco de dados e otimizar consultas conforme necessário.
- Criar documentação e tutoriais para auxiliar os clientes na utilização da nova funcionalidade.