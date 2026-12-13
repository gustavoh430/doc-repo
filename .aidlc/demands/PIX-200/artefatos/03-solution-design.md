# Solution Design · PIX-200

## Arquitetura da Solução

### Componentes
1. **Frontend**: Interface do usuário para configuração do limite noturno.
   - Tela de configuração com campo para inserir o limite.
   - Validação de entrada (0 a 10.000).

2. **Backend**: API para gerenciar a configuração do limite noturno.
   - Endpoint para salvar o limite configurado.
   - Lógica para aplicar o limite durante o horário noturno.

3. **Banco de Dados**: Armazenamento das configurações de limite.
   - Tabela `configuracoes_pix` com colunas:
     - `id_cliente`
     - `limite_noturno`
     - `data_atualizacao`

4. **Serviço de Notificação**: Para alertar o cliente sobre mudanças no limite.
   - Envio de e-mails ou notificações push.

### Integrações
- **Sistema de Autenticação**: Para garantir que apenas clientes autenticados possam alterar o limite.
- **Serviço de Monitoramento de Fraudes**: Para verificar transações durante o horário noturno.

### Fluxos
1. **Configuração do Limite**:
   - O cliente acessa a tela de configuração.
   - O cliente insere um novo limite e submete.
   - O sistema valida e salva o novo limite no banco de dados.
   - O sistema aplica o limite imediatamente se estiver dentro do horário noturno.

2. **Aplicação do Limite Noturno**:
   - Durante o horário noturno, o sistema verifica o limite configurado antes de processar transações.

## Decisões de Arquitetura (ADR)

1. **Decisão**: O limite noturno será armazenado no banco de dados para persistência.
   - **Justificativa**: Permite que o limite seja mantido entre sessões e acessível para futuras transações.

2. **Decisão**: A validação do limite será feita no frontend e no backend.
   - **Justificativa**: Garante uma melhor experiência do usuário e segurança adicional.

3. **Decisão**: O horário noturno será definido como das 20h às 6h.
   - **Justificativa**: Alinha-se com as práticas comuns de segurança financeira.

## Riscos e Mitigações

1. **Risco**: Possibilidade de fraudes com limites noturnos elevados.
   - **Mitigação**: Implementar monitoramento de transações e alertas para atividades suspeitas.

2. **Risco**: Insatisfação de clientes que não compreendem a nova funcionalidade.
   - **Mitigação**: Criar tutoriais e FAQs para explicar a funcionalidade e suas vantagens.

3. **Risco**: Erros na validação de entrada do limite.
   - **Mitigação**: Testes unitários e de integração para garantir que a validação funcione corretamente.

4. **Risco**: Problemas de performance ao acessar o banco de dados.
   - **Mitigação**: Otimizar consultas e considerar caching para dados frequentemente acessados.