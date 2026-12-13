# Security Review · PIX-200

## Modelagem de Ameaças

### Identificação de Ameaças (STRIDE)

1. **Spoofing**: 
   - Acesso não autorizado ao sistema de configuração do limite noturno.
   - Mitigação: Implementar autenticação forte e validação de sessão.

2. **Tampering**: 
   - Modificação maliciosa do limite noturno no backend.
   - Mitigação: Validar entradas no backend e registrar alterações em logs.

3. **Repudiation**: 
   - Usuários negando ações realizadas, como mudanças no limite.
   - Mitigação: Implementar logs de auditoria para rastrear alterações.

4. **Information Disclosure**: 
   - Exposição de dados sensíveis durante a configuração do limite.
   - Mitigação: Garantir que dados sejam transmitidos de forma segura (HTTPS) e criptografados.

5. **Denial of Service**: 
   - Ataques que visam tornar o serviço de configuração indisponível.
   - Mitigação: Implementar limites de taxa e monitoramento de tráfego.

6. **Elevation of Privilege**: 
   - Usuários comuns tentando acessar funcionalidades administrativas.
   - Mitigação: Restringir acesso a funcionalidades sensíveis com base em permissões.

## Checklist OWASP

### OWASP Top 10

1. **A1:2021 - Broken Access Control**: 
   - Verificar se o controle de acesso é aplicado corretamente nas configurações de limite.

2. **A2:2021 - Cryptographic Failures**: 
   - Garantir que dados sensíveis sejam criptografados em trânsito e em repouso.

3. **A3:2021 - Injection**: 
   - Validar entradas para evitar injeções SQL no backend.

4. **A4:2021 - Insecure Design**: 
   - Revisar a arquitetura para garantir que não existam falhas de design.

5. **A5:2021 - Security Misconfiguration**: 
   - Verificar configurações de segurança em todos os componentes.

6. **A6:2021 - Vulnerable and Outdated Components**: 
   - Manter bibliotecas e dependências atualizadas.

7. **A7:2021 - Identification and Authentication Failures**: 
   - Implementar autenticação robusta e gerenciamento de sessões.

8. **A8:2021 - Software and Data Integrity Failures**: 
   - Implementar verificações de integridade para dados críticos.

9. **A9:2021 - Security Logging and Monitoring Failures**: 
   - Garantir que logs sejam gerados e monitorados para detectar atividades suspeitas.

10. **A10:2021 - Server-Side Request Forgery (SSRF)**: 
    - Validar e restringir URLs acessíveis pelo backend.

## Conclusão

A revisão de segurança para a funcionalidade de limite noturno deve focar na implementação de controles adequados para mitigar as ameaças identificadas e garantir a conformidade com as melhores práticas de segurança.