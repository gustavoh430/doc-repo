# Delivery · PIX-200

## Plano de Deploy

### Passos
1. **Preparação do Ambiente**
   - Verificar se todos os serviços estão operacionais.
   - Garantir que as dependências estão atualizadas.

2. **Deploy do Frontend**
   - Atualizar a aplicação frontend com a nova funcionalidade de limite noturno.
   - Realizar testes de integração para garantir a funcionalidade.

3. **Deploy do Backend**
   - Atualizar o serviço backend para suportar a nova configuração de limite noturno.
   - Executar testes unitários e de integração.

4. **Atualização do Banco de Dados**
   - Executar scripts de migração para criar a tabela `configuracoes_pix`.
   - Validar a estrutura da tabela e colunas.

5. **Configuração do Serviço de Notificação**
   - Garantir que o serviço de notificação esteja configurado para enviar alertas após a mudança do limite.

6. **Monitoramento e Validação**
   - Monitorar logs e métricas de desempenho após o deploy.
   - Validar se os casos de teste foram bem-sucedidos.

### Janelas
- **Data do Deploy**: [Definir data]
- **Horário**: [Definir horário]
- **Duração Estimada**: 2 horas

### Responsáveis
- **Coordenador de Release**: [Nome]
- **Equipe de Desenvolvimento**: [Nomes]
- **Equipe de QA**: [Nomes]

## Plano de Rollback

### Estratégia de Rollback
1. **Identificação do Problema**
   - Monitorar logs e feedback dos usuários para identificar falhas.

2. **Rollback do Frontend**
   - Reverter a versão do frontend para a versão anterior estável.

3. **Rollback do Backend**
   - Reverter a versão do backend para a versão anterior estável.

4. **Rollback do Banco de Dados**
   - Executar scripts de rollback para desfazer alterações na tabela `configuracoes_pix`.

5. **Notificação**
   - Informar a equipe e os usuários sobre a reversão e os motivos.

### Segurança no Rollback
- Garantir que todos os dados sejam preservados e que não haja perda de informações.
- Validar que as versões anteriores estão funcionando corretamente antes de finalizar o rollback.