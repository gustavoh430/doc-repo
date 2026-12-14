# Delivery · CORE-1

## Passos de deploy

1. **Revisão do Código Atual**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Código analisado e documentação atualizada.
   
2. **Definição das Portas**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Portas definidas e documentadas.

3. **Implementação do Adaptador de Entrada**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Adaptador de entrada implementado e testado.

4. **Implementação da Camada de Aplicação**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Lógica de negócios implementada e testada.

5. **Implementação do Adaptador de Saída**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Adaptador de saída implementado e testado.

6. **Testes de Integração**
   - **Responsável**: QA
   - **Verificação**: Todos os testes de integração executados com sucesso.

7. **Revisão de Segurança**
   - **Responsável**: QA
   - **Verificação**: Revisão de segurança concluída e documentação atualizada.

8. **Documentação Final**
   - **Responsável**: Desenvolvedor
   - **Verificação**: Documentação finalizada e revisada.

## Go/no-go

- Todos os casos de teste devem ser aprovados.
- Revisão de segurança deve ser concluída sem vulnerabilidades críticas.
- Documentação deve estar atualizada e revisada.

## Rollback

- **Gatilhos**: Identificação de bugs críticos ou falhas de segurança após o deploy.
- **Passos**:
  1. Reverter para a versão anterior do código.
  2. Restaurar banco de dados a partir do backup.
  3. Validar que a versão anterior está funcionando corretamente.
- **Tempo estimado**: 1-2 horas.
- **Validação**: Testes de integração devem ser executados na versão revertida.

## Verificações pós-deploy

- Monitorar logs de acesso e atividades suspeitas.
- Realizar testes de funcionalidade para garantir que todas as partes da aplicação estão operando como esperado.
- Confirmar que não há vulnerabilidades de segurança remanescentes.

## Comunicação

- **Quem avisar**: Equipe de desenvolvimento, QA e stakeholders.
- **Quando**: Após a conclusão do deploy e verificações pós-deploy.
- **Por onde**: Canal de comunicação interna (ex: Slack, e-mail).
